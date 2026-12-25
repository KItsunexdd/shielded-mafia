// The page's chain reader against servers that lie. No network: fetch() is replaced, the two transactions are real.
const fs = require("fs"),
  path = require("path"),
  root = path.join(__dirname, "..");
const O = require(root + "/web/orchard.js"),
  chain = root + "/web/chain.js";
const game = JSON.parse(fs.readFileSync(root + "/examples/latest-table.json")),
  raws = JSON.parse(fs.readFileSync(__dirname + "/raw-transactions.json"));
const heights = Object.fromEntries(Object.keys(raws).map(id => [id, game.records.find(r => r.txid === id).height])),
  TIP = 4764051;

const varint = n => {
  const out = [];
  do {
    out.push((n % 128) + (n > 127 ? 128 : 0));
    n = Math.floor(n / 128);
  } while (n);
  return out;
};
const num = (n, x) => [n << 3, ...varint(x)],
  field = (n, body) => Buffer.concat([Buffer.from([(n << 3) | 2, ...varint(body.length)]), Buffer.from(body)]);
const frame = (body, kind = 0) => {
  const head = Buffer.alloc(5);
  head[0] = kind;
  head.writeUInt32BE(body.length, 1);
  return Buffer.concat([head, body]);
};
const backwards = id => Buffer.from(id, "hex").reverse(),
  hashOf = h => h.toString(16).padStart(64, "0");
const numbers = body => {
  const out = [];
  for (let at = 0; at < body.length; ) {
    at += 3;
    let n = 0,
      k = 1,
      x;
    do {
      x = body[at++];
      n += (x & 127) * k;
      k *= 128;
    } while (x & 128);
    out.push(n);
  }
  return out;
};

// `lie` changes what the first server says; the second one is honest unless `lie.both` is set.
function servers(lie = {}) {
  const at = { ...heights, ...lie.at },
    hidden = lie.hide || [],
    bytes = { ...raws, ...lie.bytes };
  return async (url, options) => {
    const reply = (...messages) => {
      const b = Buffer.concat([...messages.map(m => frame(m)), frame(Buffer.from("grpc-status: 0\r\n"), 128)]);
      return { status: 200, ok: true, headers: new Map(), arrayBuffer: async () => Uint8Array.from(b).buffer };
    };
    const json = x => ({ ok: true, status: 200, json: async () => x });
    if (url.endsWith("GetLatestBlock")) return reply(Buffer.from(num(1, TIP)));
    if (url.endsWith("GetBlockRange")) {
      const body = Buffer.from(options.body).subarray(5),
        [from, to] = numbers(body),
        list = [];
      for (let h = from; h <= to; h++)
        if (h !== lie.gap)
          list.push(
            Buffer.concat([
              Buffer.from(num(2, h)),
              field(3, backwards(hashOf(h))),
              ...Object.keys(raws)
                .filter(id => at[id] === h && !hidden.includes(id))
                .map(id => field(7, Buffer.concat([Buffer.from(num(1, 1)), field(2, backwards(id))]))),
            ]),
          );
      return reply(...list);
    }
    if (url.endsWith("GetTransaction"))
      return reply(
        field(1, Buffer.from(bytes[Buffer.from(options.body).subarray(7).reverse().toString("hex")], "hex")),
      );
    const tx = /transactions\/(\w+)\/raw$/.exec(url);
    if (tx) return json({ data: { hex: (lie.both ? bytes : raws)[tx[1]] } });
    const h = +/blocks\/(\d+)$/.exec(url)[1];
    if (lie.silent) return { ok: false, status: 429 };
    return json({
      data: {
        hash: lie.fork === h ? hashOf(1) : hashOf(h),
        transactions: [
          { txid: hashOf(h), is_coinbase: true, has_ironwood: true },
          { txid: hashOf(h + 1), has_orchard: false, has_ironwood: false },
          ...Object.keys(raws)
            .filter(id => heights[id] === h)
            .map(txid => ({ txid, has_ironwood: true })),
        ],
      },
    });
  };
}
async function ask(lie) {
  global.fetch = servers(lie);
  delete require.cache[chain];
  const C = require(chain);
  try {
    const d = await C.rebuild(game.reveal);
    return [d.scan.second, d.records.length, ...(d.scan.unread ? [d.scan.unread] : [])];
  } catch (e) {
    return e.message.replace(/[0-9a-f]{64}/, "ID");
  }
}
(async () => {
  const [roles, ballot] = Object.keys(raws),
    flip = id => {
      const b = O.unhex(raws[id]);
      b[b.length >> 2] ^= 1;
      return O.hex(b);
    },
    out = {};
  out.ids = Object.entries(raws).every(([id, raw]) => O.txid(O.unhex(raw)) === id);
  out.honest = await ask({});
  out.hidden = await ask({ hide: [ballot] });
  out.moved = await ask({ at: { [ballot]: heights[ballot] + 9 } });
  out.fork = await ask({ fork: 4764000 });
  out.changed = await ask({ bytes: { [roles]: flip(roles) } });
  out.swapped = await ask({ bytes: { [roles]: raws[ballot] }, both: true });
  out.newFormatLie = await ask({ bytes: { [roles]: "07000000" } });
  out.newFormat = await ask({ bytes: { [roles]: "07000000" }, both: true });
  out.oldFormat = await ask({ bytes: { [roles]: "04000000" }, both: true });
  out.gap = await ask({ gap: 4763990 });
  out.silent = await ask({ silent: true });
  console.log(JSON.stringify(out));
})();
