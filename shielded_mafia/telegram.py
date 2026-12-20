"""Telegram is only the table talk. Roles and ballots travel through Zcash memos.

The bot announces public facts in a group and takes /join in private. It never
accepts a vote, and names the roles only after the viewing key is public.
"""
import http.client
import json
import os
import pathlib
import random
import re
import secrets
import sys
import threading
import time
import traceback
import unicodedata
import urllib.error
import urllib.parse
import urllib.request

from . import ed25519, rules, verify, wallets
from .bots import Bot
from .chain import ChainError
from .cli import play
from .host import Host
from .overpay import AiBot, Overpay
from .texts import event, phase_name, say


AI_PRICE = 0.005  # TAZ per game
IDLE = 2 * 3600  # an open table that nobody starts gives way to another group after this many seconds
EMPTY = 15 * 60  # the same for a table where nobody has sat down
TURN = 10 * 60  # how long a free table is kept for the group that was told "busy" first
GUEST = 10 * 60  # whoever opened the table decides alone for this long; after that any seated player may begin or cancel
ALONE = 12  # blocks to vote in at a table for one: nobody else needs the time
HURRY = 15  # commands a minute from one person; the rest are ignored


class Api:
    def __init__(self, token):
        self.base = f"https://api.telegram.org/bot{token}/"

    def __call__(self, method, _timeout=30, **fields):
        request = urllib.request.Request(self.base + method, json.dumps(fields).encode(),
                                         {"Content-Type": "application/json"})
        return self._read(request, method, _timeout)

    def file(self, chat, path, caption):
        mark = secrets.token_hex(16)
        parts = [f'--{mark}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
                 for k, v in (("chat_id", chat), ("caption", caption))]
        parts += [f'--{mark}\r\nContent-Disposition: form-data; name="document"; '
                  f'filename="{path.name}"\r\nContent-Type: application/json\r\n\r\n'.encode(),
                  path.read_bytes(), f"\r\n--{mark}--\r\n".encode()]
        request = urllib.request.Request(self.base + "sendDocument", b"".join(parts),
                                         {"Content-Type": f"multipart/form-data; boundary={mark}"})
        return self._read(request, "sendDocument", 60)

    @staticmethod
    def _read(request, method, timeout):
        # Never let the URL into an error message: it contains the bot token.
        try:
            with urllib.request.urlopen(request, timeout=timeout) as answer:
                return json.load(answer)["result"]
        except urllib.error.HTTPError as error:
            problem = ChainError(f"Telegram {method}: HTTP {error.code}")
            try:
                problem.wait = int(json.loads(error.read())["parameters"]["retry_after"])
            except (OSError, ValueError, KeyError, TypeError):
                problem.wait = 2 if error.code >= 500 else None  # other refusals won't change
            raise problem from None
        except (OSError, ValueError, http.client.HTTPException):
            raise ChainError(f"Telegram {method}: no connection") from None


class Table:
    """One table at a time. `new_game()` returns a fresh host wallet, `bank` plays the bots."""
    least = 1  # people needed to begin: six scripts playing each other would only keep the bot busy

    def __init__(self, api, username, bank, new_game, page, window, folder, overpay=None,
                 retire=lambda table: None, settle=0):
        self.api, self.username, self.bank, self.new_game = api, username, bank, new_game
        self.page, self.window, self.folder = page.rstrip("/"), window, pathlib.Path(folder)
        self.lock = threading.Lock()
        self.langs, self.patience, self.sells = {}, 1, (0, False)
        self.line, self.turn, self.asked, self.typed = [], 0, 0, {}  # line: {"chat", "user"}, one place a person
        self.retire, self.settle, self.overpay = retire, settle, overpay
        self.used = {p["k"] for f in self.folder.glob("game-*.json") for p in json.loads(f.read_text())["reveal"].get("roster", [])}
        # {chat: {"index": its address, "games": how many were delivered}}. Everything a group ever paid
        # to its address counts, so a second payment, an old link, a cancelled table or a restart loses nothing.
        self.ledger = self.folder / "sales.json"
        self.sales = json.loads(self.ledger.read_text()) if self.ledger.exists() else {}
        self.clear()

    def save_sales(self):
        self.folder.mkdir(exist_ok=True)
        fresh = self.ledger.with_suffix(".new")
        fresh.write_text(json.dumps(self.sales))
        fresh.replace(self.ledger)  # never half-written

    def owed(self, chat):
        """How many paid games this group is still to get, and the zatoshis left over."""
        sale = self.sales.get(str(chat))
        if not sale or self.overpay is None:
            return 0, 0
        games, rest = divmod(self.bank.received(sale["index"]), round(AI_PRICE * 10**8))
        return games - sale.get("games", 0), rest

    def account(self, chat, game, receipt, delivered):
        """Writes an AI game in the books, see `sales` in cli.py. Only a delivered one uses up a payment."""
        if delivered:
            self.sales[str(chat)]["games"] = self.sales[str(chat)].get("games", 0) + 1
            self.save_sales()
        with open(self.folder / "sales.log", "a") as log:
            log.write(json.dumps({"time": time.strftime("%Y-%m-%d %H:%M"), "game": game, "delivered": delivered, **receipt}) + "\n")

    def clear(self):
        if self.line:
            self.next_group()
        self.chat, self.players, self.running, self.link = None, [], None, None
        self.paid, self.offered, self.part, self.owner = False, False, 0, None
        self.warned = False  # "a payment may be on its way" is said once, or a bystander could hold the table with /ai
        self.dead = set()  # people whose seat is out of the running game
        self.later = False  # paid, but Overpay can't deliver today
        self.speakers, self.talk = {}, []  # only at tables with AI players, see run()

    def next_group(self):
        """Whoever was told "busy" first may open the next table, so one group can't keep the bot by reopening."""
        self.turn = self.asked = time.time() + TURN
        self.send(self.line[0]["chat"], "your_turn", minutes=TURN // 60)

    def keep_line(self):
        with self.lock:
            if self.line and not self.running:
                if self.chat is None and time.time() > self.turn:
                    self.line.pop(0)
                    if self.line:
                        self.next_group()
                elif self.chat is not None and not self.held():
                    self.give_way()

    def wait_in_line(self, chat, user):
        """One person has one place, or somebody with many groups could fill the line."""
        if all(chat != w["chat"] and user != w["user"] for w in self.line) and len(self.line) < 20:
            self.asked = self.asked if self.line else time.time()
            self.line.append({"chat": chat, "user": user})
        self.send(chat, "busy")

    def held(self):
        """Is the open table still its group's? When somebody waits for it, for a quarter of an hour at most."""
        now, limit = time.time(), IDLE if self.players and self.chat < 0 else EMPTY  # one person alone can't hold the bot for hours
        return now - self.opened < limit and not (self.line and now - max(self.opened, self.asked) > EMPTY)

    def give_way(self):
        self.send(self.chat, "gave_way")
        self.clear()

    def hurried(self, user):
        """One person typing without a pause must not slow the bot down for the others."""
        now = time.time()
        self.typed = {u: times for u, times in self.typed.items() if times[-1] > now - 60}
        times = self.typed[user] = [t for t in self.typed.get(user, []) if t > now - 60][-HURRY:] + [now]
        return len(times) > HURRY

    def send(self, chat, key, **values):
        self.text(chat, say(self.lang(chat), key, **values))

    def text(self, chat, text):
        for attempt in range(4):
            try:
                return self.api("sendMessage", chat_id=chat, text=text, link_preview_options={"is_disabled": True})
            except ChainError as error:  # losing one message must not stop a game
                print(error, file=sys.stderr)
                pause = getattr(error, "wait", 2)
                # Only the game waits for a slow chat. Commands are answered by one thread for everybody.
                if pause is None or attempt == 3 or threading.current_thread() is threading.main_thread() and (attempt or pause > 2):
                    return
                time.sleep(min(pause, 60) * self.patience)

    def lang(self, chat, user=None):
        return self.langs.get(chat) or ("ru" if (user or {}).get("language_code", "").startswith("ru") else "en")

    def on_message(self, message):
        text, chat, user = message.get("text") or "", message["chat"], message.get("from") or {}
        if "migrate_to_chat_id" in message and str(chat["id"]) in self.sales:  # the group got a new number, its payments stay
            self.sales[str(message["migrate_to_chat_id"])] = self.sales.pop(str(chat["id"]))
            self.save_sales()
        if user.get("is_bot"):
            return
        if self.running and chat["id"] == self.chat:
            # The dead keep silent, and nobody shows a signed memo: it proves a role. Only an admin bot can see and delete this.
            shown = '"zm":2' in (text or message.get("caption") or "").replace(" ", "")
            if shown or user.get("id") in self.dead and not text.startswith("/"):
                return self.forget(chat["id"], message["message_id"])
        if not text.startswith("/"):
            if chat["id"] == self.chat and user.get("id") in self.speakers:
                self.talk.append({"seat": self.speakers[user["id"]], "said": " ".join(text.split())[:200]})
            return
        words = text.split()
        command, _, addressee = words[0][1:].partition("@")
        if addressee and addressee.lower() != self.username.lower() or self.hurried(user.get("id")):
            return
        here, private = chat["id"], chat["type"] == "private"
        self.langs.setdefault(here, self.lang(here, user))
        with self.lock:
            if command in ("start", "help"):
                self.send(here, "help", page=f"{self.page}/play.html")
            elif command == "lang":
                self.langs[here] = "en" if self.langs[here] == "ru" else "ru"
                self.send(here, "help", page=f"{self.page}/play.html")
            elif command == "join":
                if private:
                    self.join(here, user, words[1:])
                else:
                    self.forget(here, message["message_id"])
                    self.send(here, "private_only")
            elif command == "link":
                ours = here == self.chat or private and any(p["id"] == user.get("id") for p in self.players)
                self.send(here, "vote", link=self.link) if self.link and ours else self.send(here, "no_link")
            elif command in ("new", "begin", "cancel", "ai"):  # in private too: a table for one, against scripts
                getattr(self, command)(here, user.get("id"))
            elif command == "status":
                if time.time() - self.sells[0] > 60:  # asking Overpay takes a request
                    self.sells = time.time(), self.overpay is not None and self.overpay.ready()
                sells = self.sells[1]
                self.send(here, "status", table=say(self.lang(here), "status_busy" if self.running or self.chat not in (None, here) else "status_free"),
                          ai=say(self.lang(here), "status_ai", price=AI_PRICE, games=max(0, self.owed(here)[0]))
                          if sells else say(self.lang(here), "ai_off"))

    def forget(self, chat, message_id):
        try:
            self.api("deleteMessage", chat_id=chat, message_id=message_id)
        except ChainError:
            pass  # the bot is not an admin here

    def stranger(self, user):
        """Anybody in a group can type a command. Only the table's own people may start or close it. The one
        who opened it goes first, or a guest could take a seat and begin before the others have sat down."""
        if user == self.owner:
            return False
        early = time.time() - self.opened < GUEST and len(self.players) < rules.SEATS
        return early or all(p["id"] != user for p in self.players)

    def new(self, chat, user=None):
        if self.running or self.chat not in (None, chat) and self.held():
            return self.wait_in_line(chat, user)
        if self.chat == chat:
            return self.send(chat, "already")
        if self.chat is not None:
            self.give_way()
        if self.line and chat != self.line[0]["chat"] and time.time() < self.turn:
            return self.wait_in_line(chat, user)
        self.line = [w for w in self.line if w["chat"] != chat and w["user"] != user]
        line, self.line = self.line, []  # nobody is called while a table opens
        self.clear()
        self.line = line
        self.chat, self.owner, self.opened = chat, user, time.time()
        self.send(chat, "opened_alone", page=f"{self.page}/play.html") if chat == user else self.send(chat, "opened", bot=self.username)
        self.check_sale()

    def cancel(self, chat, user=None):
        if self.chat == chat and not self.running:
            if self.stranger(user):
                return self.send(chat, "not_yours")
            self.clear()
            self.send(chat, "cancelled")

    def ai(self, chat, user=None):
        if self.chat != chat or self.running:
            return self.send(chat, "ai_off" if self.overpay is None else "busy" if self.running else "no_table")
        if self.paid:
            return self.send(chat, "ai_paid", games=self.owed(chat)[0])
        if self.overpay is None or not self.overpay.ready():  # never sell what we can't deliver
            return self.send(chat, "ai_off")
        if len(self.players) == rules.SEATS:
            return self.send(chat, "ai_no_seat")
        if str(chat) not in self.sales:  # an address per group tells us who paid
            self.sales[str(chat)] = {"index": 10**6 + secrets.randbelow(10**9), "games": 0}
            self.save_sales()
        self.offered = not self.warned
        address = self.bank.address(self.sales[str(chat)]["index"])
        self.send(chat, "ai_offer", price=AI_PRICE, link=f"zcash:{address}?amount={AI_PRICE}",
                  page=f"{self.page}/play.html#pay={address}&amount={AI_PRICE}")

    def check_payment(self):
        with self.lock:
            self.check_sale()

    def check_sale(self):
        if self.chat is None or self.paid or self.running:
            return
        games, rest = self.owed(self.chat)
        if games > 0:
            self.paid = True
            self.send(self.chat, "ai_paid", games=games)
        elif rest > self.part:  # somebody sent less than the price
            self.send(self.chat, "ai_part", rest=f"{rest / 10**8:.8f}".rstrip("0"), more=f"{AI_PRICE - rest / 10**8:.8f}".rstrip("0"))
        self.part = rest

    def outsider(self, user):
        """Seats are for people in the group. If Telegram won't say (the bot is no admin), let them in."""
        if self.chat > 0:  # somebody's private table
            return user != self.chat
        try:
            return (self.api("getChatMember", chat_id=self.chat, user_id=user) or {}).get("status") in ("left", "kicked")
        except ChainError:
            return False

    def join(self, chat, user, words):
        if self.chat is None or self.running:
            return self.send(chat, "no_table")
        if len(words) != 2:
            return self.send(chat, "join_usage", page=f"{self.page}/play.html")
        if self.outsider(user["id"]):
            return self.send(chat, "outsider")
        others = [p for p in self.players if p["id"] != user["id"]]  # joining again replaces the key
        if len(others) >= rules.SEATS:
            return self.send(chat, "full")
        address, key = words[0], words[1].lower()
        try:
            if not re.fullmatch(r"[0-9a-f]{64}", key) or not ed25519.valid_key(bytes.fromhex(key)):
                raise ChainError("bad key")
            receiver = self.bank.receiver(address)
        except ChainError:
            return self.send(chat, "bad_join")
        if key in self.used:  # the player's page refuses a second game with the same key
            return self.send(chat, "used_key", page=f"{self.page}/play.html")
        if any(receiver == p["a"] or key == p["k"] for p in others):
            return self.send(chat, "twice")
        name = plain_name(user.get("first_name") or "?")
        if any(p["name"] == name for p in others):  # two Claras: somebody's second account or a namesake
            name = f"{name} ({len(others) + 1})"
        again = len(others) < len(self.players)
        self.players = [*others, {"id": user["id"], "name": name, "a": receiver, "k": key}]
        self.send(chat, "joined", name=name)
        if again:
            return
        self.send(self.chat, "seated", name=name, count=len(self.players), seats=rules.SEATS)

    def begin(self, chat, user=None):
        if self.chat != chat:
            return self.send(chat, "no_table")
        if self.running:
            return self.send(chat, "busy")
        if self.stranger(user):
            return self.send(chat, "not_yours")
        if len(self.players) < self.least:
            return self.send(chat, "nobody")
        self.check_sale()
        if self.paid and not self.later and not self.overpay.ready():  # the payment waits for a day when we can deliver
            self.later = True
            return self.send(chat, "ai_later")
        if self.offered and not self.paid:  # a payment may be on its way
            self.offered, self.warned = False, True
            return self.send(chat, "ai_wait")
        self.send(chat, "starting")
        self.running = threading.Thread(target=self.run, args=(chat, list(self.players), self.paid and not self.later), daemon=True)
        self.running.start()

    def run(self, chat, people, smart=False):
        lang, table, kept, owed = self.lang(chat), None, None, smart
        smart = smart and self.overpay is not None and len(people) < rules.SEATS
        self.folder.mkdir(exist_ok=True)

        def keep(state):
            """The secret that proves the host honest must survive a crash."""
            nonlocal kept
            self.used |= {p["k"] for p in people}  # from here on the players' pages know this game
            kept = self.folder / f"open-{state['game']}.json"
            with os.fdopen(os.open(kept, os.O_WRONLY | os.O_CREAT | os.O_TRUNC, 0o600), "w") as f:
                json.dump({"chat": chat, "wallet": getattr(table, "name", None), "reveal": state}, f)

        if smart:
            self.overpay.spent, self.overpay.orders = 0, []
        try:
            table = self.new_game()
            seats = list(range(1, rules.SEATS + 1))
            random.SystemRandom().shuffle(seats)
            live = dict(zip(seats, people))
            seed = secrets.token_hex(16)  # scripted keys must not be guessable from the source
            bots = [AiBot(self.bank, s, seed, self.overpay, lang) if smart else Bot(self.bank, s, seed)
                    for s in sorted(seats) if s not in live]
            label = "ai_name" if smart else "bot_name"
            entries = {b.seat: b.entry for b in bots} | {s: {"a": p["a"], "k": p["k"]} for s, p in live.items()}
            names = {s: live[s]["name"] if s in live else say(lang, label, seat=s) for s in sorted(seats)}
            self.send(chat, "seats", list="\n".join(f"{s}. {n}" for s, n in names.items()))

            def announce(key, **data):
                if key == "opened":
                    self.dead = {p["id"] for s, p in live.items() if s not in data["alive"]}
                if key == "over":
                    self.dead = set()
                if key == "opened" and smart:  # AI players hear what living people write by day
                    self.talk = []
                    self.speakers = {live[s]["id"]: s for s in data["alive"] if s in live and data["phase"][0] == "D"}
                self.text(chat, event(lang, key, data, names))
                if key == "opened" and any(s in live for s in data["alive"]):
                    alive = ",".join(map(str, data["alive"]))
                    nicks = ",".join(urllib.parse.quote(names[s], safe="") for s in sorted(names))
                    self.link = f"{self.page}/play.html#" + host.sign_link(
                        f"g={host.game}&p={data['phase']}&a={alive}&h={host.key}&n={nicks}")
                    self.send(chat, "vote", link=self.link)
                if key == "last_call":  # in private: only that a ballot came, never what it says
                    for s in (s for s in data["sent"] + data["missing"] if s in live):
                        self.send(live[s]["id"], "ballot_in" if s in data["sent"] else "ballot_missing",
                                  phase=phase_name(lang, data["phase"]), blocks=data["blocks"], link=self.link)

            host = Host(table, [entries[s] for s in sorted(seats)], announce, delay=8,
                        window=self.window if chat < 0 else min(self.window, ALONE),
                        settle=self.settle, keep=keep)
            reveal = play(host, bots, announce, heard=lambda: recent(self.talk))
            data = {"network": "testnet", **verify.transcript(table, reveal)}
            if smart:
                data["ai"] = {"price_taz": AI_PRICE, "orders": self.overpay.orders, "cents": round(self.overpay.spent, 4),
                              "answers": sum(b.thoughts for b in bots), "scripted_instead": sum(b.fallbacks for b in bots)}
            path = self.folder / f"game-{host.game}.json"
            path.write_text(json.dumps(data, indent=1))
            checks, _ = verify.verify(data)
            bad = next((c["name"] for c in checks if not c["ok"]), None)
            if not bad:  # the game is over and its key is public, so this is no longer a secret
                self.send(chat, "roles", list="\n".join(
                    f"{s}. {names[s]}: {say(lang, 'as_' + role)}" for s, role in verify.roles_of(data).items()))
            self.send(chat, "audit_failed" if bad else "passed", name=bad, count=len(checks))
            if smart:
                self.send(chat, "receipt", **{k: v for k, v in data["ai"].items() if k != "orders"})
            self.publish(chat, path)
            kept.unlink()
            if smart:
                owed = data["ai"]["answers"] < max(1, data["ai"]["scripted_instead"])
                self.account(chat, host.game, data["ai"], not owed)
            try:
                self.retire(table)
            except ChainError as error:  # only leftover test coins are at stake
                print(error, file=sys.stderr)
        except Exception as error:  # report it and free the table, whatever went wrong
            traceback.print_exc()
            self.send(chat, "failed", error=error if isinstance(error, ChainError) else type(error).__name__)
            if kept and kept.exists():
                self.open_books(kept, table)
        finally:
            if owed:  # paid, but no AI player has played
                self.send(chat, "ai_kept")
            with self.lock:
                self.clear()

    def publish(self, chat, path):
        for attempt in range(3):
            try:
                return self.api.file(chat, path, say(self.lang(chat), "audit", page=f"{self.page}/audit.html"))
            except ChainError as error:
                print(error, file=sys.stderr)
                time.sleep(2 * self.patience)

    def open_books(self, kept, table=None):
        """A stopped game is opened too. Otherwise a host could crash its way out of an audit."""
        state = json.loads(kept.read_text())
        chat, data = state["chat"], {"network": "testnet", "reveal": state["reveal"], "unfinished": True}
        again = (wallets.ROOT / str(state["wallet"])).exists()
        try:
            name = state["wallet"]
            data["reveal"]["ufvk"] = table.viewing_key() if table else wallets.viewing_key(name)
            if table:
                data = {"network": "testnet", "unfinished": True, **verify.transcript(table, data["reveal"])}
            again = False
        except ChainError as error:  # the secret alone still proves which promise was made
            print(error, file=sys.stderr)
        path = self.folder / f"game-{state['reveal']['game']}.json"
        path.write_text(json.dumps(data, indent=1))
        self.send(chat, "stopped")
        self.publish(chat, path)
        if not again:  # the key could not be read this time: the next start tries again
            kept.unlink()

    def open_old_books(self):
        for kept in sorted(self.folder.glob("open-*.json")):
            table = None
            try:  # with the wallet's records the file can be checked up to the crash
                table = wallets.start(json.loads(kept.read_text())["wallet"])
            except (ChainError, OSError) as error:
                print(error, file=sys.stderr)
            self.open_books(kept, table)


def plain_name(name):
    """A name can't hide, turn the line around or pass for a bot or the host."""
    name = " ".join("".join(c for c in name if unicodedata.category(c)[0] != "C").split())[:32]
    if re.match(r"(bot|ai|host|бот|ии|ведущий)\b", name, re.I) or not re.search(r"\w", name):
        name = f"“{name}”"
    return name


def recent(talk, each=3):
    """The newest lines of every speaker, in order, so that nobody can drown out the others."""
    kept, count = [], {}
    for line in reversed(talk):
        count[line["seat"]] = count.get(line["seat"], 0) + 1
        if count[line["seat"]] <= each:
            kept.insert(0, line)
    return kept


def read_secret(key, path=".env"):
    token = os.environ.get(key)
    if not token and os.path.exists(path):
        for line in pathlib.Path(path).read_text().splitlines():
            name, _, value = line.partition("=")
            if name.strip() == key:
                token = value.strip().strip("\"'")
    return token or None


def serve(page, window):
    token, key = read_secret("TELEGRAM_BOT_TOKEN"), read_secret("OVERPAY_TOKEN")
    if not token:
        raise ChainError("put TELEGRAM_BOT_TOKEN=... in the .env file (get a token from @BotFather)")
    api = Api(token)
    me = api("getMe")
    bank = wallets.start(wallets.BANK)
    table = Table(api, me["username"], bank, lambda: wallets.new_game(bank), page, window, "games",
                  Overpay(key, book="games/spending.json") if key else None, lambda used: wallets.retire(used, bank), settle=2)
    table.open_old_books()
    print(f"@{me['username']} is running. Press Ctrl+C to stop.")
    offset = 0
    while True:
        try:
            for update in api("getUpdates", 70, offset=offset, timeout=10, allowed_updates=["message"]):
                offset = update["update_id"] + 1
                if "message" in update:
                    table.on_message(update["message"])
            table.check_payment()
            table.keep_line()
        except KeyboardInterrupt:
            return 0
        except Exception as error:  # a broken update or network must not take the host down mid-game
            print(type(error).__name__, error if isinstance(error, ChainError) else "", file=sys.stderr)
            time.sleep(3)
