// The browser's own Orchard reader against real testnet transactions. No network.
const fs = require("fs"),
  crypto = require("crypto"),
  path = require("path"),
  root = path.join(__dirname, "..");
const O = require(root + "/web/orchard.js"),
  game = JSON.parse(fs.readFileSync(root + "/examples/latest-table.json"));
const other = JSON.parse(fs.readFileSync(root + "/examples/ai-table.json")),
  raws = JSON.parse(fs.readFileSync(__dirname + "/raw-transactions.json"));
const view = O.viewer(game.reveal.ufvk),
  stranger = O.viewer(other.reveal.ufvk),
  key = r => JSON.stringify([r.txid, r.height, r.dir, r.index, r.address, r.memo, r.out]);
const out = {
  hash: [0, 1, 128, 129, 500].every(n => {
    const b = crypto.randomBytes(n);
    return O.hex(O.blake2b(64, new Uint8Array(16), b)) === crypto.createHash("blake2b512").update(b).digest("hex");
  }),
};
out.ballots = game.ballots.map((b, i) => O.owns(view, b, 1001 + i));
out.foreign = [
  O.owns(view, game.ballots[0], 1002),
  O.owns(view, game.reveal.roster[0].a, 1001),
  O.owns(stranger, game.ballots[0], 1001),
  O.owns(view, "utest1oops", 1001),
];
out.same = [];
out.stranger = 0;
out.forged = [];
for (const [txid, hex] of Object.entries(raws)) {
  const want = game.records.filter(r => r.txid === txid),
    raw = O.unhex(hex),
    read = bytes => O.read(view, txid, want[0].height, bytes);
  const rows = read(raw);
  out.same.push([rows.length, JSON.stringify(rows.map(key).sort()) === JSON.stringify(want.map(key).sort())]);
  out.stranger += O.read(stranger, txid, 1, raw).length;
  for (const part of ["enc", "cmx", "epk", "nf"]) {
    // a changed byte on chain must never turn into a memo
    const bad = raw.slice();
    for (const a of O.actions(bad)) a[part][7] ^= 1; // the fields are views into `bad`
    out.forged.push(read(bad).length);
  }
}
console.log(JSON.stringify(out));
