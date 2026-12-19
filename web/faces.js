// Drawings only: one face, six outfits, and the host.
const OUTFIT = [
  '<path d="M22 34q2-22 28-22t28 22l-6 3q-8-10-22-10t-22 10z" fill="#7b3f2a"/><circle cx="50" cy="13" r="8" fill="#7b3f2a"/>',
  '<path d="M16 34h68v5H16zM29 34l4-19h34l4 19z" fill="#2f4858"/><path d="M36 58q14 10 28 0v6q-14 9-28 0z" fill="#3a2a20"/>',
  '<path d="M20 62q-6-48 30-48t30 48l-9 2q2-28-10-33-14 4-28 2-4 12-4 31z" fill="#c98a2b"/>',
  '<path d="M27 30q4-18 23-18t23 18q-10-8-23-8t-23 8z" fill="#222"/><g fill="none" stroke="#222" stroke-width="3"><circle cx="40" cy="43" r="7"/><circle cx="60" cy="43" r="7"/><path d="M47 43h6"/></g>',
  '<path d="M24 38q0-25 26-25t26 25q-12-10-26-10T24 38z" fill="#5b6b3a"/><path d="M30 52q4 24 20 24t20-24q-6 8-20 8t-20-8z" fill="#4a3325"/>',
  '<path d="M22 37q2-24 28-24t28 24q-26-9-56 0z" fill="#8e2f3c"/><path d="M76 36l10 5-10 3z" fill="#8e2f3c"/>' ];
const SHIRT = ["#3f6f73", "#8a4b2f", "#6d5086", "#9a7a1f", "#3d5a80", "#45474f"];
const face = n => `<svg viewBox="0 0 100 100"><path d="M12 100q4-27 38-27t38 27z" fill="${SHIRT[n]}"/><path d="M43 62h14v16q-7 5-14 0z" fill="#d9a77f"/><ellipse cx="50" cy="45" rx="23" ry="26" fill="#ecc19c"/><circle cx="41" cy="44" r="2.6" fill="#222"/><circle cx="59" cy="44" r="2.6" fill="#222"/><path d="M43 57q7 4 14 0" fill="none" stroke="#7a4a35" stroke-width="2.4" stroke-linecap="round"/>${OUTFIT[n]}</svg>`;
const hostFace = '<svg viewBox="0 0 100 100"><path d="M10 100q4-28 40-28t40 28z" fill="#24222b"/><path d="M42 72l8 12 8-12z" fill="#f6efe0"/><path d="M50 84l-4 16h8z" fill="#b3261e"/><ellipse cx="50" cy="47" rx="22" ry="26" fill="#f6efe0"/><path d="M29 41h42v8q-9 8-18 1h-6q-9 7-18-1z" fill="#24222b"/><circle cx="40" cy="46" r="2.4" fill="#f2bb45"/><circle cx="60" cy="46" r="2.4" fill="#f2bb45"/><path d="M41 61q9 6 19-2" fill="none" stroke="#24222b" stroke-width="2.6" stroke-linecap="round"/><path d="M14 27h72v6H14zM30 27l2-23h36l2 23z" fill="#3a3746"/><path d="M31 19h38l.6 8H30.4z" fill="#b3261e"/></svg>';
