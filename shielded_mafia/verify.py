"""Replays a finished game from chain records and checks every claim the host made."""
import re

from . import ed25519, protocol, rules

PLACES = range(1, rules.SEATS + 1)


def transcript(chain, reveal):
    """Everything a verifier needs, read through the revealed viewing key."""
    records = chain.history()
    said = [d for r in sorted(records, key=protocol.order) if r["dir"] == "out" and (d := protocol.parse(r["memo"]))]
    blocks = [d["b"] for d in said if d["t"] == "C"]
    # After the end the viewing key is public, and with it anybody can write a memo that looks sent by this wallet.
    said = said[:next((i for i, d in enumerate(said) if d["t"] == "E"), len(said))]
    told = {d["s"]: d["b"] for d in said if d["t"] == "R"}
    return {"reveal": reveal, "records": records,
            # The ballot addresses players were given, as far as they lead to this wallet.
            "ballots": [told[s] if s in told and chain.owns(told[s], protocol.BALLOT_BASE + s) else "" for s in PLACES],
            "block_hash": chain.block_hash(blocks[0]) if blocks and blocks[0] <= chain.height() else None}


def verify(data):
    """Returns (checks, timeline). A check is {name, ok, detail}."""
    checks, timeline = [], []
    try:
        _verify(data, checks, timeline)
    except (KeyError, TypeError, ValueError, AttributeError, IndexError):
        checks.append({"name": "The game file is complete", "ok": False, "detail": "a part is missing or malformed"})
    return checks, timeline


def held(data, memo):
    """A player holds `memo`. Did the game wallet send it? The viewing key can't show a lie that
    came from another wallet, but the host's signature on the player's copy can.
    Returns "same", "lie" or "foreign" (not signed by this game's host, so it proves nothing)."""
    memo, game = memo.strip(), data["reveal"]["game"]
    out = sorted((r for r in data["records"] if r["dir"] == "out"), key=protocol.order)
    read = [(r, m) for r in out if (m := protocol.parse(r["memo"])) and m["g"] == game]
    # The host keeps the spending key, so it could repeat a lie from the game wallet after the end.
    end = min((r["height"] for r, m in read if m["t"] == "E"), default=float("inf"))
    sent = [r["memo"] for r in out if r["height"] <= end]
    d, commit = protocol.parse(memo), next((m for _, m in read if m["t"] == "C"), None)
    if not d or d["t"] == "A" or not commit or d["g"] != game or not protocol.signed(memo, commit["h"]):
        return "foreign"
    return "same" if memo in sent else "lie"


def _whole(data):
    """The file comes from a stranger, so look at its shape before trusting any of it."""
    records, reveal = data["records"], data["reveal"]
    texts = [reveal["game"], reveal["secret"], data["block_hash"] or "", *data["ballots"]]
    texts += [p[k] for p in reveal["roster"] for k in "ak"]
    for r in records:
        texts += [r["txid"], r["dir"]]
        if type(r["height"]) is not int or type(r["out"]) is not int or type(r["index"] or 0) is not int:
            return False
        if r["dir"] == "out" and type(r["address"]) is not str:
            return False
    return (all(type(t) is str for t in texts) and len(data["ballots"]) == rules.SEATS
            and re.fullmatch("[0-9a-f]{64}", reveal["secret"]) is not None)  # a short secret could be guessed during the game


def _verify(data, checks, timeline):
    if not _whole(data):
        raise ValueError
    reveal, records = data["reveal"], data["records"]
    game, secret, roster = reveal["game"], reveal["secret"], reveal["roster"]
    addresses = sorted(p["a"] for p in roster)

    def check(name, ok, detail=""):
        checks.append({"name": name, "ok": bool(ok), "detail": "" if ok else detail})
        return bool(ok)

    # Everything the game wallet ever wrote, up to its final message. Once the viewing key
    # is public, later records prove nothing.
    sent = [(r, protocol.parse(r["memo"])) for r in sorted(records, key=protocol.order) if r["dir"] == "out"]

    def announced(kind):
        """One entry per transaction: (record, message, did every player get the same memo)."""
        groups = {}
        for r, d in sent:
            if d and d["t"] == kind and d["g"] == game:
                groups.setdefault(r["txid"], []).append((r, d))
        return [(g[0][0], g[0][1], sorted(r["address"] for r, _ in g) == addresses
                 and len({r["memo"] for r, _ in g}) == 1) for g in groups.values()]

    finals = [(r, d) for r, d, complete in announced("E") if complete]
    end_height = finals[0][0]["height"] if finals else None
    if finals:
        sent = [(r, d) for r, d in sent if r["height"] <= end_height]

    commits = announced("C")
    # An auditor scans from the birthday the host names, so a late one could hide earlier commitments.
    known = commits and type(reveal.get("birthday")) is int and 0 < reveal["birthday"] <= commits[0][0]["height"]
    if not check("Exactly one commitment is on chain", known and len(commits) == 1,
                 f"found {len(commits)}" if known or not commits else "the host names a first block after its promise"):
        return
    record, commit, complete = commits[0]
    key = commit["h"]
    check("Every player got the same commitment", complete, "somebody got a different promise or none")
    # An answer for a night nobody played is a lie that no other check would see.
    nights = {d["p"] for _, d in sent if d and d["t"] == "P" and d["g"] == game}
    check("The game wallet wrote nothing but this game",
          ed25519.valid_key(bytes.fromhex(key)) and all(
              d and d["t"] != "A" and d["g"] == game and (d["t"] != "I" or d["p"] in nights)
              and protocol.signed(r["memo"], key) for r, d in sent),
          "there are unsigned memos, or memos of another game or of a night nobody played")
    try:
        rules.check_roster(roster)
        proper = True
    except ValueError:
        proper = False
    if not check("Six different players with valid keys", proper, "the roster is broken"):
        return
    roster_hash = rules.roster_hash(roster)
    check("The secret and the roster match the commitment",
          commit["r"] == roster_hash and game == rules.game_id(commit["c"])
          and commit["c"] == rules.commitment(secret, roster_hash, key, commit["b"], commit["w"]),
          "the host changed the secret, a player, the seed block or the voting time")
    check("The commitment came before the seed block",
          record["height"] < commit["b"], "the host could have seen the block first")

    seed = rules.game_seed(secret, data["block_hash"] or "", game, roster_hash)
    roles = rules.deal(seed)
    keys = {s: p["k"] for s, p in enumerate(roster, 1)}
    phases, ended = announced("P"), announced("E")
    starts = [r["height"] for r, _, _ in phases] + ([end_height] if finals else [])
    first = starts[0] if starts else float("inf")

    def mail(kind, phase=None):
        """The personal memos of one round, and whether each seat got exactly its own."""
        found = [(r, d) for r, d in sent if d and d["t"] == kind and d["g"] == game and d.get("p") == phase]
        return found, (sorted(d["s"] for _, d in found) == list(PLACES)
                       and len({r["txid"] for r, _ in found}) == 1  # one transaction, so timing tells nothing
                       and all(r["address"] == roster[d["s"] - 1]["a"] for r, d in found))

    dealt, delivered = mail("R")
    check("Every player got exactly one role memo, and only their own", delivered, "missing, extra or misdelivered memo")
    check("Dealt roles follow from the seed", all(roles[d["s"]] == d["role"] for _, d in dealt),
          "a player was told a different role")
    check("Roles came after the seed block and before the first night",
          all(commit["b"] < r["height"] < first for r, _ in dealt), "a role memo was early or late")
    check("Ballots went to the game wallet, under the players' own keys",
          all(d["b"] == data["ballots"][d["s"] - 1] and d["k"] == keys[d["s"]][:32] for _, d in dealt),
          "a player was given a wrong ballot address or key")

    alive, last, closed, result = set(roles), None, commit["b"], None
    order = rules.phases()

    def truthful(message):
        name = f"{last['p']}: the announced result matches the signed ballots" if last \
            else "Everybody was in the game at the start"
        return check(name, message["a"] == sorted(alive) and message["r"] == last,
                     f"host said {message['a']} / {message['r']}, chain says {sorted(alive)} / {last}")

    for n, (opened, p, complete) in enumerate(phases):
        truthful(p)
        phase = next(order, None)
        if not check(f"{p['p']}: opened in turn, for everybody", complete and result is None and p["p"] == phase
                     and commit["w"] >= 2 and opened["height"] > closed, "bad phase announcement"):
            return
        closed = opened["height"] + commit["w"]
        acts, rejected = protocol.collect(records, game, phase, opened["height"], closed, alive, keys)
        if phase[0] == "N":
            out, truth = rules.resolve_night(seed, phase, roles, alive, acts)
            answers, delivered = mail("I", phase)
            following = starts[n + 1] if n + 1 < len(starts) else float("inf")
            check(f"{phase}: night answers were honest, private and on time",
                  delivered and all(d["f"] == truth.get(d["s"]) and closed < r["height"] <= following
                                    for r, d in answers), "a player got a false, late or missing answer")
        else:
            out = rules.resolve_day(alive, acts)
        timeline.append({"phase": phase, "begin": opened["height"], "end": closed, "acts": {str(s): t for s, t in sorted(acts.items())},
                         "out": out, "silent": sorted(alive - set(acts)), "rejected": [[s, why] for s, why in rejected]})
        alive.discard(out)
        last = {"p": phase, "out": out}
        result = rules.winner(roles, alive)

    if result is None and next(order, None) is None:
        result = "draw"
    if not check("The host finished the game", len(ended) == 1 and ended[0][2] and result is not None
                 and ended[0][0]["height"] > closed, "the final announcement is missing, early or not for everybody"):
        return
    final = ended[0][1]
    truthful(final)
    check("The announced winner is the real one",
          final["w"] == result, f"host said {final['w']}, chain says {result}")


def promise(data, part="c"):
    """The commitment (or host key, "h") players saw before the game, to compare with the one in the file."""
    return next((d[part] for r in sorted(data["records"], key=protocol.order)
                 if r["dir"] == "out" and (d := protocol.parse(r["memo"])) and d["t"] == "C"), None)


def roles_of(data):
    reveal = data["reveal"]
    return rules.deal(rules.game_seed(reveal["secret"], data["block_hash"], reveal["game"],
                                      rules.roster_hash(reveal["roster"])))
