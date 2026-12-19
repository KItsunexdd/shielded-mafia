"use strict";
const T = {
en: {
  other: "Русский", otherShort: "RU", soundOn: "Sound: on", soundOff: "Sound: off", navReal: "A real testnet game", navShort: "Real game",
  title: "Mafia where the host is a suspect too.",
  lead: "Find the mafia among five players. Then decide whether the host cheated. Its promise is locked in a block before the cards are dealt, so its lies leave proof.",
  start: "Take a seat", practice: "Practice table: the network is simulated in your browser. The signatures and the audit are real. Takes about two minutes.",
  score: "Games: {games}. Won: {won}. Right about the host: {right}.",
  how1: "The host locks in", how1text: "Before any roles exist, the host publishes a hash of its secret. A future block decides the deal.",
  how2: "Memos stay sealed", how2text: "Your role and your vote travel as encrypted Zcash memos. Outsiders see only that something was sent.",
  how3: "Everything opens", how3text: "After the game the host publishes its secret and one viewing key. Anyone can replay every move. A host that refuses has something to hide.",
  logTitle: "At the table", chainTitle: "What outsiders see", chainText: "Each dot is a shielded transaction. No sender, no amount, no memo.",
  names: ["Ada", "Boris", "Clara", "Dan", "Emir"], me: "You", meToo: "you", votedMe: "The table has spoken. You are out.", next2: "To the table", you: "you", block: "block {n}",
  locked: "I promise to play fair. My promise is in block {block}: {hash}…",
  dealt: "Roles are dealt. Open yours and keep it to yourself.",
  memoTitle: "A sealed memo for you", openMemo: "Open my memo",
  role: { mafia: "You are the mafia", detective: "You are the detective", citizen: "You are a citizen" },
  roleText: { mafia: "Remove one player each night. By day, blend in and don't get voted out.", detective: "Check one player each night. Use what you learn.", citizen: "You have no special power. Listen, doubt and vote." },
  rules: "Six players: one mafia, one detective, four citizens. The town wins when the mafia is out. The mafia wins when only two are left.",
  go: "Start the night", mafia: "mafia", detective: "detective", citizen: "citizen",
  night: "Night {n}. Everyone, close your eyes.", day: "Day {n}. Somebody here is lying.",
  act: { mafia: "Pick your victim.", detective: "Pick whom to check.", citizen: "Send a blank ballot. If citizens stayed silent, outsiders could count the mafia." },
  blank: "Send a blank ballot", sealing: "Ballots are sealed and on their way…",
  victim: "The night took {who}.", noVictim: "Everyone woke up.", voted: "The table has spoken. {who} is out.", noVote: "Nobody leaves today.",
  answerBad: "{who} is the mafia.", answerGood: "{who} is not the mafia.", noteBad: "Only you know: {who} is the mafia.", noteGood: "Only you know: {who} is not the mafia.", answerTitle: "A sealed answer for you",
  goesOn: "The game goes on, so {who} was not the mafia.", goesOnMe: "The game goes on without you.",
  checkedBad: "I checked {who}. Mafia.", checkedGood: "I checked {who}. Not mafia.", suspects: "I suspect {who}.", whyAccused: "{who} accuses me for nothing.", whyAccusedMe: "You accuse me for nothing.", whyChecked: "I believe {who}.", whyAgree: "{who} has a point.", whyAgreeMe: "You have a point.", whyVote: "That vote didn't add up.", whyWrong: "They were wrong about {who}.", protest: "That's not how we voted!", silent: "I have nothing to say.", denies: "That's a lie. I'm clean.",
  speak: "Your turn to speak.", sSuspect: "I suspect…", sBad: "I checked, mafia…", sGood: "I checked, clean…", sNothing: "Stay silent", about: "Who? Pick a player.", back: "Back",
  vote: "Vote somebody out.", nobody: "Nobody", votedFor: "I voted for {who}.", votedNone: "I voted for nobody.", mine: "your vote: {who}", mineNone: "your vote: nobody",
  counts: "The host counted: {counts}.", compare: "Now listen to the voices. One vote doesn't add up? The mafia lied. More than one? Suspect the host.", accuse: "The host is lying. Open the books!", accused: "The host must open the books. The table plays on to the end…", next: "Next night", finish: "See how it ended",
  dead: "You are out. Watch the rest, or jump to the end.", watch: "Keep watching", skip: "Jump to the end", out: "out",
  townWins: "The town wins.", mafiaWins: "The mafia wins.", drawWins: "Nobody wins.", youWon: "You won.", youLost: "You lost.",
  ask: "One question left: was the host honest?", askText: "Think back. Did the votes add up? Did every answer fit what happened? And does the opened secret match the promise?",
  promised: "Promised in block {block}", opened: "Hash of the secret it opens now",
  fair: "The host was honest", cheat: "The host cheated", checking: "Opening the game with its viewing key…",
  rightFair: "Right. An honest host.", rightCheat: "Caught. The host cheated.", caughtOn: "Caught on day {n}. The host cheated.", falseAlarm: "False alarm. The host was honest.", falseText: "You broke up an honest game, so it counts as lost.", wrongFair: "No, the host was honest.", wrongCheat: "Fooled. The host cheated.",
  fairText: "All {n} checks passed. Every announcement matches the sealed memos.",
  trick: { role: "Its promise dealt the mafia card to {real}. When the block was known, the host swapped its secret until the card moved to {said}.",
    vote: "The signed ballots gave a different result: {real}. The host announced {said} instead.",
    voteNone: "The signed ballots removed nobody. The host announced {said} anyway.",
    check: "The host lied to the detective about {about}. The sealed answer doesn't match the cards." },
  clue: "How you could have known: ", clueRole: "the two hashes were different.", clueVote: "on day {n} the host's count contradicted {k} spoken votes. One liar is the mafia, more than one is the host.",
  clueBad: "you were told {about} is the mafia. {about} left, and the game went on.", clueHidden: "you couldn't, this time. Only the audit sees such a lie.", clueFair: "every count, answer and hash matched.",
  passed: "Checks passed: {n}", again: "Play again", file: "Save this game file", real: "See a real game on Zcash testnet",
  noKeys: "This browser can't make Ed25519 keys. Please use a current version of Chrome, Firefox or Safari.", broken: "Something went wrong. Please start a new game." },
ru: {
  other: "English", otherShort: "EN", soundOn: "Звук: вкл.", soundOff: "Звук: выкл.", navReal: "Настоящая игра из тестнета", navShort: "Из тестнета",
  title: "Мафия, где ведущий тоже под подозрением.",
  lead: "Найди мафию среди пяти игроков. Потом реши, жульничал ли ведущий. Его обещание записано в блок ещё до раздачи карт, поэтому обман оставляет след.",
  start: "Сесть за стол", practice: "Учебный стол: сеть имитируется в твоём браузере. Подписи и проверка настоящие. Партия длится около двух минут.",
  score: "Игр: {games}. Побед: {won}. Ведущий угадан: {right}.",
  how1: "Ведущий связан обещанием", how1text: "Ролей ещё нет, а ведущий уже публикует хеш своего секрета. Раздачу решит будущий блок.",
  how2: "Письма запечатаны", how2text: "Роль и голос идут зашифрованными сообщениями Zcash. Посторонний видит только, что кто-то что-то отправил.",
  how3: "Всё раскрывается", how3text: "После игры ведущий публикует секрет и ключ просмотра. Любой может повторить каждый ход. Отказался? Значит, есть что скрывать.",
  logTitle: "За столом", chainTitle: "Что видят посторонние", chainText: "Каждая точка это защищённая транзакция. Ни отправителя, ни суммы, ни сообщения.",
  names: ["Ада", "Борис", "Клара", "Дан", "Эмир"], me: "Ты", meToo: "ты", votedMe: "Стол решил. Ты выбываешь.", suspectsMe: "Подозреваю тебя.", votedForMe: "Голос против тебя.", next2: "К столу", you: "это ты", block: "блок {n}",
  locked: "Обещаю играть честно. Моё обещание в блоке {block}: {hash}…",
  dealt: "Роли розданы. Открой свою и никому не показывай.",
  memoTitle: "Запечатанное письмо для тебя", openMemo: "Открыть письмо",
  role: { mafia: "Ты мафия", detective: "Ты комиссар", citizen: "Ты мирный житель" },
  roleText: { mafia: "Каждую ночь убирай одного игрока. Днём не выдай себя.", detective: "Каждую ночь проверяй одного игрока. Используй то, что узнаешь.", citizen: "Особой силы нет. Слушай, сомневайся, голосуй." },
  rules: "Игроков шесть: одна мафия, один комиссар, четверо мирных. Город побеждает, когда мафия выбыла. Мафия побеждает, когда осталось двое.",
  go: "Начать ночь", mafia: "мафия", detective: "комиссар", citizen: "мирный",
  night: "Ночь {n}. Все закрывают глаза.", day: "День {n}. Кто-то за столом врёт.",
  act: { mafia: "Выбери жертву.", detective: "Выбери, кого проверить.", citizen: "Отправь пустой голос. Если мирные промолчат, посторонние вычислят мафию." },
  blank: "Отправить пустой голос", sealing: "Голоса запечатаны и летят в сеть…",
  victim: "Жертва ночи: {who}.", noVictim: "Все проснулись.", voted: "Стол решил. Выбывает {who}.", noVote: "Сегодня никто не выбывает.",
  answerBad: "{who}: это мафия.", answerGood: "{who}: это не мафия.", noteBad: "Знаешь только ты: {who} мафия.", noteGood: "Знаешь только ты: {who} не мафия.", answerTitle: "Запечатанный ответ для тебя",
  goesOn: "Игра продолжается, значит, {who} не мафия.", goesOnMe: "Игра продолжается без тебя.",
  checkedBad: "Моя проверка: {who} мафия.", checkedGood: "Моя проверка: {who} не мафия.", suspects: "Подозреваю: {who}.", whyAccused: "Обвинение против меня ложное.", whyChecked: "Верю, что {who} говорит правду.", whyCheckedMe: "Верю тебе.", whyAgree: "{who} дело говорит.", whyAgreeMe: "Ты дело говоришь.", whyVote: "Голоса не сошлись.", whyWrong: "Обвинение было ложным, {who} не мафия.", whyWrongMe: "Обвинение против тебя было ложным.", protest: "Мы голосовали не так!", silent: "Мне нечего сказать.", denies: "Это ложь. Я не мафия.",
  speak: "Твоё слово.", sSuspect: "Подозреваю…", sBad: "Моя проверка: мафия…", sGood: "Моя проверка: не мафия…", sNothing: "Промолчать", about: "Кто? Выбери игрока.", back: "Назад",
  vote: "Кого выгнать?", nobody: "Никого", votedFor: "Голос против: {who}.", votedNone: "Голос: никого.", mine: "твой голос: {who}", mineNone: "твой голос: никто",
  counts: "Ведущий насчитал: {counts}.", compare: "Теперь послушай голоса. Не сошёлся один? Соврала мафия. Больше одного? Подозревай ведущего.", accuse: "Ведущий врёт. Открыть книги!", accused: "Ведущий обязан открыть книги. Стол доигрывает до конца…", next: "Следующая ночь", finish: "Узнать итог",
  dead: "Ты вне игры. Досмотри или перейди к концу.", watch: "Смотреть дальше", skip: "Сразу к концу", out: "вне игры",
  townWins: "Победил город.", mafiaWins: "Победила мафия.", drawWins: "Ничья.", youWon: "Победа твоя.", youLost: "Это поражение.",
  ask: "Последний вопрос: был ли ведущий честен?", askText: "Вспомни партию. Сходились ли голоса? Подтвердился ли каждый ответ? И совпал ли открытый секрет с обещанием?",
  promised: "Обещано в блоке {block}", opened: "Хеш секрета, который открыт сейчас",
  fair: "Ведущий честен", cheat: "Ведущий жульничал", checking: "Открываю игру ключом просмотра…",
  rightFair: "Верно. Ведущий честен.", rightCheat: "Есть! Ведущий жульничал.", caughtOn: "Пойман в день {n}. Ведущий жульничал.", falseAlarm: "Ложная тревога. Ведущий честен.", falseText: "Честная игра сорвана, поэтому это поражение.", wrongFair: "Нет, ведущий был честен.", wrongCheat: "Обман удался. Ведущий жульничал.",
  fairText: "Все проверки пройдены: {n}. Каждое объявление совпало с запечатанными письмами.",
  trick: { role: "По обещанию карта мафии досталась так: {real}. Узнав блок, ведущий менял секрет, пока карта не ушла: {said}.",
    vote: "По подписанным голосам выбывает {real}. Ведущий объявил другое: {said}.",
    voteNone: "По подписанным голосам не выбывает никто. Ведущий всё равно объявил: {said}.",
    check: "Ведущий соврал комиссару. Проверка: {about}, и ответ не совпадает с картой." },
  clue: "Как это можно было понять: ", clueRole: "два хеша не совпали.", clueVote: "в день {n} счёт ведущего разошёлся со словами игроков, голосов: {k}. Один лжец это мафия, больше одного это ведущий.",
  clueBad: "тебе сказали, что {about} мафия. Игрок выбыл, а игра продолжилась.", clueHidden: "в этот раз никак. Такую ложь видит только проверка.", clueFair: "все голоса, ответы и хеши сошлись.",
  passed: "Пройдено проверок: {n}", again: "Сыграть ещё", file: "Сохранить файл игры", real: "Настоящая игра в тестнете Zcash",
  noKeys: "Этот браузер не умеет создавать ключи Ed25519. Открой страницу в свежем Chrome, Firefox или Safari.", broken: "Что-то сломалось. Начни новую игру." } };

const $ = id => document.getElementById(id);
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem("sm-" + k)) ?? d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem("sm-" + k, JSON.stringify(v)); } catch { /* private mode */ } } };
let lang = new URLSearchParams(location.search).get("lang") || store.get("lang", navigator.language.startsWith("ru") ? "ru" : "en");
if (!T[lang]) lang = "en";
const t = (key, v = {}) => {
  // "{who} is out" reads wrong about yourself, so some lines have a "you" version.
  if (v.who === T[lang].me) { key = T[lang][key + "Me"] ? key + "Me" : key; v = { ...v, who: T[lang].meToo }; }
  return key.split(".").reduce((o, k) => o[k], T[lang]).replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");
};
const el = (tag, text = "", cls = "") => { const e = document.createElement(tag); e.textContent = text; e.className = cls; return e; };

// ---- sound ----
let audio = null, sound = store.get("sound", false);
function tone(freqs, length = 0.25, type = "sine") {
  if (!sound) return;
  audio ??= new AudioContext();
  freqs.forEach((f, i) => {
    const o = audio.createOscillator(), g = audio.createGain(), at = audio.currentTime + i * 0.11;
    o.type = type; o.frequency.value = f;
    g.gain.setValueAtTime(0, at); g.gain.linearRampToValueAtTime(0.09, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + length);
    o.connect(g).connect(audio.destination); o.start(at); o.stop(at + length + 0.05);
  });
}

// ---- state and drawing ----
let g, table, me, names, look, pickable, fast, run = 0, logs, hostSays, acting, accused, mismatch;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const quick = new URLSearchParams(location.search).has("quick"); // for tests and recording
async function wait(ms) {
  const mine = run;
  await new Promise(r => setTimeout(r, quick ? 0 : fast ? 60 : calm ? ms * 0.6 : ms));
  if (mine !== run) throw new Error("restarted");
}
const name = s => s ? (s === me ? T[lang].me : T[lang].names[names[s]]) : T[lang].nobody;
const middle = s => s === me ? T[lang].meToo : s ? name(s) : T[lang].nobody.toLowerCase();
const fill = v => Object.fromEntries(Object.entries(v || {}).map(([k, x]) => [k, x?.seat !== undefined ? name(x.seat)
  : x?.counts ? x.counts.map(([s, n]) => `${middle(s)} ${n}`).join(", ") : x]));
const who = seat => ({ seat });

function say(key, v) { hostSays = [key, v]; $("says").textContent = t(key, fill(v)); }
function log(speaker, key, v, big) { logs.push({ speaker, lines: [[key, v]], big }); drawLog(); }
function drawLog() {
  $("log").replaceChildren(...logs.map(l => el("li", (l.speaker ? name(l.speaker) + ": " : "") + l.lines.map(([k, v]) => t(k, fill(v))).join(" "), l.big ? "big" : "")));
  $("log").scrollTop = $("log").scrollHeight;
}
function drawChain() {
  $("chain").replaceChildren(...g.traffic.slice(-9).map(b => { const li = el("li"); li.append(el("span", t("block", { n: b.height })), el("span", "●".repeat(b.count))); return li; }));
}
function drawSeats(choose) {
  if (choose !== undefined) pickable = choose;
  $("seats").replaceChildren(...Object.keys(names).map(Number).map(s => {
    const b = el("button", "", "seat"), n = look[s] || {};
    b.innerHTML = face(names[s]); // static drawings above, never outside text
    b.append(el("b", name(s)));
    if (s === me) { b.classList.add("me"); b.dataset.you = t("you"); if (n.known) b.append(el("small", t(n.known), "role-" + n.known)); }
    if (!g.alive.has(s)) { b.classList.add("out"); b.append(el("small", t("out"))); }
    if (n.talk) b.classList.add("bubble");
    for (const [key, v, cls] of n.lines || []) b.append(el("small", t(key, fill(v)), cls || ""));
    const open = pickable && pickable.seats.includes(s);
    b.disabled = !open;
    if (open) { b.classList.add("open"); b.onclick = () => { const done = pickable.done; drawSeats(null); done(s); }; }
    return b;
  }));
}
function actions(build) {
  acting = build; $("act").replaceChildren(...(build ? build() : []));
  if (build) $("act").scrollIntoView({ block: "nearest", behavior: calm || quick ? "auto" : "smooth" });
}
const button = (key, fn, main) => { const b = el("button", t(key), main ? "main" : ""); b.onclick = fn; return b; };
const row = (...items) => { const r = el("div", "", "row"); r.append(...items); return r; };
const press = (key, title) => new Promise(done => actions(() => [...(title ? [el("p", t(title))] : []), row(button(key, () => { actions(null); done(); }, true))]));
const choose = (title, seats, extra) => new Promise(done => {
  const finish = v => { actions(null); drawSeats(null); done(v); };
  actions(() => [el("p", t(title)), row(...(extra ? [button(extra[0], () => finish(extra[1]))] : []))]);
  drawSeats({ seats, done: finish });
});

async function showMemo() {
  const role = g.roles[me], text = g.records.find(r => r.address === g.roster[me - 1].a && ShieldedMafia.parse(r.memo).t === "R").memo;
  const noise = () => Array.from(crypto.getRandomValues(new Uint8Array(40)), b => b.toString(16).padStart(2, "0")).join(" ").slice(0, 116);
  const sealed = noise();
  await new Promise(done => actions(() => {
    const box = el("div", "", "memo"); box.append(el("p", t("memoTitle")), el("code", sealed), button("openMemo", done, true)); return [box]; }));
  tone([392, 523, 659], 0.5);
  if (!calm && !quick) for (let i = 0; i < 9; i++) {
    actions(() => { const box = el("div", "", "memo"); box.append(el("p", t("memoTitle")), el("code", text.slice(0, i * 5) + noise().slice(i * 6, 70))); return [box]; });
    await wait(65);
  }
  look[me] = { known: role }; drawSeats();
  await new Promise(done => actions(() => {
    const box = el("div", "", "memo"); box.append(el("strong", t("role." + role)), el("p", t("roleText." + role)), el("p", t("rules"), "fine"), button("go", () => { actions(null); done(); }, true)); return [box]; }));
}

async function hearFrom(s, claim, quiet = "silent") {
  const v = claim && { who: who(claim.about) }, why = claim?.why;
  const lines = [[!claim ? quiet : claim.checked ? (claim.mafia ? "checkedBad" : "checkedGood") : "suspects", v]];
  if (why) lines.push([why.reason, { who: who(why.who || claim.about) }]);
  look[s] = { ...look[s], talk: true, lines };
  if (claim) table.hear(claim);
  drawSeats(); logs.push({ speaker: s, lines }); drawLog(); tone([220 + names[s] * 35], 0.12, "triangle");
  await wait(why ? 1250 : 950);
  look[s].talk = false;
}

async function mySpeech() {
  for (;;) {
    const kind = await new Promise(done => actions(() => [el("p", t("speak")), row(
      ...["sSuspect", "sBad", "sGood", "sNothing"].map(k => button(k, () => { actions(null); done(k); })))]));
    if (kind === "sNothing") return null;
    const about = await choose("about", table.others(me), ["back", 0]);
    if (about) return { by: me, about, mafia: kind !== "sGood", checked: kind !== "sSuspect" };
  }
}

async function talk() {
  for (const s of table.bots.sort(() => Math.random() - 0.5)) await hearFrom(s, table.speak(s));
  if (!g.alive.has(me)) return;
  const claim = await mySpeech();
  await hearFrom(me, claim);
  if (claim?.mafia && claim.checked) await hearFrom(claim.about, table.reply(claim.about, me), "denies");
}

async function playPhase() {
  const phase = await g.open(), night = phase[0] === "N", alive = g.alive.has(me) && !accused, n = phase.slice(1);
  document.documentElement.dataset.time = night ? "night" : "day";
  for (const s in look) look[s] = { known: look[s].known };
  say(night ? "night" : "day", { n }); log(0, night ? "night" : "day", { n }, true);
  tone(night ? [196, 147] : [523, 659], 0.7); drawSeats(null);
  await wait(900);
  if (!night && !accused) await talk();
  let mine = accused && g.alive.has(me) ? night ? table.night(me) : table.day(me) : 0;
  if (alive) {
    const role = g.roles[me];
    if (!night) mine = await choose("vote", table.others(me), ["nobody", 0]);
    else if (role === "citizen") await press("blank", "act.citizen");
    else mine = await choose("act." + role, table.others(me));
  }
  say("sealing");
  const votes = {};
  for (const s of table.living) await g.vote(s, votes[s] = s === me ? mine : night ? table.night(s) : table.day(s));
  await wait(800);
  const { out, answers, counts, result } = await g.close();
  drawChain(); table.learn(answers); table.after(out, result);
  for (const s in look) look[s].lines = [];
  const news = night ? (out ? "victim" : "noVictim") : out ? "voted" : "noVote";
  say(news, { who: who(out) }); log(0, news, { who: who(out) }, true);
  tone(out ? [147, 110] : [330], 0.6, "triangle"); drawSeats(); await wait(900);
  if (answers[me] && !accused) {
    const [about, bad] = answers[me]; log(0, bad ? "noteBad" : "noteGood", { who: who(about) });
    if (g.alive.has(me)) await new Promise(done => actions(() => { const box = el("div", "", "memo");
      box.append(el("p", t("answerTitle")), el("strong", t(bad ? "answerBad" : "answerGood", { who: name(about) })), row(button("next2", done, true))); return [box]; }));
    actions(null);
  }
  if (!night) await countVotes(n, votes, counts, out, result);
  if (out === me && !result && !fast) await new Promise(done => actions(() => [el("p", t("dead")), row(
    button("watch", () => { actions(null); done(); }, true), button("skip", () => { fast = true; actions(null); done(); }))]));
}

// The puzzle of every day: the host's count against what the players say about their votes.
async function countVotes(n, votes, counts, out, result) {
  const v = { counts: { counts: [...counts].sort((a, b) => b[1] - a[1]) } };
  log(0, "counts", v);
  const board = () => [el("p", t("counts", fill(v))), el("p", t("compare"), "fine")];
  if (!accused && !fast) actions(board);
  const spoken = {};
  for (const s of Object.keys(votes).map(Number)) {
    const told = spoken[s] = s === me ? votes[s] : table.confess(s, votes[s]);
    const line = [s === me ? (told ? "mine" : "mineNone") : told ? "votedFor" : "votedNone", { who: who(told) }];
    look[s] = { ...look[s], lines: [line] };
    log(s, told ? "votedFor" : "votedNone", { who: who(told) });
    drawSeats(); await wait(380);
  }
  const wrong = table.compare(spoken, counts), angry = table.bots.filter(s => g.roles[s] !== "mafia");
  if (wrong > 1) {
    mismatch ??= { n, k: wrong };
    if (angry.length && !accused) { const s = angry[0]; look[s].lines = [["protest"]]; look[s].talk = true; log(s, "protest"); drawSeats(); }
  }
  if (out && !result) log(0, "goesOn", { who: who(out) });
  if (fast) return;
  const lie = await new Promise(done => actions(() => [...board(), row(
    button(result ? "finish" : "next", () => { actions(null); done(false); }, true), button("accuse", () => { actions(null); done(true); }))]));
  if (lie) { accused = n; fast = true; say("accused"); log(me, "accuse", {}, true); tone([196, 185, 175], 0.5, "square"); }
}

async function ending() {
  document.documentElement.dataset.time = "day"; drawSeats(null);
  let won = g.result !== "draw" && (g.roles[me] === "mafia") === (g.result === "mafia");
  say(g.result + "Wins"); log(0, g.result + "Wins", {}, true); tone(won ? [523, 659, 784] : [330, 262], 0.8);
  const opened = await g.opened(), hashes = () => { const dl = el("dl");
    dl.append(el("dt", t("promised", { block: 101 })), el("dd", g.commit.slice(0, 24) + "…"), el("dt", t("opened")), el("dd", opened.slice(0, 24) + "…")); return dl; };
  const guess = accused ? "cheat" : await new Promise(done => actions(() => { const box = el("div", "", "ask");
    box.append(el("p", t(won ? "youWon" : "youLost")), el("h2", t("ask")), el("p", t("askText")), hashes(),
      row(button("fair", () => done("fair")), button("cheat", () => done("cheat")))); return [box]; }));
  fast = false;
  const audit = await ShieldedMafia.verify(g.transcript()), clean = audit.checks.every(c => c.ok);
  let shown = quick ? audit.checks.length : 0;
  const list = checks => { const ul = el("ul", "", "checks"); ul.append(...checks.map(c => el("li", checkName(c.name, lang), c.ok ? "" : "no"))); return ul; };
  while (shown < audit.checks.length) {
    shown++; actions(() => { const box = el("div", "", "ask"); box.append(el("h2", t("checking")), list(audit.checks.slice(0, shown))); return [box]; });
    tone([audit.checks[shown - 1].ok ? 880 : 130], 0.07, "square"); await wait(audit.checks[shown - 1].ok ? 70 : 420);
  }
  if (accused && clean) won = false; // a false alarm must cost something
  const right = (guess === "fair") === clean, stats = store.get("stats", { games: 0, won: 0, right: 0 });
  store.set("stats", { games: stats.games + 1, won: stats.won + won, right: stats.right + right });
  tone(right ? [523, 659, 784, 1047] : [262, 196], 0.7);
  for (const s of Object.keys(names).map(Number)) look[s] = { lines: [[g.roles[s], {}, "role-" + g.roles[s]]] };
  drawSeats(null);
  const story = g.story || {}, trick = g.tricked === "vote" && !story.real ? "voteNone" : g.tricked;
  const left = story.about && g.story.truth === false && g.story.seat === me && !g.alive.has(story.about);
  const clue = clean ? "clueFair" : trick === "role" ? "clueRole" : trick === "check" ? (left ? "clueBad" : "clueHidden") : mismatch ? "clueVote" : "clueHidden";
  actions(() => {
    const box = el("div", "", "ask"), head = el("div", "", clean ? "ok" : "bad"); head.id = "verdict";
    const title = accused ? (clean ? "falseAlarm" : "caughtOn") : (right ? "right" : "wrong") + (clean ? "Fair" : "Cheat");
    const v = { real: middle(story.real), said: middle(story.said), about: middle(story.about) };
    head.append(el("strong", t(title, { n: accused })),
      el("p", clean ? (accused ? t("falseText") + " " : "") + t("fairText", { n: audit.checks.length }) : t("trick." + trick, v)),
      ...(clean && !accused ? [] : [el("p", t("clue") + t(clue, { ...v, ...mismatch }), "clue")]), ...(trick === "role" ? [hashes()] : []));
    const link = el("a", t("real"), "button"); link.href = "audit.html#real";
    const save = button("file", () => { const a = el("a"); a.href = URL.createObjectURL(new Blob([JSON.stringify(g.transcript(), null, 1)], { type: "application/json" }));
      a.download = `game-${g.id}.json`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); });
    const rest = el("details"); rest.append(el("summary", t("passed", { n: audit.checks.filter(c => c.ok).length })), list(audit.checks.filter(c => c.ok)));
    box.append(head, ...(clean ? [] : [list(audit.checks.filter(c => !c.ok))]), rest, row(button("again", begin, true), link, save)); return [box];
  });
  $("verdict").scrollIntoView({ block: "center", behavior: calm || quick ? "auto" : "smooth" });
}

async function begin() {
  const mine = ++run;
  $("intro").hidden = true; $("game").hidden = false; scrollTo(0, 0);
  me = 1 + Math.floor(Math.random() * Engine.SEATS); fast = false; accused = mismatch = null; logs = []; look = {}; pickable = null;
  const faces = [0, 1, 2, 3, 4].sort(() => Math.random() - 0.5);
  names = Object.fromEntries(Array.from({ length: Engine.SEATS }, (_, i) => [i + 1, i + 1 === me ? 5 : faces.pop()]));
  const wanted = new URLSearchParams(location.search).get("host"); // ?host=fair|role|vote|check for a planned demo
  const cheat = Engine.CHEATS.includes(wanted) ? wanted : wanted === "fair" || Math.random() < 0.5 ? null : "any";
  g = new Engine.Game({ cheat, favourite: me });
  for (let s = 1; s <= Engine.SEATS; s++) { g.alive.add(s); look[s] = {}; }
  $("log").replaceChildren(); $("chain").replaceChildren(); actions(null); drawSeats(null); $("says").textContent = "";
  document.documentElement.dataset.time = "night";
  try {
    await g.start();
    table = new Engine.Table(g, me);
    g.favourite = me;
    say("locked", { block: 101, hash: g.commit.slice(0, 12) }); log(0, "locked", { block: 101, hash: g.commit.slice(0, 12) }); drawChain();
    await wait(1500); say("dealt"); await showMemo();
    while (!g.result) await playPhase();
    await ending();
  } catch (error) {
    if (mine !== run) return; // a newer game replaced this one
    console.error(error);
    actions(() => [el("p", t(error.name === "NotSupportedError" ? "noKeys" : "broken")), row(button("again", begin, true))]);
  }
}

function draw() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => e.textContent = t(e.dataset.t));
  $("real").replaceChildren(el("span", t("navReal"), "long"), el("span", t("navShort"), "short"));
  $("lang").replaceChildren(el("span", t("other"), "long"), el("span", t("otherShort"), "short"));
  $("sound").replaceChildren(el("span", t(sound ? "soundOn" : "soundOff"), "long"), el("span", "♪", "short"));
  $("sound").setAttribute("aria-pressed", sound); $("sound").setAttribute("aria-label", t(sound ? "soundOn" : "soundOff")); $("lang").setAttribute("aria-label", t("other"));
  const stats = store.get("stats", null);
  $("score").hidden = !stats; if (stats) $("score").textContent = t("score", stats);
  if ($("game").hidden) return;
  if (hostSays) $("says").textContent = t(hostSays[0], fill(hostSays[1]));
  drawSeats(); drawLog(); drawChain(); if (acting) actions(acting);
}
$("lang").onclick = () => { lang = lang === "en" ? "ru" : "en"; store.set("lang", lang); draw(); };
$("sound").onclick = () => { sound = !sound; store.set("sound", sound); draw(); tone([523, 659]); };
$("start").onclick = begin;
$("hostface").innerHTML = hostFace;
$("art").innerHTML = hostFace;
draw();
