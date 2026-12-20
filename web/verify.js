// Second implementation of the audit. Runs entirely in the browser.
// Written against the same rules as shielded_mafia/verify.py; tests compare the two.
(function (root) {
  const ROLES = ["mafia", "detective", "citizen", "citizen", "citizen", "citizen"];
  const MAX_ROUNDS = 6,
    BALLOT_BASE = 1000;

  async function h(...parts) {
    const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(parts.join("|")));
    return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
  }
  const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
  const byOrder = (a, b) => a.height - b.height || (a.txid < b.txid ? -1 : a.txid > b.txid ? 1 : a.out - b.out);
  const sorted = set => [...set].sort((a, b) => a - b);

  // Every memo has exactly one legal spelling. protocol.py holds the same table.
  const HEX = "[0-9a-f]",
    PHASE = '"[ND][1-9]"',
    SEATS = "\\[(?:[1-6](?:,[1-6]){0,5})?\\]",
    NUMBER = "(?:0|[1-9][0-9]{0,8})";
  const LAST = `(?:null|\\{"p":${PHASE},"out":[0-6]\\})`;
  const FIELDS = {
    C: `"c":"${HEX}{64}","r":"${HEX}{64}","h":"${HEX}{64}","b":${NUMBER},"w":${NUMBER}`,
    R: `"s":[1-6],"role":"(?:mafia|detective|citizen)","k":"${HEX}{32}","b":"[a-z0-9]{1,200}"`,
    P: `"p":${PHASE},"a":${SEATS},"r":${LAST}`,
    I: `"p":"N[1-9]","s":[1-6],"f":(?:null|\\[[1-6],(?:true|false)\\])`,
    E: `"w":"(?:town|mafia|draw)","a":${SEATS},"r":${LAST}`,
    A: `"p":${PHASE},"v":[0-6],"n":${NUMBER}`,
  };
  const MEMOS = Object.entries(FIELDS).map(
    ([kind, fields]) => new RegExp(`^\\{"zm":2,"t":"${kind}","g":"${HEX}{8}",${fields},"x":"${HEX}{128}"\\}$`),
  );
  const parse = memo =>
    typeof memo === "string" && memo.length <= 512 && MEMOS.some(m => m.test(memo)) ? JSON.parse(memo) : null;

  async function deal(seed) {
    const cards = [...ROLES];
    for (let i = cards.length - 1; i > 0; i--) {
      const j = parseInt((await h(seed, "shuffle", i)).slice(0, 12), 16) % (i + 1);
      [cards[i], cards[j]] = [cards[j], cards[i]];
    }
    return Object.fromEntries(cards.map((role, i) => [i + 1, role]));
  }

  const unhex = t => Uint8Array.from(t.match(/../g), b => parseInt(b, 16));
  const known = new Map(); // point -> is it good
  function signed(memo, publicKey) {
    // the signature covers everything before it
    const at = memo.lastIndexOf(',"x":"');
    return checked(memo.slice(0, at), memo.slice(at + 6, at + 134), publicKey);
  }
  async function checked(text, signature, publicKey) {
    try {
      const key = await crypto.subtle.importKey("raw", unhex(publicKey), "Ed25519", false, ["verify"]);
      // Browsers disagree about signatures with a point outside the main group. An honest signer never makes one.
      for (const point of [publicKey, signature.slice(0, 64)]) {
        if (!known.has(point)) known.set(point, validKey(point));
        if (!known.get(point)) return false;
      }
      return await crypto.subtle.verify("Ed25519", key, unhex(signature), new TextEncoder().encode(text));
    } catch {
      return false;
    }
  }

  // Ed25519 point arithmetic, only to refuse points outside the large prime-order group:
  // libraries disagree about which signatures with such points are valid.
  const Q = 2n ** 255n - 19n,
    ORDER = 2n ** 252n + 27742317777372353535851937790883648493n;
  const mod = x => ((x % Q) + Q) % Q;
  const power = (x, n) => {
    let r = 1n;
    for (x = mod(x); n; n >>= 1n, x = (x * x) % Q) if (n & 1n) r = (r * x) % Q;
    return r;
  };
  const CURVE = mod(-121665n * power(121666n, Q - 2n)),
    ROOT = power(2n, (Q - 1n) / 4n);
  const add = (p, q) => {
    const a = mod((p[1] - p[0]) * (q[1] - q[0])),
      b = mod((p[1] + p[0]) * (q[1] + q[0]));
    const c = mod(2n * p[3] * q[3] * CURVE),
      d = mod(2n * p[2] * q[2]),
      e = b - a,
      f = d - c,
      g = d + c,
      k = b + a;
    return [mod(e * f), mod(g * k), mod(f * g), mod(e * k)];
  };
  function validKey(text) {
    if (!/^[0-9a-f]{64}$/.test(text)) return false;
    const raw = BigInt("0x" + text.match(/../g).reverse().join("")),
      y = raw & (2n ** 255n - 1n);
    if (y >= Q) return false;
    const square = mod((y * y - 1n) * power(CURVE * y * y + 1n, Q - 2n));
    let x = power(square, (Q + 3n) / 8n);
    if (mod(x * x - square)) x = mod(x * ROOT);
    if (mod(x * x - square) || x === 0n) return false;
    if ((x & 1n) !== raw >> 255n) x = Q - x;
    let sum = [0n, 1n, 1n, 0n],
      point = [x, y, 1n, mod(x * y)];
    for (let n = ORDER; n; n >>= 1n, point = add(point, point)) if (n & 1n) sum = add(sum, point);
    return sum[0] === 0n && sum[1] === sum[2];
  }
  const validRoster = roster =>
    [
      ["a", /^[a-z0-9]{1,200}$/],
      ["k", /^[0-9a-f]{64}$/],
    ].every(
      ([field, shape]) =>
        roster.length === 6 && new Set(roster.map(p => p[field])).size === 6 && roster.every(p => shape.test(p[field])),
    ) && roster.every(p => validKey(p.k));

  // The highest counter wins, so a vote can be changed and the host can't undo the change.
  async function collect(records, game, phase, begin, end, alive, roster) {
    const best = {},
      rejected = [];
    for (const r of [...records].sort(byOrder)) {
      const d = r.dir === "in" ? parse(r.memo) : null;
      if (!d || d.t !== "A" || d.g !== game || d.p !== phase) continue;
      const seat = (r.index || 0) - BALLOT_BASE;
      const reason = !alive.has(seat)
        ? "seat is not alive"
        : d.v !== 0 && !alive.has(d.v)
          ? "invalid target"
          : !(await signed(r.memo, roster[seat - 1].k))
            ? "bad signature"
            : r.height > end
              ? "too late"
              : r.height < begin
                ? "too early"
                : null;
      if (reason) rejected.push([seat, reason]);
      else if (!best[seat] || d.n > best[seat][0]) best[seat] = [d.n, d.v];
    }
    return { acts: Object.fromEntries(Object.entries(best).map(([s, [, v]]) => [s, v])), rejected };
  }

  function top(values) {
    const count = new Map();
    for (const v of values) count.set(v, (count.get(v) || 0) + 1);
    const max = Math.max(0, ...count.values());
    return [...count].filter(([, n]) => n === max).map(([v]) => v);
  }

  async function nightResult(seed, phase, roles, alive, acts) {
    const tied = top(
      sorted(alive)
        .filter(s => roles[s] === "mafia" && acts[s] && roles[acts[s]] !== "mafia")
        .map(s => acts[s]),
    );
    const ranked = await Promise.all(tied.map(async t => [await h(seed, "tie", phase, t), t]));
    ranked.sort((a, b) => (a[0] < b[0] ? -1 : 1));
    const answers = Object.fromEntries(
      Object.keys(roles)
        .map(Number)
        .map(s => [
          s,
          alive.has(s) && roles[s] === "detective" && acts[s] ? [acts[s], roles[acts[s]] === "mafia"] : null,
        ]),
    );
    return { out: ranked.length ? ranked[0][1] : 0, answers };
  }
  function dayResult(alive, acts) {
    const tied = top([...alive].map(s => acts[s] || 0));
    return tied.length === 1 ? tied[0] : 0;
  }
  function winner(roles, alive) {
    const bad = [...alive].filter(s => roles[s] === "mafia").length;
    return bad === 0 ? "town" : bad >= alive.size - bad ? "mafia" : null;
  }
  const phases = () => Array.from({ length: MAX_ROUNDS }, (_, n) => ["N" + (n + 1), "D" + (n + 1)]).flat();
  const rosterHash = roster => h("ZM2", "roster", ...roster.map(p => `${p.a}/${p.k}`));
  const commitment = (secret, roster, hostKey, block, window) =>
    h("ZM2", "commit", secret, roster, hostKey, block, window);
  const gameId = commit => commit.slice(0, 8);
  const gameSeed = (secret, block, game, roster) => h("ZM2", "seed", secret, block, game, roster);

  async function verify(data) {
    const found = { checks: [], timeline: [], roles: {}, result: null, commit: null };
    try {
      await audit(data, found);
    } catch {
      found.checks.push({ name: "The game file is complete", ok: false, detail: "a part is missing or malformed" });
    }
    return found;
  }

  // A player holds `memo`. Did the game wallet send it? The viewing key can't show a lie that came
  // from another wallet, but the host's signature on the player's copy can.
  async function held(data, memo) {
    const text = memo.trim(),
      d = parse(text),
      game = data.reveal.game,
      out = data.records.filter(r => r.dir === "out").sort(byOrder);
    const read = out.map(r => [r, parse(r.memo)]).filter(([, m]) => m && m.g === game);
    // The host keeps the spending key, so it could repeat a lie from the game wallet after the end.
    const end = Math.min(...read.filter(([, m]) => m.t === "E").map(([r]) => r.height)),
      sent = out.filter(r => r.height <= end).map(r => r.memo);
    const commit = read.map(([, m]) => m).find(m => m.t === "C");
    if (!d || d.t === "A" || !commit || d.g !== game || !(await signed(text, commit.h))) return "foreign";
    return sent.includes(text) ? "same" : "lie";
  }

  // The file comes from a stranger, so look at its shape before trusting any of it.
  const whole = ({ records, reveal, ballots, block_hash }) =>
    ballots.length === 6 &&
    /^[0-9a-f]{64}$/.test(reveal.secret) && // a short one could be guessed during the game
    [
      reveal.game,
      reveal.secret,
      block_hash ?? "",
      ...ballots,
      ...reveal.roster.flatMap(p => [p.a, p.k]),
      ...records.flatMap(r => [r.txid, r.dir]),
    ].every(x => typeof x === "string") &&
    records.every(
      r =>
        [r.height, r.out, r.index || 0].every(Number.isInteger) && (r.dir !== "out" || typeof r.address === "string"),
    );

  async function audit(data, found) {
    if (!whole(data)) throw new TypeError("incomplete");
    const { reveal, records } = data,
      { game, secret, roster } = reveal,
      { checks, timeline } = found;
    const everyone = roster.map(p => p.a).sort(),
      places = [1, 2, 3, 4, 5, 6];
    const check = (name, ok, detail) => (checks.push({ name, ok: !!ok, detail: ok ? "" : detail }), !!ok);

    // Everything the game wallet ever wrote, up to its final message.
    let sent = records
      .filter(r => r.dir === "out")
      .sort(byOrder)
      .map(r => [r, parse(r.memo)]);
    const mine = kind => sent.filter(([, d]) => d && d.t === kind && d.g === game);
    const announced = kind => {
      // one entry per transaction, and whether every player got the same memo
      const groups = new Map();
      for (const [r, d] of mine(kind)) groups.set(r.txid, [...(groups.get(r.txid) || []), [r, d]]);
      return [...groups.values()].map(g => [
        g[0][0],
        g[0][1],
        same(g.map(([r]) => r.address).sort(), everyone) && new Set(g.map(([r]) => r.memo)).size === 1,
      ]);
    };
    const final = announced("E").find(([, , complete]) => complete),
      endHeight = final ? final[0].height : null;
    if (final) sent = sent.filter(([r]) => r.height <= endHeight);

    const commits = announced("C");
    // An auditor scans from the birthday the host names, so a late one could hide earlier commitments.
    const known =
      commits.length &&
      Number.isInteger(reveal.birthday) &&
      reveal.birthday > 0 &&
      reveal.birthday <= commits[0][0].height;
    if (
      !check(
        "Exactly one commitment is on chain",
        known && commits.length === 1,
        known || !commits.length ? `found ${commits.length}` : "the host names a first block after its promise",
      )
    )
      return;
    const [record, commit, told] = commits[0],
      key = commit.h;
    found.commit = commit.c;
    found.host = key;
    check("Every player got the same commitment", told, "somebody got a different promise or none");
    const nights = new Set(mine("P").map(([, d]) => d.p)); // an answer for a night nobody played is a lie no other check would see
    const own = await Promise.all(
      sent.map(
        async ([r, d]) =>
          d && d.t !== "A" && d.g === game && (d.t !== "I" || nights.has(d.p)) && (await signed(r.memo, key)),
      ),
    );
    check(
      "The game wallet wrote nothing but this game",
      validKey(key) && own.every(Boolean),
      "there are unsigned memos, or memos of another game or of a night nobody played",
    );
    if (!check("Six different players with valid keys", validRoster(roster), "the roster is broken")) return;
    const hash = await rosterHash(roster);
    check(
      "The secret and the roster match the commitment",
      commit.r === hash &&
        game === gameId(commit.c) &&
        commit.c === (await commitment(secret, hash, key, commit.b, commit.w)),
      "the host changed the secret, a player, the seed block or the voting time",
    );
    check(
      "The commitment came before the seed block",
      record.height < commit.b,
      "the host could have seen the block first",
    );

    const seed = await gameSeed(secret, data.block_hash ?? "", game, hash),
      roles = (found.roles = await deal(seed));
    const opened = announced("P"),
      ended = announced("E");
    const starts = [...opened.map(([r]) => r.height), ...(final ? [endHeight] : [])];
    const mail = (kind, phase) => {
      // the personal memos of one round, and whether each seat got exactly its own
      const list = mine(kind).filter(([, d]) => d.p === phase);
      return [
        list,
        same(list.map(([, d]) => d.s).sort(), places) &&
          new Set(list.map(([r]) => r.txid)).size === 1 &&
          list.every(([r, d]) => r.address === roster[d.s - 1].a),
      ];
    };
    const [dealt, delivered] = mail("R");
    check(
      "Every player got exactly one role memo, and only their own",
      delivered,
      "missing, extra or misdelivered memo",
    );
    check(
      "Dealt roles follow from the seed",
      dealt.every(([, d]) => roles[d.s] === d.role),
      "a player was told a different role",
    );
    check(
      "Roles came after the seed block and before the first night",
      dealt.every(([r]) => commit.b < r.height && r.height < (starts[0] ?? Infinity)),
      "a role memo was early or late",
    );
    check(
      "Ballots went to the game wallet, under the players' own keys",
      dealt.every(([, d]) => d.b === data.ballots[d.s - 1] && d.k === roster[d.s - 1].k.slice(0, 32)),
      "a player was given a wrong ballot address or key",
    );

    const alive = new Set(places),
      order = phases();
    let last = null,
      closed = commit.b,
      result = null,
      n = 0;
    const truthful = said =>
      check(
        last ? `${last.p}: the announced result matches the signed ballots` : "Everybody was in the game at the start",
        same(said.a, sorted(alive)) && same(said.r, last),
        `host said ${JSON.stringify([said.a, said.r])}, chain says ${JSON.stringify([sorted(alive), last])}`,
      );
    for (const [r, p, complete] of opened) {
      truthful(p);
      const phase = order.shift();
      if (
        !check(
          `${p.p}: opened in turn, for everybody`,
          complete && result === null && p.p === phase && commit.w >= 2 && r.height > closed,
          "bad phase announcement",
        )
      )
        return;
      closed = r.height + commit.w;
      n++;
      const { acts, rejected } = await collect(records, game, phase, r.height, closed, alive, roster);
      let out;
      if (phase[0] === "N") {
        const night = await nightResult(seed, phase, roles, alive, acts),
          [answers, private_] = mail("I", phase);
        out = night.out;
        check(
          `${phase}: night answers were honest, private and on time`,
          private_ &&
            answers.every(
              ([a, d]) => same(d.f, night.answers[d.s]) && closed < a.height && a.height <= (starts[n] ?? Infinity),
            ),
          "a player got a false, late or missing answer",
        );
      } else out = dayResult(alive, acts);
      timeline.push({
        phase,
        begin: r.height,
        end: closed,
        acts,
        out,
        silent: sorted(alive).filter(s => !(s in acts)),
        rejected,
      });
      alive.delete(out);
      last = { p: phase, out };
      result = winner(roles, alive);
    }
    if (result === null && order.length === 0) result = "draw";
    if (
      !check(
        "The host finished the game",
        ended.length === 1 && ended[0][2] && result !== null && ended[0][0].height > closed,
        "the final announcement is missing, early or not for everybody",
      )
    )
      return;
    const said = ended[0][1];
    found.result = result;
    truthful(said);
    check("The announced winner is the real one", said.w === result, `host said ${said.w}, chain says ${result}`);
  }

  root.ShieldedMafia = {
    verify,
    held,
    deal,
    nightResult,
    dayResult,
    winner,
    phases,
    collect,
    parse,
    signed,
    checked,
    validKey,
    rosterHash,
    commitment,
    gameId,
    gameSeed,
    BALLOT_BASE,
  };
  if (typeof module !== "undefined") module.exports = root.ShieldedMafia;
})(globalThis);
