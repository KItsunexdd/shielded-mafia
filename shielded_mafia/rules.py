"""Pure game rules. No network, no clock, no randomness: same input, same result.

web/verify.js reimplements this file in JavaScript so a game can be checked twice.
"""
import re
from collections import Counter
from hashlib import sha256

from . import ed25519

ROLES = ["mafia", "detective", "citizen", "citizen", "citizen", "citizen"]
SEATS = len(ROLES)
MAX_ROUNDS = 6
SKIP = 0  # target 0: "sleep" at night, "no vote" by day


def h(*parts):
    return sha256("|".join(str(p) for p in parts).encode()).hexdigest()


def roster_hash(roster):
    """roster is [{"a": shielded address, "k": ballot public key}], in seat order."""
    return h("ZM2", "roster", *(f"{p['a']}/{p['k']}" for p in roster))


def check_roster(roster):
    for field, pattern in (("a", "[a-z0-9]{1,200}"), ("k", "[0-9a-f]{64}")):
        values = [p[field] for p in roster]
        if len(values) != SEATS or len(set(values)) != SEATS or not all(re.fullmatch(pattern, v) for v in values):
            raise ValueError(f"need {SEATS} players with different addresses and keys")
    if not all(ed25519.valid_key(bytes.fromhex(p["k"])) for p in roster):
        raise ValueError("a player has an unsafe key")


def commitment(secret, roster, host_key, block, window):
    """Fixes everything the host could later want to change."""
    return h("ZM2", "commit", secret, roster, host_key, block, window)


def game_id(commit):
    return commit[:8]


def game_seed(secret, block_hash, game, roster):
    """Neither the host (secret fixed first) nor a player can steer this value."""
    return h("ZM2", "seed", secret, block_hash, game, roster)


def deal(seed):
    """Fisher-Yates shuffle driven by the seed. Returns {seat: role}."""
    cards = list(ROLES)
    for i in range(len(cards) - 1, 0, -1):
        j = int(h(seed, "shuffle", i)[:12], 16) % (i + 1)
        cards[i], cards[j] = cards[j], cards[i]
    return {seat: role for seat, role in enumerate(cards, 1)}


def resolve_night(seed, phase, roles, alive, acts):
    """Returns (killed seat or 0, {detective seat: [target, is_mafia]})."""
    wanted = Counter(
        acts[s] for s in sorted(alive)
        if roles[s] == "mafia" and acts.get(s, SKIP) and roles[acts[s]] != "mafia"
    )
    killed = 0
    if wanted:
        top = max(wanted.values())
        tied = [t for t, n in wanted.items() if n == top]
        killed = min(tied, key=lambda t: h(seed, "tie", phase, t))
    checks = {
        s: [acts[s], roles[acts[s]] == "mafia"]
        for s in sorted(alive) if roles[s] == "detective" and acts.get(s, SKIP)
    }
    return killed, checks


def resolve_day(alive, acts):
    """Plurality vote. A tie, or a win for "no vote", spares everyone."""
    votes = Counter(acts.get(s, SKIP) for s in alive)
    top = max(votes.values())
    tied = [t for t, n in votes.items() if n == top]
    return tied[0] if len(tied) == 1 else 0


def winner(roles, alive):
    bad = sum(roles[s] == "mafia" for s in alive)
    if bad == 0:
        return "town"
    if bad >= len(alive) - bad:
        return "mafia"
    return None


def phases():
    for n in range(1, MAX_ROUNDS + 1):
        yield f"N{n}"
        yield f"D{n}"
