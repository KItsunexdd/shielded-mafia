"use strict";
const T = {
  en: {
    other: "Русский",
    navPlay: "Play",
    navCatch: "Catch a real host",
    title: "Catch the host lying.",
    lead: "Load a finished game. Your browser replays it and compares every claim of the host with the signed memos. Then rebuild it from the chain: your browser reads the blocks and opens the memos itself.",
    real: "First testnet game",
    live: "Rehearsal in the video",
    ai: "Game with bought AI",
    latest: "Newest honest game",
    lied: "A host that lied",
    open: "Open a game file",
    cheat: "Make the host cheat",
    empty: "No game loaded yet.",
    fair: "The host played fair.",
    fairOne: "The host played fair, if one server told the truth.",
    consistent: "This file is consistent.",
    caught: "The host lied.",
    bad: "This doesn't add up.",
    passed: "All {n} checks passed. Winner: {winner}.",
    failed: "{k} of {n} checks failed: {name}.",
    unfinished: "This game stopped before the end, so the last checks can't pass.",
    uploaded:
      "So far this is only what the file says, and anyone can write a file. Rebuild it from the chain, and compare the promise with the one in your wallet.",
    promise: "The host's promise: {c}. Its key starts with {h}. The bot's first message must show the same two.",
    mine: "Your key is in this game, at seat {s}. Counted for you: {votes}.",
    mineNone: "no votes",
    silent: "no valid ballot: {list}",
    rejected: "not counted, seat {s}: {why}",
    about: {
      real: "Six scripted players.",
      live: "Two seats voted through the player page from wallets of their own. A script pressed the buttons.",
      ai: "Five seats were AI players, bought with a shielded testnet payment.",
      latest:
        "New addresses for every seat. Two seats voted through the player page from wallets of their own. A script pressed the buttons.",
      lied: "We made this host lie on purpose: on the first day it announced a result that the ballots don't give.",
      lied2: "We made this host lie on purpose: on the first day it announced a result that the ballots don't give.",
      short: "Six scripted players.",
      mine: "You played it at the practice table.",
    },
    lie: "The host told you something else. It signed a memo that the game wallet never sent: {memo}",
    alien:
      "While you played, this browser accepted a memo that the host's key from the promise never signed. Somebody gave you a link with another key. Compare it with the links the bot posted: if the bot posted that key, the host deceived you.",
    held: "The memos this browser read during the game are the ones the game wallet sent.",
    memoTitle: "Did the host tell you the same?",
    memoText:
      "The viewing key shows only the game's own wallet. A host could send you a second, different memo from another one. Paste a memo you received: its signature gives such a lie away.",
    memoCheck: "Check my memo",
    same: "The game wallet sent exactly this memo.",
    lieFound:
      "This memo is signed by the host, but the game wallet never sent it. The host lied to you, and this memo is the proof.",
    foreign:
      "This memo is not signed with the key in the host's promise. If the chat or a voting link named another host key during the game, keep that message: it shows that somebody deceived you.",
    chain: "Rebuild it from the chain",
    scanning:
      "Reading Zcash testnet: block {at}, {seen} transactions tried with the viewing key, {found} belong to this game.",
    scanStart: "Asking a public testnet server for the blocks...",
    scanned:
      "Rebuilt from Zcash testnet by this browser, not from the file. It read blocks {from} to {to}, tried the published viewing key on {seen} transactions, and {found} belong to this game.",
    second: "Every transaction matches its id, and a second operator lists the same ones in the same blocks.",
    unread: "{unread} more use a newer format that this page can't open, so run the command below too.",
    oneServer: "The second operator did not answer, so these blocks come from one server.",
    servers: "The servers disagree.",
    secondBad:
      "A second operator lists other shielded transactions for these blocks, or another block. One of the two servers is wrong, so don't judge the host by this. Try again later, or use the command below.",
    scanFail:
      "The chain could not be read now ({error}). Try again in a minute, or use the command below. The verdict below is still about the file.",
    sim: "Simulated network: these are not Zcash transactions.",
    forged: "You are looking at a forged copy: one dealt role was changed.",
    broken: "This file can't be read.",
    brokenText: "It isn't a complete Shielded Mafia game file.",
    roles: "Replay",
    replay: "Step through the game with every secret open.",
    prev: "Back",
    nextStep: "Next step",
    deal0: "The deal",
    steps: "What happened",
    phase: "Phase",
    blocks: "Blocks",
    ballots: "Sealed ballots, now open",
    left: "Out by the ballots",
    claimed: "Host said",
    checks: "Every check",
    night: "Night {n}",
    day: "Day {n}",
    seat: "Seat {s}",
    out: "out",
    seatOut: "seat {s} is out",
    nobodyOut: "nobody is out",
    blank: "blank ballot",
    nobody: "nobody",
    mafia: "Mafia",
    detective: "Detective",
    citizen: "Citizen",
    mafiaW: "the mafia",
    townW: "the town",
    drawW: "nobody",
    txs: "Find it on Zcash testnet",
    txText:
      "Open any of these in a testnet explorer. It shows a shielded transaction and nothing else: that is what outsiders saw.",
    commit: "The host's promise",
    deal: "Six sealed roles",
    first: "First phase opened",
    end: "The result",
    self: "Don't trust this page or its servers either. This command makes a new watch-only wallet from the published key and rebuilds the game from the chain:",
  },
  ru: {
    other: "English",
    navPlay: "Играть",
    navCatch: "Поймать ведущего",
    title: "Поймай ведущего на лжи.",
    lead: "Загрузи сыгранную партию. Браузер повторит её и сравнит каждое слово ведущего с подписанными сообщениями. А потом собери её из блокчейна: браузер сам прочитает блоки и откроет сообщения.",
    real: "Первая партия в тестнете",
    live: "Репетиция из видео",
    ai: "Партия с купленными ИИ",
    latest: "Свежая честная партия",
    lied: "Ведущий соврал",
    open: "Выбрать файл игры",
    cheat: "Заставить ведущего жульничать",
    empty: "Партия ещё не загружена.",
    fair: "Ведущий играл честно.",
    fairOne: "Ведущий играл честно, если один сервер не соврал.",
    consistent: "В этом файле всё сходится.",
    caught: "Ведущий соврал.",
    bad: "Здесь не всё сходится.",
    passed: "Все проверки пройдены: {n}. Победа: {winner}.",
    failed: "Провалено проверок: {k} из {n}: {name}.",
    unfinished: "Эта игра остановилась раньше конца, поэтому последние проверки пройти не могут.",
    uploaded:
      "Пока это только слова файла, а файл может написать кто угодно. Собери партию из блокчейна, а обещание сравни с тем, что пришло в кошелёк.",
    promise: "Обещание ведущего: {c}. Ключ ведущего начинается с {h}. В первом сообщении бота должно быть то же самое.",
    mine: "Твой ключ в этой игре, место {s}. Засчитано от тебя: {votes}.",
    mineNone: "голосов нет",
    silent: "без верного голоса: {list}",
    rejected: "не засчитан, место {s}: {why}",
    about: {
      real: "Играли шесть скриптов.",
      live: "Два места голосовали через страницу игрока из своих кошельков. Кнопки нажимал скрипт.",
      ai: "Пять мест заняли ИИ, купленные за защищённый платёж в тестнете.",
      latest:
        "У каждого места новый адрес. Два места голосовали через страницу игрока из своих кошельков. Кнопки нажимал скрипт.",
      lied: "Этого ведущего мы заставили соврать нарочно: в первый день он объявил не то, что дают голоса.",
      lied2: "Этого ведущего мы заставили соврать нарочно: в первый день он объявил не то, что дают голоса.",
      short: "Играли шесть скриптов.",
      mine: "Ты сыграл её за тренировочным столом.",
    },
    lie: "Тебе ведущий сказал другое. Он подписал письмо, которого кошелёк игры не отправлял: {memo}",
    alien:
      "Во время игры этот браузер принял письмо, которое не подписано ключом ведущего из обещания. Кто-то дал тебе ссылку с другим ключом. Сравни её со ссылками бота: если такая была у бота, тебя обманул ведущий.",
    held: "Письма, которые этот браузер прочитал во время игры, отправил именно кошелёк игры.",
    memoTitle: "Тебе ведущий сказал то же самое?",
    memoText:
      "Ключ просмотра показывает только кошелёк игры. Ведущий мог прислать тебе второе, другое письмо с чужого кошелька. Вставь письмо, которое пришло тебе: подпись выдаст такую ложь.",
    memoCheck: "Проверить моё письмо",
    same: "Кошелёк игры отправил именно это письмо.",
    lieFound:
      "Это письмо подписал ведущий, но кошелёк игры его не отправлял. Ведущий тебе соврал, и это письмо доказательство.",
    foreign:
      "Это письмо подписано не тем ключом, что в обещании ведущего. Если чат или ссылка называли во время игры другой ключ ведущего, сохрани то сообщение: оно показывает, что тебя обманули.",
    chain: "Собрать из блокчейна",
    scanning: "Читаю тестнет Zcash: блок {at}, ключ просмотра примерен к транзакциям: {seen}, из этой игры: {found}.",
    scanStart: "Запрашиваю блоки у публичного сервера тестнета...",
    scanned:
      "Этот браузер собрал партию из тестнета Zcash, а не из файла. Он прочитал блоки с {from} по {to}, примерил раскрытый ключ просмотра к {seen} транзакциям, и {found} из них оказались из этой игры.",
    second:
      "Каждая транзакция совпадает со своим идентификатором, и второй оператор называет те же транзакции в тех же блоках.",
    unread:
      "Ещё {unread} записаны в более новом формате, который эта страница не открывает, поэтому запусти и команду ниже.",
    oneServer: "Второй оператор не ответил, поэтому эти блоки известны от одного сервера.",
    servers: "Серверы расходятся.",
    secondBad:
      "Второй оператор называет в этих блоках другие защищённые транзакции или другой блок. Один из двух серверов ошибается, поэтому не суди по этому о ведущем. Попробуй позже или запусти команду ниже.",
    scanFail:
      "Сейчас не получилось прочитать блокчейн ({error}). Попробуй через минуту или запусти команду ниже. Вывод ниже пока только о файле.",
    sim: "Сеть имитируется: это не транзакции Zcash.",
    forged: "Это подделанная копия: в ней изменена одна роль.",
    broken: "Файл не читается.",
    brokenText: "Это не полный файл игры Shielded Mafia.",
    roles: "Повтор партии",
    replay: "Пройди партию по шагам, когда все тайны открыты.",
    prev: "Назад",
    nextStep: "Дальше",
    deal0: "Раздача",
    steps: "Что произошло",
    phase: "Фаза",
    blocks: "Блоки",
    ballots: "Тайные голоса, теперь открыты",
    left: "Выбыл по голосам",
    claimed: "Ведущий сказал",
    checks: "Все проверки",
    night: "Ночь {n}",
    day: "День {n}",
    seat: "Место {s}",
    out: "вне игры",
    seatOut: "выбывает место {s}",
    nobodyOut: "никто не выбыл",
    blank: "пустой голос",
    nobody: "никто",
    mafia: "Мафия",
    detective: "Комиссар",
    citizen: "Мирный",
    mafiaW: "мафия",
    townW: "город",
    drawW: "никто",
    txs: "Найди её в тестнете Zcash",
    txText:
      "Открой любую в обозревателе тестнета. Он покажет защищённую транзакцию и больше ничего: ровно это видели посторонние.",
    commit: "Обещание ведущего",
    deal: "Шесть запечатанных ролей",
    first: "Открыта первая фаза",
    end: "Итог",
    self: "Этой странице тоже не верь. Команда создаст новый кошелёк для просмотра из раскрытого ключа и соберёт игру прямо из сети:",
  },
};
const FILES = {
  latest: "latest-table",
  lied: "crooked-host",
  ai: "ai-table",
  live: "live-table",
  real: "testnet-game",
  long: "long-game",
  short: "short-game",
  lied2: "crooked-host-2",
}; // a game without a button opens from a link
const LIARS = ["lied", "lied2"]; // we told these hosts to lie
const EXPLORER = "https://testnet.zecblock.com/tx/";
const $ = id => document.getElementById(id);
const read = () => {
  try {
    return JSON.parse(localStorage.getItem("sm-lang"));
  } catch {
    return null;
  }
};
let lang =
  new URLSearchParams(location.search).get("lang") || read() || (navigator.language.startsWith("ru") ? "ru" : "en");
if (!T[lang]) lang = "en";
let current = null,
  forged = false,
  own = false,
  step = 0,
  replay = null,
  scan = null,
  turn = 0;
const t = (k, v = {}) => T[lang][k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
const el = (tag, text = "", cls = "") => {
  const e = document.createElement(tag);
  e.textContent = text;
  e.className = cls;
  return e;
};
const row = (...cells) => {
  const r = el("tr");
  r.append(
    ...cells.map(c => {
      if (c instanceof Node) {
        const d = el("td");
        d.append(c);
        return d;
      }
      return el("td", c);
    }),
  );
  return r;
};
const phaseName = p => t(p[0] === "N" ? "night" : "day", { n: p.slice(1) });
function verdict(cls, title, ...lines) {
  $("court").className = "court " + cls;
  $("judged").classList.toggle("talking", cls === "bad");
  $("verdict").className = cls;
  $("verdict").replaceChildren(el("strong", title), ...lines.filter(Boolean).map(x => el("p", x)));
}

function drawStep() {
  const r = replay,
    now = r.timeline[step - 1];
  $("where").textContent = now
    ? `${phaseName(now.phase)}: ${now.out ? t("seatOut", { s: now.out }) : t("nobodyOut")}`
    : t("deal0");
  $("prev").disabled = step === 0;
  $("nextStep").disabled = step === r.timeline.length;
  $("wall").dataset.time = now?.phase[0] === "D" ? "day" : "night";
  $("seats").replaceChildren(
    ...Object.entries(r.roles).map(([seat, role]) => {
      const s = Number(seat),
        left = r.timeline.findIndex(x => x.out === s) + 1,
        gone = left && left < step,
        vote = now && now.acts[s],
        box = el("div", "", "seat" + (gone ? " out" : left && left === step ? " fell" : "")),
        talk = el("span", "", "talkbox"),
        figure = el("span", "", "figure"),
        plate = el("span", "", "plate"),
        notes = el("span", "", "notes");
      if (!gone && vote !== undefined)
        talk.append(el("span", vote ? "→ " + t("seat", { s: vote }) : t("blank"), "bubble"));
      figure.innerHTML = gone ? CHAIR : face(s - 1); // static drawings from faces.js
      plate.append(el("b", t("seat", { s })));
      notes.append(el("small", t(role), "role-" + role));
      if (gone) notes.append(el("small", t("out")));
      box.append(talk, figure, plate, notes);
      return box;
    }),
  );
}

// If this browser holds a player's key, show that the host counted that player's own votes.
function mySeat(data, r) {
  let key;
  try {
    key = JSON.parse(localStorage.getItem("shielded-mafia-key"));
  } catch {
    /* private mode */
  }
  const s = key && r.commit ? data.reveal.roster.findIndex(p => p.k === key.public) + 1 : 0;
  return (
    s &&
    t("mine", {
      s,
      votes:
        r.timeline
          .filter(x => s in x.acts)
          .map(x => `${phaseName(x.phase)}: ${x.acts[s] ? t("seat", { s: x.acts[s] }) : t("blank")}`)
          .join(", ") || t("mineNone"),
    })
  );
}

// The memos this browser read while playing: was every one of them sent by the game wallet?
async function myMemos(data) {
  let card, promise;
  try {
    [card, promise] = ["role", "key"].map(k => JSON.parse(localStorage.getItem("shielded-mafia-" + k)));
  } catch {
    /* private mode */
  }
  promise = promise?.promise;
  const told = []; // anybody can write a promise of their own, so only those with this host's signature say something
  if (promise?.g === data.reveal.game)
    for (const m of promise.told || []) if ((await ShieldedMafia.held(data, m)) !== "foreign") told.push(m);
  const played =
    card?.g === data.reveal.game
      ? [card.memo, card.open?.memo, ...Object.values(card.memos || {}), ...(card.extra || [])].filter(Boolean)
      : [];
  const memos = [...played, ...told],
    found = await Promise.all(memos.map(m => ShieldedMafia.held(data, m)));
  if (!memos.length) return {};
  return { lie: memos[found.indexOf("lie")], alien: found.includes("foreign"), ok: found.every(x => x === "same") };
}

async function show() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => (e.textContent = t(e.dataset.t)));
  $("lang").textContent = t("other");
  for (const k in FILES) {
    if (!$(k)) continue;
    $(k).hidden = typeof REAL_GAMES === "undefined";
    $(k).setAttribute("aria-pressed", String(own === k));
  }
  $("cmd").textContent = `python3 -m shielded_mafia audit ${FILES[own] ? `examples/${FILES[own]}.json` : "game.json"}`;
  if (!current) {
    $("result").hidden = $("cheat").hidden = true;
    return verdict("", t("empty"));
  }
  const now = ++turn,
    r = await ShieldedMafia.verify(current);
  if (now !== turn) return; // another game was opened meanwhile
  if (!r.commit) {
    $("result").hidden = $("cheat").hidden = true;
    $("rebuild").hidden = !current.reveal?.ufvk || !!current.scan || !!scan;
    $("scan").textContent = "";
    return verdict("bad", t("broken"), current.unfinished ? t("unfinished") : t("brokenText"));
  }
  const failed = r.checks.filter(c => !c.ok),
    real = current.network === "testnet";
  const s = current.scan,
    note = forged
      ? t("forged")
      : !real
        ? t("sim")
        : s
          ? t("scanned", s) +
            " " +
            t(s.second ? "second" : s.second === null ? "oneServer" : "secondBad") +
            (s.unread ? " " + t("unread", s) : "")
          : t("uploaded");
  const promise = r.commit && t("promise", { c: r.commit, h: r.host.slice(0, 32) }),
    seat = mySeat(current, r),
    told = await myMemos(current);
  if (now !== turn) return;
  if (told.lie) verdict("bad", t("bad"), t("lie", { memo: told.lie }), promise, seat, note);
  else if (s && s.second === false) verdict("", t("servers"), note, promise, seat);
  else if (failed.length)
    verdict(
      "bad",
      t(LIARS.includes(own) && !forged ? "caught" : "bad"),
      LIARS.includes(own) && T[lang].about[own],
      t("failed", {
        k: failed.length,
        n: r.checks.length,
        name: failed
          .slice(0, 3)
          .map(c => checkName(c.name, lang))
          .join("; "),
      }),
      current.unfinished && t("unfinished"),
      told.alien && t("alien"),
      promise,
      seat,
      note,
    );
  else
    verdict(
      "ok",
      t(!s || forged ? "consistent" : s.second ? "fair" : "fairOne"),
      t("passed", { n: r.checks.length, winner: t(r.result + "W") }),
      own && T[lang].about[own],
      promise,
      seat,
      told.ok && t("held"),
      told.alien && t("alien"),
      note,
    );
  $("cheat").hidden = forged || failed.length > 0;
  $("rebuild").hidden = !real || forged || !!s || scan;
  $("scan").textContent = "";
  replay = r;
  drawStep();
  const host = current.records
    .filter(x => x.dir === "out")
    .map(x => {
      return [x, ShieldedMafia.parse(x.memo) || {}];
    });
  $("steps").replaceChildren(
    ...r.timeline.map(x => {
      const votes = [
        Object.entries(x.acts)
          .map(([s, v]) => `${s} → ${v || t("nobody")}`)
          .join(",  "),
        x.silent.length && t("silent", { list: x.silent.join(", ") }),
        ...x.rejected.map(([s, why]) => t("rejected", { s, why })),
      ]
        .filter(Boolean)
        .join("; ");
      const name = n => (n ? t("seat", { s: n }) : t("nobody")),
        said = host.map(([, m]) => m.r).find(m => m && m.p === x.phase);
      const line = row(phaseName(x.phase), `${x.begin}–${x.end}`, votes, name(x.out), said ? name(said.out) : "");
      if (said && said.out !== x.out) line.className = "lie";
      return line;
    }),
  );
  $("checks").replaceChildren(
    ...[...r.checks].sort((a, b) => a.ok - b.ok).map(c => el("li", checkName(c.name, lang), c.ok ? "" : "no")),
  );
  $("proof").hidden = !real;
  $("txs").replaceChildren(
    ...(real
      ? [
          ["commit", "C"],
          ["deal", "R"],
          ["first", "P"],
          ["end", "E"],
        ]
      : []
    ).flatMap(([label, kind]) => {
      const found = host.find(([, m]) => m.t === kind);
      if (!found) return [];
      const a = el("a", found[0].txid);
      a.href = /^[0-9a-f]{64}$/.test(found[0].txid) ? EXPLORER + found[0].txid : "#";
      a.rel = "noopener noreferrer";
      a.target = "_blank";
      return [row(t(label), String(found[0].height), a)];
    }),
  );
  $("memoResult").textContent = "";
  $("result").hidden = false;
}
const load = (data, fake = false, ours = false) => {
  scan = null;
  current = data;
  forged = fake;
  own = ours;
  step = 0;
  return show();
};
$("judged").innerHTML = hostFace;
$("rebuild").onclick = async () => {
  // the file is used only for the key, the first block and the host's opened secret
  const job = (scan = {}),
    wanted = current;
  $("rebuild").hidden = true;
  $("scan").textContent = t("scanStart");
  $("verdict").classList.add("stale"); // so far it only repeats the file
  $("court").scrollIntoView({ block: "nearest" });
  try {
    const data = await Chain.rebuild(wanted.reveal, p => {
      if (scan === job) $("scan").textContent = t("scanning", p);
    });
    if (scan === job) {
      await load(data, false, own);
      $("verdict").scrollIntoView({ block: "nearest" });
    }
  } catch (error) {
    if (scan === job) {
      scan = null;
      $("verdict").classList.remove("stale");
      $("rebuild").hidden = false;
      $("scan").textContent = t("scanFail", { error: error.message });
    }
  }
};
const open = k => load(structuredClone(REAL_GAMES[k]), false, k);
for (const k in FILES) if ($(k)) $(k).onclick = () => open(k);
$("file").onchange = async e => {
  const f = e.target.files[0];
  if (!f) return;
  let d = {};
  try {
    d = JSON.parse(await f.text()) || {};
  } catch {
    /* shown as unreadable */
  }
  delete d.scan; // only this page may say that it has read the chain
  load(d);
  e.target.value = "";
};
$("memoCheck").onclick = async () => {
  const found = await ShieldedMafia.held(current, $("memo").value);
  $("memoResult").textContent = t(found === "lie" ? "lieFound" : found);
  $("memoResult").className = found === "same" ? "" : "error";
};
$("prev").onclick = () => {
  step--;
  drawStep();
};
$("nextStep").onclick = () => {
  step++;
  drawStep();
};
$("cheat").onclick = () => {
  const copy = structuredClone(current);
  for (const r of copy.records)
    if (r.dir === "out" && r.memo.includes('"role":"citizen"')) {
      r.memo = r.memo.replace("citizen", "mafia");
      break;
    }
  load(copy, true, own);
};
$("lang").onclick = () => {
  lang = lang === "en" ? "ru" : "en";
  try {
    localStorage.setItem("sm-lang", JSON.stringify(lang));
  } catch {
    /* private mode */
  }
  show();
};
async function start() {
  const asked = location.hash.slice(1),
    [k, deep] = asked.split("-"); // #latest, or #latest-chain to read the chain at once
  if (asked === "mine") {
    let game;
    try {
      game = JSON.parse(sessionStorage.getItem("sm-game"));
    } catch {
      /* private mode */
    }
    if (game) {
      delete game.scan;
      return load(game, false, "mine");
    }
  }
  if (!Object.hasOwn(FILES, k) || typeof REAL_GAMES === "undefined") return show();
  await open(k);
  if (deep === "chain") $("rebuild").onclick();
}
window.addEventListener("hashchange", start);
start();
