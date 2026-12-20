"use strict";
const T = {
  en: {
    other: "Русский",
    otherShort: "RU",
    soundOn: "Sound: on",
    soundOff: "Sound: off",
    friends: "Playing for real, on Zcash testnet? Open the player page.",
    navReal: "Catch a real host",
    judge: "Judge a real game",
    navShort: "Real game",
    title: "Mafia where the host is a suspect too.",
    lead: "Play Mafia against five bots. Then judge the host: did it deal and count honestly? It is bound to a secret before the cards are dealt, so a lie can be proven afterwards.",
    start: "Take a seat",
    crooked: "Face a crooked host",
    be: "Be the crooked host",
    card: "Your card:",
    cards: { any: "Any", detective: "Detective", mafia: "Mafia" },
    practice:
      "Practice table: the network is simulated in your browser. The signatures and the audit are real. Takes about two minutes.",
    score: "Games: {games}. Won: {won}. Right about the host: {right}.",
    how1: "The host locks in",
    how1text: "Before any roles exist, the host publishes a hash of its secret. A future block decides the deal.",
    how2: "Memos stay sealed",
    how2text: "Your role and your vote travel as encrypted Zcash memos. Outsiders see only that something was sent.",
    how3: "Everything opens",
    how3text:
      "After the game the host publishes its secret and one viewing key. Anyone can replay every move. If it refuses, nothing is proven, but everybody sees the refusal.",
    logTitle: "At the table",
    chainTitle: "What outsiders see",
    chainText:
      "Every envelope is one shielded transaction: no sender, no amount, no memo. Here the network is simulated, on Zcash it is real.",
    names: ["Ada", "Boris", "Clara", "Dan", "Emir", "Farid"],
    me: "You",
    meToo: "you",
    votedMe: "The table has spoken. You are out.",
    next2: "To the table",
    you: "you",
    block: "block {n}",
    locked: "I promise to play fair. My promise is in block {block}: {hash}…",
    dealt: "Roles are dealt. Open yours and keep it to yourself.",
    memoTitle: "A sealed memo for you",
    openMemo: "Open my memo",
    role: { mafia: "You are the mafia", detective: "You are the detective", citizen: "You are a citizen" },
    roleText: {
      mafia: "Remove one player each night. By day, blend in and don't get voted out.",
      detective: "Check one player each night. Use what you learn.",
      citizen: "You have no special power. Listen, doubt and vote.",
    },
    rules:
      "Six players: one mafia, one detective, four citizens. The town wins when the mafia is out. The mafia wins when only two are left.",
    go: "Start the night",
    mafia: "mafia",
    detective: "detective",
    citizen: "citizen",
    stage: { P: "The promise", N: "Night {n}", D: "Day {n}", B: "The books", end: "Open books" },
    sleep: "Everyone, close your eyes.",
    wake: "Somebody here is lying.",
    night: "Night {n}. Everyone, close your eyes.",
    day: "Day {n}. Somebody here is lying.",
    act: {
      mafia: "Pick your victim.",
      detective: "Pick whom to check.",
      citizen:
        "Who is the mafia? Seal your guess. It stays hidden until the end. Everybody sends a ballot at night, so nobody can tell who is killing.",
    },
    blank: "No idea, send a blank",
    sealing: "Ballots are sealed and on their way…",
    victim: "The night took {who}.",
    noVictim: "Everyone woke up.",
    voted: "The table has spoken. {who} is out.",
    noVote: "Nobody leaves today.",
    answerBad: "{who} is the mafia.",
    answerGood: "{who} is not the mafia.",
    noteBad: "Only you know: {who} is the mafia.",
    noteGood: "Only you know: {who} is not the mafia.",
    answerTitle: "A sealed answer for you",
    goesOn: "The game goes on, so {who} was not the mafia.",
    goesOnMe: "The game goes on without you.",
    claimBad: "Day {n}: “{who} is the mafia”",
    claimBadMe: "Day {n}: “you are the mafia”",
    claimGood: "Day {n}: “{who} is clean”",
    claimGoodMe: "Day {n}: “you are clean”",
    checkedBad: "I checked {who}. Mafia.",
    checkedGood: "I checked {who}. Not mafia.",
    suspects: "I suspect {who}.",
    trusts: "I trust {who}.",
    whyAccused: "{who} accuses me for nothing.",
    whyAccusedMe: "You accuse me for nothing.",
    whyChecked: "I believe {who}.",
    whyAgree: "{who} has a point.",
    whyAgreeMe: "You have a point.",
    whyVote: "That vote didn't add up.",
    whyWrong: "They were wrong about {who}.",
    silent: "I have nothing to say.",
    denies: "That's a lie. I'm clean.",
    speak: "Your turn to speak.",
    sSuspect: "I suspect…",
    sTrust: "I trust…",
    sBad: "I checked, mafia…",
    sGood: "I checked, clean…",
    bluff: "You are not the detective, so “I checked” is a bluff. Bluffing is allowed.",
    sNothing: "Stay silent",
    about: "{what} Pick a player.",
    back: "Back",
    vote: "Vote somebody out.",
    nobody: "Nobody",
    votedFor: "I voted for {who}.",
    votedNone: "I voted for nobody.",
    mine: "your vote: {who}",
    mineNone: "your vote: nobody",
    counts: "The host counted: {counts}.",
    compare:
      "Do both columns agree? One vote in the wrong row: the mafia lied about its vote. Two or more: the host lied about the count. Accuse it only for that: other lies come up at the end.",
    target: "Against",
    byHost: "The host counted",
    byVoices: "The players say",
    sayVote: "Say whom you voted for. You may lie, but the table compares.",
    truth: "The truth: {who}",
    accuse: "The host is lying. Open the books!",
    accused: "The host must open the books. The table plays on to the end…",
    next: "Next night",
    finish: "See how it ended",
    dead: "You are out. Watch the rest, or jump to the end.",
    watch: "Keep watching",
    skip: "Jump to the end",
    out: "out",
    townWins: "The town wins.",
    mafiaWins: "The mafia wins.",
    drawWins: "Nobody wins.",
    youWon: "You won.",
    youLost: "You lost.",
    ask: "The books are open. What did the host do?",
    askText: "Everything you need is below. The audit checks the same things.",
    proofPromise: "1. The promise",
    proofVotes: "2. The votes",
    proofAnswers: "3. Your night answers",
    noAnswers: "Only the detective gets answers.",
    told: "Night {n}: the host told you {who} is the mafia. The card says: {card}.",
    toldNot: "Night {n}: the host told you {who} is not the mafia. The card says: {card}.",
    dayN: "Day {n}",
    promised: "Promised in block {block}",
    opened: "Hash of the secret it opens now",
    fair: "Nothing, it was honest",
    guess: { role: "It swapped the deal", vote: "It faked a vote", check: "It lied to the detective" },
    checking: "Opening the game with its viewing key…",
    rightFair: "Right. An honest host.",
    halfCheat: "It cheated, but not like that.",
    hunchYes: "Night {n}: you sealed {who}. You were right.",
    hunchNo: "Night {n}: you sealed {who}. A {card}.",
    hunches: "Your sealed hunches, opened with everything else:",
    rightCheat: "Caught. The host cheated.",
    caughtOn: "Caught on day {n}. The host cheated.",
    falseAlarm: "False alarm. The host was honest.",
    falseText: "You broke up an honest game, so it counts as lost.",
    wrongFair: "No, the host was honest.",
    wrongCheat: "Fooled. The host cheated.",
    fairText: "All {n} checks passed. Every announcement matches the sealed memos.",
    trick: {
      role: "Its promise dealt the mafia card to {real}. When the block was known, the host swapped its secret until the card moved to {said}.",
      vote: "The signed ballots gave a different result: {real}. The host announced {said} instead.",
      voteNone: "The signed ballots removed nobody. The host announced {said} anyway.",
      check: "The host lied to the detective about {about}. The sealed answer doesn't match the cards.",
    },
    clue: "How you could have known: ",
    clueRole: "the two hashes were different.",
    clueVote:
      "on day {n} the host's count contradicted {k} spoken votes. One liar is the mafia, more than one is the host.",
    clueBad: "what you were told about {about} didn't match the card.",
    clueHidden: "you couldn't, this time. Only the audit sees such a lie.",
    clueFair: "every count, answer and hash matched.",
    passed: "Checks passed: {n}",
    again: "Play again",
    file: "Save this game file",
    mineAudit: "Replay this game in the audit",
    real: "Catch a real host on Zcash testnet",
    crook: {
      intro: "You are the host",
      deal: "{who} is the mafia and has paid you to win. You see every card and every sealed vote.",
      rules:
        "At night you can lie to the detective or name another victim. By day you can move votes. One missing vote looks like the mafia's lie. After a second one the table opens your books.",
      start: "Start the night",
      night: "The mafia sealed: {who}.",
      asked: "The detective asked about {who}. The truth: {card}.",
      noAsk: "The detective is out, so nobody asks.",
      lied: "You will answer: {card}.",
      will: "You will announce: {who} is out.",
      lie: "Lie to the detective",
      unlie: "Answer the truth",
      victim: "Name another victim",
      whom: "Who is out instead?",
      announce: "Announce it",
      innocent: "not the mafia",
      votes: "The signed votes, for your eyes only. What do you announce?",
      signed: "Signed votes",
      truth: "The truth: {who}",
      truthNone: "The truth: nobody",
      moved: "{who}, moving {k}",
      movedNone: "Nobody, moving {k}",
      free: "Move one vote and the table will blame the mafia. Move two and it will blame you.",
      warned: "The table still remembers one odd vote. One more and it opens your books.",
      blamed: "One vote doesn't add up. The table blames the mafia, this time.",
      caught: "Two votes don't add up. The table demands your books!",
      fine: "Every vote adds up.",
      on: "Go on",
      open: "Open the books",
      won: "You fooled the table. You didn't fool the chain.",
      cleanWon: "The mafia won, and you never lied.",
      lost: "The mafia lost. No money for you.",
      cleanLost: "The mafia lost, but your books are clean.",
      found: "Day {n}: the table caught you.",
      why: "You signed every memo, the players signed every vote, and your promise was in a block before the deal. One viewing key shows all of it.",
      whyClean: "All {n} checks passed. An honest host has nothing to fear from open books.",
      lies: "Your lies: {n}",
      failed: "What the audit found: {k} of {n} checks failed",
      record: "Fewest lies in a game you won: {n}",
      chain: "The audit replays the game from the signed memos, so one lie breaks later checks too.",
      again: "Host again",
      player: "Take a seat instead",
      did: {
        vote: "Day {n}. The votes said: {real}. You announced: {said}.",
        victim: "Night {n}. The mafia sealed: {real}. You announced: {said}.",
        check: "Night {n}. You lied to the detective about {about}.",
      },
    },
    noKeys: "This browser can't make Ed25519 keys. Please use a current version of Chrome, Firefox or Safari.",
    broken: "Something went wrong. Please start a new game.",
  },
  ru: {
    other: "English",
    otherShort: "EN",
    soundOn: "Звук: вкл.",
    soundOff: "Звук: выкл.",
    friends: "Играешь по-настоящему, в тестнете Zcash? Открой страницу игрока.",
    navReal: "Поймать настоящего ведущего",
    judge: "Судить настоящую партию",
    navShort: "Из тестнета",
    title: "Мафия, где ведущий тоже под подозрением.",
    lead: "Сыграй в мафию против пяти ботов. Потом суди ведущего: честно ли он сдал карты и посчитал голоса? Ещё до раздачи он связан своим секретом, поэтому обман можно доказать.",
    start: "Сесть за стол",
    crooked: "Сыграть против жулика",
    be: "Стать нечестным ведущим",
    card: "Твоя карта:",
    cards: { any: "Любая", detective: "Комиссар", mafia: "Мафия" },
    practice:
      "Учебный стол: сеть имитируется в твоём браузере. Подписи и проверка настоящие. Партия длится около двух минут.",
    score: "Игр: {games}. Побед: {won}. Ведущий угадан: {right}.",
    how1: "Ведущий связан обещанием",
    how1text: "Ролей ещё нет, а ведущий уже публикует хеш своего секрета. Раздачу решит будущий блок.",
    how2: "Письма запечатаны",
    how2text:
      "Роль и голос идут зашифрованными сообщениями Zcash. Посторонний видит только, что кто-то что-то отправил.",
    how3: "Всё раскрывается",
    how3text:
      "После игры ведущий публикует секрет и ключ просмотра. Любой может повторить каждый ход. Если откажется, доказательств не будет, но отказ увидят все.",
    logTitle: "За столом",
    chainTitle: "Что видят посторонние",
    chainText:
      "Каждый конверт это одна защищённая транзакция: ни отправителя, ни суммы, ни сообщения. Здесь сеть имитируется, в Zcash она настоящая.",
    names: ["Ада", "Борис", "Клара", "Дан", "Эмир", "Фарид"],
    me: "Ты",
    meToo: "ты",
    votedMe: "Стол решил. Ты выбываешь.",
    suspectsMe: "Подозреваю тебя.",
    votedForMe: "Голос против тебя.",
    next2: "К столу",
    you: "это ты",
    block: "блок {n}",
    locked: "Обещаю играть честно. Моё обещание в блоке {block}: {hash}…",
    dealt: "Роли розданы. Открой свою и никому не показывай.",
    memoTitle: "Запечатанное письмо для тебя",
    openMemo: "Открыть письмо",
    role: { mafia: "Ты мафия", detective: "Ты комиссар", citizen: "Ты мирный житель" },
    roleText: {
      mafia: "Каждую ночь убирай одного игрока. Днём не выдай себя.",
      detective: "Каждую ночь проверяй одного игрока. Используй то, что узнаешь.",
      citizen: "Особой силы нет. Слушай, сомневайся, голосуй.",
    },
    rules:
      "Игроков шесть: одна мафия, один комиссар, четверо мирных. Город побеждает, когда мафия выбыла. Мафия побеждает, когда осталось двое.",
    go: "Начать ночь",
    mafia: "мафия",
    detective: "комиссар",
    citizen: "мирный",
    stage: { P: "Обещание", N: "Ночь {n}", D: "День {n}", B: "Открытые книги", end: "Открытые книги" },
    sleep: "Все закрывают глаза.",
    wake: "Кто-то за столом врёт.",
    night: "Ночь {n}. Все закрывают глаза.",
    day: "День {n}. Кто-то за столом врёт.",
    act: {
      mafia: "Выбери жертву.",
      detective: "Выбери, кого проверить.",
      citizen:
        "Запечатай догадку: кто мафия? До раскрытия её никто из игроков не прочитает. Ночью голос отправляет каждый, чтобы посторонние не вычислили мафию.",
    },
    blank: "Не знаю, отправить пустой",
    sealing: "Голоса запечатаны и летят в сеть…",
    victim: "Жертва ночи: {who}.",
    noVictim: "Все проснулись.",
    voted: "Стол решил. Выбывает {who}.",
    noVote: "Сегодня никто не выбывает.",
    answerBad: "{who}: это мафия.",
    answerGood: "{who}: это не мафия.",
    noteBad: "Знаешь только ты: {who} мафия.",
    noteGood: "Знаешь только ты: {who} не мафия.",
    answerTitle: "Запечатанный ответ для тебя",
    goesOn: "Игра продолжается, значит, {who} не мафия.",
    goesOnMe: "Игра продолжается без тебя.",
    claimBad: "День {n}: «{who} мафия»",
    claimBadMe: "День {n}: «ты мафия»",
    claimGood: "День {n}: «{who} не мафия»",
    claimGoodMe: "День {n}: «ты не мафия»",
    checkedBad: "Моя проверка: {who} мафия.",
    checkedGood: "Моя проверка: {who} не мафия.",
    suspects: "Подозреваю: {who}.",
    trusts: "Верю: {who}.",
    trustsMe: "Верю тебе.",
    whyAccused: "Обвинение против меня ложное.",
    whyChecked: "Верю, что {who} говорит правду.",
    whyCheckedMe: "Верю тебе.",
    whyAgree: "{who} дело говорит.",
    whyAgreeMe: "Ты дело говоришь.",
    whyVote: "Голоса не сошлись.",
    whyWrong: "Обвинение было ложным, {who} не мафия.",
    whyWrongMe: "Обвинение против тебя было ложным.",
    silent: "Мне нечего сказать.",
    denies: "Это ложь. Я не мафия.",
    speak: "Твоё слово.",
    sSuspect: "Подозреваю…",
    sTrust: "Верю…",
    sBad: "Моя проверка: мафия…",
    sGood: "Моя проверка: не мафия…",
    bluff: "Ты не комиссар, так что «моя проверка» будет блефом. Блефовать можно.",
    sNothing: "Промолчать",
    about: "{what} Выбери игрока.",
    back: "Назад",
    vote: "Кого выгнать?",
    nobody: "Никого",
    votedFor: "Голос против: {who}.",
    votedNone: "Голос: никого.",
    mine: "твой голос: {who}",
    mineNone: "твой голос: никто",
    counts: "Ведущий насчитал: {counts}.",
    compare:
      "Столбцы сходятся? Один голос не в той строке: мафия соврала о своём голосе. Два или больше: ведущий соврал о счёте. Обвиняй только в этом, про другую ложь спросят в конце.",
    target: "Против",
    byHost: "Насчитал ведущий",
    byVoices: "Говорят игроки",
    sayVote: "Скажи, за кого твой голос. Врать можно, но стол всё сравнит.",
    truth: "Правда: {who}",
    accuse: "Ведущий врёт. Открыть книги!",
    accused: "Ведущий обязан открыть книги. Стол доигрывает до конца…",
    next: "Следующая ночь",
    finish: "Узнать итог",
    dead: "Ты вне игры. Досмотри или перейди к концу.",
    watch: "Смотреть дальше",
    skip: "Сразу к концу",
    out: "вне игры",
    townWins: "Победил город.",
    mafiaWins: "Победила мафия.",
    drawWins: "Ничья.",
    youWon: "Победа твоя.",
    youLost: "Это поражение.",
    ask: "Книги открыты. Что сделал ведущий?",
    askText: "Всё нужное ниже. Проверка смотрит на то же самое.",
    proofPromise: "1. Обещание",
    proofVotes: "2. Голоса",
    proofAnswers: "3. Ночные ответы тебе",
    noAnswers: "Ответы получает только комиссар.",
    told: "Ночь {n}: ведущий ответил, что {who} мафия. На карте: {card}.",
    toldNot: "Ночь {n}: ведущий ответил, что {who} не мафия. На карте: {card}.",
    dayN: "День {n}",
    promised: "Обещано в блоке {block}",
    opened: "Хеш секрета, который открыт сейчас",
    fair: "Ничего, он честен",
    guess: { role: "Подменил раздачу", vote: "Подделал голоса", check: "Соврал комиссару" },
    checking: "Открываю игру ключом просмотра…",
    rightFair: "Верно. Ведущий честен.",
    halfCheat: "Жульничал, но иначе.",
    hunchYes: "Ночь {n}: твоя догадка {who}. Верно.",
    hunchNo: "Ночь {n}: твоя догадка {who}. На карте: {card}.",
    hunches: "Твои запечатанные догадки, открытые вместе со всем остальным:",
    rightCheat: "Есть! Ведущий жульничал.",
    caughtOn: "Пойман в день {n}. Ведущий жульничал.",
    falseAlarm: "Ложная тревога. Ведущий честен.",
    falseText: "Честная игра сорвана, поэтому это поражение.",
    wrongFair: "Нет, ведущий был честен.",
    wrongCheat: "Обман удался. Ведущий жульничал.",
    fairText: "Все проверки пройдены: {n}. Каждое объявление совпало с запечатанными письмами.",
    trick: {
      role: "Чья карта мафии по обещанию: {real}. Узнав блок, ведущий менял секрет, пока карта не перешла к другому. Теперь мафия: {said}.",
      vote: "Подписанные голоса дали другой итог: {real}. Ведущий объявил: {said}.",
      voteNone: "По подписанным голосам не выбывает никто. Ведущий всё равно объявил: {said}.",
      check: "Ведущий соврал комиссару. Проверка: {about}, и ответ не совпадает с картой.",
    },
    clue: "Как это можно было понять: ",
    clueRole: "два хеша не совпали.",
    clueVote:
      "в день {n} счёт ведущего разошёлся со словами игроков, голосов: {k}. Один лжец это мафия, больше одного это ведущий.",
    clueBad: "ответ про игрока ({about}) не совпал с картой.",
    clueHidden: "в этот раз никак. Такую ложь видит только проверка.",
    clueFair: "все голоса, ответы и хеши сошлись.",
    passed: "Пройдено проверок: {n}",
    again: "Сыграть ещё",
    file: "Сохранить файл игры",
    mineAudit: "Разобрать эту партию на странице проверки",
    real: "Поймать настоящего ведущего в тестнете Zcash",
    crook: {
      intro: "Ты ведущий",
      deal: "Мафия здесь {who}, и она заплатила тебе за победу. Ты видишь все карты и все запечатанные голоса.",
      rules:
        "Ночью можно соврать комиссару или назвать другую жертву. Днём можно подменить голоса. Один пропавший голос спишут на ложь мафии. После второго стол откроет твои книги.",
      start: "Начать ночь",
      night: "Мафия запечатала: {who}.",
      asked: "Комиссар проверяет: {who}. На самом деле: {card}.",
      noAsk: "Комиссар вне игры, спрашивать некому.",
      lied: "Твой ответ: {card}.",
      will: "Ты объявишь, что вне игры: {who}.",
      lie: "Соврать комиссару",
      unlie: "Ответить правду",
      victim: "Назвать другую жертву",
      whom: "Кто выбывает вместо этого?",
      announce: "Объявить",
      innocent: "не мафия",
      votes: "Подписанные голоса видишь только ты. Что объявишь?",
      signed: "Подписанные голоса",
      truth: "Правда: {who}",
      truthNone: "Правда: никто",
      moved: "{who}, подмена: {k}",
      movedNone: "Никто, подмена: {k}",
      free: "Подменишь один голос, и стол обвинит мафию. Подменишь два, и обвинит тебя.",
      warned: "Стол помнит один странный голос. Ещё один, и он откроет твои книги.",
      blamed: "Один голос не сходится. На этот раз стол винит мафию.",
      caught: "Голоса не сходятся. Стол требует открыть книги!",
      fine: "Все голоса сошлись.",
      on: "Дальше",
      open: "Открыть книги",
      won: "Стол ты обманул. Блокчейн нет.",
      cleanWon: "Мафия победила, а ты ни разу не соврал.",
      lost: "Мафия проиграла. Денег не будет.",
      cleanLost: "Мафия проиграла, зато твои книги чисты.",
      found: "День {n}: стол тебя поймал.",
      why: "Каждое сообщение подписано тобой, каждый голос подписан игроком, а обещание попало в блок до раздачи. Один ключ просмотра показывает всё.",
      whyClean: "Пройдены все проверки: {n}. Честному ведущему открытые книги не страшны.",
      lies: "Сколько раз ты соврал: {n}",
      failed: "Что нашла проверка: провалено {k} из {n}",
      record: "Меньше всего лжи в выигранной партии: {n}",
      chain: "Проверка переигрывает партию по подписанным сообщениям, поэтому одна ложь ломает и следующие пункты.",
      again: "Вести ещё раз",
      player: "Сесть за стол игроком",
      did: {
        vote: "День {n}. По голосам: {real}. Ты объявил: {said}.",
        victim: "Ночь {n}. Мафия запечатала: {real}. Ты объявил: {said}.",
        check: "Ночь {n}. Комиссару соврали про карту: {about}.",
      },
    },
    noKeys: "Этот браузер не умеет создавать ключи Ed25519. Открой страницу в свежем Chrome, Firefox или Safari.",
    broken: "Что-то сломалось. Начни новую игру.",
  },
};

const $ = id => document.getElementById(id);
const store = {
  get(k, d) {
    try {
      return JSON.parse(localStorage.getItem("sm-" + k)) ?? d;
    } catch {
      return d;
    }
  },
  set(k, v) {
    try {
      localStorage.setItem("sm-" + k, JSON.stringify(v));
    } catch {
      /* private mode */
    }
  },
};
let lang =
  new URLSearchParams(location.search).get("lang") ||
  store.get("lang", navigator.language.startsWith("ru") ? "ru" : "en");
if (!T[lang]) lang = "en";
if (new URLSearchParams(location.search).has("lang")) store.set("lang", lang); // the next page speaks it too
const t = (key, v = {}) => {
  // "{who} is out" reads wrong about yourself, so some lines have a "you" version.
  if (v.who === T[lang].me) {
    key = T[lang][key + "Me"] ? key + "Me" : key;
    v = { ...v, who: T[lang].meToo };
  }
  return key
    .split(".")
    .reduce((o, k) => o[k], T[lang])
    .replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
};
const el = (tag, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  return e;
};

// ---- sound ----
let audio = null,
  sound = store.get("sound", false);
function tone(freqs, length = 0.25, type = "sine") {
  if (!sound) return;
  audio ??= new AudioContext();
  freqs.forEach((f, i) => {
    const o = audio.createOscillator(),
      g = audio.createGain(),
      at = audio.currentTime + i * 0.11;
    o.type = type;
    o.frequency.value = f;
    g.gain.setValueAtTime(0, at);
    g.gain.linearRampToValueAtTime(0.09, at + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(audio.destination);
    o.start(at);
    o.stop(at + length + 0.05);
  });
}

// ---- state and drawing ----
let g,
  table,
  me,
  names,
  look,
  pickable,
  fast,
  run = 0,
  logs,
  hostSays,
  acting,
  accused,
  mismatch,
  days,
  hunches,
  told,
  sealed,
  today,
  stages = [],
  shownBlocks = 0,
  hosting = false, // the human is the host and has no seat
  caught = 0; // the day the table caught a human host
let planned = false,
  wanted = "any"; // the card the player asked for on the first screen
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const quick = new URLSearchParams(location.search).has("quick"); // for tests and recording
async function wait(ms) {
  const mine = run;
  await new Promise(r => setTimeout(r, quick ? 0 : fast ? 60 : calm ? ms * 0.6 : ms));
  if (mine !== run) throw new Error("restarted");
}
const name = s => (s ? (s === me ? T[lang].me : T[lang].names[names[s]]) : T[lang].nobody);
const middle = s => (!s ? T[lang].nobody.toLowerCase() : s === me ? T[lang].meToo : name(s));
const fill = v =>
  Object.fromEntries(
    Object.entries(v || {}).map(([k, x]) => [
      k,
      x?.seat !== undefined ? name(x.seat) : x?.counts ? x.counts.map(([s, n]) => `${middle(s)} ${n}`).join(", ") : x,
    ]),
  );
const who = seat => ({ seat });

// the drawings are static strings from faces.js, never outside text
const picture = (html, cls = "") => {
  const e = el("span", "", cls);
  e.innerHTML = html;
  return e;
};
const stageName = x => t("stage." + x[0], { n: x.slice(1) });
function drawSteps() {
  const now = stages.at(-1);
  $("phase").textContent = now ? stageName(now) : "";
  $("steps").replaceChildren(
    ...[...stages, ...(now === "B" ? [] : ["end"])].map(x => {
      const li = el("li", x === "end" ? t("stage.end") : stageName(x), x[0]);
      if (x === now) li.setAttribute("aria-current", "step");
      return li;
    }),
  );
}
function stage(x) {
  stages.push(x);
  drawSteps();
  $("act").style.minHeight = "";
  if (!quick) scrollTo({ top: 0, behavior: calm ? "auto" : "smooth" });
}
function say(key, v) {
  hostSays = [key, v];
  $("says").textContent = t(key, fill(v));
  $("hostface").classList.add("talking");
  clearTimeout(say.timer);
  say.timer = setTimeout(() => $("hostface").classList.remove("talking"), 900);
}
function log(speaker, key, v, big) {
  logs.push({ speaker, lines: [[key, v]], big });
  drawLog();
}
function drawLog() {
  $("log").replaceChildren(
    ...logs.map(l => {
      const li = el("li", "", l.big ? "big" : "");
      if (l.speaker) li.append(picture(mini(names[l.speaker])), el("b", name(l.speaker) + ": "));
      li.append(l.lines.map(([k, v]) => t(k, fill(v))).join(" "));
      return li;
    }),
  );
  $("log").scrollTop = $("log").scrollHeight;
}
function drawChain() {
  const blocks = g.traffic.slice(-9);
  $("chain").replaceChildren(
    ...blocks.map(b => {
      const li = el("li", "", b.height > shownBlocks ? "new" : "");
      const pile = picture(ENVELOPE.repeat(Math.min(b.count, 7)), "pile");
      li.append(el("b", t("block", { n: b.height })), pile, el("small", "×" + b.count));
      return li;
    }),
  );
  shownBlocks = Math.max(shownBlocks, ...blocks.map(b => b.height));
  $("chain").scrollLeft = $("chain").scrollWidth;
}
// A sealed ballot leaves the seat and flies into the next block.
function post(s) {
  const from = $("seats").children[s - 1],
    to = $("chain").getBoundingClientRect();
  if (calm || quick || fast || !from?.animate || theRoom?.send(s - 1)) return;
  const a = from.getBoundingClientRect(),
    letter = picture(ENVELOPE, "letter"),
    x = a.left + a.width / 2 - 22,
    y = a.top + a.height * 0.6;
  document.body.append(letter);
  letter.style.left = x + "px";
  letter.style.top = y + "px";
  const dx = Math.min(to.right - 80, to.left + $("chain").children.length * 132 + 40) - x,
    dy = Math.min(to.top + 30, innerHeight + 30) - y;
  letter.animate(
    [
      { transform: "translate(0, 0) scale(0.6)" },
      { transform: "translate(0, -34px) rotate(-8deg) scale(1.25)", offset: 0.3 },
      { transform: `translate(${dx}px, ${dy}px) rotate(6deg) scale(0.75)` },
    ],
    { duration: 680, easing: "ease-in-out" },
  ).onfinish = () => letter.remove();
}
function drawSeats(choose) {
  if (choose !== undefined) pickable = choose;
  $("seats").replaceChildren(
    ...Object.keys(names)
      .map(Number)
      .map(s => {
        const b = el("button", "", "seat"),
          n = look[s] || {},
          gone = !g.alive.has(s),
          talk = el("span", "", "talkbox"),
          plate = el("span", "", "plate"),
          notes = el("span", "", "notes");
        if (n.lines?.length) {
          const bubble = el("span", "", "bubble");
          for (const [key, v, cls] of n.lines)
            (cls ? notes : bubble).append(el(cls ? "small" : "span", t(key, fill(v)), cls || ""));
          if (bubble.childNodes.length) talk.append(bubble);
        }
        b.dataset.n = names[s];
        plate.append(el("b", name(s)));
        if (s === me) {
          b.classList.add("me");
          if (n.known) notes.append(el("small", t(n.known), "role-" + n.known));
        }
        if (hosting && !stages.includes("B")) notes.append(el("small", t(g.roles[s]), "role-" + g.roles[s]));
        if (gone) {
          b.classList.add("out");
          notes.prepend(el("small", t("out")));
        }
        if (n.talk) b.classList.add("talking");
        for (const [key, v] of n.claims || [])
          if (!n.lines?.some(([k]) => k.startsWith("checked"))) notes.append(el("small", t(key, fill(v)), "claim"));
        b.append(talk, picture(gone && !stages.includes("B") ? CHAIR : face(names[s]), "figure"), plate, notes);
        const open = pickable && pickable.seats.includes(s);
        b.disabled = !open;
        if (open) {
          b.classList.add("open");
          b.onclick = () => {
            const done = pickable.done;
            drawSeats(null);
            done(s);
          };
        }
        return b;
      }),
  );
}
function actions(build, again) {
  // `again`: only redrawn, for example in the other language
  acting = build;
  // an emptied panel keeps its height, or the page gets shorter and jumps under the player
  $("act").style.minHeight = build ? "" : $("act").offsetHeight + "px";
  $("act").replaceChildren(...(build ? build() : []));
  if (build && !again) $("act").scrollIntoView({ block: "nearest", behavior: calm || quick ? "auto" : "smooth" });
}
const button = (key, fn, main) => {
  const b = el("button", t(key), main ? "main" : "");
  b.onclick = fn;
  return b;
};
const row = (...items) => {
  const r = el("div", "", "row");
  r.append(...items);
  return r;
};
const press = (key, title) =>
  new Promise(done =>
    actions(() => [
      ...(title ? [el("p", t(title))] : []),
      row(
        button(
          key,
          () => {
            actions(null);
            done();
          },
          true,
        ),
      ),
    ]),
  );
const choose = (title, seats, extra) =>
  new Promise(done => {
    const finish = v => {
      actions(null);
      drawSeats(null);
      done(v);
    };
    actions(() => [el("p", title()), row(...(extra ? [button(extra[0], () => finish(extra[1]))] : []))]);
    drawSeats({ seats, done: finish });
  });

async function showMemo() {
  const role = g.roles[me],
    text = g.records.find(r => r.address === g.roster[me - 1].a && ShieldedMafia.parse(r.memo).t === "R").memo;
  const noise = () =>
    Array.from(crypto.getRandomValues(new Uint8Array(40)), b => b.toString(16).padStart(2, "0"))
      .join(" ")
      .slice(0, 116);
  const sealed = noise();
  await new Promise(done =>
    actions(() => {
      const box = el("div", "", "memo");
      box.classList.add("sealed");
      box.append(
        picture(ENVELOPE, "bigletter"),
        el("p", t("memoTitle")),
        el("code", sealed),
        button("openMemo", done, true),
      );
      return [box];
    }),
  );
  tone([392, 523, 659], 0.5);
  if (!calm && !quick)
    for (let i = 0; i < 9; i++) {
      actions(() => {
        const box = el("div", "", "memo");
        box.append(el("p", t("memoTitle")), el("code", text.slice(0, i * 5) + noise().slice(i * 6, 70)));
        return [box];
      });
      await wait(65);
    }
  look[me] = { known: role };
  drawSeats();
  await new Promise(done =>
    actions(() => {
      const box = el("div", "", "memo");
      box.append(
        el("strong", t("role." + role)),
        el("p", t("roleText." + role)),
        el("p", t("rules"), "fine"),
        button(
          "go",
          () => {
            actions(null);
            done();
          },
          true,
        ),
      );
      return [box];
    }),
  );
}

async function hearFrom(s, claim, quiet = "silent") {
  const v = claim && { who: who(claim.about) },
    why = claim?.why;
  const lines = [
    [
      !claim
        ? quiet
        : claim.checked
          ? claim.mafia
            ? "checkedBad"
            : "checkedGood"
          : claim.mafia
            ? "suspects"
            : "trusts",
      v,
    ],
  ];
  if (why) lines.push([why.reason, { who: who(why.who || claim.about) }]);
  look[s] = { ...look[s], talk: true, lines };
  if (claim?.checked)
    look[s].claims = [...(look[s].claims || []), [claim.mafia ? "claimBad" : "claimGood", { ...v, n: today }]]; // stays on the card
  if (claim) table.hear(claim);
  drawSeats();
  logs.push({ speaker: s, lines });
  drawLog();
  tone([220 + names[s] * 35], 0.12, "triangle");
  await wait(why ? 1250 : 950);
  look[s].talk = false;
}

async function mySpeech() {
  for (;;) {
    const kind = await new Promise(done =>
      actions(() => [
        el("p", t("speak")),
        row(
          ...["sSuspect", "sTrust", "sBad", "sGood", "sNothing"].map(k =>
            button(k, () => {
              actions(null);
              done(k);
            }),
          ),
        ),
        ...(g.roles[me] === "detective" ? [] : [el("p", t("bluff"), "fine after")]),
      ]),
    );
    if (kind === "sNothing") return null;
    const about = await choose(() => t("about", { what: t(kind) }), table.others(me), ["back", 0]);
    if (about)
      return {
        by: me,
        about,
        mafia: kind === "sSuspect" || kind === "sBad",
        checked: kind === "sBad" || kind === "sGood",
      };
  }
}

async function talk() {
  for (const [s, claim, quiet] of table.talk(table.bots)) await hearFrom(s, claim, quiet);
  if (!g.alive.has(me)) return;
  const claim = await mySpeech();
  await hearFrom(me, claim);
  if (claim?.mafia && claim.checked) await hearFrom(claim.about, table.reply(claim.about, me), "denies");
}

async function playPhase() {
  const phase = await g.open(),
    night = phase[0] === "N",
    alive = g.alive.has(me) && !accused,
    n = (today = phase.slice(1));
  document.documentElement.dataset.time = night ? "night" : "day";
  stage(phase);
  for (const s in look) look[s] = { known: look[s].known, claims: look[s].claims };
  say(night ? "sleep" : "wake");
  log(0, night ? "night" : "day", { n }, true);
  tone(night ? [196, 147] : [523, 659], 0.7);
  drawSeats(null);
  await wait(900);
  if (!night && !accused) await talk();
  let mine = accused && g.alive.has(me) ? (night ? table.night(me) : table.day(me)) : 0;
  if (alive) {
    const role = g.roles[me];
    if (!night) mine = await choose(() => t("vote"), table.others(me), ["nobody", 0]);
    else mine = await choose(() => t("act." + role), table.others(me), role === "citizen" ? ["blank", 0] : null);
    if (night && role === "citizen" && mine) hunches.push({ n, seat: mine });
  }
  say("sealing");
  const votes = {};
  for (const s of table.living) {
    await g.vote(s, (votes[s] = s === me ? mine : night ? table.night(s) : table.day(s)));
    post(s);
    if (!quick && !fast) await wait(110);
  }
  await wait(800);
  const { out, answers, counts, result } = await g.close();
  drawChain();
  table.learn(answers);
  table.after(out, result);
  for (const s in look) look[s].lines = [];
  const news = night ? (out ? "victim" : "noVictim") : out ? "voted" : "noVote";
  say(news, { who: who(out) });
  log(0, news, { who: who(out) }, true);
  tone(out ? [147, 110] : [330], 0.6, "triangle");
  drawSeats();
  await wait(900);
  if (answers[me] && !accused) {
    const [about, bad] = answers[me];
    told.push({ n, about, bad });
    log(0, bad ? "noteBad" : "noteGood", { who: who(about) });
    if (g.alive.has(me))
      await new Promise(done =>
        actions(() => {
          const box = el("div", "", "memo");
          box.append(
            el("p", t("answerTitle")),
            el("strong", t(bad ? "answerBad" : "answerGood", { who: name(about) })),
            row(button("next2", done, true)),
          );
          return [box];
        }),
      );
    actions(null);
  }
  if (!night) await countVotes(n, votes, counts, out, result);
  if (out === me && !result && !fast)
    await new Promise(done =>
      actions(() => [
        el("p", t("dead")),
        row(
          button(
            "watch",
            () => {
              actions(null);
              done();
            },
            true,
          ),
          button("skip", () => {
            fast = true;
            actions(null);
            done();
          }),
        ),
      ]),
    );
}

// The puzzle of every day: the host's count against what the players say about their votes.
const tokens = (n, html, cls) => {
  const d = picture(html, "tokens " + cls);
  d.append(el("small", String(n)));
  return d;
};
function ledger({ counts, spoken }) {
  const whole = Object.keys(spoken).length === [...counts.values()].reduce((a, b) => a + b, 0); // everybody has spoken
  const said = new Map();
  for (const s in spoken) said.set(spoken[s], [...(said.get(spoken[s]) || []), names[s]]);
  const rows = [...new Set([...counts.keys(), ...said.keys()])].sort(
    (a, b) => (counts.get(b) || 0) - (counts.get(a) || 0) || a - b,
  );
  const table = el("table", "", "ledger"),
    head = el("tr"),
    line = (...cells) => {
      const r = el("tr");
      r.append(
        ...cells.map(c => {
          const d = el("td");
          d.append(c);
          return d;
        }),
      );
      return r;
    };
  head.append(...["target", "byHost", "byVoices"].map(k => el("th", t(k))));
  table.append(
    head,
    ...rows.map(s => {
      const n = counts.get(s) || 0,
        voices = said.get(s) || [],
        r = line(
          name(s),
          tokens(n, ENVELOPE.repeat(n), "host-count"),
          tokens(voices.length, voices.map(mini).join(""), "voice-count"),
        );
      if (whole && n !== voices.length) r.className = "diff";
      return r;
    }),
  );
  return table;
}

async function countVotes(n, votes, counts, out, result) {
  const spoken = {},
    day = { n, counts, spoken };
  days.push(day);
  log(0, "counts", { counts: { counts: [...counts].sort((a, b) => b[1] - a[1]) } });
  let mine = votes[me];
  if (me in votes && g.roles[me] === "mafia" && !result && !accused && !fast) {
    // a mafia bot may lie here, so may you
    const real = mine,
      seats = Object.keys(votes)
        .map(Number)
        .filter(s => s !== me);
    mine = await new Promise(done => {
      const finish = v => {
        actions(null);
        drawSeats(null);
        done(v);
      };
      actions(() =>
        [
          el("p", t("sayVote")),
          row(
            button("truth", () => finish(real), true),
            ...(real ? [button("nobody", () => finish(0))] : []),
          ),
        ].map(x => {
          const b = x.querySelector?.("button.main");
          if (b) b.textContent = t("truth", { who: middle(real) });
          return x;
        }),
      );
      drawSeats({ seats, done: finish });
    });
  }
  const board = () => [ledger(day), el("p", t("compare"), "fine")];
  for (const s of Object.keys(votes).map(Number)) {
    const told = (spoken[s] = s === me ? mine : table.confess(s, votes[s]));
    const line = [s === me ? (told ? "mine" : "mineNone") : told ? "votedFor" : "votedNone", { who: who(told) }];
    look[s] = { ...look[s], lines: [line] };
    log(s, told ? "votedFor" : "votedNone", { who: who(told) });
    if (!accused && !fast) actions(board);
    drawSeats();
    await wait(380);
  }
  const wrong = table.compare(me in votes ? { ...spoken, [me]: votes[me] } : spoken, counts); // you know your own vote
  if (wrong > 1) mismatch ??= { n, k: wrong };
  if (out && !result) log(0, "goesOn", { who: who(out) });
  if (fast) return;
  const lie = await new Promise(done =>
    actions(() => [
      ...board(),
      row(
        button(
          result ? "finish" : "next",
          () => {
            actions(null);
            done(false);
          },
          true,
        ),
        button("accuse", () => {
          actions(null);
          done(true);
        }),
      ),
    ]),
  );
  if (lie) {
    accused = n;
    fast = true;
    say("accused");
    log(me, "accuse", {}, true);
    tone([196, 185, 175], 0.5, "square");
  }
}

// What the player can check alone, before the audit does it.
function evidence(hashes) {
  const card = s => t(g.roles[s]),
    box = el("div", "", "evidence"),
    part = (key, ...items) => {
      const d = el("section");
      d.append(el("h3", t(key)), ...items);
      return d;
    };
  box.append(
    part("proofPromise", hashes()),
    part("proofVotes", ...days.flatMap(d => [el("b", t("dayN", { n: d.n })), ledger(d)])),
    part(
      "proofAnswers",
      ...(told.length
        ? told.map(x => el("p", t(x.bad ? "told" : "toldNot", { n: x.n, who: name(x.about), card: card(x.about) })))
        : [el("p", t("noAnswers"))]),
    ),
  );
  return box;
}

// ---- the human is the host ----
const c = (key, v) => t("crook." + key, v);
const plain = (text, fn, main) => {
  const b = el("button", text, main ? "main" : "");
  b.onclick = fn;
  return b;
};
const mafiaSeat = () => Number(Object.keys(g.roles).find(s => g.roles[s] === "mafia"));

// The host knows the truth of the night and decides what the table and the detective hear.
async function hostNight({ out, answers }) {
  const asked = Object.values(answers).find(Boolean);
  const told = { out, answer: asked?.[1] };
  const card = bad => (bad ? t("mafia") : c("innocent"));
  for (;;) {
    const next = await new Promise(done => {
      const build = () => [
        el("p", c("night", { who: name(out) })),
        el("p", asked ? c("asked", { who: name(asked[0]), card: card(asked[1]) }) : c("noAsk")),
        ...(asked && told.answer !== asked[1] ? [el("p", c("lied", { card: card(told.answer) }), "hot")] : []),
        ...(told.out !== out ? [el("p", c("will", { who: name(told.out) }), "hot")] : []),
        row(
          button("crook.announce", () => done("announce"), true),
          ...(asked
            ? [
                button(told.answer === asked[1] ? "crook.lie" : "crook.unlie", () => {
                  told.answer = !told.answer;
                  actions(build, true);
                }),
              ]
            : []),
          button("crook.victim", () => done("victim")),
        ),
      ];
      actions(build);
    });
    if (next === "announce") break;
    const seats = table.living.filter(s => g.roles[s] !== "mafia");
    told.out = (await choose(() => c("whom"), seats, ["back", 0])) || told.out;
  }
  actions(null);
  return told;
}

// The signed votes against what the host may announce, and how many votes each lie has to move.
async function hostDay({ out, counts }, votes) {
  const others = [...table.living, 0].filter(s => s !== out).map(s => [s, Engine.twist(counts, g.alive, s).moved]);
  others.sort((a, b) => a[1] - b[1]);
  const said = await new Promise(done =>
    actions(() => {
      const box = el("table", "", "ledger"),
        head = el("tr");
      head.append(el("th", t("target")), el("th", c("signed")));
      box.append(head);
      for (const [s, n] of [...counts].sort((a, b) => b[1] - a[1])) {
        const r = el("tr"),
          faces = Object.keys(votes).filter(v => votes[v] === s);
        for (const x of [name(s), tokens(n, faces.map(v => mini(names[v])).join(""), "voice-count")]) {
          const d = el("td");
          d.append(x);
          r.append(d);
        }
        box.append(r);
      }
      return [
        el("p", c("votes")),
        box,
        el("p", c(table.puzzled ? "warned" : "free"), "fine"),
        row(
          plain(out ? c("truth", { who: name(out) }) : c("truthNone"), () => done(out), true),
          ...others.map(([s, k]) => plain(c(s ? "moved" : "movedNone", { who: name(s), k }), () => done(s))),
        ),
      ];
    }),
  );
  actions(null);
  return { out: said };
}

async function hostPhase() {
  const phase = await g.open(),
    night = phase[0] === "N",
    n = (today = phase.slice(1));
  document.documentElement.dataset.time = night ? "night" : "day";
  stage(phase);
  for (const s in look) look[s] = { claims: look[s].claims };
  say(night ? "sleep" : "wake");
  log(0, night ? "night" : "day", { n }, true);
  tone(night ? [196, 147] : [523, 659], 0.7);
  drawSeats(null);
  await wait(900);
  if (!night && !caught) for (const [s, claim, quiet] of table.talk(table.bots)) await hearFrom(s, claim, quiet);
  const votes = {};
  for (const s of table.living) {
    await g.vote(s, (votes[s] = night ? table.night(s) : table.day(s)));
    post(s);
    if (!quick && !fast) await wait(110);
  }
  await wait(800);
  sealed = votes;
  const { out, answers, counts, result } = await g.close();
  drawChain();
  table.learn(answers);
  table.after(out, result);
  for (const s in look) look[s].lines = [];
  const news = night ? (out ? "victim" : "noVictim") : out ? "voted" : "noVote";
  say(news, { who: who(out) });
  log(0, news, { who: who(out) }, true);
  tone(out ? [147, 110] : [330], 0.6, "triangle");
  drawSeats();
  await wait(900);
  if (night || caught) return;
  const spoken = {},
    day = { n, counts, spoken };
  log(0, "counts", { counts: { counts: [...counts].sort((a, b) => b[1] - a[1]) } });
  for (const s of Object.keys(votes).map(Number)) {
    const told = (spoken[s] = table.confess(s, votes[s]));
    const line = [told ? "votedFor" : "votedNone", { who: who(told) }];
    look[s] = { ...look[s], lines: [line] };
    log(s, ...line);
    actions(() => [ledger(day)]);
    drawSeats();
    await wait(380);
  }
  const wrong = table.compare(spoken, counts),
    trusted = table.believes(wrong);
  if (!trusted) caught = Number(n);
  const verdict = !trusted ? "caught" : wrong ? "blamed" : "fine";
  say("crook." + verdict);
  if (wrong) tone(trusted ? [247, 233] : [196, 185, 175], 0.5, "square");
  await new Promise(done =>
    actions(() => [
      ledger(day),
      el("p", c(verdict), wrong ? "hot" : ""),
      row(button(trusted ? "crook.on" : "crook.open", done, true)),
    ]),
  );
  actions(null);
  if (!trusted) fast = true;
}

async function hostEnding() {
  document.documentElement.dataset.time = "day";
  stage("B");
  for (const s of Object.keys(names).map(Number)) look[s] = { lines: [[g.roles[s], {}, "role-" + g.roles[s]]] };
  drawSeats(null);
  fast = false;
  const won = g.result === "mafia" && !caught,
    lies = g.lies.length,
    audit = await ShieldedMafia.verify(g.transcript()),
    failed = audit.checks.filter(x => !x.ok),
    best = store.get("crook", null);
  say(g.result + "Wins");
  log(0, g.result + "Wins", {}, true);
  if (won && (best === null || lies < best)) store.set("crook", lies);
  tone(won ? [523, 659, 784] : [262, 196], 0.7);
  actions(() => {
    const box = el("div", "", "ask"),
      head = el("div", "", won ? "ok" : "bad");
    head.id = "verdict";
    if (lies) head.classList.add("cheated");
    const title = caught ? "found" : won ? (lies ? "won" : "cleanWon") : lies ? "lost" : "cleanLost";
    const list = (items, cls) => {
      const ul = el("ul", "", "checks");
      ul.append(...items.map(x => el("li", x, cls)));
      return ul;
    };
    head.append(
      picture(hostFace, "culprit"),
      el("strong", c(title, { n: caught })),
      el("p", lies ? c("why") : c("whyClean", { n: audit.checks.length })),
    );
    const record = store.get("crook", null);
    box.append(
      head,
      ...(lies
        ? [
            el("h3", c("lies", { n: lies })),
            ...g.lies.map(l =>
              el(
                "p",
                c("did." + l.kind, {
                  n: l.phase.slice(1),
                  real: middle(l.real),
                  said: middle(l.said),
                  about: middle(l.about),
                }),
                "hunch",
              ),
            ),
            el("h3", c("failed", { k: failed.length, n: audit.checks.length })),
            list(
              failed.map(x => checkName(x.name, lang)),
              "no",
            ),
            ...(failed.length > lies ? [el("p", c("chain"), "hunch")] : []),
          ]
        : []),
      ...(record === null ? [] : [el("p", c("record", { n: record }), "hunch")]),
      row(
        button("crook.again", () => begin("host"), true),
        button("crook.player", () => begin()),
        ...keepsakes(),
      ),
    );
    return [box];
  });
  $("verdict").scrollIntoView({ block: "center", behavior: calm || quick ? "auto" : "smooth" });
}

// What a finished game can be taken to: the audit page, a real game, a file.
function keepsakes() {
  const link = el("a", t("real"), "button");
  link.href = "catch.html";
  const save = button("file", () => {
    const a = el("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(g.transcript(), null, 1)], { type: "application/json" }));
    a.download = `game-${g.id}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  const mine = button("mineAudit", () => {
    try {
      sessionStorage.setItem("sm-game", JSON.stringify(g.transcript()));
      location.href = "audit.html#mine";
    } catch {
      save.click();
    }
  });
  return [mine, link, save];
}

async function ending() {
  document.documentElement.dataset.time = "day";
  stage("B");
  drawSeats(null);
  let won = g.result !== "draw" && (g.roles[me] === "mafia") === (g.result === "mafia");
  say(g.result + "Wins");
  log(0, g.result + "Wins", {}, true);
  tone(won ? [523, 659, 784] : [330, 262], 0.8);
  const opened = await g.opened(),
    hashes = () => {
      const dl = el("dl");
      dl.append(
        el("dt", t("promised", { block: 101 })),
        el("dd", g.commit.slice(0, 24) + "…"),
        el("dt", t("opened")),
        el("dd", opened.slice(0, 24) + "…"),
      );
      return dl;
    };
  for (const s of Object.keys(names).map(Number)) look[s] = { lines: [[g.roles[s], {}, "role-" + g.roles[s]]] };
  drawSeats(null);
  const guess = accused
    ? "cheat"
    : await new Promise(done =>
        actions(() => {
          const box = el("div", "", "ask");
          box.append(
            el("p", t(won ? "youWon" : "youLost")),
            el("h2", t("ask")),
            el("p", t("askText")),
            evidence(hashes),
            row(
              button("fair", () => done("fair")),
              ...Engine.CHEATS.map(c => button("guess." + c, () => done(c))),
            ),
          );
          return [box];
        }),
      );
  fast = false;
  const audit = await ShieldedMafia.verify(g.transcript()),
    clean = audit.checks.every(c => c.ok);
  let shown = quick ? audit.checks.length : 0;
  const list = checks => {
    const ul = el("ul", "", "checks");
    ul.append(...checks.map(c => el("li", checkName(c.name, lang), c.ok ? "" : "no")));
    return ul;
  };
  while (shown < audit.checks.length) {
    shown++;
    actions(() => {
      const box = el("div", "", "ask");
      box.append(el("h2", t("checking")), list(audit.checks.slice(0, shown)));
      return [box];
    });
    tone([audit.checks[shown - 1].ok ? 880 : 130], 0.07, "square");
    await wait(audit.checks[shown - 1].ok ? 70 : 420);
  }
  // An accusation names one lie, the count. Only that lie makes it a win, or accusing everybody would pay off.
  const right = accused ? g.tricked === "vote" : guess === (clean ? "fair" : g.tricked),
    stats = store.get("stats", { games: 0, won: 0, right: 0 });
  if (accused) won = right;
  store.set("stats", { games: stats.games + 1, won: stats.won + won, right: stats.right + right });
  tone(right ? [523, 659, 784, 1047] : [262, 196], 0.7);
  const story = g.story || {},
    trick = g.tricked === "vote" && !story.real ? "voteNone" : g.tricked;
  const left = g.tricked === "check" && story.seat === me;
  const clue = clean
    ? "clueFair"
    : trick === "role"
      ? "clueRole"
      : trick === "check"
        ? left
          ? "clueBad"
          : "clueHidden"
        : mismatch
          ? "clueVote"
          : "clueHidden";
  actions(() => {
    const box = el("div", "", "ask"),
      head = el("div", "", right ? "ok" : "bad");
    head.id = "verdict";
    const title = accused
      ? clean
        ? "falseAlarm"
        : right
          ? "caughtOn"
          : "halfCheat"
      : !clean && !right && guess !== "fair"
        ? "halfCheat"
        : (right ? "right" : "wrong") + (clean ? "Fair" : "Cheat");
    const v = { real: middle(story.real), said: middle(story.said), about: middle(story.about) };
    if (!clean) head.classList.add("cheated");
    head.append(
      picture(hostFace, "culprit"),
      el("strong", t(title, { n: accused })),
      el(
        "p",
        clean
          ? (accused ? t("falseText") + " " : "") + t("fairText", { n: audit.checks.length })
          : t("trick." + trick, v),
      ),
      ...(clean && !accused ? [] : [el("p", t("clue") + t(clue, { ...v, ...mismatch }), "clue")]),
      ...(trick === "role" ? [hashes()] : []),
    );
    const rest = el("details");
    rest.append(
      el("summary", t("passed", { n: audit.checks.filter(c => c.ok).length })),
      list(audit.checks.filter(c => c.ok)),
    );
    const mine = hunches.map(h =>
      el(
        "p",
        t(g.roles[h.seat] === "mafia" ? "hunchYes" : "hunchNo", {
          n: h.n,
          who: name(h.seat),
          card: t(g.roles[h.seat]),
        }),
        "hunch",
      ),
    );
    box.append(
      head,
      ...(mine.length ? [el("p", t("hunches"), "hunch"), ...mine] : []),
      ...(clean ? [] : [list(audit.checks.filter(c => !c.ok))]),
      rest,
      row(
        button("again", () => begin(), true),
        ...keepsakes(),
      ),
    );
    return [box];
  });
  $("verdict").scrollIntoView({ block: "center", behavior: calm || quick ? "auto" : "smooth" });
}

async function begin(crooked) {
  const mine = ++run;
  $("intro").hidden = true;
  $("game").hidden = false;
  scrollTo(0, 0);
  fast = false;
  accused = mismatch = null;
  hosting = crooked === "host";
  caught = 0;
  logs = [];
  look = {};
  names = {};
  days = [];
  hunches = [];
  told = [];
  pickable = null;
  const host = quick || !planned ? new URLSearchParams(location.search).get("host") : null; // ?host=fair|role|vote|check plans one game
  planned = true;
  const first = !store.get("stats", null); // the first game shows what the audit is for
  const decide = truth => (caught ? truth : truth.counts ? hostDay(truth, sealed) : hostNight(truth));
  const cheat = hosting
    ? null
    : Engine.CHEATS.includes(host)
      ? host
      : crooked === true
        ? "any"
        : host === "fair" || (!first && Math.random() < 0.5)
          ? null
          : "any";
  g = new Engine.Game({ cheat, want: wanted, decide: hosting ? decide : null });
  $("log").replaceChildren();
  $("chain").replaceChildren();
  actions(null);
  drawSeats(null);
  $("says").textContent = "";
  stages = [];
  shownBlocks = 0;
  stage("P");
  document.documentElement.dataset.time = "night";
  try {
    await g.start();
    me = hosting ? null : g.favourite;
    const faces = [0, 1, 2, 3, 4, ...(hosting ? [5] : [])].sort(() => Math.random() - 0.5);
    for (let s = 1; s <= Engine.SEATS; s++) {
      names[s] = s === me ? 5 : faces.pop();
      look[s] = {};
    }
    table = new Engine.Table(g, me);
    drawSeats(null);
    say("locked", { block: 101, hash: g.commit.slice(0, 12) });
    log(0, "locked", { block: 101, hash: g.commit.slice(0, 12) });
    drawChain();
    await wait(1500);
    if (hosting) {
      say("crook.intro");
      drawSeats();
      await new Promise(done =>
        actions(() => {
          const box = el("div", "", "memo");
          box.append(
            el("strong", c("intro")),
            el("p", c("deal", { who: name(mafiaSeat()) })),
            el("p", c("rules"), "fine"),
            button("crook.start", done, true),
          );
          return [box];
        }),
      );
      actions(null);
      while (!g.result) await hostPhase();
      return await hostEnding();
    }
    say("dealt");
    await showMemo();
    while (!g.result) await playPhase();
    await ending();
  } catch (error) {
    if (mine !== run) return; // a newer game replaced this one
    console.error(error);
    actions(() => [
      el("p", t(error.name === "NotSupportedError" ? "noKeys" : "broken")),
      row(button("again", () => begin(), true)),
    ]);
  }
}

function draw() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => (e.textContent = t(e.dataset.t)));
  $("real").replaceChildren(el("span", t("navReal"), "long"), el("span", t("navShort"), "short"));
  $("lang").replaceChildren(el("span", t("other"), "long"), el("span", t("otherShort"), "short"));
  $("sound").replaceChildren(el("span", t(sound ? "soundOn" : "soundOff"), "long"), el("span", "♪", "short"));
  $("sound").setAttribute("aria-pressed", sound);
  $("sound").setAttribute("aria-label", t(sound ? "soundOn" : "soundOff"));
  $("lang").setAttribute("aria-label", t("other"));
  $("card").replaceChildren(
    el("span", t("card")),
    ...["any", "detective", "mafia"].map(r => {
      const b = button("cards." + r, () => {
        wanted = r;
        draw();
      });
      b.setAttribute("aria-pressed", String(wanted === r));
      return b;
    }),
  );
  const stats = store.get("stats", null);
  $("score").hidden = !stats;
  if (stats) $("score").textContent = t("score", stats);
  if ($("game").hidden) return;
  drawSteps();
  if (hostSays) $("says").textContent = t(hostSays[0], fill(hostSays[1]));
  drawSeats();
  drawLog();
  drawChain();
  if (acting) actions(acting, true);
}
$("lang").onclick = () => {
  lang = lang === "en" ? "ru" : "en";
  store.set("lang", lang);
  draw();
};
$("sound").onclick = () => {
  sound = !sound;
  store.set("sound", sound);
  draw();
  tone([523, 659]);
};
$("start").onclick = () => begin();
$("crooked").onclick = () => begin(true);
$("be").onclick = () => begin("host");
$("hostface").innerHTML = hostFace;
$("art").innerHTML = face(0) + face(1) + face(3) + hostFace + face(2) + face(4) + face(5);
Theatre.poster($("theatre"), $("art"), document.querySelector("#intro .table"), calm);
const theRoom = Theatre.room($("room"), $("seats"), document.querySelector("#game .table"), calm);
$("pic1").innerHTML = hostFace;
$("pic2").innerHTML = ENVELOPE;
$("pic3").innerHTML = [0, 1, 2, 3, 4, 5].map(mini).join("");
draw();
if (new URLSearchParams(location.search).get("be") === "host") begin("host"); // a link that starts this mode
