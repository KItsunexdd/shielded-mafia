// A small QR encoder (byte mode, error correction L, versions 1-25), so a vote prepared on a
// laptop can be scanned by a phone wallet without sending the link to any other service.
(function (root) {
  const ECC = [0, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26];
  const BLOCKS = [0, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12];

  const aligns = v => { // centres of the small alignment squares
    if (v === 1) return [];
    const n = Math.floor(v / 7) + 2, step = Math.floor((v * 8 + n * 3 + 5) / (n * 4 - 4)) * 2, out = [];
    for (let i = 0, at = v * 4 + 10; i < n - 1; i++, at -= step) out.unshift(at);
    return [6, ...out];
  };
  const rawBits = v => { // modules left for data and error correction
    let bits = (16 * v + 128) * v + 64;
    if (v >= 2) { const n = Math.floor(v / 7) + 2; bits -= (25 * n - 10) * n - 55; if (v >= 7) bits -= 36; }
    return bits;
  };
  const capacity = v => Math.floor(rawBits(v) / 8) - ECC[v] * BLOCKS[v];

  const multiply = (x, y) => { let z = 0; for (let i = 7; i >= 0; i--) { z = (z << 1) ^ ((z >>> 7) * 0x11d); z ^= ((y >>> i) & 1) * x; } return z; };
  function divisor(degree) {
    const d = new Array(degree).fill(0); d[degree - 1] = 1;
    for (let i = 0, base = 1; i < degree; i++, base = multiply(base, 2))
      for (let j = 0; j < degree; j++) d[j] = multiply(d[j], base) ^ (d[j + 1] || 0);
    return d;
  }
  function remainder(data, div) {
    const r = div.map(() => 0);
    for (const b of data) { const f = b ^ r.shift(); r.push(0); div.forEach((c, i) => { r[i] ^= multiply(c, f); }); }
    return r;
  }

  function codewords(bytes, v) {
    const bits = [], put = (value, n) => { for (let i = n - 1; i >= 0; i--) bits.push((value >>> i) & 1); };
    put(4, 4); put(bytes.length, v < 10 ? 8 : 16); bytes.forEach(b => put(b, 8));
    const room = capacity(v) * 8;
    put(0, Math.min(4, room - bits.length)); put(0, (8 - bits.length % 8) % 8);
    for (let pad = 0xec; bits.length < room; pad ^= 0xec ^ 0x11) put(pad, 8);
    const data = Array.from({ length: bits.length / 8 }, (_, i) => parseInt(bits.slice(i * 8, i * 8 + 8).join(""), 2));
    const total = Math.floor(rawBits(v) / 8), n = BLOCKS[v], short = n - total % n, size = Math.floor(total / n), div = divisor(ECC[v]);
    const blocks = [], fixes = [];
    for (let i = 0, at = 0; i < n; i++) { const len = size - ECC[v] + (i < short ? 0 : 1); const part = data.slice(at, at + len); at += len; blocks.push(part); fixes.push(remainder(part, div)); }
    const out = [];
    for (let i = 0; i <= size - ECC[v]; i++) for (const b of blocks) if (i < b.length) out.push(b[i]);
    for (let i = 0; i < ECC[v]; i++) for (const f of fixes) out.push(f[i]);
    return out;
  }

  const MASKS = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => (Math.floor(x / 3) + Math.floor(y / 2)) % 2,
    (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];

  function matrix(text) {
    const bytes = [...new TextEncoder().encode(text)];
    let v = 1; while (v < 26 && capacity(v) * 8 < 4 + (v < 10 ? 8 : 16) + bytes.length * 8) v++;
    if (v > 25) throw new Error("too long for a QR code");
    const size = v * 4 + 17, grid = Array.from({ length: size }, () => new Array(size).fill(0)), fixed = grid.map(r => r.slice());
    const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < size && y < size) { grid[y][x] = on ? 1 : 0; fixed[y][x] = 1; } };
    for (let i = 0; i < size; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
    for (const [cx, cy] of [[3, 3], [size - 4, 3], [3, size - 4]])
      for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
    const a = aligns(v), last = a.length - 1;
    a.forEach((x, i) => a.forEach((y, j) => { if ((i === 0 && j === 0) || (i === 0 && j === last) || (i === last && j === 0)) return;
      for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1); }));
    const format = mask => {
      const data = 1 << 3 | mask; let r = data; for (let i = 0; i < 10; i++) r = (r << 1) ^ ((r >>> 9) * 0x537);
      const bits = (data << 10 | r) ^ 0x5412, bit = i => (bits >>> i) & 1;
      for (let i = 0; i <= 5; i++) set(8, i, bit(i));
      set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
      for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
      for (let i = 0; i < 8; i++) set(size - 1 - i, 8, bit(i));
      for (let i = 8; i < 15; i++) set(8, size - 15 + i, bit(i));
      set(8, size - 8, 1);
    };
    format(0);
    if (v >= 7) { let r = v; for (let i = 0; i < 12; i++) r = (r << 1) ^ ((r >>> 11) * 0x1f25);
      const bits = v << 12 | r; for (let i = 0; i < 18; i++) { const x = size - 11 + i % 3, y = Math.floor(i / 3); set(x, y, (bits >>> i) & 1); set(y, x, (bits >>> i) & 1); } }
    const words = codewords(bytes, v); let at = 0;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let k = 0; k < size; k++) for (let j = 0; j < 2; j++) {
        const x = right - j, y = ((right + 1) & 2) === 0 ? size - 1 - k : k;
        if (!fixed[y][x] && at < words.length * 8) { grid[y][x] = (words[at >>> 3] >>> (7 - (at & 7))) & 1; at++; }
      }
    }
    const flip = m => grid.forEach((row, y) => row.forEach((_, x) => { if (!fixed[y][x] && MASKS[m](x, y) === 0) row[x] ^= 1; }));
    const penalty = () => { let p = 0, dark = 0;
      for (const rows of [grid, grid[0].map((_, x) => grid.map(r => r[x]))]) for (const row of rows) {
        const s = row.join(""); for (const run of s.match(/0{5,}|1{5,}/g) || []) p += run.length - 2;
        for (const bad of ["10111010000", "00001011101"]) for (let i = s.indexOf(bad); i >= 0; i = s.indexOf(bad, i + 1)) p += 40; }
      for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) { dark += grid[y][x];
        if (x && y && grid[y][x] === grid[y - 1][x] && grid[y][x] === grid[y][x - 1] && grid[y][x] === grid[y - 1][x - 1]) p += 3; }
      return p + Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10; };
    let best = 0, least = Infinity;
    for (let m = 0; m < 8; m++) { flip(m); format(m); const p = penalty(); if (p < least) { least = p; best = m; } flip(m); }
    flip(best); format(best);
    return grid;
  }

  // SVG with the quiet zone a scanner needs. Always dark on white, also in dark mode.
  function svg(text) {
    const grid = matrix(text), size = grid.length + 8;
    const path = grid.flatMap((row, y) => row.map((on, x) => on ? `M${x + 4} ${y + 4}h1v1h-1z` : "")).join("");
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges"><path d="M0 0h${size}v${size}H0z" fill="#fff"/><path d="${path}" fill="#000"/></svg>`;
  }

  root.QR = { matrix, svg };
  if (typeof module !== "undefined") module.exports = root.QR;
})(globalThis);
