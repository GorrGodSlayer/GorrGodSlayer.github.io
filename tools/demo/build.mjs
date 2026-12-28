// Builds demo/ (Lumia with invented people, running in the browser) from Lumia's own code.
//   node tools/demo/build.mjs <folder of talent-crew>
// Run it again after a change to Lumia or to the website, then publish.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
import { draw, drawings, SIZE } from "./art.mjs";
const here = path.dirname(fileURLToPath(import.meta.url)), web = path.resolve(here, "../.."), out = path.join(web, "demo");
const lumia = path.resolve(process.argv[2] || path.join(web, "../talent-crew"));
const read = (...p) => fs.readFileSync(path.join(...p), "utf8").replace(/\r\n/g, "\n");
const write = (p, text) => { fs.mkdirSync(path.dirname(path.join(out, p)), { recursive: true }); fs.writeFileSync(path.join(out, p), text); };
// Every change to Lumia's code must find exactly what it expects, or the build stops.
const swap = (text, from, to) => { if (text.split(from).length !== 2) throw new Error(`Found ${text.split(from).length - 1} times instead of once: ${from}`); return text.replace(from, () => to); };
const cut = (text, from, to) => { const a = text.indexOf(from), b = text.indexOf(to, a + from.length); if (a < 0 || b < 0) throw new Error(`Not found: ${a < 0 ? from : to}`); return text.slice(a, b); };
fs.rmSync(out, { recursive: true, force: true });

// ---------- The server ----------
const srv = read(lumia, "server/server.js"), line = (start) => cut(srv, start, "\n");
let folio = read(lumia, "server/portfolio.js");
folio = cut(folio, "const MAX_PHOTOS", "// Reads a JPEG's size") + folio.slice(folio.indexOf("export function createPortfolios")).replace("export function", "function");
folio = swap(folio, "cleanJpeg(await readBody(req, MAX_BYTES))", "await cleanJpeg(await readBody(req, MAX_BYTES))");
let route = cut(srv, '  if (p === "/api/site" && req.method === "GET") {', "// ---------- Mail account ----------");
route = `async function route(req, res, url, p) {\n  const ip = "";\n` + route;
const rules = [
  line("const PHOTO_TYPES"), line("const COLLECTIONS"), line("const ID_RE"), line("const roleAllowed"), cut(srv, "const shortUrl", "// The office site under a path"),
  line("const publicUser"), line("const str ="), line("function validUsername"), line("function validPassword"),
  cut(srv, "// ---------- Pay terms ----------", "// ---------- Agency address ----------"),
  cut(srv, "// ---------- Customers ----------", "// ---------- Static files ----------"),
  folio,
  swap(cut(srv, "const portfolios = createPortfolios({", "// ---------- Customers ----------"), 'String(process.env.SITE_URL || "").trim()', "SITE_URL"),
  route,
].join("\n");
const stills = {};
let n = 0;
for (const [who, views] of Object.entries(drawings)) stills[who] = views.map((_, i) => { const file = `foto/${who}-${i + 1}.svg`; write(file, draw(who, i)); return { id: `d0000000-0000-4000-8000-${String(++n).padStart(12, "0")}`, file, ...SIZE }; });
write("server.js", swap(swap(read(here, "server.js"), "/*LUMIA*/", rules), "/*STILLS*/{}", JSON.stringify(stills)));

// ---------- Lumia's screens ----------
let app = read(lumia, "public/app.js");
app = swap(app, 'new URL(".", document.currentScript.src).pathname', 'new URL(".", location.href).pathname'); // one file for both sides
app = swap(app, 'at("/api/photos/" + encodeURIComponent(r.id))', "DEMO.photo(r.id)");
app = swap(app, 'at("/api/portfolio/photos/" + id)', 'DEMO.photo(id + ".jpg")');
app = swap(app, /.*navigator\.serviceWorker\.register.*\n/.exec(app)[0], "");
app = swap(app, "\n  boot();\n", "\n  DEMO.ready.then(boot);\n");
write("app.js", app);
write("styles.css", read(lumia, "public/styles.css"));
for (const d of ["fonts", "icons"]) fs.cpSync(path.join(lumia, "public", d), path.join(out, d), { recursive: true });
const HIDE = '<meta name="robots" content="noindex">';
for (const [dir, up, title] of [["", "", "Lumia, demo"], ["admin/", "../", "Lumia, demo ufficio"]]) {
  let html = read(lumia, "public/index.html");
  html = html.replace(/<link rel="manifest"[^>]*>\n/, "").replace(/(href|src)="(icons\/|fonts\/|styles\.css|app\.js)/g, `$1="${up}$2`);
  html = swap(html, "<title>Lumia</title>", `<title>${title}</title>\n${HIDE}`);
  html = html.replace(/<script src="[^"]*app\.js[^>]*><\/script>/, (s) => `<script src="${up}server.js" defer></script>\n${s}`);
  write(dir + "index.html", html);
}

// ---------- The website, with the demo's models ----------
const up = "../../";
const lift = (html) => html
  .replace(/\b(href|src|poster)="(?!https?:|mailto:|tel:|data:|#|index\.html|talent\.html|privacy\.html|main\.js|faces\.js)([^"]+)"/g, `$1="${up}$2"`)
  .replace(/\bsrcset="([^"]+)"/g, (_, s) => `srcset="${s.split(",").map((x) => up + x.trim()).join(", ")}"`)
  .replace("<title>", `${HIDE}\n<title>`)
  .replace(/<script src="[^"]*config\.js"><\/script>/, (s) => `${s}\n<script src="../server.js"></script>`);
for (const f of ["index.html", "talent.html", "privacy.html"]) write("sito/" + f, lift(read(web, f)));
write("sito/main.js", swap(read(web, "main.js"), "`media/${n}", "`" + up + "media/${n}"));
write("sito/faces.js", swap(read(web, "faces.js"), "`${GD.lumia}/api/public/photos/${p.id}`", 'DEMO.photo(p.id + ".jpg")'));
console.log("demo/ built from", lumia);
