// Reads shielded memos with a viewing key, in the browser. No libraries.
// Written from the Zcash protocol specification: section numbers below are from protocol.pdf.
// Every key here is already public when this runs, so nothing has to be constant time.
(function (root) {
  // ---------- bytes ----------
  const text = s => new TextEncoder().encode(s);
  const hex = b => [...b].map(x => x.toString(16).padStart(2, "0")).join("");
  const unhex = s => Uint8Array.from(s.match(/../g) || [], x => parseInt(x, 16));
  const join = (...parts) => {
    const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let at = 0;
    for (const p of parts) {
      out.set(p, at);
      at += p.length;
    }
    return out;
  };
  const number = b => b.reduceRight((n, x) => (n << 8n) | BigInt(x), 0n); // little endian
  const bytes = (n, size = 32) => Uint8Array.from({ length: size }, (_, i) => Number((n >> BigInt(8 * i)) & 255n));
  const equal = (a, b) => a.length === b.length && a.every((x, i) => x === b[i]);

  // ---------- BLAKE2b (RFC 7693) with a personalization ----------
  const IV = [
    0x6a09e667f3bcc908n,
    0xbb67ae8584caa73bn,
    0x3c6ef372fe94f82bn,
    0xa54ff53a5f1d36f1n,
    0x510e527fade682d1n,
    0x9b05688c2b3e6c1fn,
    0x1f83d9abfb41bd6bn,
    0x5be0cd19137e2179n,
  ];
  const SIGMA = [
    "0123456789abcdef",
    "ea489fd61c02b753",
    "b8c052fdae367194",
    "7931dcbe265a40f8",
    "905724afe1bc683d",
    "2c6a0b834d75fe19",
    "c51fed4a0763928b",
    "db7ec13950f4862a",
    "6fe9b308c2d714a5",
    "a2847615fb9e3cd0",
  ].map(r => [...r].map(c => parseInt(c, 16)));
  const M64 = (1n << 64n) - 1n;
  const turn = (x, n) => ((x >> n) | (x << (64n - n))) & M64;
  const MIX = [
    [0, 4, 8, 12],
    [1, 5, 9, 13],
    [2, 6, 10, 14],
    [3, 7, 11, 15],
    [0, 5, 10, 15],
    [1, 6, 11, 12],
    [2, 7, 8, 13],
    [3, 4, 9, 14],
  ];
  function blake2b(size, personal, ...parts) {
    const data = join(...parts),
      setup = new Uint8Array(64);
    setup.set([size, 0, 1, 1]);
    setup.set(typeof personal === "string" ? text(personal) : personal, 48);
    const words = (b, at, n) => {
      const v = new DataView(b.buffer, b.byteOffset);
      return Array.from({ length: n }, (_, i) => v.getBigUint64(at + 8 * i, true));
    };
    const h = words(setup, 0, 8).map((x, i) => x ^ IV[i]),
      blocks = Math.max(1, Math.ceil(data.length / 128));
    for (let n = 0; n < blocks; n++) {
      const block = new Uint8Array(128);
      block.set(data.subarray(128 * n, 128 * (n + 1)));
      const m = words(block, 0, 16),
        v = [...h, ...IV];
      v[12] ^= BigInt(Math.min(data.length, 128 * (n + 1)));
      if (n === blocks - 1) v[14] ^= M64;
      for (let r = 0; r < 12; r++)
        MIX.forEach(([a, b, c, d], i) => {
          const s = SIGMA[r % 10];
          v[a] = (v[a] + v[b] + m[s[2 * i]]) & M64;
          v[d] = turn(v[d] ^ v[a], 32n);
          v[c] = (v[c] + v[d]) & M64;
          v[b] = turn(v[b] ^ v[c], 24n);
          v[a] = (v[a] + v[b] + m[s[2 * i + 1]]) & M64;
          v[d] = turn(v[d] ^ v[a], 16n);
          v[c] = (v[c] + v[d]) & M64;
          v[b] = turn(v[b] ^ v[c], 63n);
        });
      for (let i = 0; i < 8; i++) h[i] ^= v[i] ^ v[i + 8];
    }
    return join(...h.map(x => bytes(x, 8))).slice(0, size);
  }

  // ---------- ChaCha20-Poly1305 (RFC 8439) with a zero nonce ----------
  function chacha(key, counter) {
    const start = new Uint32Array([
        0x61707865,
        0x3320646e,
        0x79622d32,
        0x6b206574,
        ...new Uint32Array(key.slice().buffer),
        counter,
        0,
        0,
        0,
      ]),
      x = start.slice();
    const roll = (n, b) => (n << b) | (n >>> (32 - b));
    for (let r = 0; r < 10; r++)
      for (const [a, b, c, d] of MIX) {
        x[a] += x[b];
        x[d] = roll(x[d] ^ x[a], 16);
        x[c] += x[d];
        x[b] = roll(x[b] ^ x[c], 12);
        x[a] += x[b];
        x[d] = roll(x[d] ^ x[a], 8);
        x[c] += x[d];
        x[b] = roll(x[b] ^ x[c], 7);
      }
    return new Uint8Array(x.map((n, i) => n + start[i]).buffer);
  }
  function unseal(key, sealed) {
    // the plaintext, or null when the key is not the right one
    const body = sealed.subarray(0, -16),
      one = chacha(key, 0),
      r = number(one.subarray(0, 16)) & 0x0ffffffc0ffffffc0ffffffc0fffffffn;
    const padded = join(
      body,
      new Uint8Array((16 - (body.length % 16)) % 16),
      bytes(0n, 8),
      bytes(BigInt(body.length), 8),
    );
    let sum = 0n;
    for (let i = 0; i < padded.length; i += 16)
      sum = ((sum + number(padded.subarray(i, i + 16)) + (1n << 128n)) * r) % ((1n << 130n) - 5n);
    if (!equal(bytes((sum + number(one.subarray(16, 32))) & ((1n << 128n) - 1n), 16), sealed.subarray(-16)))
      return null;
    const out = new Uint8Array(body.length);
    for (let i = 0; i < out.length; i += 64)
      chacha(key, 1 + i / 64).forEach((b, j) => {
        if (i + j < out.length) out[i + j] = body[i + j] ^ b;
      });
    return out;
  }

  // ---------- the Pallas curve, y^2 = x^3 + 5 (5.4.9.6) ----------
  const P = 0x40000000000000000000000000000000224698fc094cf91b992d30ed00000001n,
    Q = 0x40000000000000000000000000000000224698fc0994a8dd8c46eb2100000001n;
  const mod = x => {
    const r = x % P;
    return r < 0n ? r + P : r;
  };
  const power = (x, e) => {
    let r = 1n;
    for (x = mod(x); e; e >>= 1n) {
      if (e & 1n) r = (r * x) % P;
      x = (x * x) % P;
    }
    return r;
  };
  const invert = x => power(x, P - 2n);
  const ODD = (P - 1n) >> 32n,
    ROOT = power(5n, ODD);
  function sqrt(a) {
    // Tonelli-Shanks; null for a non-square
    if (!a) return 0n;
    let w = power(a, (ODD - 1n) >> 1n),
      x = (a * w) % P,
      b = (x * w) % P,
      z = ROOT,
      v = 32;
    while (b !== 1n) {
      let k = 0;
      for (let t = b; t !== 1n; t = (t * t) % P) if (++k === v) return null;
      w = z;
      for (let i = 0; i < v - k - 1; i++) w = (w * w) % P;
      z = (w * w) % P;
      b = (b * z) % P;
      x = (x * w) % P;
      v = k;
    }
    return x;
  }
  // Jacobian coordinates; A is zero on Pallas, and only the curve used for hashing has another.
  const ZERO = [0n, 1n, 0n];
  function double([x, y, z], A = 0n) {
    if (!z || !y) return ZERO;
    const yy = (y * y) % P,
      s = (4n * x * yy) % P,
      zz = (z * z) % P,
      m = (3n * x * x + A * ((zz * zz) % P)) % P,
      nx = mod(m * m - 2n * s);
    return [nx, mod(m * (s - nx) - 8n * yy * yy), (2n * y * z) % P];
  }
  function add(a, b, A = 0n) {
    if (!a[2]) return b;
    if (!b[2]) return a;
    const z1 = (a[2] * a[2]) % P,
      z2 = (b[2] * b[2]) % P,
      u = (a[0] * z2) % P,
      s = (((a[1] * z2) % P) * b[2]) % P;
    const h = mod(b[0] * z1 - u),
      r = mod(((b[1] * z1) % P) * a[2] - s);
    if (!h) return r ? ZERO : double(a, A);
    const hh = (h * h) % P,
      hhh = (h * hh) % P,
      v = (u * hh) % P,
      x = mod(r * r - hhh - 2n * v);
    return [x, mod(r * (v - x) - s * hhh), (((h * a[2]) % P) * b[2]) % P];
  }
  function times(k, p) {
    let r = ZERO;
    for (const bit of k.toString(2)) {
      r = double(r);
      if (bit === "1") r = add(r, p);
    }
    return r;
  }
  const flat = ([x, y, z]) => {
    const i = invert(z),
      ii = (i * i) % P;
    return [(x * ii) % P, (((y * ii) % P) * i) % P, 1n];
  };
  const pack = p => {
    if (!p[2]) return bytes(0n);
    const [x, y] = flat(p);
    return bytes(x | ((y & 1n) << 255n));
  };
  function unpack(b) {
    // null unless it encodes a point other than zero
    const n = number(b),
      x = n & ((1n << 255n) - 1n),
      y = x < P ? sqrt((((x * x) % P) * x + 5n) % P) : null;
    return y ? [x, (y & 1n) === n >> 255n ? y : P - y, 1n] : null;
  }

  // ---------- hashing to the curve (5.4.9.8) and Sinsemilla (5.4.1.9) ----------
  const ISO_A = 0x18354a2eb0ea8c9c49be2d7258370742b74134581a27a59f92bb4b0b657a014bn,
    ISO_B = 1265n,
    Z = P - 13n;
  const ISO = [
    "0e38e38e38e38e38e38e38e38e38e38e4081775473d8375b775f6034aaaaaaab",
    "3509afd51872d88e267c7ffa51cf412a0f93b82ee4b994958cf863b02814fb76",
    "17329b9ec525375398c7d7ac3d98fd13380af066cfeb6d690eb64faef37ea4f7",
    "1c71c71c71c71c71c71c71c71c71c71c8102eea8e7b06eb6eebec06955555580",
    "1d572e7ddc099cff5a607fcce0494a799c434ac1c96b6980c47f2ab668bcd71f",
    "325669becaecd5d11d13bf2a7f22b105b4abf9fb9a1fc81c2aa3af1eae5b6604",
    "1a12f684bda12f684bda12f684bda12f7642b01ad461bad25ad985b5e38e38e4",
    "1a84d7ea8c396c47133e3ffd28e7a09507c9dc17725cca4ac67c31d8140a7dbb",
    "3fb98ff0d2ddcadd303216cce1db9ff11765e924f745937802e2be87d225b234",
    "025ed097b425ed097b425ed097b425ed0ac03e8e134eb3e493e53ab371c71c4f",
    "0c02c5bcca0e6b7f0790bfb3506defb65941a3a4a97aa1b35a28279b1d1b42ae",
    "17033d3c60c68173573b3d7f7d681310d976bbfabbc5661d4d90ab820b12320a",
    "40000000000000000000000000000000224698fc094cf91b992d30ecfffffde5",
  ].map(x => BigInt("0x" + x));
  function simple(u) {
    const zu = (((Z * u) % P) * u) % P,
      ta = (zu * zu + zu) % P,
      over = x => (((x * x) % P) * x + ISO_A * x + ISO_B) % P;
    let x = (((ISO_B * (ta + 1n)) % P) * invert(ISO_A * (ta ? P - ta : Z))) % P,
      y = sqrt(over(x));
    if (y === null) {
      x = (zu * x) % P;
      y = sqrt(over(x));
    }
    return [x, (u & 1n) === (y & 1n) ? y : P - y, 1n];
  }
  const none = new Uint8Array(16),
    big = b => number(b.slice().reverse());
  function group(domain, message) {
    const name = join(text(domain + "-pallas_XMD:BLAKE2b_SSWU_RO_"), [22 + 6 + domain.length]);
    const first = blake2b(64, none, new Uint8Array(128), message, [0, 128, 0], name),
      one = blake2b(64, none, first, [1], name);
    const two = blake2b(
      64,
      none,
      first.map((x, i) => x ^ one[i]),
      [2],
      name,
    );
    const [x, y] = flat(add(simple(big(one) % P), simple(big(two) % P), ISO_A)),
      I = ISO;
    const up = ((((I[0] * x + I[1]) % P) * x + I[2]) % P) * x + I[3],
      down = (x + I[4]) * x + I[5];
    const side = ((((I[6] * x + I[7]) % P) * x + I[8]) % P) * x + I[9],
      under = ((((x + I[10]) % P) * x + I[11]) % P) * x + I[12];
    return [mod(up * invert(down)), mod((((side % P) * y) % P) * invert(under)), 1n];
  }
  const cache = new Map(),
    once = (domain, message = new Uint8Array()) => {
      const name = domain + hex(message);
      if (!cache.has(name)) cache.set(name, group(domain, message));
      return cache.get(name);
    };
  function commit(domain, message, length, trapdoor) {
    // x-coordinate of a Sinsemilla commitment
    let acc = once("z.cash:SinsemillaQ", text(domain + "-M"));
    for (let i = 0; i < length; i += 10)
      acc = add(add(acc, once("z.cash:SinsemillaS", bytes((message >> BigInt(i)) & 1023n, 4))), acc);
    return flat(add(acc, times(trapdoor, once(domain + "-r"))))[0];
  }

  // ---------- AES-256 and FF1: a diversifier is an encrypted address number (5.4.4) ----------
  const SBOX = (() => {
    const s = new Uint8Array(256);
    let p = 1,
      q = 1;
    do {
      p ^= (p << 1) ^ (p & 128 ? 0x11b : 0);
      p &= 255;
      q ^= q << 1;
      q ^= q << 2;
      q ^= q << 4;
      q &= 255;
      if (q & 128) q ^= 9;
      const r = n => ((q << n) | (q >> (8 - n))) & 255;
      s[p] = q ^ r(1) ^ r(2) ^ r(3) ^ r(4) ^ 99;
    } while (p !== 1);
    s[0] = 99;
    return s;
  })();
  function aes(key) {
    const w = [];
    for (let i = 0; i < 8; i++) w.push([...key.subarray(4 * i, 4 * i + 4)]);
    for (let i = 8, round = 1; i < 60; i++) {
      let t = w[i - 1];
      if (i % 8 === 0) {
        t = [t[1], t[2], t[3], t[0]].map(x => SBOX[x]);
        t[0] ^= round;
        round <<= 1;
      } else if (i % 8 === 4) t = t.map(x => SBOX[x]);
      w.push(w[i - 8].map((x, j) => x ^ t[j]));
    }
    const k = w.flat(),
      xt = x => ((x << 1) ^ (x & 128 ? 27 : 0)) & 255;
    return block => {
      let s = block.map((x, i) => x ^ k[i]);
      for (let r = 1; r < 15; r++) {
        s = s.map((_, i) => SBOX[s[(i + 4 * (i % 4)) % 16]]);
        if (r < 14)
          s = s.map((x, i) => {
            const c = i - (i % 4),
              n = s[c + ((i + 1) % 4)],
              all = s[c] ^ s[c + 1] ^ s[c + 2] ^ s[c + 3];
            return x ^ all ^ xt(x ^ n);
          });
        s = s.map((x, i) => x ^ k[16 * r + i]);
      }
      return s;
    };
  }
  const flip = (n, size) => {
    let r = 0n;
    for (let i = 0; i < size; i++, n >>= 1n) r = (r << 1n) | (n & 1n);
    return r;
  };
  function addressNumber(dk, d) {
    // FF1 decryption, radix 2, 88 bits
    const cipher = aes(dk),
      head = cipher(Uint8Array.from([1, 2, 1, 0, 0, 2, 10, 44, 0, 0, 0, 88, 0, 0, 0, 0])),
      half = (1n << 44n) - 1n;
    const bits = flip(number(d), 88);
    let a = bits >> 44n,
      b = bits & half;
    for (let i = 9; i >= 0; i--) {
      const q = new Uint8Array(16);
      q[9] = i;
      q.set(bytes(a, 6).reverse(), 10);
      [a, b] = [(b - big(cipher(q.map((x, j) => x ^ head[j])).subarray(0, 12))) & half, a];
    }
    return flip((a << 44n) | b, 88);
  }

  // ---------- unified keys and addresses (ZIP 316) ----------
  function jumble(m, back) {
    // F4Jumble and its inverse
    const l = Math.min(64, m.length >> 1),
      tag = (s, i, j = 0) => join(text(s), [i, j & 255, j >> 8]);
    const G = (i, u) =>
        join(
          ...Array.from({ length: Math.ceil((m.length - l) / 64) }, (_, j) =>
            blake2b(64, tag("UA_F4Jumble_G", i, j), u),
          ),
        ),
      H = (i, u) => blake2b(l, tag("UA_F4Jumble_H", i), u);
    let a = m.slice(0, l),
      b = m.slice(l);
    const xor = (x, y) => x.map((v, i) => v ^ y[i]);
    if (back) {
      a = xor(a, H(1, b));
      b = xor(b, G(1, a));
      a = xor(a, H(0, b));
      b = xor(b, G(0, a));
    } else {
      b = xor(b, G(0, a));
      a = xor(a, H(0, b));
      b = xor(b, G(1, a));
      a = xor(a, H(1, b));
    }
    return join(a, b);
  }
  const LETTERS = "qpzry9x8gf2tvdw0s3jn54khce6mua7l";
  const check = values =>
    values.reduce((c, v) => {
      const top = c >>> 25;
      c = ((c & 0x1ffffff) << 5) ^ v;
      [0x3b6a57b2, 0x26508e6d, 0x1ea119fa, 0x3d4233dd, 0x2a1462b3].forEach((g, i) => {
        if ((top >>> i) & 1) c ^= g;
      });
      return c;
    }, 1) >>> 0;
  const spread = prefix =>
    [...prefix]
      .map(c => c.charCodeAt(0) >> 5)
      .concat(
        0,
        [...prefix].map(c => c.charCodeAt(0) & 31),
      );
  const regroup = (values, from, to) => {
    let n = 0,
      size = 0;
    const out = [];
    for (const v of values) {
      n = ((n << from) | v) & 0xfffff;
      size += from;
      while (size >= to) out.push((n >> (size -= to)) & ((1 << to) - 1));
    }
    if (to === 5 && size) out.push((n << (5 - size)) & 31);
    return out;
  };
  function encode(prefix, raw) {
    const tail = new Uint8Array(16);
    tail.set(text(prefix));
    const data = regroup(jumble(join(raw, tail)), 8, 5),
      sum = check([...spread(prefix), ...data, 0, 0, 0, 0, 0, 0]) ^ 0x2bc830a3;
    return (
      prefix +
      "1" +
      [...data, 25, 20, 15, 10, 5, 0].map((x, i) => LETTERS[i < data.length ? x : (sum >>> x) & 31]).join("")
    );
  }
  function decode(prefix, string) {
    // Map of type code to bytes
    const data = [...string.slice(prefix.length + 1)].map(c => LETTERS.indexOf(c));
    if (!string.startsWith(prefix + "1") || data.includes(-1) || check([...spread(prefix), ...data]) !== 0x2bc830a3)
      throw new Error("not a key of this network");
    const raw = jumble(Uint8Array.from(regroup(data.slice(0, -6), 5, 8)), true),
      items = new Map(),
      tail = raw.length - 16;
    for (let at = 0; at < tail; ) {
      const size = raw[at + 1];
      items.set(raw[at], raw.slice(at + 2, at + 2 + size));
      at += 2 + size;
    }
    return items;
  }
  const ORCHARD = 3,
    address = (d, pk) => encode("utest", join([ORCHARD, 43], d, pk));

  // ---------- keys (4.2.3) ----------
  const expand = (key, kind, ...parts) => blake2b(64, "Zcash_ExpandSeed", key, [kind], ...parts);
  function viewer(ufvk) {
    const raw = decode("uviewtest", ufvk).get(ORCHARD);
    if (!raw || raw.length !== 96) throw new Error("the key cannot read Orchard notes");
    const ak = raw.slice(0, 32),
      nk = raw.slice(32, 64),
      outer = raw.slice(64);
    const inner = bytes(number(expand(outer, 0x83, ak, nk)) % Q);
    const part = rivk => {
      const both = expand(rivk, 0x82, ak, nk);
      return {
        dk: both.slice(0, 32),
        ovk: both.slice(32),
        ivk: commit("z.cash:Orchard-CommitIvk", number(ak) | (number(nk) << 255n), 510, number(rivk)),
      };
    };
    return { outer: part(outer), inner: part(inner) };
  }
  const base = d => once("z.cash:Orchard-gd", d);
  const belongs = (part, d, pk) => equal(pack(times(part.ivk, base(d))), pk);
  // Is this unified address our address number `index`?
  function owns(view, unified, index) {
    try {
      const raw = decode("utest", unified).get(ORCHARD),
        d = raw.slice(0, 11);
      return (
        unified === address(d, raw.slice(11)) &&
        belongs(view.outer, d, raw.slice(11)) &&
        addressNumber(view.outer.dk, d) === BigInt(index)
      );
    } catch {
      return false;
    }
  }

  // ---------- transactions (7.1): versions 5 and 6 ----------
  const version = raw => Number(number(raw.subarray(0, 4)) & 0x7fffffffn),
    readable = raw => [5, 6].includes(version(raw));
  function parse(raw) {
    let at = 0;
    const take = n => {
      if (at + n > raw.length) throw new Error("short transaction");
      return raw.subarray(at, (at += n));
    };
    const count = () => {
      const n = take(1)[0];
      return n < 253 ? n : Number(number(take(n === 253 ? 2 : n === 254 ? 4 : 8)));
    };
    const list = read => Array.from({ length: count() }, read);
    const parts = (...sizes) => sizes.map(take);
    const script = () => {
      const from = at,
        size = count();
      take(size);
      return raw.subarray(from, at);
    };
    const tx = { version: version(raw), header: take(20) };
    tx.inputs = list(() => {
      const prevout = take(36);
      script();
      return { prevout, sequence: take(4) };
    });
    tx.outputs = list(() => join(take(8), script()));
    tx.spends = list(() => {
      const [cv, nf, rk] = parts(32, 32, 32);
      return { cv, nf, rk };
    });
    tx.sapling = list(() => {
      const [cv, cmu, epk, enc, out] = parts(32, 32, 32, 580, 80);
      return { cv, cmu, epk, enc, out };
    });
    const some = tx.spends.length + tx.sapling.length;
    tx.saplingValue = take(some ? 8 : 0);
    tx.saplingAnchor = take(tx.spends.length ? 32 : 0);
    take((192 + 64) * tx.spends.length + 192 * tx.sapling.length + (some ? 64 : 0)); // proofs and signatures
    tx.pools = (tx.version === 6 ? [2, 3] : [2]).map(lead => {
      // Orchard notes start with 2, Ironwood notes with 3
      const actions = list((_, n) => {
        const [cv, nf, rk, cmx, epk, enc, out] = parts(32, 32, 32, 32, 32, 580, 80);
        return { lead, n, cv, nf, rk, cmx, epk, enc, out };
      });
      if (!actions.length) return { lead, actions };
      const [flags, value, anchor] = parts(1, 8, 32);
      take(count());
      take(64 * actions.length + 64);
      return { lead, actions, flags, value, anchor };
    });
    if (at !== raw.length) throw new Error("a transaction with a tail");
    return tx;
  }
  const actions = raw => (readable(raw) ? parse(raw).pools.flatMap(p => p.actions) : []);

  // The id of a transaction is a hash of everything in it but proofs and signatures (ZIP 244, and its version 6),
  // so a server that changes a memo, a ciphertext or a commitment can't keep the id.
  function txid(raw) {
    const tx = parse(raw),
      six = tx.version === 6,
      h = (name, ...data) => blake2b(32, name, ...data),
      all = (items, ...keys) => items.flatMap(x => keys.map(k => x[k]));
    const cut = items =>
      items.map(x => ({ ...x, head: x.enc.subarray(0, 52), memo: x.enc.subarray(52, 564), tag: x.enc.subarray(564) }));
    const transparent =
      tx.inputs.length + tx.outputs.length
        ? [
            h("ZTxIdPrevoutHash", ...all(tx.inputs, "prevout")),
            h("ZTxIdSequencHash", ...all(tx.inputs, "sequence")),
            h("ZTxIdOutputsHash", ...tx.outputs),
          ]
        : [];
    const spends = tx.spends.length
      ? [
          h("ZTxIdSSpendCHash", ...all(tx.spends, "nf")),
          h(
            six ? "ZTxIdSSpendNH_v6" : "ZTxIdSSpendNHash",
            ...tx.spends.flatMap(s => (six ? [s.cv, s.rk] : [s.cv, tx.saplingAnchor, s.rk])),
          ),
        ]
      : [];
    const notes = cut(tx.sapling),
      outputs = notes.length
        ? [
            h("ZTxIdSOutC__Hash", ...all(notes, "cmu", "epk", "head")),
            h("ZTxIdSOutM__Hash", ...all(notes, "memo")),
            h("ZTxIdSOutN__Hash", ...all(notes, "cv", "tag", "out")),
          ]
        : [];
    const sapling =
      spends.length + outputs.length
        ? [h("ZTxIdSSpendsHash", ...spends), h("ZTxIdSOutputHash", ...outputs), tx.saplingValue]
        : [];
    const pools = tx.pools.map(({ lead, actions, flags, value, anchor }) => {
      // Ironwood has names of its own
      const [whole, compact, memos, rest] =
        lead === 3
          ? ["ZTxIdIronwd_H_v6", "ZTxIdIrnActCH_v6", "ZTxIdIrnActMH_v6", "ZTxIdIrnActNH_v6"]
          : [six ? "ZTxIdOrchardH_v6" : "ZTxIdOrchardHash", "ZTxIdOrcActCHash", "ZTxIdOrcActMHash", "ZTxIdOrcActNHash"];
      const list = cut(actions);
      return h(
        whole,
        ...(list.length
          ? [
              h(compact, ...all(list, "nf", "cmx", "epk", "head")),
              h(memos, ...all(list, "memo")),
              h(rest, ...all(list, "cv", "rk", "tag", "out")),
              flags,
              value,
              ...(six ? [] : [anchor]),
            ]
          : []),
      );
    });
    const branch = tx.header.subarray(8, 12);
    return hex(
      h(
        join(text("ZcashTxHash_"), branch),
        h("ZTxIdHeadersHash", tx.header),
        h("ZTxIdTranspaHash", ...transparent),
        h("ZTxIdSaplingHash", ...sapling),
        ...pools,
      ).reverse(),
    );
  }

  // ---------- decryption (4.20.2 and 4.20.3) ----------
  const open = (a, secret) => unseal(blake2b(32, "Zcash_OrchardKDF", pack(secret), a.epk), a.enc);
  // A ciphertext may claim anything, so the note is rebuilt and must match the commitment on chain.
  function genuine(a, note, pk) {
    const d = note.slice(1, 12),
      value = note.slice(12, 20),
      seed = note.slice(20, 52),
      gd = base(d),
      g = pack(gd);
    if (note[0] !== a.lead || pack(times(number(expand(seed, 4, a.nf)) % Q, gd)).some((x, i) => x !== a.epk[i]))
      return false;
    const psi = number(expand(seed, 9, a.nf)) % P,
      trapdoor = number(a.lead === 2 ? expand(seed, 5, a.nf) : expand(seed, 11, g, pk, value, a.nf, bytes(psi))) % Q;
    const message = number(g) | (number(pk) << 256n) | (number(value) << 512n) | (number(a.nf) << 576n) | (psi << 831n);
    return equal(bytes(commit("z.cash:Orchard-NoteCommit", message, 1086, trapdoor)), a.cmx);
  }
  function words(memo) {
    // ZIP 302: text, or hex for anything else, or "" for no memo
    const end = memo.findLastIndex(x => x) + 1;
    if ((memo[0] === 0xf6 && end === 1) || !end) return "";
    if (memo[0] <= 0xf4)
      try {
        return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(memo.subarray(0, end));
      } catch {
        /* not text */
      }
    return hex(memo);
  }
  // Everything this key can read in one transaction, as rows of the game file.
  function read(view, txid, height, raw) {
    const rows = [];
    for (const a of actions(raw)) {
      const row = { txid, height, out: a.n };
      for (const part of [view.outer, view.inner]) {
        // what the wallet sent
        const op = unseal(blake2b(32, "Zcash_Orchardock", part.ovk, a.cv, a.cmx, a.epk), a.out);
        if (!op) continue;
        const pk = op.slice(0, 32),
          point = unpack(pk),
          note = point && open(a, times(number(op.slice(32)), point));
        if (!note || !genuine(a, note, pk)) continue;
        const d = note.slice(1, 12),
          memo = words(note.slice(52));
        if (memo && !belongs(view.inner, d, pk))
          rows.push({ ...row, dir: "out", index: null, address: address(d, pk), memo });
        break;
      }
      const point = unpack(a.epk),
        note = point && open(a, times(view.outer.ivk, point)); // what it received
      if (!note) continue;
      const d = note.slice(1, 12),
        pk = pack(times(view.outer.ivk, base(d))),
        memo = words(note.slice(52));
      if (memo && genuine(a, note, pk))
        rows.push({ ...row, dir: "in", index: Number(addressNumber(view.outer.dk, d)), address: address(d, pk), memo });
    }
    return rows;
  }
  root.Orchard = { viewer, owns, read, actions, readable, txid, hex, unhex, number, blake2b };
  if (typeof module !== "undefined") module.exports = root.Orchard;
})(typeof window === "undefined" ? globalThis : window);
