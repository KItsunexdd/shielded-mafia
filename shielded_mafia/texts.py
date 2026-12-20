"""Every sentence people see, in English and Russian."""

EN = {
    "committed": "Game {game}: the host is locked in. Its promise, also in your wallet:\n{commit}\nThe host's key starts with {host}.\n"
                 "Block {block} will deal the roles. Nobody knows it yet. Every vote stays open for {window} blocks.\n\n"
                 "Players' keys. Is yours right? It is the start of the last word in your /join command.\n{keys}",
    "dealt": "Roles are in the players' shielded memos.",
    "night": "Night {n} is open for blocks {begin}-{end}.\nAlive: {alive}",
    "day": "Day {n} is open for blocks {begin}-{end}. Talk, then vote. No ballot counts as a vote for nobody.\nAlive: {alive}",
    "last_call": "{count} of {total} ballots are in blocks. About {blocks} blocks left.",
    "ballot_in": "{phase}: your ballot is in a block and will count.",
    "ballot_missing": "{phase}: your ballot has not arrived yet, about {blocks} blocks are left. Vote here:\n{link}",
    "ignored": "A ballot at seat {seat}'s private address was not counted: {reason}.",
    "N": "Night {n}", "D": "Day {n}",
    "seat is not alive": "this player is out", "invalid target": "nobody to vote for there",
    "bad signature": "wrong signature", "too late": "it came too late", "too early": "it came before this vote was open",
    "killed": "{who} did not wake up.",
    "nobody_killed": "Everyone woke up.",
    "voted": "{who} was voted out.",
    "nobody_voted": "Nobody was voted out.",
    "over": "{winner} wins. The host now publishes its secret and this game's viewing key.",
    "claim": "Someone claims: \"I checked {who}. Mafia.\"",
    "sent": "{count} living bots sent one shielded transaction each.",
    "mafia": "The mafia", "town": "The town", "draw": "Nobody",
    "seat": "Seat {seat}",
    "help": "Shielded Mafia: the host deals roles through Zcash memos and can't cheat unnoticed.\n\n"
            "In a group:\n/new opens a table\n/begin starts the game; bots take the empty seats\n"
            "/ai buys talking AI players for one game\n"
            "/cancel closes the table\n/link repeats the voting link\n/status: is the bot free?\n/lang switches the language\n\n"
            "To take a seat, open {page} and send me the /join command here, in private.\n\n"
            "No group? Send /new right here and play alone against scripts, on the same testnet.",
    "opened": "The table is open. To take a seat, message @{bot} in private.\n"
              "When everyone is in, send /begin. Scripted players fill the empty seats.\n"
              "House rule: never show your role memo or a screenshot of it. The host signed it, so it proves your role, and six proofs end the game. The dead keep silent; as an admin I delete what they write.",
    "opened_alone": "A table just for you and five scripted players, on Zcash testnet.\n"
                    "1. Open {page}, paste a new address from your testnet wallet and create a key.\n"
                    "2. Send me the /join command it gives you.\n3. Send /begin.",
    "already": "This table is already open.",
    "not_yours": "Only the person who opened the table can do that. After 10 minutes, or at a full table, anybody with a seat can.",
    "busy": "Another table is open. I run one at a time and will write here when it is your turn.",
    "your_turn": "The table is free. Send /new in the next {minutes} minutes and it is yours.",
    "gave_way": "Another group is waiting, so this table is closed. Send /new to get back in line.",
    "nobody": "Nobody has a seat yet. At least one person has to /join before /begin.",
    "no_table": "No table is open. Send /new in a group first.",
    "private_only": "Send /join to me in private, not here: your address should not be public.",
    "join_usage": "Open {page}, paste your testnet address and send me the command it gives you.",
    "joined": "You are in, {name}. Your role will arrive in your wallet, not in Telegram.\n"
              "After the game this address becomes public, so use a new one next time.",
    "seated": "{name} joined. Seats taken: {count} of {seats}.",
    "twice": "This address or key already has a seat.",
    "used_key": "This key has already been in a game. Open {page}, create a new key and send me the new command.",
    "full": "All seats are taken.",
    "outsider": "The open table belongs to a group you are not in.",
    "bad_join": "That is not a valid shielded testnet address and key.",
    "cancelled": "The table is closed.",
    "starting": "Preparing a new wallet for this game. It takes a minute or two.",
    "seats": "Seats:\n{list}",
    "vote": "Living players, choose here (your choice stays in your browser and wallet):\n{link}",
    "no_link": "No vote is open right now.",
    "stopped": "This game has no result. The host still opens its books, so you can check it did nothing wrong.",
    "audit": "Don't trust the host, check it. Open this file at {page}",
    "failed": "The game stopped: {error}",
    "roles": "Who was who:\n{list}",
    "as_mafia": "mafia", "as_detective": "detective", "as_citizen": "citizen",
    "passed": "Audit: all {count} checks passed.",
    "audit_failed": "Audit FAILED: {name}",
    "bot_name": "Bot {seat}",
    "ai_name": "AI {seat}",
    "speech": "{who}: {text}",
    "ai_off": "AI players are not available on this server now. Scripted ones are free.",
    "receipt": "AI players, paid {price_taz} TAZ: {answers} answers bought from Overpay for {cents} US cents. "
               "Moves scripted because the AI failed or was late: {scripted_instead}.",
    "ai_no_seat": "All seats are taken by people, so there is nothing to sell you.",
    "ai_kept": "The AI players you paid for did not play, or scripts had to make most of their moves. "
               "The payment stays valid for the next table here.",
    "ai_wait": "Nobody's payment for AI players is in a block yet. Wait until I confirm it, or send /begin again to play with scripts. "
               "A payment that comes later counts for the next table here.",
    "status": "The bot is running. {table}\n{ai}",
    "status_free": "No game is running now.",
    "status_busy": "A game is running now.",
    "status_ai": "AI players for one game: {price} TAZ, see /ai. Games already paid for here: {games}.",
    "ai_offer": "AI players argue, lie and vote for the empty seats in one game.\n"
                "Price: {price} TAZ (test coins). Pay from any Zcash testnet wallet:\n{link}\n"
                "The same as a QR code: {page}\n\n"
                "I will confirm the payment here. Send /begin after that.\n\n"
                "AI seats are run by an outside service. It sees the cards of its own seats "
                "and what living players write here by day.",
    "ai_paid": "Payment received on Zcash testnet. AI players will take the empty seats. Games paid for: {games}.",
    "ai_part": "{rest} TAZ for AI players has arrived, which is less than the price. Send {more} TAZ more to the same address.",
    "ai_later": "AI players can't be bought from Overpay just now. Your payment stays valid. Wait, or send /begin again to play with scripts.",
}

RU = {
    "committed": "Игра {game}: ведущий связан обещанием. Оно же пришло вам в кошельки:\n{commit}\nКлюч ведущего начинается с {host}.\n"
                 "Роли раздаст блок {block}, его пока не знает никто. На каждое голосование даётся {window} бл.\n\n"
                 "Ключи игроков. Твой верный? Это начало последнего слова из команды /join.\n{keys}",
    "dealt": "Роли пришли игрокам тайными сообщениями.",
    "night": "Ночь {n} открыта, блоки {begin}-{end}.\nЖивы: {alive}",
    "day": "День {n} открыт, блоки {begin}-{end}. Обсуждайте и голосуйте. Промолчать значит проголосовать за «никого».\nЖивы: {alive}",
    "last_call": "В блоках уже {count} из {total} голосов. Осталось около {blocks} блоков.",
    "ballot_in": "{phase}: твой голос в блоке, он будет засчитан.",
    "ballot_missing": "{phase}: твоего голоса ещё нет, осталось около {blocks} блоков. Проголосуй здесь:\n{link}",
    "ignored": "Голос, пришедший на тайный адрес места {seat}, не засчитан: {reason}.",
    "N": "Ночь {n}", "D": "День {n}",
    "seat is not alive": "этот игрок выбыл", "invalid target": "такого игрока за столом нет",
    "bad signature": "подпись не подходит", "too late": "пришёл слишком поздно", "too early": "пришёл до начала этого голосования",
    "killed": "{who} не просыпается.",
    "nobody_killed": "Все проснулись.",
    "voted": "Выгнали: {who}.",
    "nobody_voted": "Никого не выгнали.",
    "over": "Победа: {winner}. Ведущий публикует свой секрет и ключ просмотра этой игры.",
    "claim": "Кто-то заявляет: «{who} мафия, я проверил».",
    "sent": "Живые боты ({count}) отправили по одной защищённой транзакции.",
    "mafia": "мафия", "town": "город", "draw": "никто",
    "seat": "Место {seat}",
    "help": "Shielded Mafia: ведущий раздаёт роли через сообщения Zcash и не может сжульничать незаметно.\n\n"
            "В группе:\n/new открыть стол\n/begin начать; пустые места займут боты\n"
            "/ai купить говорящих ИИ-игроков на одну игру\n"
            "/cancel закрыть стол\n/link повторить ссылку для голосования\n/status свободен ли бот\n/lang сменить язык\n\n"
            "Чтобы сесть за стол, открой {page} и пришли команду /join сюда, в личку.\n\n"
            "Нет группы? Отправь /new прямо сюда и играй один против скриптов, в том же тестнете.",
    "opened": "Стол открыт. Чтобы сесть, напиши @{bot} в личку.\n"
              "Когда все соберутся, отправьте /begin. Пустые места займут игроки-скрипты.\n"
              "Правило стола: не показывай письмо с ролью и его скриншот. Его подписал ведущий, поэтому оно доказывает роль, а шесть доказательств заканчивают игру. Выбывшие молчат: если я админ, их сообщения удаляются.",
    "opened_alone": "Стол для тебя и пяти игроков-скриптов, в тестнете Zcash.\n"
                    "1. Открой {page}, вставь новый адрес из тестового кошелька и создай ключ.\n"
                    "2. Пришли мне команду /join, которую даст страница.\n3. Отправь /begin.",
    "already": "Стол уже открыт.",
    "not_yours": "Это может сделать только тот, кто открыл стол. Через 10 минут или при полном столе сможет любой, кто занял место.",
    "busy": "Открыт другой стол. Я веду по одному и напишу сюда, когда подойдёт ваша очередь.",
    "your_turn": "Стол свободен. Отправьте /new в ближайшие {minutes} минут, и он ваш.",
    "gave_way": "Бота ждёт другая группа, поэтому стол закрыт. Отправьте /new, чтобы снова встать в очередь.",
    "nobody": "За столом пока никого. Перед /begin хотя бы один человек должен сделать /join.",
    "no_table": "Стол не открыт. Сначала отправьте /new в группе.",
    "private_only": "Отправь /join мне в личку, а не сюда: адрес не стоит показывать всем.",
    "join_usage": "Открой {page}, вставь тестовый адрес и пришли мне команду, которую даст страница.",
    "joined": "{name}, место за тобой. Роль придёт в кошелёк, а не в Telegram.\n"
              "После игры этот адрес станет публичным, в следующий раз бери новый.",
    "seated": "{name} за столом. Занято мест: {count} из {seats}.",
    "twice": "Этот адрес или ключ уже за столом.",
    "used_key": "Этот ключ уже был в игре. Открой {page}, создай новый ключ и пришли новую команду.",
    "full": "Все места заняты.",
    "outsider": "Стол открыт в группе, где тебя нет.",
    "bad_join": "Это не похоже на защищённый тестовый адрес и ключ.",
    "cancelled": "Стол закрыт.",
    "starting": "Готовлю новый кошелёк для этой игры. Это минута или две.",
    "seats": "Места:\n{list}",
    "vote": "Живые игроки, выбирайте здесь (выбор остаётся в браузере и кошельке):\n{link}",
    "no_link": "Сейчас голосование не открыто.",
    "stopped": "У этой игры нет итога. Ведущий всё равно раскрывает записи, чтобы вы могли его проверить.",
    "audit": "Не верьте ведущему, проверьте его. Откройте этот файл на странице {page}",
    "failed": "Игра остановилась: {error}",
    "roles": "Кто кем был:\n{list}",
    "as_mafia": "мафия", "as_detective": "комиссар", "as_citizen": "мирный житель",
    "passed": "Проверка: все пункты ({count}) пройдены.",
    "audit_failed": "Проверка НЕ пройдена: {name}",
    "bot_name": "Бот {seat}",
    "ai_name": "ИИ {seat}",
    "speech": "{who}: {text}",
    "ai_off": "ИИ-игроки на этом сервере сейчас недоступны. Игроки-скрипты бесплатны.",
    "receipt": "ИИ-игроки, оплачено {price_taz} TAZ: ответов куплено у Overpay: {answers}, за {cents} цента США. "
               "Ходов по скрипту, потому что ИИ не ответил или опоздал: {scripted_instead}.",
    "ai_no_seat": "Все места заняты людьми, продавать нечего.",
    "ai_kept": "Оплаченные ИИ-игроки не сыграли, или большую часть ходов за них сделали скрипты. "
               "Оплата действует для следующего стола здесь.",
    "ai_wait": "Оплаты за ИИ-игроков в блоках ещё нет. Подожди моего подтверждения или отправь /begin ещё раз, чтобы играть со скриптами. "
               "Оплата, которая придёт позже, пойдёт на следующий стол здесь.",
    "status": "Бот работает. {table}\n{ai}",
    "status_free": "Сейчас игры нет.",
    "status_busy": "Сейчас идёт игра.",
    "status_ai": "ИИ-игроки на одну игру: {price} TAZ, команда /ai. Здесь уже оплачено игр: {games}.",
    "ai_offer": "ИИ-игроки спорят, врут и голосуют за пустые места в одной игре.\n"
                "Цена: {price} TAZ (тестовые монеты). Оплата из любого тестового кошелька Zcash:\n{link}\n"
                "То же самое QR-кодом: {page}\n\n"
                "Я напишу сюда, когда оплата придёт. Отправляйте /begin после этого.\n\n"
                "Местами ИИ управляет внешний сервис. Он видит карты своих мест "
                "и то, что живые игроки пишут здесь днём.",
    "ai_paid": "Оплата пришла в тестнете Zcash. Пустые места займут ИИ-игроки. Оплачено игр: {games}.",
    "ai_part": "За ИИ-игроков пришло {rest} TAZ, это меньше цены. Дошлите ещё {more} TAZ на тот же адрес.",
    "ai_later": "Сейчас ИИ-игроков у Overpay не купить. Оплата остаётся в силе. Подождите или отправьте /begin ещё раз, чтобы играть со скриптами.",
}

TEXTS = {"en": EN, "ru": RU}


def say(lang, key, **values):
    return TEXTS[lang][key].format(**values)


def phase_name(lang, phase):
    return say(lang, phase[0], n=phase[1:])


def event(lang, key, data, names=None):
    """Turns a Host event into text. `names` maps seats to people."""
    data = dict(data)

    def who(seat):
        label = say(lang, "seat", seat=seat)
        return f"{label} ({names[seat]})" if names else label

    if key == "opened":
        key = "night" if data["phase"][0] == "N" else "day"
        data["n"] = data["phase"][1:]
        data["alive"] = ", ".join(map(who, data["alive"])) if names else data["alive"]
    elif key == "committed":
        data["keys"] = "\n".join(f"{who(s)}: {k[:16]}" for s, k in data["keys"].items())
    elif key == "ignored":
        data["reason"] = say(lang, data["reason"])
    elif key in ("night_over", "day_over"):
        kind = "killed" if key == "night_over" else "voted"
        key = kind if data["out"] else f"nobody_{kind}"
        data["who"] = who(data["out"]) if data["out"] else None
    elif key == "last_call":
        data["count"], data["total"] = len(data["sent"]), len(data["sent"]) + len(data["missing"])
    elif key in ("claim", "speech"):
        data["who"] = who(data["seat"])
    elif key == "over":
        data["winner"] = say(lang, data["result"])
    return say(lang, key, **data)
