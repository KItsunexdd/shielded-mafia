// A whole game in the browser: a practice network, a host that may cheat, and five bots.
// Hashes, ballot signatures and the audit are the real ones. Only the network is simulated.
(function (root) {
  const M = typeof require === "function" ? require("./verify.js") : root.ShieldedMafia;
  const P = typeof require === "function" ? require("./play.js") : root.Play;
  const SEATS = 6,
    WINDOW = 3,
    DELAY = 4;
  const CHEATS = ["role", "vote", "check"];

  const hex = bytes => [...bytes].map(b => b.toString(16).padStart(2, "0")).join("");
  const random = n => hex(crypto.getRandomValues(new Uint8Array(n)));

  const tally = votes => votes.reduce((m, v) => m.set(v, (m.get(v) || 0) + 1), new Map());
  // Moves votes until `seat` has the most. At least two: one wrong vote would look like the mafia's lie.
  function frame(real, seat) {
    const counts = new Map(real);
    let moved = 0;
    for (;;) {
      const [top, n] = [...counts].filter(([s]) => s !== seat).sort((a, b) => b[1] - a[1])[0] || [0, 0];
      if (moved > 1 && (counts.get(seat) || 0) > n)
        return { seat, moved, counts: new Map([...counts].filter(([, c]) => c)) };
      counts.set(top, n - 1);
      counts.set(seat, (counts.get(seat) || 0) + 1);
      moved++;
    }
  }

  // The fewest votes a host has to move to announce `want` instead of the real result. 0 means nobody is out.
  function twist(real, alive, want) {
    const result = counts => {
      const top = Math.max(...counts.values()),
        first = [...counts].filter(([, n]) => n === top);
      return first.length === 1 ? first[0][0] : 0;
    };
    let wave = [new Map(real)];
    for (let moved = 0; moved < SEATS; moved++) {
      const found = wave.find(counts => result(counts) === want);
      if (found) return { moved, counts: new Map([...found].filter(([, n]) => n)) };
      const next = new Map();
      for (const counts of wave)
        for (const [from, n] of counts)
          if (n)
            for (const to of [...alive, 0])
              if (to !== from) {
                const c = new Map(counts).set(from, n - 1).set(to, (counts.get(to) || 0) + 1);
                next.set(JSON.stringify([...c].filter(([, k]) => k).sort()), c);
              }
      wave = [...next.values()];
    }
  }

  class Game {
    // cheat: null for an honest host, one of CHEATS, or "any"
    // want: the role the human asked for at the practice table, if any
    // decide: the human is the host. It gets the truth of a round and returns what to tell the table
    constructor({ cheat = null, want = null, decide = null } = {}) {
      Object.assign(this, {
        cheat,
        want,
        decide,
        lies: [], // what a human host has made up: {kind, phase, real, said}
        favourite: 1 + Math.floor(Math.random() * SEATS),
        tip: 100,
        pending: [],
        records: [],
        hashes: {},
        secret: random(32),
        alive: new Set(),
        last: null,
        traffic: [],
        tricked: null,
      });
    }

    mineTo(height) {
      while (this.tip < height) {
        this.tip++;
        this.hashes[this.tip] = random(32);
        if (this.pending.length) this.traffic.push({ height: this.tip, count: this.pending.length });
        for (const tx of this.pending) for (const row of tx) this.records.push({ ...row, height: this.tip });
        this.pending = [];
      }
    }

    hostSends(outputs) {
      const txid = random(32),
        rows = [];
      outputs.forEach(([address, memo], out) => {
        rows.push({ txid, address, memo, out, dir: "out", index: null });
      });
      this.pending.push(rows);
    }

    memo(kind, fields) {
      return P.seal(this.host.secret, kind, this.id, fields);
    }
    async tellEveryone(kind, fields) {
      const memo = await this.memo(kind, fields);
      this.hostSends(this.roster.map(p => [p.a, memo]));
    }
    async tellEach(kind, fields) {
      const seats = this.roster.map((_, i) => i + 1);
      this.hostSends(await Promise.all(seats.map(async s => [this.roster[s - 1].a, await this.memo(kind, fields(s))])));
      this.mineTo(this.tip + 1);
    }

    async start() {
      this.host = await P.newKey();
      this.keys = {};
      this.roster = [];
      this.ballots = {};
      for (let s = 1; s <= SEATS; s++) {
        this.keys[s] = await P.newKey();
        this.roster.push({ a: "usim1" + random(20), k: this.keys[s].public });
        this.ballots[s] = "usim1" + random(20);
        this.alive.add(s);
      }
      const roster = await M.rosterHash(this.roster),
        block = this.tip + DELAY;
      Object.assign(this, { rosterHash: roster, block });
      this.commit = await M.commitment(this.secret, roster, this.host.public, block, WINDOW);
      this.id = M.gameId(this.commit);
      await this.tellEveryone("C", { c: this.commit, r: roster, h: this.host.public, b: block, w: WINDOW });
      this.mineTo(block);
      this.blockHash = this.hashes[block];
      this.seed = await M.gameSeed(this.secret, this.blockHash, this.id, roster);
      this.roles = await M.deal(this.seed);
      this.sit();
      if (this.cheat === "any")
        // what a detective is told, only a detective can doubt
        this.cheat =
          this.roles[this.favourite] === "detective" && Math.random() < 0.6
            ? "check"
            : Math.random() < 0.5
              ? "role"
              : "vote";
      if (this.cheat === "role") {
        await this.breakPromise();
        this.sit();
      }
      await this.tellEach("R", s => ({
        s,
        role: this.roles[s],
        k: this.keys[s].public.slice(0, 32),
        b: this.ballots[s],
      }));
      this.order = M.phases();
    }

    // The human takes a seat that was dealt the card they wanted. The deal itself stays untouched.
    sit() {
      const seats = Object.keys(this.roles)
        .map(Number)
        .filter(s => this.roles[s] === this.want);
      if (seats.length) this.favourite = seats[Math.floor(Math.random() * seats.length)];
    }

    // The block is known now, so the host tries new secrets until the mafia card moves.
    async breakPromise() {
      const mafia = () => Number(Object.keys(this.roles).find(s => this.roles[s] === "mafia")),
        real = mafia();
      while (mafia() === real) {
        this.secret = random(32);
        this.seed = await M.gameSeed(this.secret, this.blockHash, this.id, this.rosterHash);
        this.roles = await M.deal(this.seed);
      }
      this.tricked = "role";
      this.story = { real, said: mafia() };
    }

    // The hash of the secret the host opens at the end. Honest hosts get their promise back.
    opened() {
      return M.commitment(this.secret, this.rosterHash, this.host.public, this.block, WINDOW);
    }

    async open() {
      this.phase = this.order.shift();
      await this.tellEveryone("P", { p: this.phase, a: [...this.alive].sort(), r: this.last });
      this.mineTo(this.tip + 1);
      this.end = this.tip + WINDOW; // a phase closes a fixed number of blocks after it was announced
      return this.phase;
    }

    async vote(seat, target) {
      // signed by the player's own key; the host cannot make one
      const memo = await P.ballot(this.keys[seat].secret, this.id, this.phase, target);
      this.pending.push([
        { txid: random(32), address: this.ballots[seat], memo, out: 0, dir: "in", index: M.BALLOT_BASE + seat },
      ]);
    }

    async close() {
      this.mineTo(this.end);
      const { acts } = await M.collect(
        this.records,
        this.id,
        this.phase,
        this.end - WINDOW,
        this.end,
        this.alive,
        this.roster,
      );
      let out,
        answers = {},
        counts = null;
      if (this.phase[0] === "N") {
        ({ out, answers } = await M.nightResult(this.seed, this.phase, this.roles, this.alive, acts));
        if (this.decide) ({ out, answers } = await this.ask(out, answers, null));
        if (this.cheat === "check" && !this.tricked)
          for (const s in answers)
            if (answers[s]) {
              this.story = { seat: Number(s), about: answers[s][0], truth: answers[s][1] };
              answers[s] = [answers[s][0], !answers[s][1]];
              this.tricked = "check";
            }
        await this.tellEach("I", s => ({ p: this.phase, s, f: answers[s] }));
      } else {
        out = M.dayResult(this.alive, acts);
        counts = tally([...this.alive].map(s => acts[s] || 0));
        if (this.decide) ({ out, counts } = await this.ask(out, null, counts));
        // Half of the time it waits for the second day, but never past a vote that ends the game.
        const last = this.phase !== "D1" || this.roles[out] === "mafia";
        if (this.cheat === "vote" && !this.tricked && (last || Math.random() < 0.5)) {
          // announce somebody the table did not choose
          const innocent = [...this.alive].filter(s => s !== out && this.roles[s] !== "mafia"),
            spared = innocent.filter(s => s !== this.favourite); // the human stays in the game if somebody else can go
          const fakes = (spared.length ? spared : innocent)
            .map(s => frame(counts, s))
            .sort((a, b) => a.moved - b.moved);
          const fake = fakes[0];
          this.story = { real: out, said: fake.seat, phase: this.phase };
          out = fake.seat;
          counts = fake.counts;
          this.tricked = "vote";
        }
      }
      this.alive.delete(out);
      this.last = { p: this.phase, out };
      this.result = M.winner(this.roles, this.alive) || (this.order.length ? null : "draw");
      if (this.result) {
        await this.tellEveryone("E", { w: this.result, a: [...this.alive].sort(), r: this.last });
        this.mineTo(this.tip + 1);
      }
      return { out, answers, counts, result: this.result };
    }

    // A human host announces a round. Every difference from the truth is remembered for the end.
    async ask(out, answers, counts) {
      const said = await this.decide({ phase: this.phase, out, answers, counts });
      const lie = (kind, real, told, more) => this.lies.push({ kind, phase: this.phase, real, said: told, ...more });
      if (said.out !== out) lie(counts ? "vote" : "victim", out, said.out);
      if (counts)
        return { out: said.out, counts: said.out === out ? counts : twist(counts, this.alive, said.out).counts };
      for (const s in answers)
        if (said.answer !== undefined && answers[s] && answers[s][1] !== said.answer) {
          lie("check", answers[s][1], said.answer, { about: answers[s][0] });
          answers[s] = [answers[s][0], said.answer];
        }
      return { out: said.out, answers };
    }

    transcript() {
      return {
        network: "sim",
        records: this.records,
        block_hash: this.blockHash,
        ballots: Object.values(this.ballots),
        reveal: {
          game: this.id,
          secret: this.secret,
          roster: this.roster,
          birthday: 100,
          ufvk: "simulated-viewing-key",
        },
      };
    }
  }

  // Bots know only their own card, their own night answers and what was said aloud.
  class Table {
    constructor(game, human = null, rng = Math.random) {
      Object.assign(this, { game, human, rng, known: {}, claims: [], sus: {}, why: {} });
      for (let a = 1; a <= SEATS; a++) {
        this.known[a] = {};
        this.sus[a] = {};
        this.why[a] = {};
        // A first day without you is no fun, so nobody starts with a grudge against the human.
        for (let b = 1; b <= SEATS; b++) this.sus[a][b] = rng() * (b === human ? 0.15 : 0.3);
      }
    }

    get bots() {
      return this.living.filter(s => s !== this.human);
    }
    get living() {
      return [...this.game.alive].sort();
    }
    others(s) {
      return this.living.filter(x => x !== s);
    }
    pick(list) {
      return list[Math.floor(this.rng() * list.length)];
    }
    suspect(s) {
      return this.others(s).sort((a, b) => this.sus[s][b] - this.sus[s][a])[0];
    }

    // Every reason a bot gives aloud is a real one: it is what moved its suspicion most.
    doubt(s, target, amount, reason, who) {
      this.sus[s][target] += amount;
      if (reason && amount > (this.why[s][target]?.amount || 0.05)) this.why[s][target] = { reason, who, amount };
    }

    night(s) {
      const role = this.game.roles[s],
        others = this.others(s);
      if (role === "detective") return this.pick(others.filter(x => !(x in this.known[s]))) || 0;
      if (role !== "mafia") return 0;
      const claimant = this.claims.findLast(c => c.about === s && c.checked && others.includes(c.by));
      if (claimant && this.rng() < 0.8) return claimant.by;
      // Nobody wants to be dead before the first morning, so bots spare the human once.
      const prey = this.game.phase === "N1" ? others.filter(x => x !== this.human) : others;
      return this.pick(prey);
    }

    learn(answers) {
      for (const s in answers) if (answers[s]) this.known[s][answers[s][0]] = answers[s][1];
    }

    // A claim is {by, about, mafia, checked, why}. checked means "I am the detective and I looked".
    hear(claim) {
      this.claims.push(claim);
      for (let s = 1; s <= SEATS; s++) {
        if (s === claim.by) continue;
        const trust = Math.max(0.1, 1 - this.sus[s][claim.by]);
        this.doubt(
          s,
          claim.about,
          (claim.mafia ? 1 : -1) * (claim.checked ? 0.7 : 0.12) * trust,
          claim.checked ? "whyChecked" : "whyAgree",
          claim.by,
        );
        if (s === claim.about && claim.mafia) this.doubt(s, claim.by, claim.checked ? 0.6 : 0.3, "whyAccused");
      }
    }

    speak(s) {
      const role = this.game.roles[s],
        known = this.known[s],
        others = this.others(s);
      if (role === "detective") {
        const found = others.find(x => known[x] === true);
        if (found) return { by: s, about: found, mafia: true, checked: true };
        const clean = others.find(x => known[x] === false);
        if (clean && this.rng() < 0.35) return { by: s, about: clean, mafia: false, checked: true };
      }
      if (role === "mafia") {
        const threat = this.claims.findLast(c => c.about === s && c.mafia && c.checked && others.includes(c.by));
        if (threat && this.rng() < 0.6) return { by: s, about: threat.by, mafia: true, checked: true };
        // It plays the detective both ways, so a "clean" proves nothing about who says it.
        if (this.rng() < 0.2) return { by: s, about: this.pick(others), mafia: this.rng() < 0.5, checked: true };
      }
      return this.rng() < 0.95 || others.length < 3 ? this.grudge(s, this.suspect(s)) : null;
    }
    grudge(s, about) {
      return { by: s, about, mafia: true, checked: false, why: this.why[s][about] };
    }

    // The answer to "you are the mafia". Both sides sometimes deny and sometimes hit back.
    reply(s, accuser) {
      const role = this.game.roles[s],
        roll = this.rng();
      if (role === "detective" && roll < 0.6) {
        const known = this.others(s).find(x => x in this.known[s]);
        if (known) return { by: s, about: known, mafia: this.known[s][known], checked: true };
      }
      if (role === "mafia" && roll < 0.35) return { by: s, about: accuser, mafia: true, checked: true };
      return this.rng() < 0.45
        ? { by: s, about: accuser, mafia: true, checked: false, why: { reason: "whyAccused" } }
        : null;
    }

    // One round of talk. Yields [seat, claim, line if silent]; whoever is called the mafia by a detective answers at once.
    *talk(seats) {
      const left = [...seats].sort(() => this.rng() - 0.5);
      while (left.length) {
        const s = left.shift(),
          claim = this.speak(s);
        yield [s, claim];
        if (claim?.mafia && claim.checked && claim.about !== this.human && seats.includes(claim.about)) {
          const waiting = left.indexOf(claim.about);
          if (waiting >= 0) left.splice(waiting, 1);
          yield [claim.about, this.reply(claim.about, s), "denies"];
        }
      }
    }

    day(s) {
      const found = this.others(s).find(x => this.known[s][x] === true);
      return found || this.suspect(s);
    }

    // After the vote everybody says whom they voted for. Only the mafia has a reason to lie.
    // On the day the host fakes the count it tells the truth, or its lie could hide the host's.
    confess(s, vote) {
      if (this.game.decide || this.game.story?.phase === this.game.phase) return vote; // a human host is paid by the mafia
      return this.game.roles[s] === "mafia" && this.rng() < 0.6
        ? this.pick(
            this.others(s)
              .concat(0)
              .filter(x => x !== vote),
          )
        : vote;
    }

    // Compares the spoken votes with the host's count. Returns how many votes don't add up.
    compare(spoken, counts) {
      const said = tally(Object.values(spoken)),
        extra = v => Math.max(0, said.get(v) - (counts.get(v) || 0));
      const wrong = [...said.keys()].reduce((n, v) => n + extra(v), 0);
      if (wrong === 1) {
        // one liar, and only the mafia lies
        const liars = Object.keys(spoken)
          .map(Number)
          .filter(s => extra(spoken[s]));
        for (let s = 1; s <= SEATS; s++) {
          const others = liars.filter(x => x !== s);
          for (const x of others) this.doubt(s, x, 0.15 / others.length, "whyVote");
        }
      }
      return wrong;
    }

    // Does the table still believe a human host? One wrong vote is put down to the mafia, but only once.
    believes(wrong) {
      const before = this.puzzled;
      this.puzzled = before || wrong > 0;
      return wrong < 2 && !(wrong && before);
    }

    after(out, result) {
      if (result || !out) return;
      for (const c of this.claims) // the game goes on, so this "mafia" was innocent
        if (c.about === out && c.mafia && this.game.phase[0] === "D")
          for (let s = 1; s <= SEATS; s++) if (s !== c.by) this.doubt(s, c.by, c.checked ? 0.3 : 0.08, "whyWrong", out);
    }
  }

  // Plays without a human. Used by tests and to measure balance.
  async function autoplay(cheat, watch, decide) {
    const game = new Game({ cheat, decide: decide && (truth => (game.caught ? truth : decide(truth, game))) });
    await game.start();
    const table = new Table(game);
    while (!game.result) {
      const phase = await game.open(),
        night = phase[0] === "N";
      if (!night) for (const [, claim] of table.talk(table.living)) if (claim) table.hear(claim);
      const votes = {};
      for (const s of table.living) await game.vote(s, (votes[s] = night ? table.night(s) : table.day(s)));
      const { out, answers, counts, result } = await game.close();
      table.learn(answers);
      table.after(out, result);
      if (counts) {
        for (const s in votes) votes[s] = table.confess(Number(s), votes[s]);
        const wrong = table.compare(votes, counts);
        if (watch) watch(game, wrong);
        if (decide && !table.believes(wrong)) game.caught ??= game.phase;
      }
    }
    return game;
  }

  root.Engine = { Game, Table, autoplay, twist, CHEATS, SEATS };
  if (typeof module !== "undefined") module.exports = root.Engine;
})(globalThis);
