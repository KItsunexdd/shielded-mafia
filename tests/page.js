// Opens web/play.html with a minimal stand-in for the browser and plays every role in both kinds of phase.
const fs = require("fs"), path = require("path"), vm = require("vm"), web = path.join(__dirname, "..", "web");
const html = fs.readFileSync(path.join(web, "play.html"), "utf8"), scripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const ids = [...html.matchAll(/id="(\w+)"/g)].map(m => m[1]);

function open(language, store, hash) {
  const make = () => ({ textContent: "", value: "", hidden: false, style: {}, dataset: {}, children: [], attrs: {},
    setAttribute(k, v) { this.attrs[k] = v; }, replaceChildren(...c) { this.children = c; }, before() {} });
  const all = Object.fromEntries(ids.map(id => [id, make()]));
  const page = vm.createContext({ crypto, btoa, atob, TextEncoder, TextDecoder, URLSearchParams, setTimeout, console,
    navigator: { language }, location: { hash }, addEventListener() {}, confirm: () => true,
    localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v; }, removeItem: k => { delete store[k]; } },
    document: { documentElement: {}, getElementById: id => all[id], querySelectorAll: () => [], createElement: make } });
  for (const f of ["verify.js", "play.js", "qr.js"]) vm.runInContext(fs.readFileSync(path.join(web, f), "utf8"), page);
  for (const s of scripts) vm.runInContext(s, page);
  return all;
}
const settle = () => new Promise(r => setTimeout(r, 120));
process.on("unhandledRejection", e => { console.error(e); process.exit(1); });

(async () => {
  const P = require(path.join(web, "play.js")), seen = {}, host = await P.newKey(), key = await P.newKey();
  for (const language of ["en", "ru"]) for (const role of ["mafia", "detective", "citizen"]) for (const phase of ["N1", "D1"]) {
    const memo = await P.seal(host.secret, "R", "0badcafe", { s: 1, role, k: key.public.slice(0, 32), b: "utest1ballot" });
    const store = { "shielded-mafia-key": JSON.stringify({ address: "utest1x", n: 0, ...key }) };
    const all = open(language, store, `#g=0badcafe&p=${phase}&a=1,2,3&h=${host.public}&n=Me,Ada,Bob`);
    all.memo.value = memo; all.read.onclick(); await settle();
    const buttons = all.targets.children.map(b => b.textContent);
    if (buttons.length) { all.targets.children[0].onclick(); await settle(); }
    if (all.doubt.textContent) throw new Error(all.doubt.textContent);
    seen[`${language}/${role}/${phase}`] = [all.hint.textContent, buttons, all.open.href || "", all.role.textContent];
  }
  console.log(JSON.stringify(seen));
})();
