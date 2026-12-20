"""Scripted players, so one person can run a whole game. No AI, no API keys.

A bot acts only on memos its own seat address received.
"""
import random
from hashlib import sha256

from . import ed25519, protocol


class Bot:
    def __init__(self, chain, seat, seed=0):
        self.chain, self.seat = chain, seat
        # A new address in every game: a fixed one would link all our games once they are opened.
        self.index = 10_000 + int.from_bytes(sha256(f"{seed}/{seat}/address".encode()).digest()[:4]) % 10**9
        self.address = chain.address(self.index)
        self.rng = random.Random(f"{seed}/{seat}")
        self.secret = sha256(f"scripted player, not a real key/{seed}/{seat}".encode()).digest()
        self.entry = {"a": self.address, "k": ed25519.public_key(self.secret).hex()}
        self.card, self.host, self.known = None, None, {}

    def read(self, game, height):
        self.chain.wait(height)  # our wallet may lag behind the host's by a moment
        for r in self.chain.history():
            if r["dir"] != "in" or r["index"] != self.index:
                continue
            data = protocol.parse(r["memo"])
            if not data or data["g"] != game:
                continue
            if data["t"] == "C" and not self.host:
                self.host = data["h"]
            if not self.host or not protocol.signed(r["memo"], self.host):
                continue  # somebody else's memo
            if data["t"] == "R":
                self.card = data
            elif data["t"] == "I" and data["f"]:
                target, bad = data["f"]
                self.known[target] = bad

    def choose(self, phase, alive, accused):
        others = [s for s in sorted(alive) if s != self.seat]
        role = self.card["role"]
        if phase[0] == "N":
            if role == "mafia":
                return self.rng.choice(others)
            if role == "detective":
                fresh = [s for s in others if s not in self.known]
                return self.rng.choice(fresh) if fresh else 0
            return 0  # citizens still send a transaction, so activity reveals nothing
        if role == "mafia":
            return self.rng.choice(others)
        if accused in others and self.rng.random() < 0.8:
            return accused
        return self.rng.choice(others)

    def accuse(self, alive):
        """A detective names the mafia it has found. The mafia sometimes makes the same claim up,
        because a claim that is always true would give both cards away."""
        if self.card["role"] == "mafia" and self.rng.random() < 0.35:
            return self.rng.choice([s for s in sorted(alive) if s != self.seat])
        return next((s for s, bad in self.known.items() if bad and s in alive), None)

    def believe(self, claims):
        """Whom to vote out: what I know comes first, then one of the claims others made."""
        heard = [s for seat, s in sorted(claims.items()) if seat != self.seat and s != self.seat]
        return claims.get(self.seat) or (self.rng.choice(heard) if heard else None)

    def act(self, phase, alive, accused=None):
        target = self.choose(phase, alive, accused)
        memo = protocol.ballot(self.card["g"], phase, target, self.secret)
        return self.chain.send([(self.card["b"], memo)])
