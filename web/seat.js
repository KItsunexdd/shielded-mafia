// The player's page: joining, reading the host's memos, making a ballot.
const TEXT = {
  en: {
    title: "Your secret seat",
    other: "Русский",
    intro: "Your key and your role stay in this browser. The host and Telegram never get them from this page.",
    joinTitle: "1. Join",
    joinText:
      "1. Paste a new address from your testnet wallet (Zingo on Android, Zkool on iPhone). 2. Create a key: only you can sign ballots with it. 3. Send the command you get to the game's bot, in a private chat. Your wallet needs a few free test coins for the ballots, for example from fauzec.com.",
    addressLabel: "Your shielded testnet address",
    make: "Create my key",
    replace: "You already have a key. A new one can't vote in a game you joined with the old one. Replace it?",
    noKeys: "This browser can't make a key. Open this page over https in a current Chrome, Firefox or Safari.",
    copy: "Copy join command",
    copied: "Copied",
    badAddress: "Paste a shielded testnet address. It starts with utest1.",
    roleTitle: "2. Read your memos",
    roleText:
      'When the game starts, your wallet receives private memos. Paste the first one here, the host\'s promise, and then the one with the word "role". After a night, paste the newest one to read the answer. No voting link from the bot? Paste the memo that starts the round, and vote without it.',
    memoLabel: "Memo from the host",
    read: "Read it",
    badMemo: "This is not a memo from the host. Copy the whole text, from { to }.",
    promise: "This is the host's promise. It must be the same as in the chat: ",
    hostKey: "Host key: {k}. The bot's first message must name the same one.",
    unchecked:
      "Not checked yet: paste the host's promise or open the bot's voting link, and this page will check who signed this role.",
    replaced:
      "Warning: the role you pasted before was signed with another key. This page now shows the right one and keeps the old memo for the audit. Tell the group.",
    manual: "The link doesn't work? Send by hand",
    manualText: "In your wallet, send 0.00001 TAZ to this address with exactly this memo.",
    copyAddress: "Copy address",
    copyMemo: "Copy memo",
    otherGame: "This memo belongs to another game.",
    otherCard:
      "This card is for another key, not yours. If somebody gave it to you, ignore it. If it came to your own wallet, the host has swapped your key: keep the memo and tell the group before anybody votes.",
    dealtBefore:
      "You already had a promise for another game with this key. If this is the same table, the host has started it again, maybe because it didn't like the cards. Ask why.",
    usedKey: "Your key was used in another game. Create a new one, so old votes can't be replayed.",
    spent:
      "This key belongs to the game whose role you have read. Keep it until that game ends. For the next game, create a new one.",
    payTitle: "AI players for your table",
    payText: "This pays the table's host in test coins. Your wallet shows the address and the amount before you send.",
    forged: "Warning: the host of this game did not sign this memo. Don't believe it, and tell the group.",
    noHost:
      "Open the voting link from the bot first, or paste the host's promise, so this page knows the host's key and can check the signature.",
    twoHosts:
      "Warning: this link names another host key than the one this page knows from the promise or from your role. Use only links from the bot. If the bot posted it, tell the group: the host is using two keys.",
    badLink:
      "Warning: the host did not sign this voting link. Somebody may have changed the names or the round. Open the link from the bot's own message.",
    twoPromises:
      "Warning: you have pasted two promises with different host keys, and only one can be real. Compare both with the bot's first message.",
    window: "Every vote stays open for {w} blocks, about {m} min.",
    twoStories:
      "Warning: the host signed two different memos for you, so one of them is a lie. Keep both and tell the group: they are proof.",
    noNight:
      "Warning: this answer is for a later night than your voting link. Open the bot's newest link and try again. If that night has not been played, tell the group.",
    foreign:
      "Warning: the host has a different key for your seat, so your votes won't count. Tell the group, before anybody votes.",
    unsigned: "Warning: this role memo was not signed by the host of this game.",
    roleFirst: "Paste your role memo first.",
    answerNone: "Night {n}: no answer for you. Everybody gets this memo.",
    answerBad: "Night {n}: seat {s} is the mafia.",
    answerGood: "Night {n}: seat {s} is not the mafia.",
    browserHint:
      "Nothing happens? Open this page in your phone's real browser, not inside Telegram. Zkool on iPhone: copy the link and paste it into the address field of Send.",
    noKey: "This browser has no key. Open the page in the browser you joined with.",
    mafia: "Mafia",
    detective: "Detective",
    citizen: "Citizen",
    seat: "seat",
    night: {
      mafia: "Choose a victim.",
      detective: "Choose whom to check. The answer arrives in your wallet.",
      citizen: "Send a blank ballot, so nobody can tell citizens from the mafia.",
    },
    day: "Choose whom to vote out.",
    dayN: "Day {n}. ",
    nightN: "Night {n}. ",
    blank: "Nobody",
    empty: "Blank ballot",
    target: "Seat",
    open: "Open in wallet",
    copyLink: "Copy link",
    scan: "Wallet on another device? Scan the code with it.",
    sendText:
      "Send before the phase closes. Changed your mind? Choose again and send again: the newest choice counts. If the wallet says it has no coins, wait a minute until the first payment is in a block.",
    wait: "Open the link the bot sends for this phase, or paste the newest memo from your wallet.",
    wrongGame: "The bot's link is for another game.",
    dead: "You are out of the game. Dead players can't vote.",
  },
  ru: {
    title: "Твоё тайное место",
    other: "English",
    intro: "Ключ и роль остаются в этом браузере. Ведущий и Telegram не получают их с этой страницы.",
    joinTitle: "1. Вступить",
    joinText:
      "1. Вставь новый адрес из тестового кошелька (Zingo на Android, Zkool на iPhone). 2. Создай ключ: подписывать им голоса можешь только ты. 3. Пришли полученную команду боту игры, в личку. Для голосов нужно немного бесплатных тестовых монет, например с fauzec.com.",
    addressLabel: "Твой защищённый адрес в тестнете",
    make: "Создать ключ",
    replace: "Ключ уже есть. Новым нельзя голосовать в игре, куда ты вступаешь со старым. Заменить?",
    noKeys: "Этот браузер не может создать ключ. Открой страницу по https в свежем Chrome, Firefox или Safari.",
    copy: "Скопировать команду",
    copied: "Скопировано",
    badAddress: "Вставь защищённый тестовый адрес. Он начинается с utest1.",
    roleTitle: "2. Прочитать письма",
    roleText:
      'Когда игра начнётся, в кошелёк придут тайные сообщения. Вставь сюда первое, обещание ведущего, а потом то, где есть слово "role". После ночи вставь самое новое, чтобы узнать ответ. Бот не прислал ссылку? Вставь письмо, которым начинается раунд, и голосуй без неё.',
    memoLabel: "Сообщение от ведущего",
    read: "Прочитать",
    badMemo: "Это не сообщение от ведущего. Скопируй его целиком, от { до }.",
    promise: "Это обещание ведущего. В чате должно быть такое же: ",
    hostKey: "Ключ ведущего: {k}. В первом сообщении бота должен быть такой же.",
    unchecked:
      "Ещё не проверено: вставь обещание ведущего или открой ссылку бота, и страница проверит, кто подписал эту роль.",
    replaced:
      "Осторожно: роль, которую ты вставлял раньше, подписана другим ключом. Теперь страница показывает верную, а старое письмо хранит для проверки. Скажи группе.",
    manual: "Ссылка не работает? Отправь вручную",
    manualText: "Отправь из кошелька 0.00001 TAZ на этот адрес ровно с таким сообщением.",
    copyAddress: "Скопировать адрес",
    copyMemo: "Скопировать сообщение",
    otherGame: "Это сообщение из другой игры.",
    otherCard:
      "Эта карта для другого ключа, не для твоего. Если её тебе кто-то прислал, не обращай внимания. Если она пришла на твой кошелёк, ведущий подменил твой ключ: сохрани сообщение и скажи группе до голосования.",
    dealtBefore:
      "С этим ключом у тебя уже было обещание другой игры. Если стол тот же, ведущий начал заново, возможно, из-за неудобной раздачи. Спроси почему.",
    usedKey: "Твой ключ уже был в другой игре. Создай новый, чтобы никто не повторил старые голоса.",
    spent:
      "Этот ключ от игры, в которой ты уже знаешь свою роль. Не меняй его до конца той игры. Для следующей создай новый.",
    payTitle: "ИИ-игроки для вашего стола",
    payText: "Это оплата ведущему стола тестовыми монетами. Перед отправкой кошелёк покажет адрес и сумму.",
    forged: "Осторожно: это письмо подписал не ведущий этой игры. Не верь ему и скажи группе.",
    noHost:
      "Сначала вставь обещание ведущего или открой ссылку для голосования от бота: из неё страница узнает ключ ведущего и проверит подпись.",
    twoHosts:
      "Осторожно: в этой ссылке другой ключ ведущего, не тот, что в обещании или под твоей ролью. Открывай только ссылки от бота. Если её прислал бот, скажи группе: у ведущего два ключа.",
    badLink:
      "Осторожно: эту ссылку для голосования подписал не ведущий. Кто-то мог поменять в ней имена или раунд. Открой ссылку из сообщения самого бота.",
    twoPromises:
      "Осторожно: ты вставил два обещания с разными ключами ведущего, а настоящим может быть только одно. Сравни оба с первым сообщением бота.",
    window: "На каждое голосование даётся {w} бл., примерно {m} мин.",
    twoStories:
      "Осторожно: ведущий подписал для тебя два разных письма, одно из них ложь. Сохрани оба и скажи группе: это доказательство.",
    noNight:
      "Осторожно: это ответ за более позднюю ночь, чем в твоей ссылке. Открой самую новую ссылку бота и попробуй снова. Если такой ночи ещё не было, скажи группе.",
    foreign:
      "Осторожно: у ведущего другой ключ для твоего места, твои голоса не засчитаются. Скажи об этом группе до голосования.",
    unsigned: "Осторожно: это письмо с ролью подписал не ведущий этой игры.",
    roleFirst: "Сначала вставь письмо с ролью.",
    answerNone: "Ночь {n}: ответа для тебя нет. Такое письмо приходит всем.",
    answerBad: "Ночь {n}: место {s} это мафия.",
    answerGood: "Ночь {n}: место {s} не мафия.",
    browserHint:
      "Ничего не происходит? Открой страницу в обычном браузере телефона, а не внутри Telegram. Zkool на iPhone: скопируй ссылку и вставь её в поле адреса на экране отправки.",
    noKey: "В этом браузере нет ключа. Открой страницу там, где вступал в игру.",
    mafia: "Мафия",
    detective: "Комиссар",
    citizen: "Мирный житель",
    seat: "место",
    night: {
      mafia: "Выбери жертву.",
      detective: "Выбери, кого проверить. Ответ придёт в кошелёк.",
      citizen: "Отправь пустой голос, чтобы никто не отличил мирных от мафии.",
    },
    day: "Выбери, кого выгнать.",
    dayN: "День {n}. ",
    nightN: "Ночь {n}. ",
    blank: "Никого",
    empty: "Пустой голос",
    target: "Место",
    open: "Открыть в кошельке",
    copyLink: "Скопировать ссылку",
    scan: "Кошелёк на другом устройстве? Отсканируй код.",
    sendText:
      "Отправь до конца фазы. Если решишь иначе, выбери и отправь ещё раз: считается самый новый выбор. Если кошелёк пишет, что монет нет, подожди минуту, пока первый перевод попадёт в блок.",
    wait: "Открой ссылку, которую бот пришлёт для этой фазы, или вставь самое новое письмо из кошелька.",
    wrongGame: "Ссылка бота от другой игры.",
    dead: "Ты выбыл из игры. Мёртвые не голосуют.",
  },
};
const $ = id => document.getElementById(id),
  KEY = "shielded-mafia-key",
  ROLE = "shielded-mafia-role";
let lang = navigator.language.startsWith("ru") ? "ru" : "en",
  choice = null,
  note = null;
try {
  lang = JSON.parse(localStorage.getItem("sm-lang")) || lang;
} catch {
  /* storage is blocked */
} // the same choice as in the practice game
const t = (k, v = {}) => TEXT[lang][k].replace(/\{(\w)\}/g, (all, x) => v[x] ?? all);
const stored = k => {
  try {
    return JSON.parse(localStorage.getItem(k));
  } catch {
    return null;
  }
};
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
function flash(button, key) {
  button.textContent = t("copied");
  setTimeout(() => (button.textContent = t(key)), 1500);
}
const problem = (id, key, v) => ($(id).textContent = key ? t(key, v) : "");

async function draw() {
  document.documentElement.lang = lang;
  document.querySelectorAll("[data-t]").forEach(e => (e.textContent = t(e.dataset.t)));
  $("lang").textContent = t("other");
  $("memoNote").textContent = note
    ? `${t(note[0])}${note[1]}. ${t("hostKey", { k: note[2].slice(0, 32) })} ${t("window", { w: note[3], m: Math.max(1, Math.round((note[3] * 25) / 60)) })}`
    : "";
  const key = stored(KEY),
    role = stored(ROLE),
    bill = Play.bill(location.hash),
    [table, real] = await Play.round(location.hash, role?.open);
  const mine = table && role && table.game === role.g,
    promised = role && key?.promise?.g === role.g ? key.promise.h : null;
  // Anybody can post a link, so its host key is trusted only if that key signed the role. A promise read earlier names the key too.
  if (
    mine &&
    !role.host &&
    role.k === key?.public.slice(0, 32) &&
    (promised || table.host) === table.host &&
    (await ShieldedMafia.signed(role.memo, table.host))
  ) {
    save(ROLE, Object.assign(role, { host: table.host }));
    save(KEY, Object.assign(key, { game: role.g })); // only a proven role uses the key up
  }
  if (mine && real && table.host === role.host && +table.phase[1] > (role.night || 0))
    save(ROLE, Object.assign(role, { night: +table.phase[1] }));
  $("pay").hidden = !bill;
  $("join").hidden = !!bill;
  $("memos").hidden = !!bill || !key; // nothing to read before there is a key
  if (bill) {
    $("payOpen").href = bill;
    $("payQr").innerHTML = QR.svg(bill);
  }
  $("joinOut").hidden = $("copyJoin").hidden = !key || !!key.game;
  problem("spent", key?.game ? "spent" : null);
  if (key) $("joinOut").textContent = `/join ${key.address} ${key.public}`;
  $("vote").hidden = !role || !key || !!bill; // someone else may be looking at the payment code
  if (table && !key) problem("spent", "noKey"); // often the link was opened inside Telegram
  if (!role || !key) return;
  if (mine) $("join").before($("vote")); // came from the bot's link: the vote goes first
  $("role").textContent = `${t(role.role)}, ${t("seat")} ${role.s}`;
  const host = role.host || promised || (mine ? table.host : null);
  const doubt =
    (await Play.doubt(role.memo, role, key, host)) ||
    (!mine ? null : table.host !== host ? "twoHosts" : real ? null : "badLink");
  problem("doubt", doubt);
  $("hostKey").textContent = host ? t("hostKey", { k: host.slice(0, 32) }) : t("unchecked");
  $("answers").replaceChildren(
    ...Object.entries(role.answers || {}).map(([p, f]) => {
      const li = document.createElement("li");
      li.textContent = t(!f ? "answerNone" : f[1] ? "answerBad" : "answerGood", { n: p.slice(1), s: f && f[0] });
      return li;
    }),
  );
  if (table) document.documentElement.dataset.time = table.phase[0] === "D" ? "day" : "night";
  const ready = mine && !doubt && table.alive.includes(role.s); // never ask for a vote that a warning is about
  $("hint").textContent = !table
    ? ""
    : !mine
      ? t("wrongGame")
      : doubt
        ? ""
        : !ready
          ? t("dead")
          : table.phase[0] === "D"
            ? t("dayN", { n: table.phase[1] }) + t("day")
            : t("nightN", { n: table.phase[1] }) + TEXT[lang].night[role.role];
  $("wait").hidden = !!table;
  const seats = !ready
    ? []
    : table.phase[0] === "N" && role.role === "citizen"
      ? [0]
      : [...table.alive.filter(n => n !== role.s), 0];
  if (!seats.includes(choice?.target)) choice = null;
  $("targets").replaceChildren(
    ...seats.map(n => {
      const b = document.createElement("button");
      b.textContent = n
        ? `${n}. ${table.names[n - 1] || t("target")}`
        : t(role.role === "citizen" && table.phase[0] === "N" ? "empty" : "blank");
      b.setAttribute("aria-pressed", choice?.target === n);
      b.onclick = () => choose(n, key, role, table);
      return b;
    }),
  );
  $("send").hidden = !choice;
  if (choice) {
    $("open").href = choice.link;
    $("rawAddress").textContent = role.b;
    $("rawMemo").textContent = choice.memo;
    $("qr").innerHTML = QR.svg(choice.link);
  }
}
async function choose(target, key, role, table) {
  const n = (key.n || 0) + 1; // every choice gets a higher number, and the highest one counts
  save(KEY, { ...key, n });
  const memo = await Play.ballot(key.secret, role.g, table.phase, target, n);
  choice = { target, memo, link: Play.link(role.b, memo) };
  draw();
}
$("lang").onclick = () => {
  lang = lang === "ru" ? "en" : "ru";
  save("sm-lang", lang);
  draw();
};
$("make").onclick = async () => {
  const address = $("address").value.trim();
  if (!/^utest1[a-z0-9]{50,400}$/.test(address)) return problem("joinError", "badAddress");
  if (stored(KEY) && !confirm(t("replace"))) return;
  try {
    save(KEY, { address, n: 0, ...(await Play.newKey()) });
  } catch {
    return problem("joinError", "noKeys");
  }
  problem("joinError");
  localStorage.removeItem(ROLE);
  choice = note = null;
  draw();
};
$("copyJoin").onclick = async () => {
  await navigator.clipboard.writeText($("joinOut").textContent);
  flash($("copyJoin"), "copy");
};
$("copyVote").onclick = async () => {
  await navigator.clipboard.writeText($("open").href);
  flash($("copyVote"), "copyLink");
};
$("copyAddress").onclick = async () => {
  await navigator.clipboard.writeText($("rawAddress").textContent);
  flash($("copyAddress"), "copyAddress");
};
$("copyMemo").onclick = async () => {
  await navigator.clipboard.writeText($("rawMemo").textContent);
  flash($("copyMemo"), "copyMemo");
};
$("copyPay").onclick = async () => {
  await navigator.clipboard.writeText($("payOpen").href);
  flash($("copyPay"), "copyLink");
};
$("read").onclick = async () => {
  const memo = $("memo").value.trim(),
    d = Play.read(memo),
    key = stored(KEY),
    role = stored(ROLE),
    [table, real] = await Play.round(location.hash, role?.open);
  const promised = d && key?.promise?.g === d.g ? key.promise.h : null;
  const host = (role?.g === d?.g && role?.host) || promised || (table?.game === d?.g && table?.host);
  let wrong = null;
  if (!d) wrong = "badMemo";
  else if (d.t === "C")
    wrong = (await ShieldedMafia.signed(memo, d.h)) ? null : "forged"; // a promise names its own key, a link can't judge it
  else if (!key) wrong = "noKey";
  else if (d.t === "R")
    wrong =
      key.game && key.game !== d.g
        ? "usedKey" // without a promise draw() checks who signed it
        : d.k !== key.public.slice(0, 32)
          ? "otherCard" // another player's genuine card must not make an honest host look like a liar
          : promised && !(await ShieldedMafia.signed(memo, promised))
            ? "forged"
            : null;
  else if (!role) wrong = "roleFirst";
  else if (d.g !== role.g || (d.t === "I" && d.s !== role.s)) wrong = "otherGame";
  else if (!host) wrong = "noHost";
  else wrong = (await ShieldedMafia.signed(memo, host)) ? null : "forged";
  // The first memo is kept. A second, different one with the same signature means two stories.
  const before =
    !wrong &&
    d.g === role?.g &&
    { R: role.memo, I: role.memos?.[d.p], P: role.open?.phase === d.p && role.open?.memo }[d.t];
  if (
    !wrong &&
    d.t === "I" &&
    +d.p[1] > Math.max(table?.game === d.g && table.host === host && real ? table.phase[1] : 0, role.night || 0)
  )
    wrong = "noNight";
  else if (before && before !== memo)
    wrong = !host
      ? "noHost"
      : !(await ShieldedMafia.signed(memo, host))
        ? "forged"
        : (await ShieldedMafia.signed(before, host))
          ? "twoStories"
          : null;
  // Every memo that only a host could have written is kept, so the audit page can check it later.
  let extra = (role?.g === d?.g && role?.extra) || [],
    warn = null;
  if ((wrong === "twoStories" || wrong === "noNight") && !extra.includes(memo))
    save(ROLE, { ...role, extra: [...extra, memo] });
  if (!wrong && d.t === "R" && before && before !== memo && role.k === d.k) {
    extra = [...extra, before];
    warn = "replaced";
  }
  if (!wrong && d.t === "C") {
    note = ["promise", d.c, d.h, d.w];
    const old = key?.promise?.g === d.g ? key.promise : null,
      told = [...new Set([...(old?.told || []), memo])]; // all are kept for the audit page
    if (key) save(KEY, { ...key, promise: { g: d.g, h: (role?.g === d.g && role.host) || d.h, told } }); // until a role is proven, the newest one counts
    if (key?.promise && !old && !key.game) warn = "dealtBefore";
    else if (old && old.h !== d.h) warn = "twoPromises";
    else if (told.length > 1) warn = "twoStories";
    if (((role?.g === d.g && role.host) || (table?.game === d.g && table.host) || d.h) !== d.h) warn = "twoHosts";
  } else note = null;
  problem("memoError", wrong || warn);
  if (wrong) return draw();
  if (d.t === "R" && before !== memo) {
    save(ROLE, { ...d, memo, host: null, answers: {}, extra });
    choice = null;
  }
  if (d.t === "I")
    save(ROLE, { ...role, answers: { ...role.answers, [d.p]: d.f }, memos: { ...role.memos, [d.p]: memo } });
  if (d.t === "P" && (!role.open || Play.later(d.p, role.open.phase)))
    save(ROLE, { ...role, open: { memo, host, phase: d.p } });
  $("memo").value = "";
  draw();
};
addEventListener("hashchange", () => {
  choice = null;
  draw();
});
draw();
