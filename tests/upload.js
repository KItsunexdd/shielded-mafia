// Opens web/audit.html with a minimal stand-in for the browser and uploads a game file. Prints what the page concludes.
const fs = require("fs"),
  path = require("path"),
  vm = require("vm"),
  web = path.join(__dirname, "..", "web");
const html = fs.readFileSync(path.join(web, "audit.html"), "utf8"),
  scripts = [...html.matchAll(/<script src="(\w+\.js)\?v=\d+">/g)].map(m => m[1]),
  ids = [...html.matchAll(/id="(\w+)"/g)].map(m => m[1]);
class Node {
  constructor() {
    Object.assign(this, { textContent: "", value: "", hidden: false, style: {}, dataset: {}, children: [] });
    this.classList = { add() {}, remove() {}, toggle() {} };
  }
  setAttribute() {}
  scrollIntoView() {}
  replaceChildren(...c) {
    this.children = c;
  }
  append(...c) {
    this.children.push(...c);
  }
}
const all = Object.fromEntries(ids.map(id => [id, new Node()])),
  none = { getItem: () => null, setItem() {} };
const page = vm.createContext({
  Node,
  crypto,
  btoa,
  atob,
  TextEncoder,
  TextDecoder,
  URLSearchParams,
  AbortSignal,
  structuredClone,
  setTimeout,
  console,
  navigator: { language: "en" },
  location: { hash: "", search: "" },
  localStorage: none,
  sessionStorage: none,
  addEventListener() {},
  document: {
    documentElement: { dataset: {} },
    getElementById: id => all[id],
    querySelectorAll: () => [],
    createElement: () => new Node(),
  },
});
page.window = page;
for (const f of scripts) vm.runInContext(fs.readFileSync(path.join(web, f), "utf8"), page);
(async () => {
  const text = fs.readFileSync(0, "utf8");
  await all.file.onchange({ target: { files: [{ text: async () => text }], value: "" } });
  for (let i = 0; i < 100 && !all.verdict.children.length; i++) await new Promise(r => setTimeout(r, 50));
  await new Promise(r => setTimeout(r, 500));
  console.log(
    JSON.stringify({ said: all.verdict.children.map(c => c.textContent).join(" "), rebuild: !all.rebuild.hidden }),
  );
})();
