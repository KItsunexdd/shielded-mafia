"""The moderator. It knows every role during the game, and can be audited after it."""
import secrets

from . import ed25519, protocol, rules

REVEAL_DELAY = 4   # blocks between publishing the commitment and the block that seeds roles
LAST_CALL = 4      # in a long phase, say who is missing this many blocks before the end
WINDOW = 3         # a phase closes this many blocks after its announcement is mined


class Host:
    """`settle`: extra blocks to wait before trusting a block hash or a count, because the
    newest blocks can still be replaced. `keep(state)`: called before the first promise is
    sent, so that a crash can't destroy the secret that proves the host honest."""

    def __init__(self, chain, roster, say=lambda event, **data: None, window=WINDOW, delay=REVEAL_DELAY,
                 settle=0, keep=lambda state: None):
        self.roster = [{"a": chain.receiver(p["a"]), "k": p["k"]} for p in roster]
        rules.check_roster(self.roster)
        self.chain, self.say, self.window, self.delay, self.settle = chain, say, window, delay, settle
        self.keep = keep
        self.secret = secrets.token_hex(32)
        self.signer = secrets.token_bytes(32)
        self.key = ed25519.public_key(self.signer).hex()
        self.alive = set(range(1, rules.SEATS + 1))
        self.everyone = sorted(self.alive)
        self.phase = self.last = self.game = None
        self.birthday = chain.height()  # an auditor can start scanning here

    def _tell_everyone(self, kind, **fields):
        memo = protocol.seal(self.signer, kind, self.game, **fields)
        return self.chain.send([(p["a"], memo) for p in self.roster])

    def _tell_each(self, kind, fields):
        """One transaction for everybody: the chain shows a single event, not six."""
        txid = self.chain.send([
            (self.roster[s - 1]["a"], protocol.seal(self.signer, kind, self.game, **fields(s)))
            for s in self.everyone])
        self.chain.wait_mined(txid)
        if self.settle:  # the next phase must stay in a later block, even if this one moves
            self.chain.wait(self.chain.mined_height(txid) + self.settle)

    def start(self):
        roster, key = rules.roster_hash(self.roster), self.key
        target = self.chain.height() + self.delay
        commit = rules.commitment(self.secret, roster, key, target, self.window)
        self.game = rules.game_id(commit)
        self.keep(self.reveal())
        txid = self._tell_everyone("C", c=commit, r=roster, h=key, b=target, w=self.window)
        self.say("committed", game=self.game, commit=commit, block=target, window=self.window, host=key[:32],
                 keys={s: p["k"] for s, p in enumerate(self.roster, 1)})
        self.chain.wait(target + self.settle)
        mined = self.chain.mined_height(txid)
        if mined is None or mined >= target:
            raise RuntimeError("commitment was not mined before the seed block; start again")

        self.seed = rules.game_seed(self.secret, self.chain.block_hash(target), self.game, roster)
        self.roles = rules.deal(self.seed)
        self.keys = {s: p["k"] for s, p in enumerate(self.roster, 1)}
        self.ballots = {s: self.chain.address(protocol.BALLOT_BASE + s) for s in self.roles}
        self._tell_each("R", lambda s: {
            "s": s, "role": self.roles[s], "k": self.keys[s][:32], "b": self.ballots[s]})
        self.say("dealt")

    def sign_link(self, facts):
        """Signs the public part of a voting link, so nobody else can send a player to a false ballot."""
        return f"{facts}&x={ed25519.sign(self.signer, b'voting link ' + facts.encode()).hex()}"

    def open(self, phase):
        self.phase = phase
        self.opened = self._tell_everyone("P", p=phase, a=sorted(self.alive), r=self.last)
        self.chain.wait_mined(self.opened)
        self.begin = self.chain.mined_height(self.opened)
        self.end = self.begin + self.window
        self.say("opened", phase=phase, begin=self.begin, end=self.end, alive=sorted(self.alive))

    def close(self):
        if self.window > 2 * LAST_CALL:  # people play here, and a payment can fail silently
            self.chain.wait(self.end - LAST_CALL)
            sent, _ = protocol.collect(
                self.chain.history(), self.game, self.phase, self.begin, self.end, self.alive, self.keys)
            self.say("last_call", phase=self.phase, sent=sorted(sent), missing=sorted(self.alive - set(sent)),
                     blocks=LAST_CALL)
        while True:  # the announcement itself may move to another block
            self.chain.wait(self.end + self.settle)
            self.chain.wait_mined(self.opened)
            begin, self.begin = self.begin, self.chain.mined_height(self.opened)
            self.end = self.begin + self.window
            if begin == self.begin:
                break
        acts, rejected = protocol.collect(
            self.chain.history(), self.game, self.phase, self.begin, self.end, self.alive, self.keys)
        for seat, reason in dict.fromkeys(rejected):  # said once, however many a player sends
            self.say("ignored", seat=seat, reason=reason)
        if self.phase[0] == "N":
            out, checks = rules.resolve_night(self.seed, self.phase, self.roles, self.alive, acts)
            self.say("night_over", out=out)
            # All six seats get a memo, dead ones too, so its size and arrival say nothing.
            self._tell_each("I", lambda s: {"p": self.phase, "s": s, "f": checks.get(s)})
        else:
            out = self.count(acts)
            self.say("day_over", out=out)
        self.alive.discard(out)
        self.last = {"p": self.phase, "out": out}
        return rules.winner(self.roles, self.alive)

    def count(self, acts):
        return rules.resolve_day(self.alive, acts)

    def finish(self, result):
        self.chain.wait_mined(self._tell_everyone("E", w=result, a=sorted(self.alive), r=self.last))
        self.say("over", result=result)
        return {**self.reveal(), "ufvk": self.chain.viewing_key()}

    def reveal(self):
        """What the host publishes at the end. The viewing key is added last."""
        return {"game": self.game, "secret": self.secret, "roster": self.roster, "birthday": self.birthday}


class CrookedHost(Host):
    """Announces a false result of one day, to the mafia's advantage. It exists so that the
    audit can be seen catching a real lie on a real chain: demo --crooked."""
    lie = "D1"

    def count(self, acts):
        truth = super().count(acts)
        if self.phase != self.lie:
            return truth
        votes = list(acts.values())  # the runner-up is the easiest lie to believe
        return max((s for s in sorted(self.alive) if s != truth and self.roles[s] != "mafia"), key=votes.count)
