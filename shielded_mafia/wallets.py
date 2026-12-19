"""Runs the local zecd daemons: one bank wallet, plus a new wallet for every game.

Seeds, passwords and databases stay in ./wallets (git-ignored, owner-only).
"""
import json
import os
import pathlib
import secrets
import shutil
import signal
import socket
import subprocess
import time
from hashlib import sha256

from . import verify
from .chain import ChainError, ZecdWallet

ROOT = pathlib.Path(os.environ.get("ZM_WALLETS", "wallets"))
BANK = "players"     # pays for everything and plays the bots; its key is never published
BANK_INDEX = 900     # zecd keeps address 0 for itself
BANK_PORT, GAME_PORT = 18333, 18335
CONFIG = """[spend]
# Games send many small memo transactions in a row, so keep plenty of spendable notes.
trusted_confirmations = 1
untrusted_confirmations = 1
target_note_count = 8
min_split_output_value = 100000

[health]
port = %d
"""


def binary():
    found = os.environ.get("ZECD") or shutil.which("zecd") or str(pathlib.Path.home() / ".cargo/bin/zecd")
    if not os.access(found, os.X_OK):
        raise ChainError("zecd not found; install it with: cargo install zecd --version 0.11.0-rc1 --locked")
    return found


def _command(name):
    return [binary(), "--datadir", str(ROOT / name), "--testnet", "--server", os.environ.get("ZCASH_SERVER", "zecrocks")]


def _private(path, text):
    with os.fdopen(os.open(path, os.O_WRONLY | os.O_CREAT | os.O_EXCL, 0o600), "w") as f:
        f.write(text)


def free_port():
    """A port for the wallet, with the one 100 above it free for its health page."""
    for _ in range(50):
        with socket.socket() as first, socket.socket() as second:
            try:
                first.bind(("127.0.0.1", 0))
                port = first.getsockname()[1]
                second.bind(("127.0.0.1", port + 100))
                return port
            except (OSError, OverflowError):
                pass
    raise ChainError("no free port for the wallet")


def create(name, port, *options):
    folder = ROOT / name
    if (folder / "ready").exists():
        return
    if folder.exists():
        raise ChainError(f"{folder} is half-created; look inside and move it away first")
    folder.mkdir(parents=True, mode=0o700)
    (folder / "zecd.toml").write_text(CONFIG % (port + 100))
    made = subprocess.run([*_command(name), "init", "--wallet", "default", *options], capture_output=True, text=True)
    _private(folder / "seed.txt", made.stdout)  # zecd prints the seed phrase once; never echo it
    if made.returncode:
        raise ChainError(f"zecd init failed for {name}: {made.stderr.strip()[-600:]}")
    _private(folder / "rpc.json", json.dumps({"port": port, "password": secrets.token_hex(24)}))
    (folder / "ready").touch()


def connect(name):
    folder = ROOT / name
    try:
        rpc = json.loads((folder / "rpc.json").read_text())
    except FileNotFoundError:
        raise ChainError("no wallets yet; run: python3 -m shielded_mafia wallets up") from None
    wallet = ZecdWallet(f"http://127.0.0.1:{rpc['port']}/", "zm", rpc["password"])
    wallet.name, wallet.export_key = name, lambda: viewing_key(name)
    return wallet


def start(name):
    wallet = connect(name)
    try:
        wallet.height()
        return wallet
    except ChainError:
        pass
    folder = ROOT / name
    rpc = json.loads((folder / "rpc.json").read_text())
    (folder / "zecd.toml").write_text(CONFIG % (rpc["port"] + 100))
    with open(folder / "zecd.log", "ab") as log:
        process = subprocess.Popen(
            [*_command(name), "--rpcuser", "zm", "--rpcbind", "127.0.0.1", "--rpcport", str(rpc["port"])],
            env={**os.environ, "ZECD_RPC_PASSWORD": rpc["password"]},
            stdin=subprocess.DEVNULL, stdout=log, stderr=log, start_new_session=True)
    (folder / "pid").write_text(str(process.pid))
    deadline = time.time() + 60
    while time.time() < deadline:
        if process.poll() is not None:
            raise ChainError(f"zecd for {name} stopped at once; see {folder / 'zecd.log'}")
        try:
            wallet.height()
            return wallet
        except ChainError:
            time.sleep(0.5)
    raise ChainError(f"zecd for {name} does not answer; see {folder / 'zecd.log'}")


def stop(name):
    pid = ROOT / name / "pid"
    if not pid.exists():
        return
    number = int(pid.read_text())

    def running():  # never signal a recycled pid
        command = subprocess.run(["ps", "-o", "command=", "-p", str(number)], capture_output=True, text=True).stdout
        return "zecd" in command and str(ROOT / name) in command
    if running():
        os.kill(number, signal.SIGTERM)
        deadline = time.time() + 10
        while running() and time.time() < deadline:  # it holds the wallet's lock until it exits
            time.sleep(0.1)
    pid.unlink(missing_ok=True)


def viewing_key(name):
    out = subprocess.run([*_command(name), "export-ufvk", "--wallet", "default"], capture_output=True, text=True)
    keys = [word for word in out.stdout.split() if word.startswith("uview")]
    if out.returncode or len(keys) != 1:
        raise ChainError(f"could not export the viewing key: {out.stderr.strip()[-300:]}")
    return keys[0]


def new_game(bank, coins=0.02, notes=6):
    """Creates and funds a wallet for exactly one game.

    The game ends by publishing this wallet's viewing key. A second game on the same
    wallet could be read live by everyone who has that key, so wallets are never reused.
    """
    name = f"game-{time.strftime('%Y%m%d-%H%M%S')}"
    stop_games()
    create(name, GAME_PORT)
    host = start(name)
    share = f"{coins / notes:.8f}"
    if bank.rpc("getbalance") < coins * 1.2:
        raise ChainError(f"the bank needs {coins * 1.2:.3f} TAZ; fund {bank.address(BANK_INDEX)}")
    txid = bank.pay([{"address": host.address(800 + n), "amount": share} for n in range(notes)])
    host.wait_mined(txid)
    return host


def retire(host, bank):
    """Returns leftover test coins to the bank. The wallet itself is never used again."""
    left = round(host.rpc("getbalance") - 0.001, 8)  # leaves room for the fee
    if left > 0:
        # The game's key will be public, so a fixed address here would link all our games.
        fresh = bank.address(10**9 + secrets.randbelow(10**9))
        return host.pay([{"address": fresh, "amount": f"{left:.8f}"}])


def stop_games():
    for pid in ROOT.glob("game-*/pid"):
        stop(pid.parent.name)


def audit(reveal, say=print):
    """Rebuilds the game from the chain with nothing but the revealed viewing key.

    A fresh watch-only wallet is used, so the host's own file and wallet are not trusted.
    """
    if not isinstance(reveal, dict) or not str(reveal.get("ufvk")).startswith("uviewtest") \
            or type(reveal.get("birthday")) is not int:
        raise ChainError("this file has no testnet viewing key")
    # The host names the first block to scan. Start well before it: earlier commitments must show.
    birthday = max(1, reveal["birthday"] - 1000)
    name = f"audit-{sha256(reveal['ufvk'].encode()).hexdigest()[:12]}-{birthday}"
    stop(name)  # an interrupted audit of this game would still hold its wallet
    port = free_port()  # audits of different games may run side by side
    create(name, port, "--ufvk", reveal["ufvk"], "--birthday", str(birthday))
    rpc = ROOT / name / "rpc.json"
    rpc.write_text(json.dumps({**json.loads(rpc.read_text()), "port": port}))
    wallet = start(name)
    try:
        say("Scanning testnet with a new watch-only wallet...")
        deadline = time.time() + 120
        while (tip := wallet.rpc("waitforsync")["chain_tip"] or 0) <= reveal["birthday"]:
            if time.time() > deadline:  # a new wallet answers before it has seen any block
                raise ChainError("the audit wallet cannot reach the chain")
            time.sleep(1)
        wallet.wait(tip)
        return verify.transcript(wallet, reveal)
    finally:
        stop(name)


def run(action, say=print):
    if action == "down":
        stop_games()
        stop(BANK)
        return say("stopped")
    if action == "up":
        create(BANK, BANK_PORT)
        start(BANK)
    bank = connect(BANK)
    info = bank.rpc("getwalletinfo")
    say(f"bank: scanned block {bank.height()}, balance {info['balance']} TAZ, "
        f"unconfirmed {info['unconfirmed_balance']}, syncing: {bool(info['scanning'])}")
    say(f"fund it at https://fauzec.com with: {bank.address(BANK_INDEX)}")
