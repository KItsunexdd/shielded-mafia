"""Two interchangeable networks: real Zcash through zecd, and a local simulation.

A history record is {txid, height, dir: in|out, index, address, memo, out}.
`index` is the diversifier index of the address that received the note.
"""
import base64
import json
import time
import urllib.error
import urllib.request
from hashlib import sha256


class ChainError(RuntimeError):
    pass


class ZecdWallet:
    """One zecd daemon = one wallet. See https://zecd.org"""

    def __init__(self, url, user, password, poll=4, timeout=1200):
        self.url, self.poll, self.timeout = url, poll, timeout
        self.auth = "Basic " + base64.b64encode(f"{user}:{password}".encode()).decode()
        self.export_key = None  # set by wallets.connect

    def rpc(self, method, *params):
        body = json.dumps({"jsonrpc": "1.0", "id": "zm", "method": method, "params": list(params)})
        request = urllib.request.Request(self.url, body.encode(), {
            "Authorization": self.auth, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(request, timeout=300) as answer:
                reply = json.load(answer)
        except urllib.error.HTTPError as error:  # bitcoind style: RPC errors arrive as HTTP 500
            try:
                reply = json.loads(error.read())
            except ValueError:
                raise ChainError(f"{method}: HTTP {error.code}") from None
        except OSError as error:
            raise ChainError(f"cannot reach zecd at {self.url}: {error}") from None
        if reply.get("error"):
            raise ChainError(f"{method}: {reply['error'].get('message')}")
        return reply["result"]

    def height(self):
        return self.rpc("getblockcount")

    def block_hash(self, height):
        return self.rpc("getblockhash", height)

    def address(self, index):
        return self.rpc("z_getaddressforaccount", 0, ["orchard"], index)["address"]

    def owns(self, address, index):
        """Is this our address number `index`? A watch-only wallet that found a payment to it
        won't derive it again, and one that found none may not know it yet. So try both."""
        try:
            info = self.rpc("getaddressinfo", address)
            if info.get("ismine") and info.get("diversifier_index") == index:
                return True
        except ChainError:
            pass
        try:
            return self.address(index) == address
        except ChainError:
            return False

    def receiver(self, address):
        """The single shielded receiver that history will report for this address."""
        found = self.rpc("z_listunifiedreceivers", address).get("orchard")
        if not found:
            raise ChainError("player address has no Orchard receiver")
        return found

    def send(self, outputs):
        """Memo-only outputs: the amount is always 0."""
        return self.pay([{"address": a, "amount": 0, "memo": m.encode().hex()} for a, m in outputs])

    def pay(self, amounts):
        """Retries only while change is still confirming."""
        deadline = time.time() + self.timeout
        while True:
            opid = self.rpc("z_sendmany", "ANY_ORCHARD", amounts, 1, None, "FullPrivacy")
            while True:
                found = self.rpc("z_getoperationstatus", [opid])
                state = found[0]["status"] if found else "unknown"
                if state == "success":
                    return found[0]["result"]["txid"]
                if state in ("failed", "cancelled", "unknown"):
                    break
                if time.time() > deadline:
                    raise ChainError("send timed out; check the wallet before trying again")
                time.sleep(1)
            message = (found[0].get("error") or {}).get("message", state) if found else state
            if "Insufficient funds" not in message or time.time() > deadline:
                raise ChainError(f"send failed: {message}")
            time.sleep(self.poll)

    def _mined(self):
        seen = 0
        while True:
            page = self.rpc("z_listtransactions", 500, seen)
            yield from (e for e in page if e.get("status") == "mined")
            seen += len(page)
            if len(page) < 500:
                return

    def history(self):
        """Memos that are not text stay in, as hex: the audit must see everything a host wrote."""
        return [{"txid": e["txid"], "height": e["blockheight"], "dir": "out" if e["outgoing"] else "in",
                 "index": e.get("diversifier_index"), "address": e.get("address"),
                 "memo": e.get("memoStr") or e["memo"], "out": e["outindex"]}
                for e in self._mined() if e.get("memoStr") or e.get("memo")]

    def received(self, index):
        """Zatoshis paid to one of our addresses."""
        return sum(e["amountZat"] for e in self._mined()
                   if not e["outgoing"] and e.get("diversifier_index") == index)

    def mined_height(self, txid):  # also finds plain payments, which carry no memo
        return next((e["blockheight"] for e in self._mined() if e["txid"] == txid), None)

    def wait(self, height):
        """Returns once the block at `height` is scanned, so its memos are readable."""
        deadline = time.time() + self.timeout
        while self.height() < height:
            if time.time() > deadline:
                raise ChainError(f"block {height} did not arrive in time")
            time.sleep(self.poll)
        # A scanned block is not enough: memos are fetched in a second step.
        while not (state := self.rpc("waitforsync"))["synced"] or (state["enhanced_through"] or 0) < height:
            if time.time() > deadline:
                raise ChainError(f"memos up to block {height} did not arrive in time")
            time.sleep(1)

    def wait_mined(self, txid):
        deadline = time.time() + self.timeout
        while self.mined_height(txid) is None:
            if time.time() > deadline:
                raise ChainError(f"transaction {txid} was not mined in time")
            time.sleep(self.poll)

    def viewing_key(self):
        if not self.export_key:
            raise ChainError("this wallet cannot export its viewing key")
        return self.export_key()


class SimNet:
    """A toy ledger for tests and offline demos. It is NOT Zcash and proves nothing
    about privacy; it only enforces that each wallet sees its own notes."""

    def __init__(self, start=100):
        self.tip, self.pending, self.mined, self.owners, self.count = start, [], [], {}, 0

    def mine(self):
        self.tip += 1
        for tx in self.pending:
            tx["height"] = self.tip
        self.mined += self.pending
        self.pending = []

    def wallet(self, name):
        return SimWallet(self, name)


class SimWallet:
    def __init__(self, net, name):
        self.net, self.name = net, name

    def height(self):
        return self.net.tip

    def block_hash(self, height):
        if height > self.net.tip:
            raise ChainError("block is not mined yet")
        return sha256(f"sim-block-{id(self.net)}-{height}".encode()).hexdigest()

    def address(self, index):
        address = "usim1" + sha256(f"{self.name}/{index}".encode()).hexdigest()[:40]
        self.net.owners[address] = (self.name, index)
        return address

    def owns(self, address, index):
        return self.net.owners.get(address) == (self.name, index)

    def receiver(self, address):
        if address not in self.net.owners:
            raise ChainError("unknown address")
        return address

    def send(self, outputs):
        for address, _ in outputs:
            if address not in self.net.owners:
                raise ChainError("unknown address")
        self.net.count += 1
        txid = sha256(f"sim-tx-{self.net.count}".encode()).hexdigest()
        self.net.pending.append({"txid": txid, "from": self.name, "outputs": list(outputs)})
        return txid

    def pay(self, amounts):
        txid = self.send([(a["address"], "") for a in amounts])
        self.net.pending[-1]["zats"] = [round(float(a["amount"]) * 10**8) for a in amounts]
        return txid

    def received(self, index):
        return sum(zat for tx in self.net.mined for (address, _), zat in zip(tx["outputs"], tx.get("zats", []))
                   if self.net.owners[address] == (self.name, index))

    def history(self):
        records = []
        for tx in self.net.mined:
            for n, (address, memo) in enumerate(tx["outputs"]):
                owner, index = self.net.owners[address]
                row = {"txid": tx["txid"], "height": tx["height"], "address": address,
                       "memo": memo, "out": n}
                if tx["from"] == self.name:
                    records.append({**row, "dir": "out", "index": None})
                if owner == self.name:
                    records.append({**row, "dir": "in", "index": index})
        return records

    def mined_height(self, txid):
        return next((t["height"] for t in self.net.mined if t["txid"] == txid), None)

    def wait(self, height):
        while self.net.tip < height:
            self.net.mine()

    def wait_mined(self, txid):
        while self.mined_height(txid) is None:
            self.net.mine()

    def viewing_key(self):
        return f"simulated-viewing-key:{self.name}"
