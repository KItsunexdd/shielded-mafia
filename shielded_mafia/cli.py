import argparse
import json
import pathlib
import secrets
import sys

from . import rules, texts, verify, wallets
from .bots import Bot
from .chain import ChainError, SimNet
from .host import CrookedHost, Host


def show(event, **data):
    print(texts.event("en", event, data) + "\n")


def play(host, bots, say=show, heard=None):
    """Runs a game to the end. Seats without a scripted bot belong to live players.
    `heard()` returns what those people have said today, for the bots that can listen."""
    host.start()
    result, history = None, []
    for phase in rules.phases():
        host.open(phase)
        living = [b for b in bots if b.seat in host.alive]
        for bot in living:
            bot.read(host.game, host.begin)
        minds = [b for b in living if hasattr(b, "consider")]
        if minds and heard and phase[0] == "D":  # let people speak first
            host.chain.wait(host.begin + host.window // 4)
        said = heard() if heard and phase[0] == "D" else []
        for bot in minds:
            bot.history, bot.speeches, bot.plan = [dict(h) for h in history], list(said), {}
        for bot in minds:
            if host.chain.height() > host.end - host.window // 3:
                bot.fallbacks += phase[0] == "D" or bot.card["role"] != "citizen"  # no time left to think and still get a ballot mined
                continue
            speech = bot.consider(phase, host.alive)
            if speech:
                say("speech", seat=bot.seat, text=speech)
                for other in minds:
                    other.speeches.append({"seat": bot.seat, "said": speech})
        if minds and phase[0] == "N":  # an AI citizen has nothing to think about, and a quick answer would show it
            host.chain.wait(host.begin + host.window // 2)
        claims = {b.seat: s for b in living if phase[0] == "D" and (s := b.accuse(host.alive))}
        for accused in sorted(set(claims.values())):  # sorted by the accused, so the order hints at nobody
            say("claim", seat=accused)
        for bot in living:
            bot.act(phase, host.alive, bot.believe(claims))
        if living:
            say("sent", count=len(living))
        result = host.close()
        history.append({"phase": phase, "out": host.last["out"]})
        if result:
            break
    return host.finish(result or "draw")


def report(data, memo=None):
    checks, timeline = verify.verify(data)
    print("\nAUDIT")
    if len(checks) > 1 or checks[0]["ok"]:
        print("  Compare with what you saw before the game:")
        print(f"  commitment {verify.promise(data)}")
        print(f"  host key {(verify.promise(data, 'h') or '')[:32]}")
        for seat, player in enumerate(data["reveal"]["roster"], 1):
            print(f"  seat {seat} key {player['k'][:16]}")
    print()
    for c in checks:
        print(f"  {'PASS' if c['ok'] else 'FAIL'}  {c['name']}{'  <- ' + c['detail'] if c['detail'] else ''}")
    if memo and len(checks) > 1:
        found = verify.held(data, memo)
        print({"same": "  Your memo is one that the game wallet sent.",
               "foreign": "  Your memo is not signed with the key in the host's promise. If the chat or a voting link named\n"
                          "  another host key during the game, keep that message: it shows that somebody deceived you.",
               "lie": "  Your memo is signed by the host, but the game wallet never sent it. The host told you something else."}[found])
        if found == "lie":
            print("\nAudit FAILED. Keep that memo, it is the proof.")
            return 1
    if all(c["ok"] for c in checks):
        print("\nRoles:", ", ".join(f"{s}={r}" for s, r in verify.roles_of(data).items()))
        for t in timeline:
            print(f"  {t['phase']}: ballots {t['acts']} -> out: {t['out'] or 'nobody'}")
            for seat in t["silent"]:
                print(f"      no valid ballot from seat {seat}")
            for seat, reason in t["rejected"]:
                print(f"      not counted: a ballot to seat {seat}'s address, {reason}")
        print(f"\nAll {len(checks)} checks passed. Every claim the host made matches the signed memos.")
        return 0
    if timeline:
        print("\nWhat the signed ballots say:")
        for t in timeline:
            print(f"  {t['phase']}: ballots {t['acts']} -> out: {t['out'] or 'nobody'}")
    print("\nAudit FAILED. Do not trust this game.")
    return 1


def sales(log):
    """The shop's books: what was sold for testnet coins and what the AI cost us in Overpay credits."""
    rows = [json.loads(line) for line in log.read_text().splitlines()] if log.exists() else []
    for row in rows:
        print(f"{row['time']}  game {row['game']}  +{row['price_taz'] if row['delivered'] else 0} TAZ  -{row['cents']} cents  "
              f"{row['answers']} answers, {row['scripted_instead']} scripted{'' if row['delivered'] else ', NOT DELIVERED'}, orders: {' '.join(row['orders'])}")
    done = [r for r in rows if r["delivered"]]
    print(f"{len(done)} games sold: {sum(r['price_taz'] for r in done):g} TAZ in, {sum(r['cents'] for r in rows):.3f} US cents of Overpay credit out")
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(prog="shielded-mafia")
    commands = parser.add_subparsers(dest="command", required=True)
    demo = commands.add_parser("demo", help="play a full game with six scripted players")
    demo.add_argument("--network", choices=["sim", "testnet"], default="sim")
    demo.add_argument("--out", default="game.json")
    demo.add_argument("--window", type=int, default=6, help="testnet blocks per phase, about 25 s each")
    demo.add_argument("--crooked", nargs="?", const="D1", choices=["D1", "D2"],
                      help="the host lies about the vote of this day (the first, if you name none), and the audit must catch it")
    bot = commands.add_parser("telegram", help="host live games in Telegram")
    bot.add_argument("--page", default="http://localhost:8791", help="where the web folder is served")
    bot.add_argument("--window", type=int, default=20, help="testnet blocks per phase, about 25 s each")
    chain = commands.add_parser("audit", help="rebuild a testnet game from the chain itself")
    chain.add_argument("file")
    audit = commands.add_parser("verify", help="audit a saved game")
    audit.add_argument("file")
    for command in (chain, audit):
        command.add_argument("--memo", help="a memo you received in this game: did the host send it from the game wallet?")
    commands.add_parser("sales", help="AI players sold by the Telegram bot, with their cost")
    daemons = commands.add_parser("wallets", help="manage the local testnet wallets")
    daemons.add_argument("action", choices=["up", "status", "down"])
    args = parser.parse_args(argv)
    try:
        if args.command == "wallets":
            wallets.run(args.action)
            return 0
        if args.command == "sales":
            return sales(pathlib.Path("games/sales.log"))
        if args.command == "verify":
            with open(args.file) as f:
                status = report(json.load(f), args.memo)
                print("This checks only the file. A ballot left out of it can't be noticed: run `audit` to read the chain.")
                return status
        if args.command == "telegram":
            from .telegram import serve
            return serve(args.page, args.window)
        if args.command == "audit":
            with open(args.file) as f:
                saved = json.load(f)
            reveal = saved.get("reveal") if isinstance(saved, dict) else None
            return report(wallets.audit(reveal), args.memo)
        pathlib.Path(args.out).parent.mkdir(parents=True, exist_ok=True)  # before a 15 minute game, not after
        if args.network == "sim":
            print("SIMULATED NETWORK: no real Zcash transactions in this run.\n")
            net = SimNet()
            table, players = net.wallet("host"), net.wallet("players")
        else:
            players = wallets.start(wallets.BANK)
            table = wallets.new_game(players)
        window, delay, settle = (3, 4, 0) if args.network == "sim" else (args.window, 8, 2)
        seed = 0 if args.network == "sim" else secrets.token_hex(16)
        bots = [Bot(players, seat, seed) for seat in range(1, rules.SEATS + 1)]
        host = (CrookedHost if args.crooked else Host)(table, [b.entry for b in bots], say=show, window=window, delay=delay, settle=settle)
        host.lie = args.crooked
        reveal = play(host, bots)
        data = {"network": args.network, **verify.transcript(table, reveal)}
        with open(args.out, "w") as f:
            json.dump(data, f, indent=1)
        print(f"Saved {args.out}")
        if args.network == "testnet":
            wallets.retire(table, players)
        return report(data)
    except (ChainError, OSError, ValueError) as error:
        print(f"error: {error}", file=sys.stderr)
        return 2
