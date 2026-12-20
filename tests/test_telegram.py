import contextlib
import io
import json
import pathlib
import secrets
import tempfile
import threading
import unittest
from unittest import mock

from shielded_mafia import cli, ed25519, overpay, protocol, rules, telegram, texts
from shielded_mafia.chain import ChainError, SimNet
from shielded_mafia.overpay import Overpay
from shielded_mafia.telegram import AI_PRICE, Api, Table, read_secret

GROUP, ALICE = -100, {"id": 1, "first_name": "Alice", "language_code": "en"}
BOB = {"id": 2, "first_name": "Bob", "language_code": "en"}


class FakeApi:
    def __init__(self):
        self.sent, self.files, self.deleted = [], [], []

    def __call__(self, method, _timeout=30, **fields):
        if method == "sendMessage":
            self.sent.append((fields["chat_id"], fields["text"]))
        elif method == "deleteMessage":
            self.deleted.append(fields["message_id"])
        elif method == "getChatMember":
            return {"status": "left" if fields["user_id"] == 999 else "member"}

    def file(self, chat, path, caption):
        self.files.append(json.loads(path.read_text()))


class TelegramTable(unittest.TestCase):
    def setUp(self):
        self.net, self.api = SimNet(), FakeApi()
        self.bank, self.alice = self.net.wallet("bank"), self.net.wallet("alice")
        folder = tempfile.TemporaryDirectory()
        self.addCleanup(folder.cleanup)
        self.table = Table(self.api, "mafia_bot", self.bank, lambda: self.net.wallet(secrets.token_hex(4)),
                           "https://page", 3, folder.name)
        self.table.least = 0  # most tests don't need a person
        self.secret = b"\x07" * 32
        self.key = ed25519.public_key(self.secret).hex()
        self.address = self.alice.address(5)

    def write(self, text, chat=GROUP, user=ALICE, slowly=True):
        if slowly:
            self.table.typed.clear()
        self.table.on_message({"message_id": 9, "text": text, "from": user,
                               "chat": {"id": chat, "type": "private" if chat > 0 else "group"}})
        return self.api.sent[-1][1] if self.api.sent else None

    def test_full_game_with_a_live_player(self):
        self.write("/new")
        self.assertIn("You are in", self.write(f"/join {self.address} {self.key}", chat=1) and self.api.sent[-2][1])
        self.write("/begin@mafia_bot")
        self.table.running and self.table.running.join(30)
        self.assertIsNone(self.table.running)
        group = [t for c, t in self.api.sent if c == GROUP]
        self.assertTrue(any("checks passed" in t for t in group), group[-3:])
        self.assertTrue(any("play.html#g=" in t for t in group))
        link = next(t for t in group if "play.html#g=" in t)
        self.assertIn("Alice", link.partition("&n=")[2])
        roles = next(t for t in group if t.startswith("Who was who"))
        self.assertTrue("Alice: " in roles and roles.count("mafia") == 1, roles)
        self.assertEqual(len(self.api.files), 1)
        for page in ("play.html", "audit.html"):
            self.assertTrue((pathlib.Path(__file__).parent.parent / "web" / page).exists())
        cards = [protocol.parse(r["memo"]) for r in self.alice.history()]
        self.assertEqual([c["t"] for c in cards][:3], ["C", "R", "P"])  # the promise comes before the role

    def test_one_person_can_play_in_private(self):
        self.assertIn("just for you", self.write("/new", chat=1))
        self.assertIn("not in", self.write(f"/join {self.address} {self.key}", chat=2, user={**ALICE, "id": 2}))
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.write("/begin", chat=1)
        self.table.running and self.table.running.join(30)
        self.assertTrue(any("checks passed" in t for c, t in self.api.sent if c == 1))

    def test_telegram_never_carries_a_role(self):
        self.write("/new")
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.write("/begin")
        self.table.running and self.table.running.join(30)
        role = next(m for r in self.alice.history() if (m := protocol.parse(r["memo"]))["t"] == "R")
        private = " ".join(t for c, t in self.api.sent if c == 1)
        self.assertNotIn(role["role"], private)
        self.assertNotIn(role["b"], " ".join(t for _, t in self.api.sent))

    def test_last_call_tells_each_player_whether_the_ballot_arrived(self):
        self.table.window = 9
        self.write("/new")
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.table.new_game = lambda: self.voting_wallet()
        self.write("/begin")
        self.table.running and self.table.running.join(30)
        private = [t for c, t in self.api.sent if c == 1]
        self.assertTrue(any("Night 1: your ballot is in a block" in t for t in private), private)
        later = [t for t in private if "has not arrived yet" in t]
        self.assertTrue(all("play.html#g=" in t for t in later))
        self.assertFalse([t for c, t in self.api.sent if c == GROUP and "your ballot" in t])
        self.assertTrue(any("ballots are in blocks" in t for c, t in self.api.sent if c == GROUP))

    def voting_wallet(self):
        """A host wallet during whose first wait Alice votes once, in the first night."""
        wallet, voted = self.net.wallet("voted"), []
        wait = wallet.wait

        def wait_and_vote(height):
            for r in self.alice.history():
                m = protocol.parse(r["memo"])
                if m["t"] == "P" and m["p"] == "N1" and not voted:
                    card = next(d for x in self.alice.history() if (d := protocol.parse(x["memo"]))["t"] == "R")
                    voted.append(self.alice.send([(card["b"], protocol.ballot(m["g"], "N1", 0, self.secret))]))
            wait(height)
        wallet.wait = wait_and_vote
        return wallet

    def test_join_is_checked(self):
        self.assertIn("No table", self.write(f"/join {self.address} {self.key}", chat=1))
        self.write("/new")
        self.assertIn("private", self.write(f"/join {self.address} {self.key}"))
        self.assertEqual(self.api.deleted, [9])
        for bad in (f"/join nonsense {self.key}", f"/join {self.address} 00ff", f"/join {self.address} {'ff' * 32}"):
            self.assertIn("not a valid", self.write(bad, chat=1), bad)
        self.assertIn("Open", self.write("/join", chat=1))
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.assertIn("already has a seat",
                      self.write(f"/join {self.address} {self.key}", chat=2, user={**ALICE, "id": 2}))

    def test_one_table_at_a_time_and_other_bots_ignored(self):
        self.write("/new")
        self.assertIn("already open", self.write("/new"))
        self.assertIn("Another table", self.write("/new", chat=-200))
        count = len(self.api.sent)
        self.write("/new@other_bot")
        self.write("hello")
        self.assertEqual(len(self.api.sent), count)

    def test_failure_frees_the_table(self):
        def broken():
            raise ChainError("the bank is empty")
        self.table.new_game = broken
        self.write("/new")
        self.write("/begin")
        self.table.running and self.table.running.join(10)
        self.assertIn("the bank is empty", self.api.sent[-1][1])
        self.assertIn("is open", self.write("/new"))

    def test_a_crash_mid_game_still_opens_the_books(self):
        wallet = self.net.wallet("doomed")
        wallet.wait_mined = lambda txid: (_ for _ in ()).throw(ChainError("the network is gone"))
        self.table.new_game = lambda: wallet
        self.write("/new")
        self.write("/begin")
        self.table.running and self.table.running.join(10)
        published = self.api.files[-1]
        self.assertIn("no result", self.api.sent[-1][1])
        self.assertTrue(published["unfinished"])
        told = " ".join(t for _, t in self.api.sent)
        reveal = published["reveal"]  # enough to check the promise the group saw before the deal
        promise = next(m for r in published["records"] if (m := protocol.parse(r["memo"])) and m["t"] == "C")
        self.assertIn(promise["c"], told)
        self.assertEqual(promise["c"], rules.commitment(
            reveal["secret"], rules.roster_hash(reveal["roster"]), promise["h"], promise["b"], promise["w"]))
        self.assertEqual(list(self.table.folder.glob("open-*.json")), [])

    def test_books_of_a_killed_host_open_at_the_next_start(self):
        kept = self.table.folder / "open-0badcafe.json"
        kept.write_text(json.dumps({"chat": GROUP, "wallet": "game-that-is-gone", "reveal": {"game": "0badcafe", "secret": "s"}}))
        self.table.open_old_books()
        self.assertEqual(self.api.files[-1]["reveal"]["secret"], "s")
        self.assertFalse(kept.exists())

    def test_books_wait_for_a_wallet_that_does_not_answer_yet(self):
        kept = self.table.folder / "open-0badcafe.json"
        kept.write_text(json.dumps({"chat": GROUP, "wallet": "", "reveal": {"game": "0badcafe", "secret": "s"}}))
        with mock.patch.object(telegram.wallets, "ROOT", self.table.folder), \
                mock.patch.object(telegram.wallets, "viewing_key", side_effect=ChainError("locked")):
            self.table.open_old_books()
            self.assertTrue(kept.exists())  # the secret is out, the viewing key still has to follow
        with mock.patch.object(telegram.wallets, "viewing_key", return_value="uviewtest1x"):
            self.table.open_old_books()
        self.assertEqual(self.api.files[-1]["reveal"]["ufvk"], "uviewtest1x")
        self.assertFalse(kept.exists())

    def test_a_bystander_cannot_start_or_close_a_table(self):
        bob = {"id": 5, "first_name": "Bob", "language_code": "en"}
        self.write("/new")
        for command in ("/begin", "/cancel"):
            self.assertIn("Only the person who opened", self.write(command, user=bob))
        self.assertIsNone(self.table.running)
        self.write(f"/join {self.address} {self.key}", chat=5, user=bob)
        self.assertIn("Only the person who opened", self.write("/begin", user=bob), "the others are still sitting down")
        self.table.opened -= telegram.GUEST + 1  # with a seat it is Bob's table too, if Alice went away
        self.assertIn("closed", self.write("/cancel", user=bob))

    def test_only_people_from_the_group_get_a_seat(self):
        self.write("/new")
        mallory = {"id": 999, "first_name": "Mallory", "language_code": "en"}
        self.assertIn("a group you are not in", self.write(f"/join {self.address} {self.key}", chat=999, user=mallory))
        self.assertEqual(self.table.players, [])

    def test_a_key_plays_one_game_only(self):
        self.write("/new")
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.write("/begin")
        self.table.running and self.table.running.join(30)
        self.write("/new")
        self.assertIn("create a new key", self.write(f"/join {self.alice.address(6)} {self.key}", chat=1))
        restarted = Table(self.api, "mafia_bot", self.bank, None, "https://page", 3, self.table.folder)
        self.assertIn(self.key, restarted.used)

    def test_state_file_is_private_and_removed_after_a_good_game(self):
        seen, real = [], self.api.file
        def spy(chat, path, caption):
            seen.extend(oct(p.stat().st_mode & 0o777) for p in self.table.folder.glob("open-*.json"))
            real(chat, path, caption)
        self.api.file = spy
        self.write("/new")
        self.write("/begin")
        self.table.running and self.table.running.join(30)
        self.assertEqual(seen, ["0o600"])
        self.assertEqual(list(self.table.folder.glob("open-*.json")), [])

    def test_joining_again_replaces_the_key(self):
        other = ed25519.public_key(b"\x08" * 32).hex()
        self.write("/new")
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.assertIn("You are in", self.write(f"/join {self.alice.address(6)} {other}", chat=1))
        self.assertEqual([p["k"] for p in self.table.players], [other])

    def test_link_command(self):
        self.assertIn("No vote", self.write("/link"))
        self.table.link = "https://page/play.html#g=0badcafe"
        self.assertIn("No vote", self.write("/link", chat=-200), "the link names the players: not for other groups")
        self.table.players = [{"id": 1, "name": "Bob", "a": "x", "k": "y"}]
        self.assertIn("No vote", self.write("/link", chat=-200), "not even when a player asks there")
        self.table.chat = GROUP
        self.assertIn("0badcafe", self.write("/link"))

    def test_messages_are_sent_again_when_telegram_asks_to_wait(self):
        fails, self.table.patience = [3, None], 0
        real = self.api.__class__.__call__
        def flaky(method, _timeout=30, **fields):
            if fails:
                error = ChainError("HTTP 429")
                error.wait = fails.pop(0)
                raise error
            return real(self.api, method, _timeout, **fields)
        self.table.api = flaky
        game = threading.Thread(target=self.table.text, args=(GROUP, "first"))
        game.start()   # a game waits 3, then gets a refusal that waiting can't fix
        game.join(5)
        self.assertEqual((self.api.sent, fails), ([], []))
        fails += [30, 30]
        self.table.text(GROUP, "an answer to a command")  # a slow chat must not stop the bot for the others
        self.assertEqual((self.api.sent, fails.pop()), ([], 30))
        fails.append(1)
        self.table.text(GROUP, "second")
        self.assertEqual(self.api.sent, [(GROUP, "second")])

    def test_one_person_cannot_flood_the_bot(self):
        for _ in range(telegram.HURRY + 20):
            self.write("/help", chat=-200, slowly=False)
        self.assertEqual(len(self.api.sent), telegram.HURRY)
        self.assertIn("The table is open", self.write("/new", user={"id": 2, "first_name": "Bob"}, slowly=False))

    def test_a_game_needs_a_person(self):
        del self.table.least
        self.write("/new")
        self.assertIn("Nobody has a seat", self.write("/begin"))
        self.assertIsNone(self.table.running)

    def test_the_group_that_waited_is_next(self):
        self.write("/new")
        self.assertIn("your turn", self.write("/new", chat=-200, user=BOB))
        self.write("/cancel")
        self.assertEqual(self.api.sent[-2][0], -200, "it is called when the table is free")
        self.assertIn("The table is free", self.api.sent[-2][1])
        self.assertIn("your turn", self.write("/new"), "closing and opening again doesn't jump the line")
        self.assertIn("The table is open", self.write("/new", chat=-200, user=BOB))
        self.table.opened -= telegram.EMPTY + 1
        self.table.keep_line()  # -200 went away: the first group is called in its turn
        self.assertEqual(self.api.sent[-1][0], GROUP)
        self.table.turn = 0
        self.table.keep_line()
        self.assertIn("The table is open", self.write("/new", chat=-300), "nobody came, so anybody may")

    def test_one_person_cannot_fill_the_line(self):
        self.write("/new")
        for n in range(30):  # a bot in thirty groups of the same person
            self.write("/new", chat=-1000 - n, user={"id": 66})
        self.write("/new", chat=-200, user=BOB)
        self.assertEqual([w["chat"] for w in self.table.line], [-1000, -200])

    def test_a_table_with_people_gives_way_when_somebody_waits(self):
        self.write("/new")
        self.table.players = [{"id": 1, "name": "Alice", "a": "x", "k": "y"}]
        self.table.opened -= telegram.IDLE / 2
        self.table.keep_line()
        self.assertEqual(self.table.chat, GROUP, "nobody waits, so there is no hurry")
        self.assertIn("your turn", self.write("/new", chat=-200, user=BOB))
        self.table.keep_line()
        self.assertEqual(self.table.chat, GROUP, "it still has a quarter of an hour")
        self.table.asked -= telegram.EMPTY + 1
        self.table.keep_line()
        self.assertIsNone(self.table.chat)
        self.assertEqual([c for c, _ in self.api.sent[-2:]], [GROUP, -200])
        self.assertIn("The table is open", self.write("/new", chat=-200, user=BOB))

    def test_the_dead_and_shown_cards_are_silenced(self):
        self.write("/new")
        self.table.running, self.table.dead = threading.current_thread(), {2}
        def said(text, user):
            before = len(self.api.deleted)
            self.write(text, user=user)
            return len(self.api.deleted) > before
        self.assertTrue(said("it was seat 3", BOB))
        self.assertFalse(said("I think seat 3", ALICE))
        self.assertTrue(said('look: { "zm" : 2,"t":"R"', ALICE), "a signed role proves too much")
        self.table.clear()
        self.assertFalse(said("good game", BOB))

    def test_names_cannot_pass_for_bots(self):
        self.assertEqual(telegram.plain_name("\u202eBob\n\x07"), "Bob")
        for name in ("Bot 3", "бот 2", "Host", "\u200b", "..."):
            self.assertTrue(telegram.plain_name(name).startswith("“"), name)

    def test_token_never_reaches_errors(self):
        api = Api("SECRET")
        api.base = "http://127.0.0.1:1/botSECRET/"
        with self.assertRaises(ChainError) as caught:
            api("getMe")
        self.assertNotIn("SECRET", str(caught.exception))

    def test_token_file(self):
        with tempfile.TemporaryDirectory() as folder:
            path = pathlib.Path(folder) / "env"
            path.write_text("OTHER=1\nTELEGRAM_BOT_TOKEN = '12:ab'\n")
            self.assertEqual(read_secret("TELEGRAM_BOT_TOKEN", path), "12:ab")
            path.write_text("OTHER=1\n")
            self.assertIsNone(read_secret("TELEGRAM_BOT_TOKEN", path))


class FakeMind:
    def __init__(self, answer):
        self.answer, self.prompts, self.credit, self.orders = answer, [], True, []

    def ready(self):
        return self.credit

    def think(self, prompt):
        self.prompts.append(prompt)
        if isinstance(self.answer, Exception):
            raise self.answer
        seats = json.loads(prompt.split("Living seats: ")[1].split(". Phase")[0])
        me = int(prompt.split("You are seat ")[1].split(".")[0])
        return self.answer.replace("SEAT", str(next(s for s in seats if s != me)))


class AiTable(TelegramTable):
    """Every ordinary table test must also pass on a server that sells AI players."""

    def setUp(self):
        super().setUp()
        self.mind = self.table.overpay = FakeMind('Sure! {"vote": SEAT, "say": "I  trust\\nnobody."}')

    def buy(self, amount=AI_PRICE):
        self.write("/new")
        link = self.write("/ai").split("zcash:")[1].split("?")[0]
        payer = self.net.wallet("payer")
        payer.pay([{"address": link, "amount": f"{amount:.8f}"}])
        self.table.check_payment()
        self.assertFalse(self.table.paid, "an unmined payment must not count")
        self.net.mine()
        self.table.check_payment()

    def play(self):
        self.write("/begin")
        self.table.running and self.table.running.join(30)
        return [t for c, t in self.api.sent if c == GROUP]

    def test_paid_ai_players_talk_and_the_game_passes_the_audit(self):
        self.buy()
        self.assertTrue(self.table.paid)
        group = self.play()
        self.assertTrue(any("checks passed" in t for t in group), group[-3:])
        self.assertTrue(any(t.endswith("I trust nobody.") for t in group))
        self.assertEqual(self.api.files[-1]["ai"]["answers"], len(self.mind.prompts))
        self.assertTrue(any("answers bought from Overpay" in t for t in group))
        self.assertFalse(self.write("/new") and self.table.paid, "one payment buys one game")

    def test_ai_players_hear_what_living_people_write_by_day(self):
        self.write("/new")
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.table.paid, heard, real = True, [], self.table.text

        def chatter(chat, text):
            real(chat, text)
            if text.startswith(("Day 1 is open", "Night 1 is open")):
                for user in (ALICE, {**ALICE, "id": 77}):
                    self.write(f"{text[:5]} talk of {user['id']}\nover here", user=user)
                heard.append(self.table.talk[:])
        self.table.text = chatter
        self.play()
        seat = next(m["s"] for r in self.alice.history() if (m := protocol.parse(r["memo"]))["t"] == "R")
        prompts = " ".join(self.mind.prompts)
        self.assertEqual(heard[0], [], "nobody is recorded at night")
        if heard[1]:  # Alice may have died in the first night
            self.assertEqual(heard[1], [{"seat": seat, "said": "Day 1 talk of 1 over here"}])
            self.assertIn("Day 1 talk of 1", prompts)
        self.assertNotIn("talk of 77", prompts)
        self.assertEqual((self.table.talk, self.table.speakers), ([], {}))

    def test_nobody_can_shout_down_the_others(self):
        talk = [{"seat": 1, "said": "seat 3 lies"}] + [{"seat": 2, "said": str(n)} for n in range(12)]
        self.assertEqual([x["said"] for x in telegram.recent(talk)], ["seat 3 lies", "9", "10", "11"])

    def test_ai_seats_answer_at_the_same_moment_every_night(self):
        self.table.window, sent, real = 12, [], self.table.text

        def clock(chat, text):
            real(chat, text)
            if text.startswith("Night") and " open " in text:
                sent.append([int(text.split("blocks ")[1].split("-")[0])])
            elif "living bots sent" in text and len(sent[-1]) == 1:
                sent[-1].append(self.net.tip)
        self.table.text = clock
        self.buy()
        self.play()
        self.assertEqual({later - opened for opened, later in sent}, {12 // 2})  # whatever cards the AI holds

    def test_a_sale_survives_a_cancelled_table_and_a_restart(self):
        self.buy()
        self.write("/cancel")
        self.table.check_payment()
        self.assertIn("No table", self.write("/ai"))
        again = Table(self.api, "mafia_bot", self.bank, self.table.new_game, "https://page", 3, self.table.folder, self.mind)
        again.least = 0
        again.new(-555, 1)
        self.assertFalse(again.paid, "the sale belongs to the group that paid")
        again.clear()
        again.new(GROUP, 1)
        self.assertTrue(again.paid)
        self.table = again
        self.play()
        self.assertTrue(self.mind.prompts)
        again.new(GROUP, 1)
        self.assertFalse(again.paid, "one payment buys one game")

    def pay_again(self, amount):
        self.net.wallet("payer").pay([{"address": self.bank.address(self.table.sales[str(GROUP)]["index"]), "amount": f"{amount:.8f}"}])
        self.net.mine()

    def test_a_second_payment_and_an_old_link_buy_another_game(self):
        self.buy(2 * AI_PRICE)
        self.play()
        self.write("/new")
        self.assertTrue(self.table.paid, "two people paid, so two games are owed")
        self.play()
        self.write("/new")
        self.assertFalse(self.table.paid)
        self.write("/cancel")
        self.pay_again(AI_PRICE)  # somebody found the old message
        self.write("/new")
        self.assertTrue(self.table.paid)
        self.assertTrue(all(json.loads(x)["delivered"] for x in (self.table.folder / "sales.log").read_text().splitlines()))
        self.assertEqual(len((self.table.folder / "sales.log").read_text().splitlines()), 2)
        with contextlib.redirect_stdout(io.StringIO()) as out:
            cli.sales(self.table.folder / "sales.log")
        self.assertIn("2 games sold: 0.01 TAZ in", out.getvalue())

    def test_begin_waits_for_a_payment_on_its_way(self):
        self.write("/new")
        self.write("/ai")
        self.assertIn("send /begin again", self.write("/begin"))
        self.assertIsNone(self.table.running)
        self.pay_again(AI_PRICE)
        self.table.check_payment()
        self.play()
        self.assertTrue(self.mind.prompts)

    def test_mostly_scripted_moves_are_not_a_delivery(self):
        real, count = self.mind.think, iter(range(1000))
        self.mind.think = lambda prompt: real(prompt) if next(count) == 0 else real.__self__.missing()
        self.buy()
        self.assertIn("stays valid", self.play()[-1])
        self.write("/new")
        self.assertTrue(self.table.paid)

    def test_a_part_payment_is_announced_and_can_be_completed(self):
        self.buy(AI_PRICE / 2)
        self.assertIn("0.0025 TAZ", self.api.sent[-1][1])
        said = len(self.api.sent)
        self.table.check_payment()
        self.assertEqual(len(self.api.sent), said, "said once")
        self.pay_again(AI_PRICE / 2)
        self.table.check_payment()
        self.assertTrue(self.table.paid)

    def test_a_paid_game_waits_until_overpay_can_deliver(self):
        self.buy()
        self.mind.credit = False
        self.assertIn("stays valid", self.write("/begin"))
        self.assertIsNone(self.table.running)
        self.play()  # they choose scripts for now
        self.assertEqual(self.mind.prompts, [])
        self.mind.credit = True
        self.write("/new")
        self.assertTrue(self.table.paid)

    def test_a_group_that_gets_a_new_number_keeps_its_payment(self):
        self.buy()
        self.write("/cancel")
        self.table.on_message({"chat": {"id": GROUP, "type": "group"}, "message_id": 1, "migrate_to_chat_id": -1007})
        self.write("/new", chat=-1007)
        self.assertTrue(self.table.paid)

    def test_a_late_ai_seat_plays_a_script_and_the_game_goes_on(self):
        self.mind.think = lambda prompt: [self.net.mine() for _ in range(3)] and "too late"
        self.buy()
        self.assertTrue(any("checks passed" in t for t in self.play()))

    def test_a_paid_table_plays_on_without_an_overpay_key(self):
        self.buy()
        self.write("/cancel")
        self.table.overpay = None
        self.write("/new")
        self.assertFalse(self.table.paid)
        self.assertTrue(any("checks passed" in t for t in self.play()))
        self.assertIsNone(self.table.running)
        self.table.overpay = self.mind
        self.write("/new")
        self.assertTrue(self.table.paid, "the payment waits for the key")

    def test_nothing_is_sold_that_cannot_be_delivered(self):
        self.write("/new")
        self.mind.credit = False
        self.assertIn("not available", self.write("/ai"))
        self.mind.credit, self.table.players = True, [{"id": n, "name": "x", "a": str(n), "k": str(n)} for n in range(6)]
        self.assertIn("All seats are taken", self.write("/ai"))
        self.assertEqual(self.table.sales, {})

    def test_one_person_alone_cannot_hold_the_bot_for_hours(self):
        self.write("/new", chat=1)
        self.write(f"/join {self.address} {self.key}", chat=1)
        self.assertIn("Another table", self.write("/new"))
        self.table.opened -= telegram.EMPTY
        self.assertIn("The table is open", self.write("/new"))

    def test_a_forgotten_table_gives_way(self):
        self.write("/new")
        self.assertIn("Another table", self.write("/new", chat=-200))
        self.table.opened -= telegram.EMPTY
        self.table.players = [{"id": 1, "name": "Bob", "a": "x", "k": "y"}]
        self.assertIn("Another table", self.write("/new", chat=-200), "somebody sits there")
        self.table.opened -= telegram.IDLE
        self.assertIn("The table is open", self.write("/new", chat=-200))

    def test_underpayment_buys_nothing(self):
        self.buy(AI_PRICE / 2)
        self.assertFalse(self.table.paid)
        self.write("/begin")  # asks once whether to wait for a payment
        self.play()
        self.assertEqual(self.mind.prompts, [])

    def test_ai_prompt_holds_only_its_own_card(self):
        self.buy()
        self.play()
        for prompt in self.mind.prompts:
            self.assertEqual(prompt.count("Your role is"), 1)
            self.assertNotIn("usim1", prompt)

    def test_mafia_ai_cannot_confess_by_day(self):
        bot = telegram.AiBot(self.bank, 1, "seed", self.mind)
        bot.card = {"role": "mafia"}
        self.assertIn("Your role is mafia", bot.prompt("N1", {1, 2, 3}))
        self.assertIn("Your role is citizen", bot.prompt("D1", {1, 2, 3}))
        self.assertNotIn("is mafia.", bot.prompt("D1", {1, 2, 3}))

    def test_ai_cannot_be_made_to_post_links(self):
        said = overpay.parse('{"vote": 2, "say": "Vote 2 https://evil.io/x t.me/x @admin evil.io/pay now"}', {2})
        self.assertEqual(said, (2, "Vote 2 now"))

    def test_broken_ai_falls_back_to_scripts(self):
        for answer in (ChainError("down"), "no json", '{"vote": 99}', '{"vote": "1"}', "[]", '{"vote": true}'):
            with self.subTest(str(answer)):
                self.mind.answer = answer
                self.buy()
                said = self.play()
                self.assertTrue(any("checks passed" in t for t in said[-3:]))
                self.assertIn("stays valid", said[-1])  # no AI has played, so the group keeps its payment
                self.table.sales.clear()


class OverpayApi(unittest.TestCase):
    def test_order_is_placed_once_with_a_cap_and_then_polled(self):
        overpay, calls = Overpay("SECRET", poll=0), []
        answers = [{"id": "o1"}, {"fulfillment_status": "pending"},
                   {"fulfillment_status": "delivered", "delivered_content": '{"description": "hi"}'}]
        overpay._call = lambda path, body=None: calls.append((path, body)) or answers.pop(0)
        self.assertEqual(overpay.think("p"), "hi")
        self.assertEqual([c[0] for c in calls], ["/orders", "/orders/o1", "/orders/o1"])
        self.assertEqual(calls[0][1]["authorization_cents"], 5)
        self.assertEqual(overpay.orders, ["o1"])

    def test_a_game_cannot_cost_more_than_its_budget(self):
        overpay, orders, price = Overpay("SECRET", poll=0), [], 0.04

        def call(path, body=None):
            if body:
                orders.append(body)
                return {"id": "o"}
            return {"fulfillment_status": "delivered", "delivered_content": {"description": "hi"}, "captured_cents": price}
        overpay._call = call
        for _ in range(30):
            overpay.think("p")
        self.assertAlmostEqual(overpay.spent, 1.2)
        for price in (None, -50, "0", 900):  # a missing or odd price counts as the full cap
            before = overpay.spent
            overpay.think("p")
            self.assertAlmostEqual(overpay.spent, before + 5)
        price, count = None, len(orders)
        with self.assertRaises(ChainError):
            for _ in range(100):
                overpay.think("p")
        self.assertLessEqual(overpay.spent, 100)
        self.assertEqual(len(orders) - count, 15)


    def test_a_day_has_a_budget_too(self):
        overpay = Overpay("SECRET", poll=0)
        overpay._call = lambda path, body=None: [{"balance_cents": 4999}] if path == "/merchant_credits" else {"id": "o"} if body \
            else {"fulfillment_status": "delivered", "delivered_content": {"description": "hi"}}
        self.assertTrue(overpay.ready())
        for _ in range(5):
            overpay.spent = 0  # a new game
            for _ in range(20):
                overpay.think("p")
        overpay.spent = 0
        self.assertFalse(overpay.ready())
        self.assertRaises(ChainError, overpay.think, "p")

    def test_a_restart_does_not_reset_the_day(self):
        with tempfile.TemporaryDirectory() as folder:
            Overpay("SECRET", book=folder + "/b.json")._day(450)
            yesterday = Overpay("SECRET")
            yesterday.today = ("2026-01-01", 5)
            self.assertEqual(yesterday._day(-5), 0)  # an order from before midnight adds no budget to the new day
            self.assertEqual(Overpay("SECRET", book=folder + "/b.json")._day(), 450)

    def test_an_answer_of_the_wrong_shape_is_an_ordinary_failure(self):
        for body in (b'{"data": null}', b'{"data": "x"}', b"[]", b"oops"):
            with mock.patch("urllib.request.urlopen", return_value=contextlib.closing(io.BytesIO(body))):
                self.assertRaises(ChainError, Overpay("SECRET")._call, "/orders/o")


class Texts(unittest.TestCase):
    def test_both_languages_have_the_same_texts(self):
        import string
        fields = lambda s: {x[1] for x in string.Formatter().parse(s) if x[1]}
        self.assertEqual({k: fields(v) for k, v in texts.EN.items()}, {k: fields(v) for k, v in texts.RU.items()})


if __name__ == "__main__":
    unittest.main()
