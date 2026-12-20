import base64
import contextlib
import copy
import importlib.util
import io
import json
import pathlib
import random
import shutil
import subprocess
import tempfile
import unittest

from shielded_mafia import cli, ed25519, protocol, rules, verify
from shielded_mafia.bots import Bot
from shielded_mafia.chain import ChainError, SimNet, ZecdWallet
from shielded_mafia.cli import play
from shielded_mafia.host import CrookedHost, Host

ROOT = pathlib.Path(__file__).resolve().parent.parent


def quiet(*_, **__):
    pass


SIGNERS = {}  # game id -> the host's key, so that tests can forge memos the way a real host could


def finished_game(seed=0, host_class=Host, bot_class=Bot, **options):
    net = SimNet()
    table, players = net.wallet("host"), net.wallet("players")
    bots = [bot_class(players, s, seed) for s in range(1, rules.SEATS + 1)]
    host = host_class(table, [b.entry for b in bots], say=quiet, **options)
    reveal = play(host, bots, say=quiet)
    SIGNERS[host.game] = host.signer
    return verify.transcript(table, reveal)


def failures(data):
    return [c["name"] for c in verify.verify(data)[0] if not c["ok"]]


def memos(data, kind):
    """[(record, message)] of one kind. The records can be changed in place."""
    return [(r, m) for r in sorted(data["records"], key=protocol.order)
            if (m := protocol.parse(r["memo"])) and m["t"] == kind]


def resign(record, message, **changes):
    signer = SIGNERS[message["g"]]
    message = {k: v for k, v in {**message, **changes}.items() if k not in ("zm", "x")}
    body = json.dumps({"zm": 2, **message}, separators=(",", ":"))[:-1]  # not seal(): a cheater skips its checks
    record["memo"] = f'{body},"x":"{ed25519.sign(signer, body.encode()).hex()}"}}'


def damaged(data, rng):
    """One random change to the records. Both audits must say the same about whatever comes out."""
    data = copy.deepcopy(data)
    records = data["records"]
    r, other = rng.choice(records), rng.choice(records)
    rng.choice([
        lambda: records.remove(r),
        lambda: records.append({**r, "out": r["out"] + rng.randrange(3), "height": r["height"] + rng.randrange(3)}),
        lambda: r.update(height=r["height"] + rng.choice([-9, -2, -1, 1, 2, 9])),
        lambda: r.update(index=rng.choice([None, -1, 0, 1000, 1001, 1006, 1007])),
        lambda: r.update(dir="in" if r["dir"] == "out" else "out"),
        lambda: r.update(address=other["address"]),
        lambda: r.update(txid=other["txid"]),
        lambda: r.update(memo=rng.choice([other["memo"], r["memo"] + " ", "", None])),
        lambda: data["ballots"].__setitem__(rng.randrange(6), rng.choice(["", data["ballots"][0]])),
        lambda: data.update(block_hash=rng.choice([None, "00" * 32])),
    ])()
    return data


class RudeBot(Bot):
    """A player who sends rubbish together with every ballot."""
    rng = random.Random(7)

    def act(self, phase, alive, accused=None):
        super().act(phase, alive, accused)
        good = protocol.ballot(self.card["g"], phase, self.rng.randrange(7), self.secret, self.rng.choice([1, 2, 10**8]))
        heard = [r["memo"] for r in self.chain.history() if r["dir"] == "in"]
        rubbish = [good, good.replace('"v":', '"v": '), good[:-9] + "0" * 7 + good[-2:], "hello", self.rng.choice(heard),
                   protocol.ballot(self.card["g"], self.rng.choice(["N1", "D1", "D6"]), 2, self.secret),
                   protocol.ballot(self.card["g"], phase, 1, bytes(32)), protocol.ballot("deadbeef", phase, 1, self.secret)]
        for memo in self.rng.sample(rubbish, 3):
            self.chain.send([(self.card["b"], memo)] * self.rng.choice([1, 3]))


def cheats(data):
    """Every way to cheat that the audit promises to catch. A cheating host signs its own
    lies and sends them in real transactions, so every forged memo here is signed too."""
    end = memos(data, "E")[0][0]["height"]
    starts = [r["height"] for r, _ in memos(data, "P")[::rules.SEATS]]
    seed_block = memos(data, "C")[0][1]["b"]
    liar = lambda m: not m["f"][1] if m["f"] else None

    def forge(change):
        copied = copy.deepcopy(data)
        change(copied)
        return copied

    def both(kind, **changes):  # the same lie to everybody, in one announcement
        def change(d):
            txid = memos(d, kind)[0][0]["txid"]
            for r, m in memos(d, kind):
                if r["txid"] == txid:
                    resign(r, m, **{k: v(m) if callable(v) else v for k, v in changes.items()})
        return forge(change)

    def one(kind, pick=lambda m: True, record=None, **changes):
        def change(d):
            r, m = next((r, m) for r, m in memos(d, kind) if pick(m))
            if changes:
                resign(r, m, **{k: v(m) if callable(v) else v for k, v in changes.items()})
            r.update(record or {})
        return forge(change)

    def extra(kind, pick=lambda m: True, record=None, **changes):
        def change(d):
            r, m = next((r, m) for r, m in memos(d, kind) if pick(m))
            r = {**r, "txid": "e" * 64, **(record or {})}
            resign(r, m, **{k: v(m) if callable(v) else v for k, v in changes.items()})
            d["records"].append(r)
        return forge(change)

    def move(kind, height):
        def change(d):
            txid = memos(d, kind)[0][0]["txid"]
            for r in d["records"]:
                if r["txid"] == txid:
                    r["height"] = height
        return forge(change)

    answered = lambda m: m["f"]
    mafia = next(m["s"] for _, m in memos(data, "R") if m["role"] == "mafia")
    other = next(r["address"] for r, m in memos(data, "R") if m["s"] == mafia)

    yield "a guessable secret", forge(lambda d: d["reveal"].update(secret="1"))
    yield "another secret", forge(lambda d: d["reveal"].update(secret="00" * 32))
    yield "another player", forge(lambda d: d["reveal"]["roster"][0].update(a="usim1someoneelse"))
    yield "another player key", forge(lambda d: d["reveal"]["roster"][0].update(
        k=ed25519.public_key(b"host" * 8).hex()))
    yield "two seats with one key", forge(lambda d: d["reveal"]["roster"][0].update(k=d["reveal"]["roster"][1]["k"]))
    dealt = verify.roles_of(data)  # one hash in 30 deals the same cards, so look for one that doesn't
    yield "another block hash", next(d for n in range(99) if verify.roles_of(
        d := forge(lambda d: d.update(block_hash=f"{n:064x}"))) != dealt)
    yield "commitment after the seed block", move("C", seed_block)
    yield "voting time changed later", both("C", w=9)
    yield "roster hash of another table", both("C", r="0" * 64)
    yield "second commitment", extra("C")
    yield "a birthday that hides earlier blocks", forge(lambda d: d["reveal"].update(birthday=seed_block))
    yield "prepared another game in the same wallet", extra("C", g="0badcafe")
    yield "unsigned memo", forge(lambda d: d["records"].append({**memos(d, "P")[0][0], "txid": "e" * 64, "memo": "psst"}))
    yield "false role", one("R", role=lambda m: "citizen" if m["role"] != "citizen" else "mafia")
    yield "role sent to a friend", one("R", record={"address": "usim1friend"})
    yield "role corrected after the last vote", one("R", record={"height": end, "txid": "e" * 64})
    yield "false role first, true role later", extra("R", role="detective", record={"height": starts[-1]})
    yield "ballot address outside the game wallet", one("R", b="usim1trap")
    yield "role memo with another player's key", one("R", k="0" * 32)
    yield "false night answer", one("I", answered, f=lambda m: [m["f"][0], liar(m)])
    yield "false answer corrected later", extra("I", answered, f=lambda m: [m["f"][0], liar(m)], record={"height": end})
    yield "answer shown to the mafia", one("I", answered, record={"address": other})
    yield "copy of the answer for the mafia", extra("I", answered, record={"address": other})
    yield "answer withheld until the end", one("I", answered, record={"height": end, "txid": "e" * 64}) \
        if len(starts) > 1 else one("I", answered, f=None)
    yield "answer denied", one("I", answered, f=None)
    # Two lies that a later review found: a signed "answer" for a night that never was.
    yield "false answer dressed as another phase", extra("I", answered, p="D1", f=lambda m: [m["f"][0], liar(m)])
    yield "false answer for a night nobody played", extra("I", answered, p="N9", f=lambda m: [m["f"][0], liar(m)])
    yield "answers in two transactions", one("I", answered, record={"txid": "e" * 64})
    yield "hidden survivor", both("P", a=lambda m: m["a"][1:])
    yield "phase opened before the last one closed", move("P", seed_block)
    yield "wrong winner", both("E", w=lambda m: "town" if m["w"] == "mafia" else "mafia")
    yield "wrong survivors", both("E", a=[1])
    yield "never finished", forge(lambda d: [d["records"].remove(r) for r, _ in memos(d, "E")])
    for kind in "CPE":
        yield f"{kind}: one player was told something else", one(kind, **{
            "C": {"w": 8}, "P": {"a": [1]}, "E": {"w": "draw"}}[kind])
        yield f"{kind}: one player was left out", one(kind, record={"address": "usim1nobody"})


class Rules(unittest.TestCase):
    def test_every_deal_has_the_same_cards(self):
        for n in range(200):
            self.assertEqual(sorted(rules.deal(str(n)).values()), sorted(rules.ROLES))

    def test_deal_is_fair(self):
        seats = [0] * rules.SEATS
        for n in range(6000):
            for seat, role in rules.deal(f"fair{n}").items():
                seats[seat - 1] += role == "mafia"
        for count in seats:  # expected 1000 each, standard deviation about 29
            self.assertAlmostEqual(count, 1000, delta=170)

    def test_day_tie_spares_everyone(self):
        self.assertEqual(rules.resolve_day({1, 2, 3, 4}, {1: 2, 2: 1, 3: 2, 4: 1}), 0)
        self.assertEqual(rules.resolve_day({1, 2, 3}, {1: 2}), 0)
        self.assertEqual(rules.resolve_day({1, 2, 3}, {1: 2, 3: 2}), 2)

    def test_mafia_cannot_kill_mafia(self):
        roles = {1: "mafia", 2: "mafia", 3: "citizen"}
        self.assertEqual(rules.resolve_night("s", "N1", roles, {1, 2, 3}, {1: 2, 2: 2})[0], 0)


class Ballots(unittest.TestCase):
    secrets = {n: bytes([n]) * 32 for n in range(1, 5)}
    keys = {n: ed25519.public_key(s).hex() for n, s in secrets.items()}
    game = "0badcafe"

    def ballot(self, seat, target, signer=None, height=10, txid="t", phase="D1", n=1):
        memo = protocol.ballot(self.game, phase, target, self.secrets[signer or seat], n)
        return {"txid": txid, "height": height, "dir": "in", "out": 0, "address": "x",
                "index": protocol.BALLOT_BASE + seat, "memo": memo}

    def read(self, *records, alive=(1, 2, 3)):
        return protocol.collect(records, self.game, "D1", 9, 12, set(alive), self.keys)

    def test_a_vote_can_be_changed_but_not_changed_back(self):
        first, second = self.ballot(1, 2, n=1), self.ballot(1, 3, n=2, height=11)
        replay = {**first, "height": 12, "txid": "z"}  # the host re-sends the player's old ballot
        self.assertEqual(self.read(first, second)[0], {1: 3})
        self.assertEqual(self.read(first, second, replay)[0], {1: 3})

    def test_bad_ballots_are_ignored(self):
        for name, record in {
            "bad signature": self.ballot(1, 2, signer=2),  # the host, or anybody else, signs for seat 1
            "seat is not alive": self.ballot(4, 2),
            "invalid target": self.ballot(1, 5),
            "too late": self.ballot(1, 2, height=13),
            "too early": self.ballot(1, 2, height=8),  # sent before this vote was announced
        }.items():
            with self.subTest(name):
                self.assertEqual(self.read(record), ({}, [(record["index"] - protocol.BALLOT_BASE, name)]))
        self.assertEqual(self.read(self.ballot(1, 2, phase="N1")), ({}, []))  # belongs to another phase

    def test_memos_have_one_legal_spelling(self):
        good = self.ballot(1, 2)["memo"]
        self.assertIsNotNone(protocol.parse(good))
        for bad in odd_spellings(good):
            with self.subTest(str(bad)[:60]):
                self.assertIsNone(protocol.parse(bad))

    def test_worst_case_memos_fit(self):
        address, key = "utest1" + "q" * 130, bytes(32)
        protocol.seal(key, "R", self.game, s=6, role="detective", k="a" * 32, b=address)
        protocol.seal(key, "C", self.game, c="a" * 64, r="a" * 64, h="a" * 64, b=999999999, w=999)
        protocol.seal(key, "P", self.game, p="N6", a=[1, 2, 3, 4, 5, 6], r={"p": "D5", "out": 6})


def odd_spellings(memo):
    """Memos that one JSON parser or another would accept as the same message."""
    yield from ["", "null", "[]", "7", "{", "\x00", '{"zm":2}', "[" * 5000, None, 5, memo + " ", " " + memo, memo + "\n"]
    yield memo.replace('"zm":2', '"zm":2.0')
    yield memo.replace('"zm":2', '"zm":true')
    yield memo.replace('"v":2', '"v":2.0')
    yield memo.replace('"v":2', '"v":2e0')
    yield memo.replace('"v":2', '"v":02')
    yield memo.replace('"v":2', '"v":"2"')
    yield memo.replace('"v":2', '"v":2,"v":3')
    yield memo.replace('"v":2', '"v":\u0662')
    yield memo.replace('"n":1', '"n":1,"y":NaN')
    yield memo.replace(',"x":"', ',"x":" ')
    yield memo[:-3] + memo[-3].upper() + "g" + memo[-1]


SMALL_ORDER = ["01" + "00" * 31, "ec" + "ff" * 30 + "7f", "00" * 32, "00" * 31 + "80",
               "26e8958fc2b227b045c3f489f2ef98f0d5dfac05d3c63339b13802886d53fc05",
               "c7176a703d4dd84fba3c0b760d10670f2a2053fa2c39ccc64ec7fd7792ac037a", "ff" * 32]


class Signatures(unittest.TestCase):
    def test_rfc8032_vectors(self):
        for secret, public, message, signature in [
            ("9d61b19deffd5a60ba844af492ec2cc44449c5697b326919703bac031cae7f60",
             "d75a980182b10ab7d54bfed3c964073a0ee172f3daa62325af021a68f707511a", "",
             "e5564300c360ac729086e2cc806e828a84877f1eb8e5d974d873e065224901555fb8821590a33bacc61e39701cf9b46bd25bf5f0595bbe24655141438e7a100b"),
            ("4ccd089b28ff96da9db6c346ec114e0f5b8a319f35aba624da8cf6ed4fb8a6fb",
             "3d4017c3e843895a92b70aa74d1b7ebc9c982ccf2ec4968cc0cd55f12af4660c", "72",
             "92a009a9f0d4cab8720e820b5f642540a2b27b5416503f8fb3762223ebdb69da085ac1e43e15996e458f3613d0f11d8c387b2eaeb4302aeeb00d291612bb0c00"),
        ]:
            secret, public, message, signature = map(bytes.fromhex, (secret, public, message, signature))
            self.assertEqual(ed25519.public_key(secret), public)
            self.assertEqual(ed25519.sign(secret, message), signature)
            self.assertTrue(ed25519.verify(public, message, signature))
            self.assertFalse(ed25519.verify(public, message + b"x", signature))
            self.assertFalse(ed25519.verify(public, message, signature[:-1] + b"\xff"))
            self.assertTrue(ed25519.valid_key(public))

    def test_small_order_keys_are_refused(self):
        for key in SMALL_ORDER:
            self.assertFalse(ed25519.valid_key(bytes.fromhex(key)), key)


class Zecd(unittest.TestCase):
    """The zecd adapter against canned replies, in the shapes zecd documents."""

    def wallet(self, **replies):
        wallet = ZecdWallet("http://unused", "u", "p", poll=0, timeout=1)
        wallet.calls = []

        def rpc(method, *params):
            wallet.calls.append((method, params))
            reply = replies[method]
            return reply.pop(0) if isinstance(reply, list) and reply and isinstance(reply[0], list) else reply
        wallet.rpc = rpc
        return wallet

    def entry(self, **changes):
        return {"txid": "t1", "status": "mined", "blockheight": 7, "outgoing": False, "outindex": 0,
                "diversifier_index": 1001, "address": "utest1x", "memoStr": "hi", **changes}

    def test_history_keeps_mined_memos_and_finds_plain_payments(self):
        entries = [self.entry(), self.entry(txid="t2", memoStr=None, outgoing=True),
                   self.entry(txid="t3", status="pending", blockheight=None)]
        wallet = self.wallet(z_listtransactions=[entries, entries, entries])
        self.assertEqual([(r["txid"], r["dir"], r["index"]) for r in wallet.history()], [("t1", "in", 1001)])
        self.assertEqual(wallet.mined_height("t2"), 7)

    def test_a_host_cannot_hide_a_memo_by_not_writing_text(self):
        entry = self.entry(txid="t2", outgoing=True, memo="ff00ff")
        del entry["memoStr"]
        wallet = self.wallet(z_listtransactions=[[entry]])
        hidden = wallet.history()
        self.assertEqual([r["memo"] for r in hidden], ["ff00ff"])
        data = finished_game()
        last = max(r["height"] for r in data["records"] if r["dir"] == "out")
        data["records"].append({**hidden[0], "height": last})
        self.assertEqual(failures(data)[0], "The game wallet wrote nothing but this game")

    def test_a_pending_payment_has_no_height(self):
        wallet = self.wallet(z_listtransactions=[[self.entry(txid="t3", status="pending", blockheight=None)]])
        self.assertIsNone(wallet.mined_height("t3"))

    def test_a_wallet_recognises_only_its_own_ballot_address(self):
        def missing(*_):
            raise ChainError("already generated with different receiver types")
        for info, derived, expected in (
                ({"ismine": True, "diversifier_index": 1001}, None, True),    # it has seen a ballot
                ({"ismine": False}, "utest1x", True),                        # no ballot came yet
                ({"ismine": True, "diversifier_index": 1002}, None, False),  # another seat's address
                ({"ismine": False}, "utest1y", False), ({"ismine": False}, None, False)):
            wallet = self.wallet(getaddressinfo=info)
            wallet.address = (lambda index, a=derived: a) if derived else missing
            self.assertEqual(wallet.owns("utest1x", 1001), expected)

    def test_send_is_memo_only_and_fully_shielded(self):
        done = [{"status": "success", "result": {"txid": "abc"}}]
        wallet = self.wallet(z_sendmany="op", z_getoperationstatus=[done])
        self.assertEqual(wallet.send([("utest1x", "hi")]), "abc")
        self.assertEqual(wallet.calls[0][1], (
            "ANY_ORCHARD", [{"address": "utest1x", "amount": 0, "memo": b"hi".hex()}], 1, None, "FullPrivacy"))

    def test_send_retries_only_when_change_is_confirming(self):
        short = [{"status": "failed", "error": {"message": "Insufficient funds"}}]
        done = [{"status": "success", "result": {"txid": "abc"}}]
        wallet = self.wallet(z_sendmany="op", z_getoperationstatus=[short, done])
        self.assertEqual(wallet.send([("a", "m")]), "abc")
        other = [{"status": "failed", "error": {"message": "rejected by node"}}]
        with self.assertRaises(ChainError):
            self.wallet(z_sendmany="op", z_getoperationstatus=[other]).send([("a", "m")])


class Audit(unittest.TestCase):
    def test_many_honest_games_pass(self):
        results = set()
        for n in range(24):
            data = finished_game(n)
            self.assertEqual(failures(data), [])
            results.add(memos(data, "E")[0][1]["w"])
        self.assertTrue({"mafia", "town"} <= results, results)

    def test_every_cheat_is_caught(self):
        for seed in (1, 4):  # games of different length
            data = finished_game(seed)
            for name, forged in cheats(data):
                with self.subTest(name, seed=seed):
                    self.assertNotEqual(failures(forged), [])

    def test_strangers_and_players_cannot_frame_the_host(self):
        """None of these change the result: the host did nothing wrong."""
        data = finished_game(1)
        end = max(r["height"] for r in data["records"])
        before = verify.verify(data)
        for name, record, memo in framing(data, end):
            with self.subTest(name):
                after = verify.verify({**data, "records": data["records"] + [{**record, "memo": memo, "txid": "f" * 64}]})
                self.assertEqual(before[0], after[0])
                self.assertEqual([s["acts"] for s in before[1]], [s["acts"] for s in after[1]])

    def test_audit_shows_votes_that_did_not_count(self):
        data = finished_game(1)
        victim = memos(data, "A")[0][0]
        victim["height"] += 1000
        step = verify.verify(data)[1][0]
        self.assertEqual(step["rejected"], [[victim["index"] - protocol.BALLOT_BASE, "too late"]])
        self.assertEqual(step["silent"], [victim["index"] - protocol.BALLOT_BASE])

    def test_crash_leaves_enough_to_prove_the_promise(self):
        kept = []
        data = finished_game(1, keep=lambda state: kept.append(json.loads(json.dumps(state))))
        self.assertEqual({k: v for k, v in data["reveal"].items() if k != "ufvk"}, kept[0])
        stopped = {**data, "records": [r for r in data["records"] if r["height"] <= memos(data, "P")[0][0]["height"]]}
        self.assertEqual(failures(stopped), ["N1: night answers were honest, private and on time", "The host finished the game"])

    def test_a_replaced_block_does_not_hurt_an_honest_host(self):
        class Shaky(Host):  # the newest block is replaced right after it appears
            def start(self):
                real, seen = self.chain.block_hash, []
                self.chain.block_hash = lambda n: "00" * 32 if self.chain.height() < n + 2 else real(n)
                super().start()
                self.chain.block_hash = real
        self.assertEqual(failures(finished_game(1, Shaky, settle=2)), [])
        # another block sometimes deals the same cards, so one game is not enough
        self.assertTrue(any(failures(finished_game(1, Shaky, settle=0)) for _ in range(8)))
        data = finished_game(1, settle=2)  # a role that moves two blocks still comes before the night
        self.assertGreater(memos(data, "P")[0][0]["height"], memos(data, "R")[0][0]["height"] + 2)

    def test_garbage_files_fail_politely(self):
        data = finished_game(1)
        for broken in ({}, [], None, {**data, "reveal": {}}, {**data, "records": None}, {**data, "ballots": []},
                       {**data, "records": [{}]}, {**data, "reveal": {**data["reveal"], "roster": [1] * 6}}):
            self.assertNotEqual(failures(broken), [])

    def test_viewing_key_sees_enough(self):
        """A watch-only wallet can't see the sending side of payments a wallet makes to
        itself. The audit must not depend on any (a real testnet game taught us this)."""
        data = finished_game(2)
        sent = {(r["txid"], r["out"]) for r in data["records"] if r["dir"] == "out"}
        received = {(r["txid"], r["out"]) for r in data["records"] if r["dir"] == "in"}
        self.assertEqual(sent & received, set())

    def test_host_that_drops_a_ballot_is_caught(self):
        class Crooked(Host):
            def close(self):
                honest = self.roles
                if self.phase == "N1":  # pretend the mafia never chose a victim
                    self.roles = {s: "citizen" if r == "mafia" else r for s, r in honest.items()}
                super().close()
                self.roles = honest
                return rules.winner(honest, self.alive)
        self.assertNotEqual(failures(finished_game(2, Crooked)), [])

    def test_a_ballot_address_outside_the_game_wallet_is_caught(self):
        class Trap(Host):
            def start(self):
                real, stranger = self.chain.address, self.chain.net.wallet("stranger")
                self.chain.address = lambda i: (stranger.address(i) if i == protocol.BALLOT_BASE + 3 else real(i))
                super().start()
        self.assertEqual(failures(finished_game(1, Trap))[:1],
                         ["Ballots went to the game wallet, under the players' own keys"])

    def test_players_see_only_their_own_memos(self):
        net = SimNet()
        table, alice, bob = net.wallet("host"), net.wallet("alice"), net.wallet("bob")
        table.send([(alice.address(1), "for alice")])
        net.mine()
        self.assertEqual([r["memo"] for r in alice.history()], ["for alice"])
        self.assertEqual(bob.history(), [])

    def test_a_host_with_an_unsafe_key_is_refused(self):
        """Libraries disagree about signatures of such keys, so the two audits could too."""
        data = finished_game(1)
        for record, message in memos(data, "C"):
            record["memo"] = record["memo"].replace(message["h"], SMALL_ORDER[0])
        self.assertIn("The game wallet wrote nothing but this game", failures(data))

    def test_bots_use_new_addresses_in_every_game(self):
        wallet = SimNet().wallet("players")
        self.assertEqual(len({Bot(wallet, seat, seed).address for seat in range(1, 7) for seed in ("one", "two")}), 12)

    def test_a_claim_does_not_prove_a_role(self):
        """Scripted detectives always told the truth, so one line in the chat gave two cards away."""
        true, false = 0, 0
        for n in range(24):
            heard = []
            net = SimNet()
            bots = [Bot(net.wallet(f"p{s}"), s, seed=n) for s in range(1, 7)]
            table = net.wallet("host")
            reveal = play(Host(table, [b.entry for b in bots], say=lambda e, **d: heard.append((e, d))), bots,
                        say=lambda e, **d: heard.append((e, d)))
            roles = verify.roles_of(verify.transcript(table, reveal))
            for event, d in heard:
                if event == "claim":
                    true, false = true + (roles[d["seat"]] == "mafia"), false + (roles[d["seat"]] != "mafia")
        self.assertGreater(min(true, false), 2)

    def test_a_game_stopped_before_the_seed_block_still_proves_its_promise(self):
        data = finished_game(1)
        early = [r for r in data["records"] if r["dir"] == "out" and protocol.parse(r["memo"])["t"] == "C"]
        stopped = {**data, "records": early, "ballots": [""] * 6, "block_hash": None, "unfinished": True}
        passed = {c["name"] for c in verify.verify(stopped)[0] if c["ok"]}
        self.assertIn("The secret and the roster match the commitment", passed)
        lie = {**stopped, "reveal": {**stopped["reveal"], "secret": "0" * 64}}
        self.assertIn("The secret and the roster match the commitment", failures(lie))

    def test_every_living_player_transacts_every_phase(self):
        for step in verify.verify(finished_game(3))[1]:
            self.assertEqual((step["silent"], step["rejected"]), ([], []))


def framing(data, end):
    ballot, message = next((r, m) for r, m in memos(data, "A") if m["v"] == 0)
    stranger = {**ballot, "dir": "out", "index": None, "height": end + 1}
    for n, odd in enumerate(odd_spellings(ballot["memo"])):
        yield f"odd ballot {n}", ballot, odd
    yield "ballot signed by somebody else", ballot, protocol.ballot(message["g"], message["p"], 0, b"x" * 32, 99)
    yield "replayed ballot", ballot, ballot["memo"]
    yield "host-like memo after the key is public", stranger, memos(data, "C")[0][0]["memo"]
    yield "junk after the key is public", stranger, "hello"


@unittest.skipUnless(shutil.which("node"), "node is not installed")
class Site(unittest.TestCase):
    def test_typeface_is_the_one_the_script_draws(self):
        spec = importlib.util.spec_from_file_location("font", ROOT / "tools/font.py")
        font = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(font)
        self.assertEqual((ROOT / "web/cut.ttf").read_bytes(), font.build())


class BrowserAudit(unittest.TestCase):
    def test_javascript_agrees_with_python(self):
        games = [finished_game(n) for n in range(10)]
        games += [forged for n in (1, 5) for _, forged in cheats(games[n])]
        games += [{**games[2], "records": games[2]["records"] + [{**r, "memo": m, "txid": "f" * 64}]}
                  for _, r, m in framing(games[2], 10**6)]
        rng = random.Random()
        games += [damaged(games[rng.randrange(10)], rng) for _ in range(150)]
        games += [finished_game(n, bot_class=RudeBot) for n in range(5)]
        for game in games[-5:]:
            self.assertEqual(failures(game), [], "nothing a player sends may hurt an honest host")
        games += [{}, {**games[0], "reveal": {}}, {**games[0], "ballots": []}, {**games[0], "block_hash": None},
                  {**games[0], "records": [{**r, "address": None} for r in games[0]["records"]]}]
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "games.json"
            path.write_text(json.dumps(games))
            script = ("const{verify}=require(process.argv[1]);const g=JSON.parse(require('fs')"
                      ".readFileSync(process.argv[2]));(async()=>{const o=[];for(const x of g)"
                      "{const r=await verify(x);o.push([r.checks.map(c=>[c.name,c.ok]),r.timeline])}"
                      "console.log(JSON.stringify(o))})()")
            out = subprocess.run(["node", "-e", script, str(ROOT / "web/verify.js"), str(path)],
                                 capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        for data, (checks, timeline) in zip(games, json.loads(out.stdout), strict=True):
            expected, steps = verify.verify(data)
            self.assertEqual(checks, [[c["name"], c["ok"]] for c in expected], json.dumps(data)[:3000])
            self.assertEqual(timeline, steps)

    def test_a_lie_from_another_wallet_is_exposed_by_the_players_copy(self):
        data = finished_game(1)
        record, role = memos(data, "R")[0]
        lie = dict(record)
        resign(lie, role, role="mafia" if role["role"] != "mafia" else "citizen")
        stranger = protocol.seal(b"s" * 32, "R", role["g"], **{k: role[k] for k in ("s", "role", "k", "b")})
        self.assertEqual(failures(data), [])  # the viewing key can't show what the other wallet sent
        end = memos(data, "E")[0][0]["height"]  # the host repeats its lie from the game wallet once the game is over
        data["records"].insert(0, {**lie, "height": end + 1, "txid": "e" * 64})
        self.assertEqual(failures(data), [])
        cases = [record["memo"], f" {record['memo']}\n", lie["memo"], stranger, "hello"]
        found = [verify.held(data, m) for m in cases]
        self.assertEqual(found, ["same", "same", "lie", "foreign", "foreign"])
        script = ("const{held}=require(process.argv[1]);const[d,m]=JSON.parse(require('fs').readFileSync(0,'utf8'));"
                  "Promise.all(m.map(x=>held(d,x))).then(r=>console.log(JSON.stringify(r)))")
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/verify.js")], input=json.dumps([data, cases]),
                             capture_output=True, text=True, timeout=30)
        self.assertEqual(json.loads(out.stdout), found, out.stderr)
        with contextlib.redirect_stdout(io.StringIO()):
            self.assertEqual([cli.report(data, m) for m in cases[:3]], [0, 0, 1])

    def test_javascript_refuses_the_same_keys(self):
        good = [ed25519.public_key(bytes([n]) * 32).hex() for n in range(8)]
        torsion = ed25519._unpack(bytes.fromhex(SMALL_ORDER[4]))
        mixed = [ed25519._pack(ed25519._add(ed25519._unpack(bytes.fromhex(k)), torsion)).hex() for k in good]
        keys = good + mixed + SMALL_ORDER
        script = "const{validKey}=require(process.argv[1]);console.log(JSON.stringify(JSON.parse(process.argv[2]).map(validKey)))"
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/verify.js"), json.dumps(keys)],
                             capture_output=True, text=True, timeout=60)
        self.assertEqual(json.loads(out.stdout), [True] * 8 + [False] * (len(keys) - 8))
        self.assertEqual([ed25519.valid_key(bytes.fromhex(k)) for k in keys], [True] * 8 + [False] * (len(keys) - 8))

    def test_both_audits_refuse_the_same_odd_signatures(self):
        """Python's own arithmetic accepted a signature that Node.js refused. A player could have
        sent such a ballot and made one audit accuse an honest host."""
        secret = b"\x05" * 32
        a, public = ed25519._expand(secret)[0], ed25519.public_key(secret)
        body = protocol.ballot("0badcafe", "D1", 2, secret).rsplit(',"x":"', 1)[0]
        memos = [protocol.ballot("0badcafe", "D1", 2, secret)]
        for point in SMALL_ORDER:
            s = ed25519._hash(bytes.fromhex(point), public, body.encode()) * a % ed25519.L
            memos.append(f'{body},"x":"{point}{s.to_bytes(32, "little").hex()}"}}')
        expected = [True] + [False] * len(SMALL_ORDER)
        self.assertEqual([protocol.signed(m, public.hex()) for m in memos], expected)
        script = ("const{signed}=require(process.argv[1]);Promise.all(JSON.parse(process.argv[3]).map(m=>signed(m,process.argv[2])))"
                  ".then(r=>console.log(JSON.stringify(r)))")
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/verify.js"), public.hex(), json.dumps(memos)],
                             capture_output=True, text=True, timeout=30)
        self.assertEqual(json.loads(out.stdout), expected, out.stderr)

    def test_qr_codes_are_the_ones_a_scanner_has_read(self):
        """These four codes were decoded by the macOS barcode reader on 20 December 2026. Any change must be scanned again."""
        script = ('const Q=require(process.argv[1]),c=require("crypto").createHash("sha256");for(const l of ["zcash:utest1"+"q".repeat(60)'
                  '+"?amount=0.005","zcash:x","a".repeat(100),"b".repeat(600)])c.update(Q.matrix(l).map(r=>r.map(Number).join("")).join("\\n"));'
                  'console.log(c.digest("hex"))')
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/qr.js")], capture_output=True, text=True, timeout=30)
        self.assertEqual(out.stdout.strip(), "0cdeab6e973382cc9157e4ea09cbf7d489ff3d50308728e1ab5829923e489b5e", out.stderr)

    def test_the_command_line_survives_broken_and_unfinished_files(self):
        data = finished_game(1)
        with contextlib.redirect_stdout(io.StringIO()):
            for broken in ({}, {"reveal": data["reveal"], "unfinished": True}, {**data, "records": []}, []):
                self.assertEqual(cli.report(broken, "hello"), 1)

    def test_player_page_ballots_count(self):
        script = ("const P=require(process.argv[1]);(async()=>{const k=await P.newKey();"
                  "const m=await P.ballot(k.secret,'0badcafe','D2',3,7);"
                  "console.log(JSON.stringify([k.public,m,P.link('utest1abc',m),"
                  "P.table('#g=0badcafe&p=D2&a=1,3&h='+k.public+'&n=Ada%2C%20K,%D0%90,%ZZ'),P.table('#g=0badcafe&p=D2&a=1'),P.read('{}')]))})()")
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/play.js")],
                             capture_output=True, text=True, timeout=30)
        self.assertEqual(out.returncode, 0, out.stderr)
        public, memo, link, table, bad_table, bad_card = json.loads(out.stdout)
        chain = SimNet().wallet("host")
        host = Host(chain, [{"a": chain.address(n), "k": ed25519.public_key(bytes([n]) * 32).hex()} for n in range(1, 7)])
        signed = host.sign_link(f"g=0badcafe&p=D2&a=1,3&h={host.key}&n=Ada%2C%20K,%D0%90")
        script = ("const P=require(process.argv[1]),l='#'+process.argv[2];(async()=>console.log(JSON.stringify("
                  "[await P.fromHost(l),await P.fromHost(l.replace('D2','D3')),await P.fromHost('#g=1')])))()")
        links = subprocess.run(["node", "-e", script, str(ROOT / "web/play.js"), signed], capture_output=True, text=True, timeout=30)
        self.assertEqual(json.loads(links.stdout or "0"), [True, False, False], links.stderr)
        self.assertTrue(protocol.signed(memo, public))
        self.assertEqual((protocol.parse(memo)["v"], protocol.parse(memo)["n"]), (3, 7))
        packed = link.split("memo=")[1]
        self.assertEqual(base64.urlsafe_b64decode(packed + "=" * (-len(packed) % 4)).decode(), memo)
        self.assertEqual(table, {"game": "0badcafe", "phase": "D2", "alive": [1, 3], "host": public,
                                 "names": ["Ada, K", "А", ""]})
        self.assertEqual((bad_table, bad_card), (None, None))  # a link without the host's key is no link

    def test_player_page_offers_a_choice_to_every_role(self):
        """Runs the whole page, not only its library: a night without buttons once got past every other test."""
        out = subprocess.run(["node", str(ROOT / "tests/page.js")], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        page = json.loads(out.stdout)
        seen = page["seen"]
        self.assertEqual(len(seen), 12)
        self.assertEqual(page["answers"]["host"], [["Night 1: seat 2 is the mafia."], ""])
        shown, warning = page["answers"]["stranger"]
        self.assertEqual(shown, [])
        self.assertIn("did not sign", warning)
        self.assertEqual(page["bill"], [False, "zcash:utest1" + "q" * 60 + "?amount=0.005"])
        first, role, second, answer, future, kept, lies = page["stories"]
        self.assertEqual(lies, 3)  # two contradictions and an answer for a night nobody played
        self.assertEqual([first, second, kept], ["", "", "citizen"])
        self.assertTrue("two different memos" in role and "two different memos" in answer and "has not been played" in future)
        for (first, second, role, buttons), strange in zip(page["cards"], (1, 0)):
            said = [first, second]
            self.assertIn("for another key", said.pop(strange))
            self.assertEqual((said, role, buttons), ([""], "citizen", 3))
        self.assertEqual(page["cards"][2][0], "")
        self.assertIn("started it again", page["cards"][2][1])
        before, after, answer, again, unsure, first, used = page["links"]  # a stranger's link must not turn the page against the host
        self.assertIn("not signed by the host", before)
        self.assertEqual([after, answer], ["", ""])
        self.assertIn("another host key", again)
        self.assertIn("Open the voting link", unsure)
        self.assertEqual((first, used), ("citizen", "free"))
        other_link, promise, hosts, shown, none, right, unplayed, night = page["pinned"]  # the promise names the key before any role does
        self.assertIn("another host key", other_link)  # the link is blamed, not the honest promise
        self.assertIn("This is the host's promise", promise)
        self.assertIn("did not sign", hosts)
        self.assertEqual((shown, none, right), ("", 0, 3))
        self.assertIn("later night", unplayed)
        self.assertEqual(night, [])
        unchecked, offered, *rest = page["swapped"]
        self.assertIn("Not checked yet", unchecked)
        self.assertIn("signed with another key", rest[0])
        self.assertEqual((offered, rest[1:]), (0, [3, 1, "", 3, "utest1ballot", True]))
        good, *forged, kept = page["edited"]
        self.assertEqual(good, [3, "", 1])
        for case in forged:  # names, round, players or signature changed by somebody else
            self.assertIn("did not sign this voting link", case[1])
            self.assertEqual((case[0], case[2]), (0, 1))
        self.assertEqual(kept, 1)
        same, again, other, back, lie, told = page["promises"]
        self.assertEqual((same, again, told), ("", "", 3))
        self.assertTrue("different host keys" in other and "different host keys" in back and "two different memos" in lie)
        none, forged, *rounds, voted, lies, hint, names = page["rounds"]  # without the bot's link, the memo that starts a round is enough
        self.assertEqual(none, 0)
        self.assertIn("did not sign", forged)
        first, second, old, lie = [rounds[i:i + 3] for i in range(0, 12, 3)]
        self.assertTrue(first[1].startswith("Night 1") and second[1].startswith("Day 1") and old[1:] == second[1:] == lie[1:])
        self.assertEqual((second[2], lie[0][:34]), ("2. Seat,3. Seat,4. Seat,5. Seat,Nobody", "Warning: the host signed two diffe"))
        self.assertEqual((voted, lies, hint[:7], names), ("D1", 1, "Night 2", "2. Ada,4. Dan,Nobody"))
        self.assertEqual(page["trapped"], [0, 0])  # under a warning the page offers no vote at all
        self.assertEqual(page["till"][:2], [True, True])  # the payment page shows no role, and a used key no /join
        self.assertIn("create a new one", page["till"][2])
        for case, (hint, buttons, link, role) in seen.items():
            lang, card, phase = case.split("/")
            self.assertTrue(hint and role, case)
            self.assertEqual(len(buttons), 1 if card == "citizen" and phase == "N1" else 3, case)  # two others or nobody
            self.assertTrue(link.startswith("zcash:utest1ballot?amount="), case)
            if len(buttons) > 1:
                self.assertIn("2. Ada", buttons, case)

    def test_player_page_spots_a_swapped_key_and_a_stranger(self):
        script = ("const P=require(process.argv[1]),V=require(process.argv[2]);(async()=>{"
                  "const me=await P.newKey(),host=await P.newKey(),other=await P.newKey();"
                  "const role=(k,by)=>P.seal(by.secret,'R','0badcafe',{s:1,role:'mafia',k:k.public.slice(0,32),b:'usim1x'});"
                  "const o=[];for(const m of [await role(me,host),await role(other,host),await role(me,other)])"
                  "o.push(await P.doubt(m,P.read(m),me,host.public));console.log(JSON.stringify(o))})()")
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/play.js"), str(ROOT / "web/verify.js")],
                             capture_output=True, text=True, timeout=30)
        self.assertEqual(json.loads(out.stdout or "0"), [None, "foreign", "unsigned"], out.stderr)

    def test_every_check_has_a_russian_name(self):
        names = {c["name"] for d in (finished_game(1), {}) for c in verify.verify(d)[0]}
        script = "const n=require(process.argv[1]);console.log(JSON.stringify(JSON.parse(process.argv[2]).map(x=>n(x,'ru'))))"
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/checks.js"), json.dumps(sorted(names))],
                             capture_output=True, text=True, timeout=30)
        for name in json.loads(out.stdout):
            self.assertNotRegex(name, "[A-Za-z]")

    def test_browser_reads_real_transactions_like_zecd(self):
        out = subprocess.run(["node", str(ROOT / "tests/orchard.js")], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        seen = json.loads(out.stdout)
        self.assertTrue(seen["hash"] and all(seen["ballots"]))
        self.assertFalse(any(seen["foreign"]))
        self.assertEqual(sorted(seen["same"]), [[1, True], [6, True]])  # one ballot, six roles
        self.assertEqual((seen["stranger"], set(seen["forged"])), (0, {0}))

    def test_browser_notices_servers_that_lie(self):
        out = subprocess.run(["node", str(ROOT / "tests/chain.js")], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        seen, refused = json.loads(out.stdout), "no server gave transaction ID"
        self.assertTrue(seen["ids"])  # the ids are computed from the bytes
        self.assertEqual(seen["honest"], [True, 7])
        for lie in ("hidden", "moved", "fork"):
            self.assertIs(seen[lie][0], False, lie)
        self.assertEqual(seen["changed"], [True, 7])  # the changed bytes are dropped, the other server has the real ones
        self.assertEqual([seen["swapped"], seen["oldFormat"]], [refused, refused])
        self.assertEqual((seen["gap"], seen["silent"][0]), ("the server left out blocks", None))
        self.assertEqual(seen["newFormatLie"], [True, 7])  # one server can't hide a transaction by calling it too new
        self.assertEqual(seen["newFormat"], [True, 1, 1])  # both say so: skipped, and the page says how many

    def test_a_file_cannot_claim_that_the_chain_was_read(self):
        game = json.loads((ROOT / "examples/testnet-game.json").read_text())
        game["scan"] = {"from": 1, "to": 2, "seen": 999, "found": 24, "unread": 0, "second": True}
        out = subprocess.run(["node", str(ROOT / "tests/upload.js")], input=json.dumps(game), capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        seen = json.loads(out.stdout)
        self.assertIn("This file is consistent", seen["said"])
        self.assertNotIn("Rebuilt from Zcash testnet", seen["said"])
        self.assertTrue(seen["rebuild"])

    def test_a_stranger_with_the_published_key_cannot_frame_the_host(self):
        net = SimNet()
        table, players = net.wallet("host"), net.wallet("players")
        bots = [Bot(players, s, 5) for s in range(1, rules.SEATS + 1)]
        reveal = play(Host(table, [b.entry for b in bots], say=quiet), bots, say=quiet)
        role = next(protocol.parse(r["memo"]) for r in table.history() if '"t":"R"' in r["memo"])
        table.send([(players.address(1), protocol.seal(bytes(32), "R", reveal["game"], s=role["s"], role=role["role"], k=role["k"], b=players.address(2)))])
        net.mine()  # the wallet software can't tell this memo from the host's own
        self.assertEqual(failures(verify.transcript(table, reveal)), [])

    def test_published_testnet_games_pass(self):
        shown = (ROOT / "web/real.js").read_text()  # the site must show these same games
        shown = json.loads(shown[shown.index("{"):].rstrip().rstrip(";"))
        files = {"real": "testnet-game", "live": "live-table", "ai": "ai-table", "latest": "latest-table", "lied": "crooked-host", "long": "long-game", "short": "short-game", "lied2": "crooked-host-2"}
        told = {"lied": "D1", "lied2": "D1"}
        self.assertEqual(set(shown), set(files))
        for name, file in files.items():
            with self.subTest(file):
                data = json.loads((ROOT / f"examples/{file}.json").read_text())
                self.assertEqual(data["network"], "testnet")
                self.assertEqual(shown[name], data)
                if name in told:  # these hosts lied on a real chain, and must be caught
                    self.assertIn(f"{told[name]}: the announced result matches the signed ballots", failures(data))
                else:
                    self.assertEqual(failures(data), [])

    def test_catching_a_real_host_shows_what_the_table_heard(self):
        script = """const { heard, firstLie, possible } = require(process.argv[1] + "/catch.js");
          const { verify } = require(process.argv[1] + "/verify.js"), fs = require("fs");
          (async () => {
            const out = {};
            for (const f of process.argv.slice(2)) {
              const data = JSON.parse(fs.readFileSync(f)), table = await heard(data);
              out[f] = { table, lie: firstLie(await verify(data), table),
                days: table.rounds.filter(r => r.phase[0] === "D").map(r => [r.phase, possible(r, []), possible(r, r.alive)]) };
            }
            console.log(JSON.stringify(out));
          })()"""
        files = [str(p) for p in sorted((ROOT / "examples").glob("*.json"))]
        out = subprocess.run(["node", "-e", script, str(ROOT / "web"), *files], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        for name, seen in json.loads(out.stdout).items():
            with self.subTest(name):
                data = json.loads(pathlib.Path(name).read_text())
                _, timeline = verify.verify(data)
                table, lie = seen["table"], seen["lie"]
                self.assertEqual(lie is None, not failures(data))
                for t, r in zip(timeline, table["rounds"]):
                    self.assertEqual({str(s): v for s, v in t["acts"].items()}, {s: b["vote"] for s, b in r["ballots"].items()})
                    self.assertEqual(t["phase"], r["phase"])
                    if t["phase"] == lie:  # from here on the host and the ballots tell different stories
                        self.assertNotEqual(t["out"], r["out"])
                        break
                    self.assertEqual(t["out"], r["out"])
                ballots = {r["txid"] for r in data["records"] if r["dir"] == "in"}
                self.assertTrue(all(b["txid"] in ballots for r in table["rounds"] for b in r["ballots"].values()))
                for phase, before, after in seen["days"]:
                    self.assertTrue(before)  # with no ballot seen nothing is proven
                    self.assertEqual(after, phase != lie)  # with all of them only the lie is impossible

    def test_crooked_host_lies_on_the_day_it_is_told(self):
        for day in ("D1", "D2"):
            lied = 0
            for seed in range(12):
                class Liar(CrookedHost):
                    lie = day
                data = finished_game(seed, Liar)
                bad = failures(data)  # a game may end before the day of the lie, and then it is an honest one
                self.assertEqual(bool(bad), any(f'"p":"{day}"' in r["memo"] and '"t":"P"' in r["memo"] for r in data["records"]))
                if bad:
                    lied += 1
                    said = {r["p"]: r["out"] for m in data["records"] if (d := protocol.parse(m["memo"])) and (r := d.get("r")) and "p" in r}
                    wrong = [t["phase"] for t in verify.verify(data)[1] if said.get(t["phase"]) != t["out"]]
                    self.assertEqual(wrong[0], day)
            self.assertTrue(lied)

    def test_browser_games_pass_the_python_audit(self):
        script = ("const{autoplay,CHEATS}=require(process.argv[1]);(async()=>{const o=[];"
                  "for(const c of [null,...CHEATS])for(let i=0;i<4;i++){const g=await autoplay(c);"
                  "o.push([c,g.transcript()])}console.log(JSON.stringify(o))})()")
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/engine.js")],
                             capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        for cheat, data in json.loads(out.stdout):
            with self.subTest(cheat):
                self.assertEqual(bool(failures(data)), cheat is not None)

    def test_a_human_host_can_fool_the_table_but_not_the_audit(self):
        script = """const { autoplay, twist } = require(process.argv[1]);
          const any = list => list[Math.floor(Math.random() * list.length)];
          const decide = (truth, game) => Math.random() < 0.5 ? truth : {
            ...truth,
            answer: Math.random() < 0.5,
            out: any([...game.alive].filter(s => truth.counts || game.roles[s] !== "mafia")),
          };
          (async () => {
            const games = [];
            for (let i = 0; i < 24; i++) {
              const g = await autoplay(null, null, decide);
              games.push([g.lies.length, g.caught || null, g.transcript()]);
            }
            const moves = [[[2, 3], [3, 1], [4, 1]], [[2, 3], [3, 2]], [[2, 4], [0, 1]]].map(c =>
              [2, 0, 3].map(s => twist(new Map(c), [2, 3, 4, 5, 6], s)?.moved));
            console.log(JSON.stringify({ games, moves }));
          })()"""
        out = subprocess.run(["node", "-e", script, str(ROOT / "web/engine.js")], capture_output=True, text=True, timeout=60)
        self.assertEqual(out.returncode, 0, out.stderr)
        seen = json.loads(out.stdout)
        self.assertEqual(seen["moves"], [[0, 1, 2], [0, 1, 1], [0, 2, 3]])
        for lies, caught, data in seen["games"]:
            self.assertEqual(bool(failures(data)), lies > 0)  # every lie leaves a trace, an honest host passes
            self.assertFalse(caught and not lies)
        self.assertTrue(any(lies for lies, _, _ in seen["games"]))


if __name__ == "__main__":
    unittest.main()
