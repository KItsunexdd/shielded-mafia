// Opens web/play.html with a minimal stand-in for the browser and plays every role in both kinds of phase.
const fs = require("fs"),
  path = require("path"),
  vm = require("vm"),
  web = path.join(__dirname, "..", "web");
const html = fs.readFileSync(path.join(web, "play.html"), "utf8"),
  scripts = [...html.matchAll(/<script src="(\w+\.js)\?v=\d+">/g)].map(m => m[1]);
const ids = [...html.matchAll(/id="(\w+)"/g)].map(m => m[1]);

function open(language, store, hash) {
  const make = () => ({
    textContent: "",
    value: "",
    hidden: false,
    style: {},
    dataset: {},
    children: [],
    attrs: {},
    setAttribute(k, v) {
      this.attrs[k] = v;
    },
    replaceChildren(...c) {
      this.children = c;
    },
    before() {},
  });
  const all = Object.fromEntries(ids.map(id => [id, make()]));
  const page = vm.createContext({
    crypto,
    btoa,
    atob,
    TextEncoder,
    TextDecoder,
    URLSearchParams,
    setTimeout,
    console,
    navigator: { language },
    location: { hash },
    addEventListener() {},
    confirm: () => true,
    localStorage: {
      getItem: k => store[k] ?? null,
      setItem: (k, v) => {
        store[k] = v;
      },
      removeItem: k => {
        delete store[k];
      },
    },
    document: {
      documentElement: { dataset: {} },
      getElementById: id => all[id],
      querySelectorAll: () => [],
      createElement: make,
    },
  });
  for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(web, f), "utf8"), page);
  return all;
}
async function link(who, hash) {
  // what Host.sign_link() makes
  const key = await crypto.subtle.importKey("jwk", who.secret, "Ed25519", false, ["sign"]);
  return (
    hash +
    "&x=" +
    Buffer.from(
      await crypto.subtle.sign("Ed25519", key, new TextEncoder().encode("voting link " + hash.slice(1))),
    ).toString("hex")
  );
}
const settle = () => new Promise(r => setTimeout(r, 120));
process.on("unhandledRejection", e => {
  console.error(e);
  process.exit(1);
});

(async () => {
  const P = require(path.join(web, "play.js")),
    seen = {},
    host = await P.newKey(),
    key = await P.newKey();
  for (const language of ["en", "ru"])
    for (const role of ["mafia", "detective", "citizen"])
      for (const phase of ["N1", "D1"]) {
        const memo = await P.seal(host.secret, "R", "0badcafe", {
          s: 1,
          role,
          k: key.public.slice(0, 32),
          b: "utest1ballot",
        });
        const store = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
        const all = open(
          language,
          store,
          await link(host, `#g=0badcafe&p=${phase}&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`),
        );
        all.memo.value = memo;
        all.read.onclick();
        await settle();
        const buttons = all.targets.children.map(b => b.textContent);
        if (buttons.length) {
          all.targets.children[0].onclick();
          await settle();
        }
        if (all.doubt.textContent) throw new Error(all.doubt.textContent);
        seen[`${language}/${role}/${phase}`] = [
          all.hint.textContent,
          buttons,
          all.open.href || "",
          all.role.textContent,
        ];
      }
  // A night answer counts only with the signature of the host from the bot's link.
  const stranger = await P.newKey(),
    answers = {};
  for (const [who, signer] of [
    ["host", host],
    ["stranger", stranger],
  ]) {
    const role = await P.seal(host.secret, "R", "0badcafe", {
      s: 1,
      role: "detective",
      k: key.public.slice(0, 32),
      b: "utest1ballot",
    });
    const all = open(
      "en",
      { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
      await link(host, `#g=0badcafe&p=D1&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`),
    );
    all.memo.value = role;
    all.read.onclick();
    await settle();
    all.memo.value = await P.seal(signer.secret, "I", "0badcafe", { p: "N1", s: 1, f: [2, true] });
    all.read.onclick();
    await settle();
    answers[who] = [all.answers.children.map(li => li.textContent), all.memoError.textContent];
  }
  // A host tells the same player two stories, the second from some other wallet.
  const says = (kind, fields) => P.seal(host.secret, kind, "0badcafe", fields),
    store = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
  const seat = open("en", store, await link(host, `#g=0badcafe&p=D1&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`)),
    stories = [],
    R = { k: key.public.slice(0, 32), b: "utest1ballot" };
  for (const [kind, fields] of [
    ["R", { s: 1, role: "citizen", ...R }],
    ["R", { s: 1, role: "mafia", ...R }],
    ["I", { p: "N1", s: 1, f: [2, false] }],
    ["I", { p: "N1", s: 1, f: [2, true] }],
    ["I", { p: "N2", s: 1, f: null }],
  ]) {
    seat.memo.value = await says(kind, fields);
    seat.read.onclick();
    await settle();
    stories.push(seat.memoError.textContent);
  }
  // A stranger posts a link with a key of their own before the bot does.
  const trap = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
    links = [];
  const visit = async who => open("en", trap, await link(who, `#g=0badcafe&p=D1&a=1,2,3&h=${who.public}&n=Me,Ada,Bob`));
  const read = async (page, memo) => {
    page.memo.value = memo;
    page.read.onclick();
    await settle();
    return page.memoError.textContent;
  };
  let page = await visit(stranger);
  await read(page, await says("R", { s: 1, role: "detective", ...R }));
  links.push(page.doubt.textContent);
  page = await visit(host);
  await settle();
  links.push(page.doubt.textContent, await read(page, await says("I", { p: "N1", s: 1, f: [2, true] })));
  page = await visit(stranger);
  await settle();
  links.push(page.doubt.textContent);
  // The same two stories before any link was opened: the first role must not disappear.
  const early = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
  page = open("en", early, "");
  await read(page, await says("R", { s: 1, role: "citizen", ...R }));
  links.push(
    await read(page, await says("R", { s: 1, role: "mafia", ...R })),
    JSON.parse(early["shielded-mafia-role"]).role,
    JSON.parse(early["shielded-mafia-key"]).game || "free",
  );
  // Somebody sends the player a genuine card of their own. The honest host must not look like a liar, in either order.
  const cards = [],
    bob = await says("R", { s: 2, role: "mafia", k: "b".repeat(32), b: "utest1other" });
  for (const order of [
    [await says("R", { s: 1, role: "citizen", ...R }), bob],
    [bob, await says("R", { s: 1, role: "citizen", ...R })],
  ]) {
    const mine = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
    page = open("en", mine, await link(host, `#g=0badcafe&p=D1&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`));
    const said = [await read(page, order[0]), await read(page, order[1])];
    cards.push([...said, JSON.parse(mine["shielded-mafia-role"]).role, page.targets.children.length]);
  }
  // The host deals again with the same keys.
  const twice = open("en", { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) }, ""),
    later = await P.newKey(),
    vow = (by, g) => P.seal(by.secret, "C", g, { c: g + "1".repeat(56), r: "2".repeat(64), h: by.public, b: 9, w: 6 });
  cards.push([await read(twice, await vow(host, "0badcafe")), await read(twice, await vow(later, "0badbeef"))]);
  // The player has read the promise first. A role signed with a second key of the same host is refused, whatever the link says.
  const pinned = [],
    book = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
  const second = open("en", book, await link(stranger, `#g=0badcafe&p=N1&a=1,2,3&h=${stranger.public}&n=Me,Ada,Bob`));
  const C = by =>
    P.seal(by.secret, "C", "0badcafe", { c: "0badcafe" + "1".repeat(56), r: "2".repeat(64), h: by.public, b: 9, w: 6 });
  await read(second, await C(stranger)); // whatever was pinned first, the real promise replaces it
  pinned.push(await read(second, await C(host)), second.memoNote.textContent);
  pinned.push(
    await read(second, await P.seal(stranger.secret, "R", "0badcafe", { s: 1, role: "citizen", ...R })),
    second.role.textContent,
    second.targets.children.length,
  );
  const good = open("en", book, await link(host, `#g=0badcafe&p=N1&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`));
  await read(good, await says("R", { s: 1, role: "detective", ...R }));
  pinned.push(good.targets.children.length);
  const late = open("en", book, "");
  pinned.push(
    await read(late, await says("I", { p: "N2", s: 1, f: [2, true] })),
    late.answers.children.map(li => li.textContent),
  );
  const trapped = [];
  {
    const p = open("en", book, await link(stranger, `#g=0badcafe&p=N1&a=1,2,3&h=${stranger.public}&n=Me`));
    await settle();
    trapped.push(p.targets.children.length);
  }
  const other = open(
    "en",
    { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
    await link(host, `#g=0badcafe&p=D1&a=1,2,3&h=${host.public}&n=Me`),
  );
  await read(other, await says("R", { s: 1, role: "citizen", ...R, k: stranger.public.slice(0, 32) }));
  trapped.push(other.targets.children.length);
  stories.push(JSON.parse(store["shielded-mafia-role"]).role);
  stories.push(JSON.parse(store["shielded-mafia-role"]).extra.length); // both lies are kept for the audit page
  // A false role with the right seat key, read before any link, then the true one. And a role with somebody else's key.
  const swap = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
    swapped = [];
  let p = open("en", swap, "");
  await read(p, await P.seal(stranger.secret, "R", "0badcafe", { s: 1, role: "citizen", ...R }));
  swapped.push(p.hostKey.textContent);
  p = open("en", swap, await link(host, `#g=0badcafe&p=N1&a=1,2,3&h=${host.public}&n=Me`));
  await settle();
  swapped.push(p.targets.children.length);
  swapped.push(
    await read(p, await says("R", { s: 1, role: "mafia", ...R })),
    p.targets.children.length,
    JSON.parse(swap["shielded-mafia-role"]).extra.length,
  );
  const lure = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
  p = open("en", lure, await link(stranger, `#g=0badcafe&p=N1&a=1,2,3&h=${stranger.public}&n=Me`));
  await read(p, await P.seal(stranger.secret, "R", "0badcafe", { s: 1, role: "citizen", b: "x", k: "0".repeat(32) }));
  p = open("en", lure, await link(host, `#g=0badcafe&p=N1&a=1,2,3&h=${host.public}&n=Me`));
  swapped.push(await read(p, await says("R", { s: 1, role: "mafia", ...R })), p.targets.children.length);
  p.targets.children[0].onclick();
  await settle();
  swapped.push(
    p.rawAddress.textContent,
    P.read(p.rawMemo.textContent) === null && p.rawMemo.textContent.startsWith('{"zm":2,"t":"A","g":"0badcafe"'),
  );
  // Somebody edits the host's own link: other names, another round, a missing player, no signature.
  const edited = [],
    honest = await link(host, `#g=0badcafe&p=D1&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`),
    safe = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
  await read(open("en", safe, honest), await says("R", { s: 1, role: "detective", ...R }));
  for (const bad of [
    honest,
    honest.replace("Ada,Bob", "Bob,Ada"),
    honest.replace("p=D1", "p=N6"),
    honest.replace("1,2,3", "1,2"),
    honest.split("&x=")[0],
  ]) {
    const q = open("en", safe, bad);
    await settle();
    edited.push([q.targets.children.length, q.doubt.textContent, JSON.parse(safe["shielded-mafia-role"]).night || 0]);
  }
  p = open("en", safe, honest);
  await read(p, await says("I", { p: "N3", s: 1, f: [2, true] }));
  edited.push(JSON.parse(safe["shielded-mafia-role"]).extra.length); // proof of a lie is kept
  // Two promises: one from another key, then a second one with the same key.
  const vows = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
    promises = [];
  p = open("en", vows, "");
  for (const by of [host, host, stranger]) promises.push(await read(p, await C(by)));
  promises.push(
    await read(p, await C(host)),
    await read(p, await says("C", { c: "0badcafe" + "3".repeat(56), r: "2".repeat(64), h: host.public, b: 9, w: 2 })),
    JSON.parse(vows["shielded-mafia-key"]).promise.told.length,
  );
  // The bot gave this player no link. The memo that starts a round is enough to vote, but only the host's, and the newest one wins.
  const alone = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) },
    rounds = [];
  p = open("en", alone, "");
  const start = (phase, a, by = host) => P.seal(by.secret, "P", "0badcafe", { p: phase, a, r: null });
  await read(p, await C(host));
  await read(p, await says("R", { s: 1, role: "detective", ...R }));
  rounds.push(p.targets.children.length, await read(p, await start("N1", [1, 2, 3, 4, 5, 6], stranger)));
  for (const memo of [
    await start("N1", [1, 2, 3, 4, 5, 6]),
    await start("D1", [1, 2, 3, 4, 5]),
    await start("N1", [1, 2, 3, 4, 5, 6]), // an old one changes nothing
    await start("D1", [1, 2, 3]), // a second story about the same round
  ])
    rounds.push(await read(p, memo), p.hint.textContent, p.targets.children.map(b => b.textContent).join());
  p.targets.children[0].onclick();
  await settle();
  rounds.push(JSON.parse(p.rawMemo.textContent).p, JSON.parse(alone["shielded-mafia-role"]).extra.length);
  p = open("en", alone, await link(host, `#g=0badcafe&p=N2&a=1,2,4&h=${host.public}&n=Me,Ada,Bob,Dan`)); // a newer link
  await settle();
  rounds.push(p.hint.textContent, p.targets.children.map(b => b.textContent).join());
  const card = { g: "0badcafe", s: 1, role: "mafia", memo: "{}", answers: {} }; // a player who had a game before
  const till = open(
    "en",
    {
      "sm-lang": '"en"',
      "shielded-mafia-role": JSON.stringify(card),
      "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, game: "0badcafe", ...key }),
    },
    `#pay=utest1${"q".repeat(60)}&amount=0.005`,
  );
  await settle();
  console.log(
    JSON.stringify({
      seen,
      answers,
      stories,
      links,
      edited,
      promises,
      rounds,
      pinned,
      cards,
      trapped,
      swapped,
      bill: [till.pay.hidden, till.payOpen.href],
      till: [till.vote.hidden, till.copyJoin.hidden, till.spent.textContent],
    }),
  );
})();
