// The paper theatre: the same drawings, standing as thick cardboard around a real table. Plain WebGL, no library.
// Without WebGL 2 the page keeps its flat drawings.
const Theatre = (() => {
  const INKED = "#17130f",
    EDGE = 4.2, // how far the far edge of the table is from its middle
    EYE = [0, 2.5, 10],
    EMPTY = 9, // nobody: the chair alone
    SEAT = `<path fill-rule="evenodd" fill="${INK}" d="M30 62l58-5 5 93H77l-3-31-32 2-2 29H25zM43 75l31-3 1 30-31 2z"/>`,
    sheet = { x: -10, y: -14, w: 140, h: 166 }; // the part of a drawing that goes on a board, with room for a hat
  const HEADS = [
    `<style>.shut,.talk{display:none}</style>`,
    `<style>.open,.talk{display:none}</style>`,
    `<style>.shut,.quiet{display:none}</style>`,
  ];

  // Every person is four boards: what hangs behind, the body, the head, and the hat or the hair in front.
  function boards(n) {
    if (n < 0) {
      const head = HOST.indexOf('<path d="M36 48'),
        hat = HOST.indexOf('<path d="M11 44');
      return ["", HOST.slice(0, head), HOST.slice(head, hat), HOST.slice(hat)];
    }
    const p = PEOPLE[n],
      [head, shade] = HEAD[p.head || "long"];
    return [
      p.back || "",
      `${p.body}<path d="M50 84h21l2 24-13 9-12-9z" fill="${p.skin}"/><path d="M60 92l12-4 1 20-13 9z" fill="${INKED}" fill-opacity=".28"/>`,
      `<path d="${head}" fill="${p.skin}"/><path d="${shade}" fill="${INKED}" fill-opacity=".2"/>${eyes(55 + (p.low || 0) / 2)}${p.hush ? "" : mouth().replace(`stroke="${INKED}"`, `stroke="${p.lip || INKED}"`)}${p.brow || ""}`,
      `${p.front}${p.after || ""}`,
    ];
  }

  const VS = `#version 300 es
  in vec2 p; uniform mat4 m, w; uniform vec4 box; out vec2 uv; out vec3 at;
  void main(){ uv = p; vec4 q = w * vec4(box.x + p.x * box.z, box.y + (1. - p.y) * box.w, 0., 1.); at = q.xyz; gl_Position = m * q; }`;
  const FS = `#version 300 es
  precision highp float; in vec2 uv; in vec3 at; out vec4 o;
  uniform sampler2D t; uniform int mode; uniform vec4 c; uniform float soft, glow, now, night; uniform vec3 flat_, lamp; uniform vec2 rim;
  float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
  void main(){
    float pool = smoothstep(9.5, 1.5, distance(at.xz, lamp.xz));
    if (mode == 0) { vec4 k = texture(t, uv); // a board in the light
      float l = mix(.62, 1.1, pool) * mix(.8, 1.06, smoothstep(-.2, 1.9, at.y)); vec3 tint = mix(vec3(1.04, 1., .95), vec3(.9, .99, 1.04), night);
      o = vec4(k.rgb * l * tint + k.a * glow * vec3(.95, .7, .1), k.a) * c.a; }
    else if (mode == 1) { float a = texture(t, uv).a; o = vec4(c.rgb * mix(.5, 1., pool), 1.) * a * c.a; } // the cut edge of the board
    else if (mode == 2) { float a = 0.; for (int i = 0; i < 12; i++) { float q = float(i) * 2.4, r = sqrt(float(i) + .5) / 3.5; a += texture(t, uv + vec2(cos(q), sin(q)) * r * soft, 3.6).a; } o = vec4(0., 0., 0., a / 12. * c.a); } // its shadow
    else if (mode == 3) { // the table
      float e = at.z + ${EDGE.toFixed(1)} - rim.x * at.x * at.x, w = fwidth(e); if (e < -w) discard;
      float grain = hash(floor(at.xz * 90.)) * .018, lip = smoothstep(rim.y + w, rim.y, e), line = smoothstep(.025 + w, .025, abs(e - rim.y * 2.));
      vec3 felt = flat_ * (mix(.66, 1.1, smoothstep(8.5, 0., distance(at.xz, vec2(lamp.x * .5, -2.6)))) + grain - .009);
      felt = mix(felt, flat_ * .62, line * .5); felt = mix(felt, vec3(.588, .098, .051) * mix(.6, 1.12, pool), lip);
      o = vec4(felt, 1.) * smoothstep(-w, w * .5, e); }
    else if (mode == 4) { float d = length(uv - .5) * 2., w = fwidth(d); // the sun or the moon behind the host
      o = vec4(c.rgb * mix(.86, 1.06, uv.y < .5 ? 1. - uv.y : .5), 1.) * smoothstep(1., 1. - w * 1.5, d); }
    else if (mode == 5) { float d = length(uv - .5) * 2.; o = vec4(c.rgb, 1.) * pow(max(0., 1. - d), 2.2) * c.a; } // a glow
    else { float y = uv.y, x = abs(uv.x - .5) * 2. / mix(.16, 1., y); float b = smoothstep(1., .25, x) * (1. - y * .75) * (.8 + .2 * sin(uv.x * 40. + now * .4) * sin(uv.x * 17. - now * .3)); o = vec4(c.rgb, 1.) * b * c.a; } // the beam
  }`;

  const mul = (a, b) => {
    const r = new Float32Array(16);
    for (let i = 0; i < 4; i++)
      for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[i * 4 + j] += b[i * 4 + k] * a[k * 4 + j];
    return r;
  };
  // a board at (x, y, z), turned by yaw, pitch and roll around its foot
  const place = (x, y, z, yaw = 0, pitch = 0, roll = 0, s = 1) => {
    const [cy, sy, cp, sp, cr, sr] = [yaw, pitch, roll].flatMap(a => [Math.cos(a), Math.sin(a)]);
    return new Float32Array([
      s * (cy * cr + sy * sp * sr), s * cp * sr, s * (-sy * cr + cy * sp * sr), 0,
      s * (-cy * sr + sy * sp * cr), s * cp * cr, s * (sy * sr + cy * sp * cr), 0,
      s * sy * cp, s * -sp, s * cy * cp, 0,
      x, y, z, 1,
    ]); // prettier-ignore
  };
  const push = (w, d, x = 0, y = 0) => {
    const r = w.slice();
    for (let i = 0; i < 3; i++) r[12 + i] += w[8 + i] * d + w[i] * x + w[4 + i] * y;
    return r;
  };
  const ease = k => 1 - Math.pow(1 - Math.min(1, Math.max(0, k)), 3),
    smooth = k => ((k = Math.min(1, Math.max(0, k))), k * k * (3 - 2 * k)),
    rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255);

  function open(canvas, { calm = false, scale = 4 } = {}) {
    const gl = canvas.getContext("webgl2", {
      alpha: true,
      antialias: true,
      premultipliedAlpha: true,
      preserveDrawingBuffer: !!window.__frame,
    });
    if (!gl) return null;
    const shader = (type, text) => {
      const s = gl.createShader(type);
      gl.shaderSource(s, text);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      return s;
    };
    const prog = gl.createProgram();
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, VS));
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(prog);
    gl.useProgram(prog);
    const U = Object.fromEntries(
      ["m", "w", "box", "t", "mode", "c", "soft", "glow", "now", "night", "flat_", "lamp", "rim"].map(k => [
        k,
        gl.getUniformLocation(prog, k),
      ]),
    );
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([0, 0, 1, 0, 0, 1, 1, 1]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(gl.getAttribLocation(prog, "p"), 2, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

    const draws = new Map();
    let waiting = 0;
    const picture = (key, svg, box, k = scale) => {
      if (draws.has(key)) return draws.get(key);
      const tex = gl.createTexture(),
        img = new Image(),
        it = { tex, ready: false };
      draws.set(key, it);
      waiting++;
      img.onload = () => {
        const c = document.createElement("canvas");
        c.width = box.w * k;
        c.height = box.h * k;
        c.getContext("2d").drawImage(img, 0, 0, c.width, c.height);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c);
        gl.generateMipmap(gl.TEXTURE_2D);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        it.ready = true;
        waiting--;
      };
      img.src =
        "data:image/svg+xml," +
        encodeURIComponent(
          `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.x} ${box.y} ${box.w} ${box.h}" width="${box.w * k}" height="${box.h * k}">${svg}</svg>`,
        );
      return it;
    };
    const part = new Map();
    const board = (n, i, mood) => {
      const key = `${n}/${i}/${i < 2 || (i === 3 && !PEOPLE[n]?.hush) ? 0 : mood}`;
      if (!part.has(key)) {
        const svg = n === EMPTY ? (i === 1 ? SEAT : "") : boards(n)[i];
        part.set(key, svg && picture(key, HEADS[mood] + svg, sheet, n < 0 ? scale * 1.5 : scale));
      }
      return part.get(key);
    };
    const letter = picture("letter", ENVELOPE.replace(/^<svg[^>]*>|<\/svg>$/g, ""), { x: -2, y: -2, w: 44, h: 32 }, 6);
    const face3 = picture(
      "block",
      `<path d="M2 3l96-2 1 97-97 1z" fill="#241d17"/><path d="M8 9l84-2 1 85-85 1z" fill="none" stroke="#f4b41a" stroke-width="4"/><path d="M29 25h42v10L46 66h25v10H29V66l25-31H29z" fill="#f4b41a"/><path d="M46 15h8v12h-8zM46 74h8v12h-8z" fill="#f4b41a"/>`,
      { x: 0, y: 0, w: 100, h: 100 },
    );
    const lid = picture(
      "lid",
      `<path d="M0 0h100v100H0z" fill="#3a3028"/><path d="M22 44h56v12H22z" fill="#0c0a08"/>`,
      { x: 0, y: 0, w: 100, h: 100 },
    );
    const side = picture("side", `<path d="M0 0h100v100H0z" fill="#15110d"/>`, { x: 0, y: 0, w: 100, h: 100 });
    board(EMPTY, 1, 0);
    for (let n = -1; n < 6; n++)
      for (let i = 0; i < 4; i++) for (const mood of [0, 1, 2]) if (n >= 0 || mood !== 1) board(n, i, mood);

    let W, H, dpr, M, cam;
    const quad = (it, mode, w, box, { c = [1, 1, 1, 1], soft = 0, glow = 0 } = {}) => {
      if (it) {
        if (!it.ready) return;
        gl.bindTexture(gl.TEXTURE_2D, it.tex);
      }
      gl.uniformMatrix4fv(U.w, false, w);
      gl.uniform4fv(U.box, box);
      gl.uniform1i(U.mode, mode);
      gl.uniform4fv(U.c, c);
      gl.uniform1f(U.soft, soft);
      gl.uniform1f(U.glow, glow);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    };
    const size = 1 / 80, // one unit of a drawing on the stage
      full = [(sheet.x - 60) * size, (150 - sheet.y - sheet.h) * size, sheet.w * size, sheet.h * size];

    function person(s, t) {
      const w = place(s.x, s.y, s.z, s.yaw, s.pitch || 0, s.roll || 0, s.s);
      if (s.mark)
        for (let i = 0; i < 4; i++)
          for (const [dx, dy] of [
            [1, 0],
            [-1, 0],
            [0, 1],
            [0.7, 0.7],
            [-0.7, 0.7],
          ]) {
            const it = board(s.n, i, 0);
            if (it) quad(it, 1, push(w, -0.2, dx * 0.05, dy * 0.05), full, { c: [1.5, 1.45, 1.3, 1] });
          } // a paper outline: this one can be picked
      for (let i = 0; i < 4; i++) {
        const it = board(s.n, i, i < 2 ? 0 : s.mood || 0);
        if (!it) continue;
        const z = [-0.1, 0, 0.07, 0.15][i],
          nod = i > 1 ? Math.sin(t * 1.3 + s.n * 2) * 0.006 + (s.mood === 2 ? Math.sin(t * 17) * 0.012 : 0) : 0,
          thick = 0.05;
        if (i) quad(it, 2, push(w, z - 0.055, 0.045, -0.05 + nod), full, { c: [0, 0, 0, 0.3], soft: 0.012 });
        for (let k = 4; k > 0; k--)
          quad(it, 1, push(w, z - (thick * k) / 4, 0, nod), full, { c: [0.93, 0.87, 0.76, 1] });
        quad(it, 0, push(w, z, 0, nod), full, { glow: s.glow || 0 });
      }
    }
    function shadow(s) {
      const body = [1, 2, 3].map(i => board(s.n, i, 0));
      for (const it of body) {
        if (!it) continue;
        // on the wall behind, and on the table in front when the light comes from the back
        quad(it, 2, place(s.x * 1.12 + 0.34, s.y - 0.1, s.z - 1.5, s.yaw * 0.5, 0, 0, s.s * 1.1), full, {
          c: [0, 0, 0, 0.13],
          soft: 0.07,
        });
      }
    }
    function block(x, y, z, yaw, s, glow) {
      const h = s / 2,
        box = [-h, 0, s, s];
      quad(side, 2, place(x + 0.1, 0.012, z + 0.1 + h * 1.3, 0, -Math.PI / 2), [-h * 1.5, -h * 0.2, s * 1.5, s * 1.5], {
        c: [0, 0, 0, 0.45],
        soft: 0.14,
      });
      const faces = [0, 1, 2, 3].map(k => {
        const a = yaw + (k * Math.PI) / 2,
          nx = Math.sin(a),
          nz = Math.cos(a);
        return { a, nx, nz, see: nx * (cam[0] - x - nx * h) + nz * (cam[2] - z - nz * h) };
      });
      for (const f of faces.filter(f => f.see > 0).sort((a, b) => a.see - b.see))
        quad(face3, 0, place(x + f.nx * h, y, z + f.nz * h, f.a), box, { glow: glow * 0.6 });
      quad(lid, 0, push(place(x, y + s, z, yaw, -Math.PI / 2), 0, 0, -h), box, { glow: glow * 0.5 });
    }

    // state the page can change
    const it = {
      night: 1,
      people: [],
      letters: [],
      glow: 0,
      start: null,
      look: [0, 0],
      aim: [0, 0],
      run: true,
      orbit: 1,
      bend: 0.16,
      lip: 0.17,
      pivot: -2.4,
      fly: 1,
      sharp: 1,
    };
    it.fit = ({ edge, width, f, spread = 1 }) => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, window.devicePixelRatio || 1) * it.sharp;
      W = r.width;
      H = r.height;
      canvas.width = Math.round(W * dpr);
      canvas.height = Math.round(H * dpr);
      it.asked = { edge, width, f, spread };
      it.view = { edge, f: f || (width / (8.9 * spread)) * 12, spread };
    };
    it.matrix = (t, intro) => {
      const { edge, f } = it.view,
        a = (it.look[0] * 0.16 + (calm ? 0 : Math.sin(t * 0.21) * 0.07)) * it.orbit + (1 - intro) * -0.4 * it.fly,
        up = EYE[1] + it.look[1] * -0.5 * it.orbit,
        far = EYE[2] + (1 - intro) * 7 * it.fly,
        pivot = it.pivot;
      cam = [Math.sin(a) * (far - pivot), up, pivot + Math.cos(a) * (far - pivot)];
      const rest = (EYE[1] / (EYE[2] + EDGE)) * f, // where the far edge of the table falls, under the horizon, at rest
        yaw = a,
        tilt = Math.atan2(up - EYE[1], far - pivot) * 0.95,
        [cy, sy, cp, sp] = [Math.cos(yaw), Math.sin(yaw), Math.cos(tilt), Math.sin(tilt)];
      // world to camera
      const V = new Float32Array([cy, sy * sp, sy * cp, 0, 0, cp, -sp, 0, -sy, cy * sp, cy * cp, 0, 0, 0, 0, 1]);
      for (let i = 0; i < 3; i++) V[12 + i] = -(V[i] * cam[0] + V[4 + i] * cam[1] + V[8 + i] * cam[2]);
      const n = 0.3,
        z = 60,
        horizon = edge - rest; // the horizon's height on the canvas
      const P = new Float32Array([
        (2 * f) / W,
        0,
        0,
        0,
        0,
        (2 * f) / H,
        0,
        0,
        0,
        (2 * horizon) / H - 1,
        -(z + n) / (z - n),
        -1,
        0,
        0,
        (-2 * z * n) / (z - n),
        0,
      ]);
      return mul(P, V);
    };
    it.project = (x, y, z) => {
      const q = [0, 1, 2, 3].map(i => M[i] * x + M[4 + i] * y + M[8 + i] * z + M[12 + i]);
      return [((q[0] / q[3] + 1) * W) / 2, ((1 - q[1] / q[3]) * H) / 2];
    };
    it.draw = t => {
      if (!W || waiting) return false;
      if (it.start === null) it.start = t;
      const age = t - it.start;
      for (const i of [0, 1]) it.look[i] += (it.aim[i] - it.look[i]) * 0.06;
      M = it.matrix(t, calm ? 1 : smooth(age / 2.2));
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniformMatrix4fv(U.m, false, M);
      gl.uniform1f(U.now, t);
      gl.uniform1f(U.night, it.night);
      gl.uniform3fv(U.flat_, rgb("#c92a1a"));
      gl.uniform2f(U.rim, it.bend, it.lip);
      gl.uniform3f(U.lamp, Math.sin(t * 0.27) * (calm ? 0 : 0.9), 8, -2.6);
      it.scene?.(t, age);
      const { spread } = it.view;
      if (it.disc)
        quad(null, 4, place(it.disc.x || 0, it.disc.y, -6.6), [-it.disc.r, -it.disc.r, it.disc.r * 2, it.disc.r * 2], {
          c: [...rgb(it.disc.c), 1],
        });
      const cast = it.people
        .map(s => ({ ...s, x: s.x * spread, z: s.z ?? -EDGE - 0.28 + it.bend * (s.x * spread) ** 2 }))
        .sort((a, b) => a.z - b.z);
      cast.forEach(shadow);
      quad(null, 6, place(0, -0.4, -5), [-5 * spread, 0, 10 * spread, 9], { c: [0.95, 1, 0.85, 0.1] });
      const far = cast.filter(s => s.z < -EDGE + it.bend * s.x * s.x + 0.4 || s.behind);
      far.forEach(s => person(s, t));
      quad(null, 3, place(0, 0, 0, 0, -Math.PI / 2), [-14, -9, 28, 14]);
      if (it.block) {
        const b = it.block;
        if (it.glow > 0.01)
          quad(null, 5, place(b.x, b.y + b.s / 2 - 2, b.z - 0.5), [-2, 0, 4, 4], {
            c: [0.96, 0.7, 0.1, it.glow * 0.8],
          });
        block(b.x, b.y + 0.01, b.z, b.yaw + (calm ? 0 : Math.sin(t * 0.5) * 0.18), b.s, it.glow);
      }
      for (const l of it.letters) {
        quad(
          letter,
          2,
          place(l.x * spread + 0.06, 0.01, l.z + 0.1, l.yaw || 0, -Math.PI / 2, l.roll || 0, l.s),
          [-0.5, -0.36, 1, 0.73],
          { c: [0, 0, 0, 0.35 / (1 + l.y * 2)], soft: 0.06 + l.y * 0.08 },
        );
      }
      for (const l of [...it.letters].sort((a, b) => a.z - b.z)) {
        const w = place(l.x * spread, l.y, l.z, l.yaw || 0, l.pitch || 0, l.roll || 0, l.s);
        quad(letter, 1, push(w, -0.02), [-0.5, -0.36, 1, 0.73], { c: [0.7, 0.62, 0.5, 1] });
        quad(letter, 0, w, [-0.5, -0.36, 1, 0.73], { glow: l.glow || 0 });
      }
      for (let i = 0; i < 26 && !calm; i++) {
        const q = i * 7.31,
          x = Math.sin(q * 3.1) * 4.5 * spread + Math.sin(t * 0.2 + q) * 0.5,
          y = (q * 0.7 + t * 0.09) % 4.2,
          z = -4 + Math.cos(q) * 2.5;
        quad(null, 5, place(x, y, z), [-0.035, -0.035, 0.07, 0.07], {
          c: [1, 0.9, 0.65, 0.5 * Math.sin((Math.PI * y) / 4.2)],
        });
      }
      return true;
    };
    it.play = ready => {
      it.ready = ready;
      let last = 0,
        slow = 0;
      const tick = now => {
        // a slow computer gets fewer pixels, not fewer frames
        const gap = now - last;
        last = now;
        if (!it.ready && gap < 400 && !window.__frame) slow = slow * 0.95 + gap * 0.05;
        if (slow > 42 && it.sharp > 0.4) {
          it.sharp *= 0.7;
          slow = 0;
          it.fit(it.asked);
        }
        if (it.run && (!it.going || it.going()) && it.draw(now / 1000))
          (canvas.classList.add("on"), it.ready?.(), (it.ready = null));
        if (!it.stopped) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    return it;
  }

  // ---- the first screen: the host and six sleepers; every few seconds six letters go into one block
  function poster(canvas, art, table, calm) {
    let it;
    try {
      it = open(canvas, { calm, scale: innerWidth < 600 ? 2.5 : 4 });
    } catch (e) {
      console.warn(e);
    }
    if (!it) return null;
    const order = [0, 1, 3, -1, 2, 4, 5],
      step = 0.325;
    order.forEach((n, i) => {
      const a = (i - 3) * step + Math.sign(i - 3) * 0.07;
      it.people.push({
        n,
        x: Math.sin(a) * 4.5,
        y: n < 0 ? -0.12 : -0.1,
        yaw: -a * 0.55,
        s: n < 0 ? 1.62 : 1.02,
        mood: n < 0 ? 0 : 1,
        behind: true,
      });
    });
    const host = it.people[3],
      seats = it.people.filter(s => s.n >= 0);
    it.disc = { y: 1.2, r: 1.95, c: "#f4b41a" };
    it.block = { x: 0, y: 0, z: -3.05, yaw: 0.3, s: 0.62 };
    it.scene = (t, age) => {
      const u = (age - 2) % 9;
      it.glow = 0;
      it.letters = [];
      seats.forEach((s, i) => {
        const x = s.x * 0.95,
          rest = { x, z: -EDGE + 0.75 + it.bend * (x * it.view.spread) ** 2 },
          k = smooth((u - 0.6 - i * 0.22) / 1.5),
          back = u < 0 ? 1 : smooth((u - 7.2 - i * 0.1) / 0.8),
          wake = u > 0.1 + i * 0.22 && u < 1.6 + i * 0.22;
        s.mood = wake ? 0 : 1;
        if (age < 2 || calm) it.letters.push({ ...rest, y: 0.02, pitch: -Math.PI / 2, roll: s.yaw, s: 0.5 });
        else if (k < 1)
          it.letters.push({
            x: rest.x + (it.block.x - rest.x) * k,
            z: rest.z + (it.block.z - rest.z) * k,
            y: 0.02 + Math.sin(k * Math.PI) * 1.15 + k * 0.6,
            pitch: -Math.PI / 2 + Math.min(1, k * 5) * 1.4,
            roll: s.yaw * (1 - k),
            yaw: Math.sin(k * 6.28) * 0.5,
            s: 0.5 * (1 - 0.65 * smooth((k - 0.75) * 4)),
          });
        else if (back > 0)
          it.letters.push({ ...rest, y: 0.02 + (1 - back) * 0.5, pitch: -Math.PI / 2, roll: s.yaw, s: 0.5 * back });
        it.glow = Math.max(it.glow, k >= 1 ? Math.exp(-(u - 2.1 - i * 0.22) * 1.6) : 0);
      });
      host.mood = !calm && u > 4 && u < 5.4 && Math.sin(u * 16) > 0 ? 2 : 0;
      host.roll = calm ? 0 : Math.sin(t * 0.6) * 0.012;
    };
    const place_ = () => {
      const c = canvas.parentElement.getBoundingClientRect(),
        bottom = table.getBoundingClientRect().bottom - c.top,
        top = -(c.top + scrollY);
      canvas.style.top = top + "px";
      canvas.style.height = bottom - top + "px";
      const thin = innerWidth < 600;
      const edge = table.getBoundingClientRect().top - c.top - top + 8,
        text = art.previousElementSibling.getBoundingClientRect().bottom - c.top - top,
        width = Math.min(innerWidth, 1300),
        f = Math.min((width / (8.9 * (thin ? 0.74 : 1))) * 12, (edge - text - 4) / 0.215); // the sun stays under the text
      let x = 0; // the outer players sit as far out as the window lets them
      while (!thin && x < 5 && (f * (x + 0.85)) / (EYE[2] + EDGE + 0.28 - it.bend * x * x) < width / 2) x += 0.02;
      it.fit({ edge, f, spread: thin ? 0.74 : x / it.people[6].x });
    };
    place_();
    new ResizeObserver(place_).observe(canvas.parentElement);
    addEventListener("pointermove", e => {
      if (!calm && e.pointerType === "mouse")
        it.aim = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
    });
    new IntersectionObserver(([e]) => (it.run = e.isIntersecting)).observe(canvas);
    it.play(() => art.parentElement.classList.add("deep"));
    return it;
  }
  // ---- the game: the seats on the page say who sits where, who sleeps, who is out and who can be picked
  function room(canvas, seats, table, calm) {
    let it;
    try {
      it = open(canvas, { calm, scale: 4 });
    } catch (e) {
      console.warn(e);
    }
    if (!it) return null;
    const home = canvas.parentElement,
      state = [];
    Object.assign(it, { bend: 0.05, lip: 0.5, pivot: -3.4, orbit: 0.55, fly: 0.3 });
    let wide = false,
      sent = [];
    it.block = { x: 0, y: 0, z: -1.9, yaw: 0.4, s: 0.46 };
    it.send = i => wide && canvas.classList.contains("on") && !!sent.push({ i, t: it.t }); // a sealed ballot goes into the block on the table
    const lay = () => {
      const all = [...seats.children];
      wide = innerWidth > 900 && all.length === 6 && canvas.parentElement.offsetWidth > 0;
      home.classList.toggle("deep", wide && canvas.classList.contains("on"));
      if (!wide) return all.forEach(b => (b.style.transform = ""));
      const h = home.getBoundingClientRect(),
        r = seats.getBoundingClientRect(),
        top = -(h.top + scrollY);
      canvas.style.top = top + "px";
      canvas.style.height = table.getBoundingClientRect().bottom - h.top - top + "px";
      const plate = all[0].querySelector(".plate"),
        edge = r.top - h.top - top + all[0].offsetTop + plate.offsetTop,
        w = all[0].querySelector(".figure").getBoundingClientRect().width,
        f = (w * (EYE[2] + EDGE)) / 1.5;
      it.fit({ edge, f });
      all.forEach((b, i) => {
        const px = r.left - h.left + b.offsetLeft + b.offsetWidth / 2 - h.width / 2,
          s = (state[i] ||= { lift: 0 });
        let x = 0,
          z = -EDGE;
        for (let k = 0; k < 6; k++) ((x = (px / f) * (EYE[2] - z)), (z = -EDGE + it.bend * x * x));
        Object.assign(s, { b, x, z: z - 0.1 });
        b.style.transform = `translateY(${(EYE[1] * f) / (EYE[2] - z) - (EYE[1] * f) / (EYE[2] + EDGE)}px)`;
        const gone = !!b.querySelector(".figure.chair, .figure .chair"),
          n = +b.dataset.n;
        if (s.n !== n)
          s.left = gone ? -9 : null; // another game
        else if (gone && s.left == null) s.left = it.t || 0;
        else if (!gone) s.left = null;
        s.n = n;
      });
    };
    it.scene = t => {
      it.t = t;
      const night = document.documentElement.dataset.time === "night";
      it.night += ((night ? 1 : 0) - it.night) * 0.1;
      it.people = [];
      it.glow = 0;
      it.letters = [];
      sent = sent.filter(l => t - l.t < 3);
      for (const l of sent) {
        const k = smooth((t - l.t) / 1.1),
          s = state[l.i];
        if (k >= 1) it.glow = Math.max(it.glow, Math.exp(-(t - l.t - 1.1) * 2.2));
        else
          it.letters.push({
            x: s.x * (1 - k) * 0.92,
            z: (s.z + 0.5) * (1 - k) + it.block.z * k,
            y: 0.15 + Math.sin(k * Math.PI) * 0.95 + k * 0.55,
            pitch: -1.2 + Math.min(1, k * 4) * 1.1,
            roll: (1 - k) * -s.x * 0.06,
            yaw: Math.sin(k * 6.28) * 0.5,
            s: 0.5 * (1 - 0.65 * smooth((k - 0.75) * 4)),
          });
      }
      for (const s of state) {
        const { b, x, z, n } = s,
          yaw = -x * 0.05;
        s.lift += ((b.classList.contains("open") && b.matches(":hover, :focus-visible") ? 1 : 0) - s.lift) * 0.2;
        const fall = s.left == null ? 0 : Math.min(1, (t - s.left) / (calm ? 0.01 : 0.9));
        if (s.left != null) it.people.push({ n: EMPTY, x, y: -0.1, z: z - 0.5, yaw, s: 1, behind: true });
        if (fall < 1)
          it.people.push({
            n,
            x: x + fall * 0.3,
            z: z - fall * 0.5,
            yaw,
            behind: true,
            s: 1 + s.lift * 0.05,
            y: -0.1 + s.lift * 0.06 - fall * fall * 2.2,
            roll: s.lift * 0.035 - fall * 0.9,
            mood: b.classList.contains("talking") ? 2 : night ? 1 : 0,
            mark: b.classList.contains("open") ? 1 : 0,
          });
      }
    };
    new MutationObserver(lay).observe(seats, { childList: true });
    new ResizeObserver(lay).observe(home);
    addEventListener("resize", lay);
    addEventListener("pointermove", e => {
      if (!calm && e.pointerType === "mouse")
        it.aim = [(e.clientX / innerWidth) * 2 - 1, (e.clientY / innerHeight) * 2 - 1];
    });
    it.going = () => wide && home.offsetWidth > 0;
    lay();
    it.play(lay);
    return it;
  }
  return { open, poster, room };
})();
