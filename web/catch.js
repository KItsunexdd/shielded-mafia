// Catch the host in a real game. You hear what the table heard, see four signed ballots, and decide.
(function (root) {
  const M = root.ShieldedMafia || require("./verify.js");

  // What the table heard, and the ballots as they were signed. Nothing here judges the host.
  async function heard(data) {
    const { records, reveal } = data,
      memos = kind => {
        const list = records
          .filter(r => r.dir === (kind === "A" ? "in" : "out"))
          .map(r => ({ ...r, says: M.parse(r.memo) }))
          .filter(r => r.says?.t === kind && r.says.g === reveal.game)
          .sort((a, b) => a.height - b.height);
        return kind === "A" ? list : [...new Map(list.map(r => [r.txid, r])).values()]; // one copy of what all six got
      };
    const opened = memos("P"),
      end = memos("E")[0],
      window = memos("C")[0].says.w,
      sent = memos("A");
    const rounds = await Promise.all(
      opened.map(async ({ height, says }, i) => {
        const { acts } = await M.collect(
            records,
            reveal.game,
            says.p,
            height,
            height + window,
            new Set(says.a),
            reveal.roster,
          ),
          next = opened[i + 1] || end;
        const ballots = Object.fromEntries(
          Object.entries(acts).map(([s, vote]) => {
            const r = sent.findLast(
              x => x.index === M.BALLOT_BASE + Number(s) && x.says.p === says.p && x.says.v === vote,
            );
            return [s, { vote, txid: r.txid, height: r.height }];
          }),
        );
        return { phase: says.p, alive: says.a, ballots, out: next.says.r.out, txid: next.txid, height: next.height };
      }),
    );
    return { rounds, winner: end.says.w, txid: end.txid, height: end.height };
  }

  // The first phase in which the host and the audit disagree, or null if the host was honest.
  function firstLie({ checks, timeline }, { rounds }) {
    if (checks.every(c => c.ok)) return null;
    const bad = checks.filter(c => !c.ok).map(c => c.name.match(/^([ND]\d)/)?.[1]),
      wrong = rounds.find(r => bad.includes(r.phase) || timeline.some(x => x.phase === r.phase && x.out !== r.out));
    return wrong?.phase ?? "N1"; // a false deal is a lie before the first night
  }

  // Could the ballots you have not seen still give the announced result?
  function possible({ alive, ballots, out }, seen) {
    const hidden = alive.filter(s => !seen.includes(s)),
      acts = Object.fromEntries(seen.map(s => [s, ballots[s]?.vote ?? 0]));
    const fill = i =>
      i === hidden.length
        ? M.dayResult(new Set(alive), acts) === out
        : [0, ...alive].some(v => ((acts[hidden[i]] = v), fill(i + 1)));
    return fill(0);
  }

  root.Catch = { heard, firstLie, possible };
  if (typeof module !== "undefined") module.exports = root.Catch;
})(globalThis);

if (typeof document !== "undefined") {
  const T = {
    en: {
      other: "Русский",
      navPlay: "Play",
      title: "Catch me if you can",
      intro: "I hosted this game on Zcash testnet, and everybody was happy with me. Was I honest?",
      rule1: "This game is real and over. You will hear only what the table heard.",
      rule2:
        "Some hosts here lied about a vote, some did not. You may ask four times for a ballot that a player signed. Then decide.",
      rule3: "By day the most votes put a player out. On a tie nobody leaves.",
      start: "Start listening",
      reading:
        "Your browser is reading the blocks: {at}. Shielded transactions tried: {seen}, from this game: {found}.",
      wait: "Reading the blocks…",
      night: "Night {n}",
      day: "Day {n}",
      nightOut: "Seat {s} was killed in the night.",
      nightNone: "Nobody died tonight.",
      dayOut: "The votes are counted. Seat {s} is out.",
      dayNone: "The votes are counted. Nobody is out.",
      ask: "Tap a player to see the ballot they signed. Questions left: {n}.",
      askNone: "You have no questions left.",
      nightAct: "What players did at night stays sealed until the books open.",
      next: "Go on",
      accuse: "The host lied. Open the books!",
      seat: "Seat {s}",
      nobody: "nobody",
      none: "sent no ballot",
      blank: "no vote",
      out: "out",
      overTitle: "The end",
      wonmafia: "The mafia won. Thank you for your trust.",
      wontown: "The town won. Thank you for your trust.",
      wondraw: "Nobody won. Thank you for your trust.",
      decide: "The game is over. Did this host lie?",
      honest: "It was honest",
      lied: "It lied. Open the books!",
      books: "Open books",
      caught: "You caught it.",
      early: "Too early.",
      fooled: "It fooled you.",
      trusted: "Right, it was honest.",
      wronged: "You accused an honest host.",
      story: "{phase}: the host announced {said}. The signed ballots say {real}.",
      storyOther: "{phase}: {check}.",
      earlyText: "So far the host had told the truth. It lied later:",
      proof: "The ballots you opened already proved it.",
      guess: "The ballots you opened did not prove it yet. Good nose.",
      missed: "The ballots of that vote would have shown it.",
      clean: "Every announcement matches the signed ballots.",
      phase: "Vote",
      said: "The host said",
      real: "The ballots say",
      ballots: "Signed ballots",
      checks: "Your browser checked the whole game: {k} of {n} checks failed.",
      checksOk: "Your browser checked the whole game: all {n} checks passed.",
      another: "Another real game",
      dare: "Dare a friend",
      copied: "Link copied",
      audit: "See every check",
      table: "Play at a table yourself",
      score: "Right about the host: {right} of {total}",
      told: "We told this host to lie, to show that the chain gives it away. Scripts played the seats.",
      script: "All seats in our testnet games were played by scripts, AI players or our own test wallets.",
      mafia: "Mafia",
      detective: "Detective",
      citizen: "Citizen",
      logTitle: "On the record",
      logNight: "{phase}: the host says {said}",
      logBallot: "{phase}: seat {s} opens its ballot: {vote}",
      logEnd: "The host ends the game",
      block: "block {n}",
      realTitle: "Is this really on Zcash?",
      realText:
        "Each line links to its transaction in a public explorer. An outsider sees there that something shielded happened, and no sender, receiver, amount or memo. The host's published viewing key opens the memos.",
      scanned:
        "Read by your browser from blocks {from} to {to}: {seen} shielded transactions tried, {found} from this game.",
      fresh: "Your browser has just read this game from Zcash testnet.",
      second: "A second operator lists the same transactions.",
      oneServer: "The second operator did not answer.",
      saved:
        "The public servers did not answer well just now, so this is the copy saved with this site. The signatures in it are checked all the same.",
      seatOut: "seat {s} is out",
      nobodyOut: "nobody is out",
    },
    ru: {
      other: "English",
      navPlay: "Играть",
      title: "Поймай, если сможешь",
      intro: "Я вёл эту партию в тестнете Zcash, и все остались мной довольны. Честно ли я вёл?",
      rule1: "Партия настоящая и уже сыграна. Ты услышишь только то, что слышал стол.",
      rule2:
        "Одни ведущие здесь соврали о голосовании, другие нет. Четыре раза за партию можно попросить игрока открыть подписанный им голос. Потом решай.",
      rule3: "Днём выбывает тот, за кого больше голосов. При ничьей никто не выбывает.",
      start: "Слушать ведущего",
      reading: "Твой браузер читает блоки: {at}. Проверено защищённых транзакций: {seen}, из этой партии: {found}.",
      wait: "Читаю блоки…",
      night: "Ночь {n}",
      day: "День {n}",
      nightOut: "Ночью убит игрок на месте {s}.",
      nightNone: "Этой ночью никто не погиб.",
      dayOut: "Голоса посчитаны. Выбывает место {s}.",
      dayNone: "Голоса посчитаны. Никто не выбыл.",
      ask: "Нажми на игрока, и он откроет подписанный им голос. Осталось вопросов: {n}.",
      askNone: "Вопросов больше нет.",
      nightAct: "Ночные ходы закрыты, пока не открыты книги.",
      next: "Дальше",
      accuse: "Ведущий соврал. Открыть книги!",
      seat: "Место {s}",
      nobody: "никто",
      none: "не голосовал",
      blank: "пустой голос",
      out: "вне игры",
      overTitle: "Конец",
      wonmafia: "Победила мафия. Спасибо за доверие.",
      wontown: "Победил город. Спасибо за доверие.",
      wondraw: "Никто не победил. Спасибо за доверие.",
      decide: "Партия окончена. Врал ли этот ведущий?",
      honest: "Вёл честно",
      lied: "Врал. Открыть книги!",
      books: "Открытые книги",
      caught: "Пойман.",
      early: "Рановато.",
      fooled: "Он тебя провёл.",
      trusted: "Верно, вёл честно.",
      wronged: "Обвинён честный ведущий.",
      story: "{phase}: ведущий объявил: {said}. По подписанным голосам: {real}.",
      storyOther: "{phase}: {check}.",
      earlyText: "До этого места ведущий говорил правду. Соврал он позже:",
      proof: "Открытые тобой голоса это уже доказывали.",
      guess: "Открытые тобой голоса этого ещё не доказывали. Хорошее чутьё.",
      missed: "Голоса того дня показали бы это.",
      clean: "Все объявления совпали с подписанными голосами.",
      phase: "Голосование",
      said: "Сказал ведущий",
      real: "Говорят голоса",
      ballots: "Подписанные голоса",
      checks: "Твой браузер проверил всю партию: не пройдено {k} из {n} проверок.",
      checksOk: "Твой браузер проверил всю партию: пройдены все проверки, их {n}.",
      another: "Ещё одна настоящая партия",
      dare: "Бросить вызов другу",
      copied: "Ссылка скопирована",
      audit: "Посмотреть все проверки",
      table: "Сесть за стол самому",
      score: "Верно о ведущем: {right} из {total}",
      told: "Этому ведущему мы велели соврать, чтобы показать: блокчейн его выдаёт. За игроков играли скрипты.",
      script: "В наших партиях в тестнете играли скрипты, ИИ-игроки и наши собственные тестовые кошельки.",
      mafia: "Мафия",
      detective: "Комиссар",
      citizen: "Мирный",
      logTitle: "Протокол",
      logNight: "{phase}: ведущий говорит: {said}",
      logBallot: "{phase}: место {s} открывает свой голос: {vote}",
      logEnd: "Ведущий заканчивает партию",
      block: "блок {n}",
      realTitle: "Это правда в Zcash?",
      realText:
        "Каждая строка ведёт к своей транзакции в открытом обозревателе. Посторонний видит там, что прошло что-то защищённое, но не видит ни отправителя, ни получателя, ни суммы, ни сообщения. Сообщения открывает ключ просмотра, который ведущий опубликовал.",
      scanned:
        "Твой браузер прочитал блоки с {from} по {to}: проверено защищённых транзакций: {seen}, из этой партии: {found}.",
      fresh: "Твой браузер только что прочитал эту партию из тестнета Zcash.",
      second: "Второй оператор показывает те же транзакции.",
      oneServer: "Второй оператор не ответил.",
      saved:
        "Открытые серверы сейчас ответили плохо, поэтому это копия, сохранённая вместе с сайтом. Подписи в ней всё равно проверены.",
      seatOut: "выбывает место {s}",
      nobodyOut: "никто не выбыл",
    },
  };
  const QUESTIONS = 4,
    PATIENCE = 60000, // milliseconds for the public servers
    EXPLORER = "https://testnet.zecblock.com/tx/";
  const $ = id => document.getElementById(id);
  const store = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem(k));
      } catch {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem(k, JSON.stringify(v));
      } catch {
        /* private mode */
      }
    },
  };
  const asked = new URLSearchParams(location.search);
  let lang = asked.get("lang") || store.get("sm-lang") || (navigator.language.startsWith("ru") ? "ru" : "en");
  if (!T[lang]) lang = "en";
  if (asked.has("lang")) store.set("sm-lang", lang); // the next page speaks it too
  const t = (k, v = {}) => T[lang][k].replace(/\{(\w+)\}/g, (_, x) => v[x] ?? "");
  const el = (tag, text = "", cls = "") => {
    const e = document.createElement(tag);
    e.textContent = text;
    e.className = cls;
    return e;
  };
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
  const link = (text, href) => {
    const a = el("a", text);
    a.href = href;
    return a;
  };
  const phaseName = p => t(p[0] === "N" ? "night" : "day", { n: p.slice(1) }),
    seatName = s => (s ? t("seat", { s }) : t("nobody")),
    result = out => (out ? t("seatOut", { s: out }) : t("nobodyOut")),
    voted = b => (!b ? t("none") : b.vote ? t("seat", { s: b.vote }) : t("blank"));

  // name: which game. at: -1 before the start, then the round; past the last one the game is over.
  // seen: the ballots you opened, as [round, seat]. answer: what you said about the host.
  let s = {},
    job = 0;

  function pick() {
    const all = Object.keys(REAL_GAMES),
      wanted = !s.name && all.find(k => [k, REAL_GAMES[k].reveal.game].includes(asked.get("game"))); // a friend's link
    if (wanted) return wanted;
    const played = store.get("sm-catch")?.played || [];
    let left = all.filter(k => !played.includes(k));
    if (!left.length) left = all.filter(k => k !== s.name);
    return left[Math.floor(Math.random() * left.length)];
  }

  async function open() {
    const mine = ++job,
      name = pick(),
      file = REAL_GAMES[name];
    s = { name, at: -1, seen: [], answer: null, scan: null, ready: false };
    draw();
    let data = null;
    try {
      const late = new Promise((_, fail) => setTimeout(() => fail(new Error("too slow")), PATIENCE));
      data = await Promise.race([
        Chain.rebuild(file.reveal, p => {
          if (mine !== job || s.ready) return;
          s.progress = p;
          drawSource();
        }),
        late,
      ]);
      const got = new Set(data.records.map(r => r.txid)),
        whole = file.records.every(r => got.has(r.txid)); // a stranger's transaction in a newer format is no loss
      if (data.scan.second === false || (data.scan.unread && !whole)) data = null; // the two servers disagree, or left something out
    } catch {
      /* no network, or an old browser */
    }
    if (mine !== job) return;
    const table = data && (await Catch.heard(data).catch(() => null));
    if (!table) data = structuredClone(file);
    s.scan = data.scan || null;
    s.table = table || (await Catch.heard(data));
    s.audit = await ShieldedMafia.verify(data);
    s.lie = Catch.firstLie(s.audit, s.table);
    if (mine !== job) return;
    s.ready = true;
    draw();
  }

  const over = () => s.ready && s.at >= s.table.rounds.length,
    left = () => QUESTIONS - s.seen.length;
  const seenIn = i => s.seen.filter(([r]) => r === i).map(([, seat]) => seat);

  function judge(answer) {
    const order = s.table.rounds.map(r => r.phase),
      lieAt = s.lie ? order.indexOf(s.lie) : -1;
    s.answer = answer;
    s.kind =
      answer === "honest" ? (s.lie ? "fooled" : "trusted") : !s.lie ? "wronged" : lieAt <= s.at ? "caught" : "early";
    const won = s.kind === "caught" || s.kind === "trusted",
      score = store.get("sm-catch") || { right: 0, total: 0, played: [] };
    if (!score.played.includes(s.name)) score.played.push(s.name);
    if (score.played.length >= Object.keys(REAL_GAMES).length) score.played = [s.name];
    score.total++;
    if (won) score.right++;
    store.set("sm-catch", score);
    draw();
    $("act").scrollIntoView({ block: "start", behavior: "smooth" });
  }

  function drawSeats() {
    const i = Math.min(s.at, (s.table?.rounds.length ?? 1) - 1),
      r = s.ready && s.at >= 0 ? s.table.rounds[i] : null,
      day = r && !over() && !s.answer && r.phase[0] === "D";
    $("seats").replaceChildren(
      ...[1, 2, 3, 4, 5, 6].map(seat => {
        const b = el("button", "", "seat"),
          gone = r && !r.alive.includes(seat),
          fell = r && r.out === seat,
          open = r && s.seen.some(([n, x]) => n === i && x === seat),
          talk = el("span", "", "talkbox"),
          figure = el("span", "", "figure"),
          plate = el("span", "", "plate"),
          notes = el("span", "", "notes");
        if (open && !s.answer) talk.append(el("span", "→ " + voted(r.ballots[seat]), "bubble"));
        figure.innerHTML = gone || (fell && !day && !s.answer) ? CHAIR : face(seat - 1); // static drawings from faces.js
        plate.append(el("b", t("seat", { s: seat })));
        if (s.answer) notes.append(el("small", t(s.audit.roles[seat]), "role-" + s.audit.roles[seat]));
        if (gone || fell) notes.append(el("small", t("out")));
        if (gone || fell) b.classList.add("out");
        b.dataset.n = seat - 1;
        b.append(talk, figure, plate, notes);
        b.disabled = !(day && !gone && !open && left() > 0);
        if (!b.disabled) {
          b.classList.add("open");
          b.onclick = () => {
            s.seen.push([i, seat]);
            draw();
          };
        }
        return b;
      }),
    );
  }

  function drawSource() {
    const text = s.ready
      ? s.scan
        ? t("scanned", s.scan) + " " + t(s.scan.second ? "second" : "oneServer")
        : t("saved")
      : s.progress
        ? t("reading", s.progress)
        : t("wait");
    $("source").textContent = text;
    const wait = document.querySelector("#act .scan");
    if (wait) wait.textContent = s.ready && s.scan ? t("fresh") : text;
  }

  function drawLog() {
    const line = (text, { txid, height }) => {
        const li = el("li", text + " · ");
        const a = link(t("block", { n: height }), EXPLORER + txid);
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        li.append(a);
        return li;
      },
      lines = [];
    if (s.ready)
      s.table.rounds.slice(0, s.at + 1).forEach((r, i) => {
        lines.push(line(t("logNight", { phase: phaseName(r.phase), said: result(r.out) }), r));
        for (const seat of seenIn(i))
          if (r.ballots[seat])
            lines.push(
              line(
                t("logBallot", { phase: phaseName(r.phase), s: seat, vote: voted(r.ballots[seat]) }),
                r.ballots[seat],
              ),
            );
      });
    if (over()) lines.push(line(t("logEnd"), s.table));
    $("log").replaceChildren(...lines.reverse());
  }

  // Every vote the host announced, next to what the signed ballots give, up to the first lie.
  function votes() {
    const table = el("table", "", "ledger"),
      head = el("tr"),
      days = s.audit.timeline.filter(x => x.phase[0] === "D"),
      stop = days.findIndex(x => x.phase === s.lie);
    head.append(...["phase", "said", "real", "ballots"].map(k => el("th", t(k))));
    table.append(
      head,
      ...(stop < 0 ? days : days.slice(0, stop + 1)).map(x => {
        const said = s.table.rounds.find(r => r.phase === x.phase).out,
          line = el("tr"),
          cell = el("td");
        for (const [seat, vote] of Object.entries(x.acts)) {
          const one = el("span", "", "voice");
          one.innerHTML = mini(seat - 1);
          one.append(`${seat} → ${vote || t("blank")}`);
          cell.append(one);
        }
        line.append(el("td", phaseName(x.phase)), el("td", seatName(said)), el("td", seatName(x.out)), cell);
        if (said !== x.out) line.className = "diff";
        return line;
      }),
    );
    const box = el("div", "", "scroll");
    box.append(table);
    return box;
  }

  function drawVerdict() {
    const won = s.kind === "caught" || s.kind === "trusted",
      lieRound = s.table.rounds.findIndex(r => r.phase === s.lie),
      truth = s.audit.timeline.find(x => x.phase === s.lie),
      told = s.table.rounds[lieRound];
    const box = el("div", "", "ask"),
      head = el("div", "", s.lie ? "bad" : ""),
      failed = s.audit.checks.filter(c => !c.ok),
      score = store.get("sm-catch") || { right: 0, total: 0 },
      host = el("span", "", "culprit");
    head.id = "verdict";
    host.innerHTML = hostFace;
    head.append(el("strong", t(s.kind)));
    if (s.kind === "early") head.append(el("p", t("earlyText")));
    if (s.lie && truth && told && truth.out !== told.out)
      head.append(el("p", t("story", { phase: phaseName(s.lie), said: result(told.out), real: result(truth.out) })));
    else if (s.lie)
      head.append(el("p", t("storyOther", { phase: phaseName(s.lie), check: checkName(failed[0].name, lang) })));
    else head.append(el("p", t("clean")));
    if (s.kind === "caught" && told.phase[0] === "D")
      head.append(el("p", t(Catch.possible(told, seenIn(lieRound)) ? "guess" : "proof")));
    if (s.kind === "fooled") head.append(el("p", t("missed")));
    head.append(host);
    box.append(
      head,
      votes(),
      el(
        "p",
        failed.length
          ? t("checks", { k: failed.length, n: s.audit.checks.length })
          : t("checksOk", { n: s.audit.checks.length }),
      ),
      el("p", t(s.lie ? "told" : "script")),
      el("p", t("score", score), "score"),
    );
    const more = row(button("another", open, true)),
      audit = link(t("audit"), `audit.html#${s.name}`),
      play = link(t("table"), "index.html"),
      dare = button("dare", async () => {
        const url = new URL(`catch.html?game=${REAL_GAMES[s.name].reveal.game}`, location.href).href;
        try {
          await navigator.clipboard.writeText(url);
          dare.textContent = t("copied");
        } catch {
          prompt(t("dare"), url); // the browser does not let the page copy
        }
      });
    audit.className = play.className = "button";
    more.append(dare, audit, play);
    box.append(more);
    box.classList.toggle("cheated", !!s.lie);
    box.dataset.won = won;
    return box;
  }

  function draw() {
    document.documentElement.lang = lang;
    document.querySelectorAll("[data-t]").forEach(e => (e.textContent = t(e.dataset.t)));
    $("lang").textContent = t("other");
    const r = s.ready && s.at >= 0 && !over() ? s.table.rounds[s.at] : null;
    document.documentElement.dataset.time =
      (r || (over() && s.table.rounds.at(-1)))?.phase?.[0] === "D" ? "day" : "night";
    $("phase").textContent = s.answer ? t("books") : r ? phaseName(r.phase) : over() ? t("overTitle") : t("title");
    $("says").textContent = s.answer
      ? ""
      : r
        ? t((r.phase[0] === "D" ? "day" : "night") + (r.out ? "Out" : "None"), { s: r.out })
        : over()
          ? t("won" + s.table.winner)
          : t("intro");
    $("steps").replaceChildren(
      ...(s.ready ? s.table.rounds.slice(0, s.at + 1) : []).map((x, i) => {
        const li = el("li", phaseName(x.phase), x.phase[0]);
        if (i === s.at) li.setAttribute("aria-current", "step");
        return li;
      }),
    );
    const act = $("act"),
      go = () => {
        s.at++;
        draw();
      };
    if (s.answer) act.replaceChildren(drawVerdict());
    else if (over())
      act.replaceChildren(
        el("p", t("decide")),
        row(
          button("lied", () => judge("lied"), true),
          button("honest", () => judge("honest")),
        ),
      );
    else if (r)
      act.replaceChildren(
        el("p", r.phase[0] === "N" ? t("nightAct") : left() ? t("ask", { n: left() }) : t("askNone")),
        row(
          button("next", go, true),
          button("accuse", () => judge("lied")),
        ),
        ...(r.phase[0] === "D" ? [el("p", t("rule3"), "fine after")] : []),
      );
    else {
      const start = button("start", go, true);
      start.classList.add("big");
      start.disabled = !s.ready;
      act.replaceChildren(el("p", t("rule1")), el("p", t("rule2"), "fine"), el("p", "", "fine scan"), row(start));
    }
    drawSeats();
    drawLog();
    drawSource();
  }

  $("hostface").innerHTML = hostFace;
  $("lang").onclick = () => {
    lang = lang === "en" ? "ru" : "en";
    store.set("sm-lang", lang);
    draw();
  };
  open();
  Theatre.room(
    $("room"),
    $("seats"),
    document.querySelector(".table"),
    matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
}
