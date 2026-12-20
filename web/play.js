// Player side. The signing key and the role memo never leave this browser.
(function (root) {
  if (typeof require === "function") require("./verify.js");
  const hex = b => [...new Uint8Array(b)].map(x => x.toString(16).padStart(2, "0")).join("");
  const b64url = text =>
    btoa(String.fromCharCode(...new TextEncoder().encode(text)))
      .replace(/\+/g, "-")
      .replace(/\//g, "_")
      .replace(/=+$/, "");

  async function newKey() {
    const pair = await crypto.subtle.generateKey("Ed25519", true, ["sign", "verify"]);
    return {
      secret: await crypto.subtle.exportKey("jwk", pair.privateKey),
      public: hex(await crypto.subtle.exportKey("raw", pair.publicKey)),
    };
  }

  // Same bytes as protocol.seal() in Python; a test compares them.
  async function seal(jwk, kind, game, fields) {
    const key = await crypto.subtle.importKey("jwk", jwk, "Ed25519", false, ["sign"]);
    const body = JSON.stringify({ zm: 2, t: kind, g: game, ...fields }).slice(0, -1);
    return `${body},"x":"${hex(await crypto.subtle.sign("Ed25519", key, new TextEncoder().encode(body)))}"}`;
  }
  // n counts this player's choices. The highest one wins, whatever order they are mined in.
  const ballot = (jwk, game, phase, target, n = 1) => seal(jwk, "A", game, { p: phase, v: target, n });

  // ZIP 321 payment request. The tiny amount only keeps wallets that refuse zero happy.
  const link = (address, memo) => `zcash:${address}?amount=0.00001&memo=${b64url(memo)}`;

  // Host memos a player may paste: the promise (C), the role (R), the start of a round (P) or a night answer (I).
  function read(memo) {
    const d = root.ShieldedMafia.parse(memo.trim());
    return d && "CRPI".includes(d.t) ? d : null;
  }

  // Is this really my role, from the host that locked in this game? Returns a problem or null.
  async function doubt(memo, card, key, hostKey) {
    if (card.k !== key.public.slice(0, 32)) return "foreign"; // the host holds another key for this seat
    if (hostKey && !(await root.ShieldedMafia.signed(memo, hostKey))) return "unsigned";
    return null;
  }

  const name = text => {
    try {
      return decodeURIComponent(text).slice(0, 32);
    } catch {
      return "";
    }
  };

  // The bot's link carries only public facts: #g=<game>&p=<phase>&a=<living seats>&h=<host key>&n=<names>&x=<signature>
  function table(hash) {
    const q = new URLSearchParams(hash.replace(/^#/, ""));
    const alive = (q.get("a") || "").split(",").filter(Boolean).map(Number);
    return /^[0-9a-f]{8}$/.test(q.get("g") || "") &&
      /^[ND][1-9]$/.test(q.get("p") || "") &&
      alive.length &&
      alive.every(n => Number.isInteger(n) && n > 0 && n < 100) &&
      /^[0-9a-f]{64}$/.test(q.get("h") || "")
      ? {
          game: q.get("g"),
          phase: q.get("p"),
          alive,
          host: q.get("h"),
          names:
            hash
              .match(/[#&]n=([^&]*)/)?.[1]
              .split(",")
              .map(name) || [],
        }
      : null;
  }

  // The host signs its links. Otherwise any player could post one with swapped names or a wrong round.
  async function fromHost(hash) {
    const [, facts, sign] = hash.match(/^#(.+)&x=([0-9a-f]{128})$/) || [],
      host = facts && table(hash)?.host;
    return !!host && root.ShieldedMafia.checked("voting link " + facts, sign, host);
  }

  // The bot's payment link: #pay=<address>&amount=<TAZ>. Returns a request a wallet can open.
  function bill(hash) {
    const m = hash.match(/^#pay=(utest1[a-z0-9]{50,400})&amount=(0\.[0-9]{1,8})$/);
    return m && `zcash:${m[1]}?amount=${m[2]}`;
  }

  // The newest round this page can prove: from the bot's signed link, or from the round memo in the player's own wallet.
  // So a host can't quietly keep somebody from voting by not giving them the link.
  const turn = p => 2 * p[1] + (p[0] === "D" ? 1 : 0),
    later = (p, than) => turn(p) > turn(than);
  async function round(hash, open) {
    const link = table(hash),
      real = !!link && (await fromHost(hash)),
      memo = open && read(open.memo);
    const same = real && memo && link.game === memo.g && link.host === open.host;
    if (!memo || (same && later(link.phase, memo.p))) return [link, real];
    return [{ game: memo.g, phase: memo.p, alive: memo.a, host: open.host, names: same ? link.names : [] }, true];
  }

  root.Play = { round, later, newKey, seal, ballot, link, read, doubt, table, fromHost, bill };
  if (typeof module !== "undefined") module.exports = root.Play;
})(globalThis);
