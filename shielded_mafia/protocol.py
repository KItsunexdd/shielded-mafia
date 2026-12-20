"""What goes inside shielded memos, and how they are read back.

Every memo is signed. The host signs with a key made for one game and fixed in its
commitment, so a player who was told a lie holds a proof of it. Players sign ballots
with a key that never leaves their browser, so the host can't vote for them.

Each kind of memo has exactly one legal spelling, the patterns below. JSON parsers
disagree about 2.0, NaN, true or repeated keys, and a ballot that one audit counts and
the other ignores would let a player frame an honest host.
"""
import json
import re

from . import ed25519

MEMO_LIMIT = 512
BALLOT_BASE = 1000  # ballot address for seat n = host's diversified address 1000 + n

_HEX = "[0-9a-f]"
_PHASE = '"[ND][1-9]"'
_SEATS = r"\[(?:[1-6](?:,[1-6]){0,5})?\]"
_NUMBER = "(?:0|[1-9][0-9]{0,8})"
_LAST = r'(?:null|\{"p":' + _PHASE + r',"out":[0-6]\})'
_FIELDS = {  # web/verify.js holds the same table
    "C": f'"c":"{_HEX}{{64}}","r":"{_HEX}{{64}}","h":"{_HEX}{{64}}","b":{_NUMBER},"w":{_NUMBER}',
    "R": f'"s":[1-6],"role":"(?:mafia|detective|citizen)","k":"{_HEX}{{32}}","b":"[a-z0-9]{{1,200}}"',
    "P": f'"p":{_PHASE},"a":{_SEATS},"r":{_LAST}',
    "I": f'"p":"N[1-9]","s":[1-6],"f":(?:null|\\[[1-6],(?:true|false)\\])',
    "E": f'"w":"(?:town|mafia|draw)","a":{_SEATS},"r":{_LAST}',
    "A": f'"p":{_PHASE},"v":[0-6],"n":{_NUMBER}',
}
_MEMO = {kind: re.compile(rf'\{{"zm":2,"t":"{kind}","g":"{_HEX}{{8}}",{fields},"x":"{_HEX}{{128}}"\}}', re.ASCII)
         for kind, fields in _FIELDS.items()}


def seal(secret, kind, game, **fields):
    """The signature covers everything before it."""
    body = json.dumps({"zm": 2, "t": kind, "g": game, **fields}, separators=(",", ":"))[:-1]
    memo = f'{body},"x":"{ed25519.sign(secret, body.encode()).hex()}"}}'
    if len(memo) > MEMO_LIMIT or not parse(memo):
        raise ValueError(f"cannot send this as a {kind} memo ({len(memo)} bytes)")
    return memo


def parse(memo):
    """Returns the message, or None for anything that is not exactly ours. Never raises."""
    if not isinstance(memo, str) or len(memo) > MEMO_LIMIT:
        return None
    return json.loads(memo) if any(p.fullmatch(memo) for p in _MEMO.values()) else None


def signed(memo, public):
    body, _, rest = memo.rpartition(',"x":"')
    return ed25519.verify(bytes.fromhex(public), body.encode(), bytes.fromhex(rest[:128]))


def ballot(game, phase, target, secret, n=1):
    return seal(secret, "A", game, p=phase, v=target, n=n)


def order(r):
    return (r["height"], r["txid"], r["out"])


def collect(records, game, phase, begin, end, alive, keys):
    """Reads one phase's ballots. Returns ({seat: target}, [(seat, reason)]).

    Shielded payments hide their sender, so a ballot counts for a seat only if it reached
    that seat's private address AND is signed by that seat's own key. The highest counter
    wins: a player can change a vote, and the host can't undo it by replaying an old one.
    """
    best, rejected = {}, []
    for r in sorted(records, key=order):
        data = parse(r["memo"]) if r["dir"] == "in" else None
        if not data or data["t"] != "A" or data["g"] != game or data["p"] != phase:
            continue
        seat = (r["index"] or 0) - BALLOT_BASE
        if seat not in alive:
            reason = "seat is not alive"
        elif data["v"] != 0 and data["v"] not in alive:
            reason = "invalid target"
        elif not signed(r["memo"], keys[seat]):
            reason = "bad signature"
        elif r["height"] > end:
            reason = "too late"
        elif r["height"] < begin:  # nobody could know yet that this vote would open
            reason = "too early"
        else:
            if seat not in best or data["n"] > best[seat][0]:
                best[seat] = (data["n"], data["v"])
            continue
        rejected.append((seat, reason))
    return {seat: target for seat, (_, target) in best.items()}, rejected
