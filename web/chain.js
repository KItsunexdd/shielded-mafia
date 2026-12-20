// Rebuilds a finished game from Zcash testnet inside the browser: nothing but the published
// viewing key and public light wallet servers. The file somebody gave you is not used.
(function (root) {
  const O = root.Orchard || require("./orchard.js"), M = root.ShieldedMafia || require("./verify.js");
  const NODE = "https://zcash-testnet.chainsafe.dev/cash.z.wallet.sdk.rpc.CompactTxStreamer/"; // lightwalletd over gRPC-web
  const SECOND = "https://api.testnet.cipherscan.app/api/"; // another operator, asked about the block that dealt the roles
  const BEFORE = 100, STEP = 100, SEARCH = 3000; // blocks; the audit command starts 1000 blocks early, a page has less patience

  // ---------- protobuf and gRPC-web, only what is needed ----------
  const varint = n => { const out = []; do { out.push(n % 128 + (n > 127 ? 128 : 0)); n = Math.floor(n / 128); } while (n); return out; };
  const field = (n, body) => [n << 3 | 2, ...varint(body.length), ...body];
  function* fields(b) {
    let at = 0; const int = () => { let n = 0, k = 1, x; do { x = b[at++]; n += (x & 127) * k; k *= 128; } while (x & 128); return n; };
    while (at < b.length) { const tag = int(), kind = tag & 7; if (kind === 0) yield [tag >> 3, int()]; else if (kind === 2) { const n = int(); if (!(at + n <= b.length)) throw new Error("a cut answer"); yield [tag >> 3, b.subarray(at, at += n)]; } else { at += kind === 1 ? 8 : 4; } }
  }
  async function call(method, message, tries = 3) {
    const body = Uint8Array.from([0, 0, 0, message.length >> 8, message.length & 255, ...message]);
    for (let attempt = 0; ; attempt++) try {
      const answer = await fetch(NODE + method, { method: "POST", body, headers: { "content-type": "application/grpc-web+proto", "x-grpc-web": "1" }, signal: AbortSignal.timeout(30000) });
      const b = new Uint8Array(await answer.arrayBuffer()), out = []; let status = answer.headers.get("grpc-status");
      for (let at = 0; at + 5 <= b.length;) { const n = new DataView(b.buffer).getUint32(at + 1), part = b.subarray(at + 5, at + 5 + n); at += 5 + n; if (at > b.length) throw new Error("a cut answer");
        if (b[at - n - 5] & 128) status = /grpc-status: ?(\d+)/i.exec(new TextDecoder().decode(part))?.[1]; else out.push(part); }
      if (answer.status !== 200 || status !== "0") throw new Error("server said " + (status ?? answer.status));
      return out;
    } catch (error) { if (attempt === tries) throw new Error(`testnet server: ${error.message}`); await new Promise(r => setTimeout(r, 1000 << attempt)); }
  }
  const id = b => O.hex(b.slice().reverse());
  const tip = async () => { for (const [n, v] of fields((await call("GetLatestBlock", []))[0])) if (n === 1) return v; throw new Error("the server names no block"); };
  async function blocks(from, to) {
    const found = await call("GetBlockRange", [...field(1, [8, ...varint(from)]), ...field(2, [8, ...varint(to)])]);
    return found.map(b => { const block = { txs: [] };
      for (const [n, v] of fields(b)) { if (n === 2) block.height = v; if (n === 3) block.hash = id(v);
        if (n === 7) { const tx = { index: 0, hash: null }; for (const [k, x] of fields(v)) { if (k === 1) tx.index = x; if (k === 2) tx.hash = x.slice(); } if (tx.index) block.txs.push(tx.hash); } }
      return block; });
  }
  async function raw(hash) { // a busy server gets one more chance, then the other operator is asked
    try { for (const [n, v] of fields((await call("GetTransaction", field(3, [...hash]), 1))[0])) if (n === 1) return v; } catch { /* below */ }
    try { return O.unhex((await (await fetch(`${SECOND}tx/${id(hash)}/raw`, { signal: AbortSignal.timeout(15000) })).json()).hex); } catch { throw new Error("no server gave transaction " + id(hash)); }
  }

  // Asks the other operator the same questions. true: every answer is the same, false: one differs, null: no full answer.
  async function agree(questions) {
    const todo = [...questions]; let same = true, silent = false;
    await Promise.all(Array.from({ length: 6 }, async () => { while (todo.length && same) { const [path, pick, want] = todo.shift();
      try { const answer = await fetch(SECOND + path, { signal: AbortSignal.timeout(8000) }); if (!answer.ok) silent = true; else if (pick(await answer.json()) !== want) same = false; } catch { silent = true; } } }));
    return same ? silent ? null : true : false;
  }

  // Returns the same structure as a game file, plus `scan`: what was looked at.
  async function rebuild(reveal, progress = () => {}) {
    if (!/^uviewtest1[a-z0-9]{50,2000}$/.test(reveal.ufvk) || !Number.isInteger(reveal.birthday) || reveal.birthday < 1) throw new Error("this file has no testnet viewing key");
    const view = O.viewer(reveal.ufvk), top = await tip(), first = Math.max(1, reveal.birthday - BEFORE), records = [], hashes = new Map();
    let at = first, seen = 0, over = false;
    while (at <= top && !over && at < reveal.birthday + SEARCH) {
      const end = Math.min(top, at + STEP - 1), range = await blocks(at, end);
      if (range.length !== end - at + 1 || range.some((b, i) => b.height !== at + i)) throw new Error("the server left out blocks");
      const todo = range.flatMap(b => { hashes.set(b.height, b.hash); return b.txs.map(hash => [b.height, hash]); });
      await Promise.all(Array.from({ length: 8 }, async () => { while (todo.length) {
        const [height, hash] = todo.shift(), rows = O.read(view, id(hash), height, await raw(hash)); seen++;
        records.push(...rows); progress({ from: first, at: height, seen, found: new Set(records.map(r => r.txid)).size });
      } }));
      over = records.some(r => r.dir === "out" && M.parse(r.memo)?.t === "E"); at = end + 1;
    }
    const order = (a, b) => a.height - b.height || (a.txid < b.txid ? -1 : a.txid > b.txid ? 1 : a.out - b.out);
    const said = records.sort(order).filter(r => r.dir === "out").map(r => M.parse(r.memo)).filter(Boolean), seed = said.find(m => m.t === "C")?.b;
    const end = said.findIndex(m => m.t === "E"); // afterwards the viewing key is public, and with it anybody can write a memo that looks sent by this wallet
    const told = Object.fromEntries(said.slice(0, end < 0 ? undefined : end).filter(m => m.t === "R").map(m => [m.s, m.b]));
    const second = await agree([[`block/${seed}`, x => x.hash, hashes.get(seed)], ...new Map(records.map(r => [r.txid, [`tx/${r.txid}`, x => Number(x.blockHeight), r.height]])).values()]);
    return { network: "testnet", reveal, records, ballots: [1, 2, 3, 4, 5, 6].map(s => told[s] && O.owns(view, told[s], 1000 + s) ? told[s] : ""), block_hash: hashes.get(seed) ?? null,
      scan: { from: first, to: at - 1, seen, found: new Set(records.map(r => r.txid)).size, second } };
  }
  root.Chain = { rebuild };
  if (typeof module !== "undefined") module.exports = root.Chain;
})(typeof window === "undefined" ? globalThis : window);
