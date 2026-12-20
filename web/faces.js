// Drawings only, cut from paper: six players, the host, an empty chair and an envelope. Everybody is lit from the left.
const INK = "#17130f";
const HEAD = {
  long: ["M38 50l5-17 17-6 19 6 5 18-4 28-15 17h-11l-13-16z", "M60 27l19 6 5 18-4 28-15 17h-5l2-12-6-5 13-9-8-20z"],
  wide: ["M33 50l5-17 22-6 24 6 5 18-4 30-17 14H55L37 81z", "M60 27l24 6 5 18-4 30-17 14h-8l2-12-7-5 15-9-9-20z"],
};
const eyes = (y = 55, gap = 11) =>
  `<g class="open"><path d="M${60 - gap - 7} ${y}l7-4 7 4-7 4zM${60 + gap - 7} ${y}l7-4 7 4-7 4z" fill="#fff8ee"/><g class="pupils"><circle cx="${60 - gap}" cy="${y}" r="2.9" fill="${INK}"/><circle cx="${60 + gap}" cy="${y}" r="2.9" fill="${INK}"/></g></g><path class="shut" d="M${60 - gap - 7} ${y}q7 5 14 0M${60 + gap - 7} ${y}q7 5 14 0" fill="none" stroke="${INK}" stroke-width="2.6"/>`;
const mouth = (y = 81, line = "-7 0l6 2 8-2") =>
  `<path class="quiet" d="M60 ${y}m${line}" fill="none" stroke="${INK}" stroke-width="3"/><path class="talk" d="M51 ${y - 3}l17-1-5 10h-8z" fill="${INK}"/>`;
const PEOPLE = [
  // Ada: a high bun and big earrings
  { skin: "#f0bf98", back: '<path d="M35 72l-3-34 16-17 25-1 16 19-3 34z" fill="#6b2a1a"/><path d="M48 20l2-13 13-5 10 8-2 12z" fill="#6b2a1a"/>', body: '<path d="M12 150l8-30 27-12h26l27 12 8 30z" fill="#e9e2d0"/><path d="M47 108l13 18 13-18 5 2-18 30-18-30z" fill="#2f6fb2"/>', front: '<path d="M37 52l3-20 20-9 23 9 2 18-14-12-19-2z" fill="#6b2a1a"/><path d="M32 66l5 5-5 9-5-9zM88 66l5 5-5 9-5-9z" fill="#f4b41a"/>', brow: '<path d="M42 47l12-2M68 45l12 3" stroke="#17130f" stroke-width="2.6"/>', lip: "#b3261e" },
  // Boris: a wide man, a fedora, a moustache
  { head: "wide", skin: "#e2a377", body: '<path d="M4 150l7-34 33-12h32l33 12 7 34z" fill="#3b2c4d"/><path d="M48 104l12 20 13-20 5 3-9 43H51l-9-43z" fill="#fff8ee"/><path d="M56 122h9l4 28H52z" fill="#b3261e"/>', front: '<path d="M14 41l92-5 2 9-95 5z" fill="#17130f"/><path d="M31 41l7-30 18 5 22-7 9 29z" fill="#17130f"/><path d="M32 34l54-3 2 7-57 3z" fill="#f2a39b"/>', after: '<path d="M60 71l-16 4-8 8 15 1 9-5 10 5 15-2-9-8z" fill="#17130f"/>' },
  // Clara: a sharp yellow bob and a scarf
  { skin: "#f7d3b2", back: '<path d="M27 88l-1-44 14-21 22-5 22 6 12 20 0 43-15 3H40z" fill="#fbeccb"/><path d="M78 90l3-60 15 14 0 43z" fill="#17130f" fill-opacity=".14"/>', body: '<path d="M14 150l9-28 24-13h26l24 13 9 28z" fill="#b5446e"/><path d="M41 103l38-1 6 13-24 8-25-7z" fill="#fff8ee"/><path d="M62 120l17-5 7 25-13 3z" fill="#fff8ee"/>', front: '<path d="M34 56l-1-18 14-14 24-3 16 14 1 20-8-8-45 1z" fill="#fff6de"/>', lip: "#b3261e", low: 4 },
  // Dan: thin, round glasses, hair like a brush
  { skin: "#eab98f", body: '<path d="M18 150l6-26 24-13h24l24 13 6 26z" fill="#5f7d2e"/><path d="M44 96l32-1 3 20-19 5-19-5z" fill="#4c6424"/>', front: '<path d="M38 44l-4-18 10 3 3-14 10 8 8-12 6 13 11-7-1 14 8 0-5 14-11-9-24 0z" fill="#17130f"/>', after: '<g fill="none" stroke="#17130f" stroke-width="3.4"><path d="M38 49l19-1 1 12-9 5-10-5zM63 48l19 1-1 11-10 5-8-5zM57 53h6"/></g>' },
  // Emir: a felt cap and a great beard
  { head: "wide", skin: "#c98355", body: '<path d="M8 150l7-31 30-12h30l30 12 8 31z" fill="#2f6fb2"/><path d="M50 108h21l-3 42H53z" fill="#1f4f86"/>', front: '<path d="M32 42l3-18 24-16 26 15 4 19-29-5z" fill="#fff8ee"/><path d="M31 44l1-9 28-5 29 5 1 9-30-6z" fill="#17130f"/>', after: '<path d="M33 66l8 5 10 0 9-3 10 3 10 0 9-6-3 26-12 17-14 5-13-5-11-16z" fill="#2c1a12"/><path class="quiet" d="M52 82l8 2 9-2" fill="none" stroke="#c98355" stroke-width="3"/><path class="talk" d="M51 79l18-1-5 10h-8z" fill="#c98355"/>', hush: true },
  // You: a cap pulled down and a raincoat
  { skin: "#f0bf98", body: '<path d="M12 150l7-30 27-13h28l27 13 7 30z" fill="#fff8ee"/><path d="M46 107l-10 14 15 12 9-9 10 9 15-12-11-14-14 12z" fill="#e2d8c2"/><path d="M58 128h5v22h-5z" fill="#17130f"/>', front: '<path d="M34 45l3-18 20-11 23 5 9 17-2 6z" fill="#5aa3d6"/><path d="M33 46l54-4 20 7-3 6-24-4-46 2z" fill="#2b6aa0"/>', brow: "" },
];
const person = n => {
  const p = PEOPLE[n],
    [head, shade] = HEAD[p.head || "long"];
  return `${p.back || ""}${p.body}<path d="M50 84h21l2 24-13 9-12-9z" fill="${p.skin}"/><path d="M60 92l12-4 1 20-13 9z" fill="${INK}" fill-opacity=".28"/><path d="${head}" fill="${p.skin}"/><path d="${shade}" fill="${INK}" fill-opacity=".2"/>${eyes(55 + (p.low || 0) / 2)}${p.hush ? "" : mouth().replace(`stroke="${INK}"`, `stroke="${p.lip || INK}"`)}${p.brow || ""}${p.front}${p.after || ""}`;
};
const face = n => `<svg class="person" viewBox="0 0 120 150">${person(n)}</svg>`;
const mini = n => `<svg class="mini" viewBox="26 0 68 100">${person(n)}</svg>`;
const HOST = `<path d="M6 150l9-33 30-13h32l29 13 9 33z" fill="${INK}"/><path d="M47 104l13 17 14-17 5 4-14 42H55l-13-42z" fill="#fff8ee"/><path d="M48 113l12 8 13-9 2 14-14-3-12 4z" fill="#c92a1a"/><path d="M50 88h21l1 16-12 14-12-14z" fill="#f3e6d2"/><path d="M36 48l48-3 4 22-8 23-13 13H54L41 90z" fill="#fff8ee"/><path d="M60 46l24-1 4 22-8 23-13 13h-7l2-13-6-5 13-9-8-12z" fill="${INK}" fill-opacity=".16"/><path d="M32 49l56-3 4 14-14 10-12-4-6-5-7 6-13 3-9-9z" fill="${INK}"/><path d="M41 58l8-5 8 4-8 5zM65 56l9-4 8 4-9 5z" fill="#f4b41a"/><g class="pupils"><circle cx="49" cy="57.500" r="2.6" fill="${INK}"/><circle cx="73.500" cy="56.500" r="2.6" fill="${INK}"/></g><path class="quiet" d="M48 85l10 5 17-9" fill="none" stroke="#c92a1a" stroke-width="3.600"/><path class="talk" d="M48 83l27-3-8 14h-10z" fill="#c92a1a"/><path d="M11 44l99-7 1 10-99 6z" fill="${INK}"/><path d="M28 43L25 3l64-3 3 38z" fill="${INK}"/><path d="M27 29l64-4 1 12-64 5z" fill="#c92a1a"/><path d="M33 7l14-1 2 18-15 1z" fill="#fff8ee" fill-opacity=".12"/>`;
const hostFace = `<svg class="person" viewBox="0 0 120 150">${HOST}</svg>`;
const CHAIR = '<svg class="person chair" viewBox="0 0 120 150"><path d="M30 62l58-5 5 93H77l-3-31-32 2-2 29H25z"/><path d="M43 75l31-3 1 30-31 2z" class="gap"/></svg>';
const ENVELOPE = `<svg class="env" viewBox="0 0 40 28"><path d="M1 2l38-1v26L2 26z" fill="#fff8ee"/><path d="M1 2l19 15L39 1" fill="none" stroke="${INK}" stroke-width="2"/><circle cx="20" cy="16.500" r="4.500" fill="#c92a1a"/></svg>`;
