/* Lumia's demo: the server, played by the browser. Built by tools/demo/build.mjs, don't edit the copy in demo/.
   Everything is invented and stays in the visitor's own browser: nothing is sent anywhere, and the
   real Lumia is never called. The rules between the two marks are Lumia's own, copied by the build. */
const DEMO = (() => {
"use strict";
const BASE = new URL(".", document.currentScript.src).href;
const PATH = new URL(BASE).pathname;
const site = location.pathname.startsWith(PATH + "admin/") ? "admin" : "client";
const ADMIN_URL = BASE + "admin/", CLIENT_URL = BASE, SETUP_CODE = "", SIGNUPS = true, SITE_URL = BASE + "sito/";
const PHOTO_DIR = "", DATA_DIR = "";
const say = (text, code = 400) => Object.assign(new Error(text), { say: text, code });

// ---------- Where it is kept: this browser's own database ----------
const NAME = "gd-demo" + PATH.replace(/\/$/, ""); // one for each address the demo is published at
let opening;
const open = () => opening ||= new Promise((ok, no) => {
  const r = indexedDB.open(NAME, 1);
  r.onupgradeneeded = () => { r.result.createObjectStore("state"); r.result.createObjectStore("files"); };
  r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error);
});
const req1 = (r) => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const store = async (name, mode) => (await open()).transaction(name, mode).objectStore(name);
const load = async (name, key) => req1((await store(name, "readonly")).get(key));
const keep = async (name, key, value) => req1((await store(name, "readwrite")).put(value, key));
const alone = (fn) => (navigator.locks ? navigator.locks.request(NAME, fn) : fn()); // two tabs never write at once
// Emptied, not deleted: the browser refuses to delete a database that another tab has open, and waits.
const empty = (d) => new Promise((ok, no) => {
  const names = [...d.objectStoreNames];
  if (!names.length) return ok();
  const t = d.transaction(names, "readwrite");
  for (const n of names) t.objectStore(n).clear();
  t.oncomplete = ok; t.onerror = t.onabort = () => no(t.error);
});
const emptyApp = () => Promise.all(["", "admin/"].map((p) => new Promise((ok) => { // the copy each side's screens keep
  const r = indexedDB.open("talent-crew" + (PATH + p).replace(/\/$/, ""));
  r.onupgradeneeded = () => r.transaction.abort(); // never opened on this device: leave it that way
  r.onerror = () => ok();
  r.onsuccess = () => empty(r.result).catch(() => {}).then(() => { r.result.close(); ok(); });
})));
const seat = (which) => `${NAME}-${which}`; // who is signed in, on each of the two sides

// ---------- Lumia's database, in memory while a request is answered ----------
let S = null, changed = false;
const touch = () => { changed = true; };
const live = (o, f) => Object.values(o).filter(f);
const byName = (a, b) => a.name.localeCompare(b.name);
const q = {
  userCount: { get: () => ({ n: S.users.length }) },
  userByName: { get: (n) => S.users.find((u) => u.username.toLowerCase() === String(n).toLowerCase()) },
  userById: { get: (id) => { const u = S.users.find((x) => x.id === id); return u && { ...u }; } },
  users: { all: () => S.users.map((u) => ({ id: u.id, username: u.username, name: u.name, role: u.role, disabled: u.disabled, created_at: u.created_at, personId: u.person_id, pending: u.pending, company: u.company, clientName: u.client_name, phone: u.phone, wants: u.wants })).sort(byName) },
  liveRecs: { all: (c) => live(S.recs, (r) => r.c === c && !r.deleted) },
  insertUser: { run: (id, username, name, pw_hash, role, created_at) => { S.users.push({ id, username, name, pw_hash, role, created_at, disabled: 0, person_id: null, pending: 0, company: null, client_name: null, phone: null, wants: null }); touch(); } },
  deleteSession: { run() {} }, deleteUserSessions: { run() {} },
  getRec: { get: (c, id) => S.recs[c + "/" + id] },
  upsertRec: { run: (c, id, data, updated_at, rev, deleted) => { S.recs[c + "/" + id] = { c, id, data, updated_at, rev, deleted }; touch(); } },
  since: { all: (since, n) => live(S.recs, (r) => r.rev > since).sort((a, b) => a.rev - b.rev).slice(0, n) },
  bumpRev: { get: () => { touch(); return { value: ++S.rev }; } }, curRev: { get: () => ({ value: S.rev }) },
  insertAudit: { run: (at, user_id, actor, verb, c, rec_id, person_id, person_name, info) => { S.audit.push({ id: S.audit.length + 1, at, user_id, actor, verb, c, rec_id, person_id, person_name, info }); touch(); } },
  checkins: { all: (from, to, who) => S.audit.filter((a) => a.verb === "person.checkin" && a.at >= from && a.at < to && (!who || a.person_id === who)) },
  auditPage: { all: (before, person, _p, by, _b, n) => S.audit.filter((a) => a.id < before && (!person || a.person_id === person) && (!by || a.user_id === by)).reverse().slice(0, n).map((a) => ({ ...a, cur_name: S.users.find((u) => u.id === a.user_id)?.name })) },
};
const pics = (id) => S.photos.filter((p) => p.person_id === id).sort((a, b) => a.pos - b.pos || a.created_at - b.created_at);
const folios = (f, sort) => Object.values(S.folios).filter(f).sort(sort);
// The few database lines written out in Lumia's code, each with its stand-in.
const SQL = [
  [/^CREATE /, {}],
  [/^SELECT name FROM users WHERE person_id = \? AND id != \?$/, { get: (p, id) => S.users.find((u) => u.person_id === p && u.id !== id) }],
  [/^SELECT \* FROM portfolios WHERE person_id = \?$/, { get: (id) => S.folios[id] && { ...S.folios[id] } }],
  [/^SELECT \* FROM portfolios WHERE slug = \?$/, { get: (s) => folios((r) => r.slug === s)[0] }],
  [/^INSERT OR IGNORE INTO portfolios /, { run: (person_id, info) => { S.folios[person_id] ||= { person_id, slug: null, info, state: "draft", note: "", version: 1, live: null, live_at: null, consent_at: null, sent_at: null }; touch(); } }],
  [/^UPDATE portfolios SET slug/, { run: (slug, info, state, note, version, live, live_at, consent_at, sent_at, id) => { Object.assign(S.folios[id], { slug, info, state, note, version, live, live_at, consent_at, sent_at }); touch(); } }],
  [/^SELECT \* FROM portfolios WHERE state != 'draft' OR live IS NOT NULL/, { all: () => folios((r) => r.state !== "draft" || r.live, (a, b) => (b.state === "pending") - (a.state === "pending") || b.sent_at - a.sent_at) }],
  [/^SELECT \* FROM portfolios WHERE live IS NOT NULL/, { all: () => folios((r) => r.live, (a, b) => a.live_at - b.live_at) }],
  [/^SELECT person_id FROM portfolios WHERE state = 'pending'$/, { all: () => folios((r) => r.state === "pending") }],
  [/^DELETE FROM portfolios /, { run: (id) => { delete S.folios[id]; touch(); } }],
  [/^SELECT id, w, h, status FROM portfolio_photos /, { all: (id) => pics(id).map(({ id: pid, w, h, status }) => ({ id: pid, w, h, status })) }],
  [/^SELECT \* FROM portfolio_photos WHERE id = \?$/, { get: (id) => S.photos.find((p) => p.id === id) }],
  [/^SELECT COUNT\(\*\) AS n, MIN\(pos\)/, { get: (id) => { const l = pics(id); return { n: l.length, first: l[0]?.pos ?? null, last: l.at(-1)?.pos ?? null }; } }],
  [/^INSERT INTO portfolio_photos /, { run: (id, person_id, pos, w, h, created_at) => { S.photos.push({ id, person_id, pos, w, h, status: "new", created_at }); touch(); } }],
  [/^UPDATE portfolio_photos SET pos/, { run: (pos, id) => { S.photos.find((p) => p.id === id).pos = pos; touch(); } }],
  [/^UPDATE portfolio_photos SET status/, { run: (status, id) => { S.photos.find((p) => p.id === id).status = status; touch(); } }],
  [/^DELETE FROM portfolio_photos WHERE id/, { run: (id) => { S.photos = S.photos.filter((p) => p.id !== id); touch(); } }],
  [/^DELETE FROM portfolio_photos WHERE person_id/, { run: (id) => { S.photos = S.photos.filter((p) => p.person_id !== id); touch(); } }],
];
const db = {
  exec() {}, // a request that fails is never saved, so there is nothing to roll back
  prepare(text) {
    const sql = text.replace(/\s+/g, " ").trim(), set = sql.match(/^UPDATE users SET (.+) WHERE id = \?$/);
    if (set) {
      const parts = set[1].split(", ").map((p) => p.split(" = "));
      return { run: (...v) => { const id = v.pop(), u = S.users.find((x) => x.id === id); for (const [k, x] of parts) u[k] = x === "?" ? v.shift() : Number(x); touch(); } };
    }
    const hit = SQL.find(([re]) => re.test(sql));
    if (!hit) throw new Error("Demo: no stand-in for " + sql);
    return hit[1];
  },
};

// ---------- What the rest of Lumia's server code expects around it ----------
const crypto = window.crypto;
const path = { join: (...parts) => parts.pop() };
const fs = { mkdirSync() {}, rm() {}, readFile: (_f, done) => done(new Error("unused")), promises: { writeFile: (key, blob) => keep("files", key, blob) } };
const hashPassword = (pw) => "demo:" + pw, checkPassword = (pw, saved) => saved === "demo:" + pw; // no secrets in here
const send = (res, status, body) => { res.status = status; res.body = body; };
const fail = (res, status, error) => send(res, status, { error });
const readJson = async (req) => { try { return JSON.parse(req.body || "{}"); } catch { throw say("Richiesta non valida."); } };
const readBody = async (req) => req.body;
const cleanJpeg = async (blob) => { try { const b = await createImageBitmap(blob); return { data: blob, w: b.width, h: b.height }; } catch { return null; } };
const throttled = () => false, noteFail = () => {}, loginFails = new Map();
const parseCookies = () => ({}), cookieFor = () => ({ name: "" }), sessionCookie = () => "";
const startSession = (_req, _res, user) => localStorage.setItem(seat(site), user.id);
const currentUser = () => { const u = q.userById.get(localStorage.getItem(seat(site))); return u && !u.disabled && roleAllowed(site, u.role) ? u : null; };
const NO_MAIL = "Nella demo le email non partono.";
const officeOnly = (given) => async (req, res, user) => (user.role !== "admin" ? fail(res, 403, "Solo per l'ufficio.") : req.method === "GET" ? send(res, 200, given()) : fail(res, 409, NO_MAIL));
const mailApi = officeOnly(() => ({ source: "none", ready: false, host: "", port: 465, security: "tls", user: "", name: "", addr: "", replyTo: "", hasPass: false, lostPass: false, server: false }));
const remindersApi = officeOnly(() => ({ on: false, to: [], day: 1, hour: 9, subject: "", message: "", mail: false, from: "", tz: "Europe/Rome", last: null, vars: ["agenzia", "data", "totale", "clienti", "lavori"] }));
const billingApi = officeOnly(() => ({ to: [], holder: "", iban: "", other: "", mail: false, from: "" }));
const paymentRemindersApi = officeOnly(() => ({ on: false, day: 3, hour: 10, every: 1, after: 7, max: 4, invoiced: true, subject: "", message: "", from: "", mail: false, next: "", vars: ["cliente", "referente", "agenzia", "data", "totale", "lavori"],
  defaults: { subject: "Promemoria di pagamento · {agenzia} · {totale}", message: "ti ricordiamo che risultano ancora da pagare {totale} per {lavori}: trovi i dettagli qui sotto.\n\nSe hai già pagato, ignora questa email." }, testTo: [], plan: [], notInvoiced: 0, log: [] }));
async function putPhoto(req, res, user, id) {
  const rec = q.getRec.get("receipts", id), data = rec && !rec.deleted && JSON.parse(rec.data);
  if (!data) return fail(res, 404, "Ricevuta non trovata.");
  if (user.role !== "admin" && data.by !== user.id) return fail(res, 403, "Questa ricevuta non è tua.");
  if (!PHOTO_TYPES.has(req.body?.type)) return fail(res, 415, "Usa un file JPEG, PNG, WebP o PDF.");
  await keep("files", id, req.body);
  Object.assign(data, { hasPhoto: true, photoType: req.body.type, photoUploaded: true, updatedAt: Math.max(Date.now(), data.updatedAt || 0) });
  putRecord("receipts", data);
  send(res, 200, { ok: true });
}
const getPhoto = (_req, res) => fail(res, 404, "Non trovato."); // the pages ask DEMO.photo() instead

// ========== Lumia's own rules, copied by the build ==========
/*LUMIA*/
// ========== End of Lumia's own rules ==========

// ---------- Invented people and jobs ----------
const day = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
async function invent() {
  S = { rev: 0, users: [], recs: {}, audit: [], folios: {}, photos: [], still: {} };
  const PW = "1234", now = Date.now();
  const user = (username, name, role, more = {}) => { const id = crypto.randomUUID(); q.insertUser.run(id, username, name, hashPassword(PW), role, now); Object.assign(S.users.at(-1), more); return q.userById.get(id); };
  const office = user("ufficio", "Ufficio Demo", "admin");
  const put = (by, c, id, data) => { const r = applyChange(by, { c, id, data: { createdAt: now, updatedAt: now, ...data } }); if (r.result !== "ok") throw new Error(`demo ${c}/${id}: ${r.result}`); };
  put(office, "places", "agency-address", { name: "Piazza Duomo 20, Milano" });
  put(office, "people", "giulia", { name: "Giulia Demo", role: "model" });
  put(office, "people", "anna", { name: "Anna Esempio", role: "model", payHolder: "Anna Esempio", iban: "IT51X0000000000000000000001", payOther: "Conto inventato" });
  put(office, "people", "sara", { name: "Sara Prova", role: "model" });
  put(office, "people", "marco", { name: "Marco Demo", role: "technician", speciality: "Luci", payType: "hourly", rate: 20 });
  const giulia = user("prova1", "Giulia Demo", "staff", { person_id: "giulia" }), anna = user("prova2", "Anna Esempio", "staff", { person_id: "anna" });
  const sara = user("prova3", "Sara Prova", "staff", { person_id: "sara" }), marco = user("tecnico", "Marco Demo", "staff", { person_id: "marco" });
  user("cliente", "Cliente Uno", "client", { company: "Cliente Uno", client_name: "Cliente Uno" });
  const job = { billing: "flat", clientRate: 0, noModel: false, clientPays: "agency", invoiceStatus: "", archived: false, endDate: "" };
  put(office, "jobs", "lookbook", { ...job, client: "Cliente Uno", title: "Lookbook", date: day(-6), call: "09:00", wrap: "17:00", location: "Studio Demo, Milano", people: ["giulia", "anna", "marco"], modelPay: { giulia: 300, anna: 280 }, fee: 1200 });
  put(office, "jobs", "fitting", { ...job, client: "Cliente Uno", title: "Fitting", date: day(0), call: "15:00", wrap: "17:00", location: "Via di Prova 1, Milano", people: ["giulia"], modelPay: { giulia: 100 }, fee: 400 });
  put(office, "jobs", "sfilata", { ...job, client: "Cliente Due", title: "Sfilata", date: day(2), call: "08:00", wrap: "14:00", location: "Teatro Demo, Milano", notes: "Portare scarpe nere", people: ["giulia", "sara", "marco"], modelPay: { giulia: 450, sara: 450 }, fee: 1800 });
  put(office, "jobs", "ecommerce", { ...job, client: "Cliente Tre", title: "Foto per e-commerce", date: day(5), call: "10:00", wrap: "16:00", location: "Studio Demo, Milano", people: ["anna"], modelPay: { anna: 350 }, fee: 900 });
  put(marco, "shifts", "luci", { personId: "marco", jobId: "lookbook", job: "Lookbook", date: day(-6), start: "08:00", end: "17:00", hours: 9, location: "Studio Demo, Milano" });
  // Portfolios, through the same steps a model and the office take.
  const ask = async (who, method, p, body) => { const res = {}; await portfolios.handle({ method, body: body && JSON.stringify(body) }, res, who, p); if (res.status !== 200) throw new Error(`demo ${p}: ${res.body?.error}`); return res.body; };
  const folio = async (who, id, info, approve) => {
    await ask(who, "GET", "/api/portfolio");
    await ask(who, "POST", "/api/portfolio", { info });
    for (const [n, f] of STILLS[id].entries()) { S.photos.push({ id: f.id, person_id: id, pos: n + 1, w: f.w, h: f.h, status: "new", created_at: now }); S.still[f.id + ".jpg"] = f.file; }
    await ask(who, "POST", "/api/portfolio/send", { consent: true });
    if (!approve) return;
    const v = await ask(office, "GET", "/api/portfolios/" + id);
    await ask(office, "POST", `/api/portfolios/${id}/approve`, { version: v.version, photos: v.photos.map((p) => p.id) });
    S.folios[id].live_at = now + S.audit.length; // keeps their order on the website
  };
  await folio(giulia, "giulia", { name: "Giulia Demo", city: "Milano", height: 178, bust: 84, waist: 61, hips: 89, size: "38", shoes: 39.5, hair: "Castani", eyes: "Verdi", languages: "Italiano, inglese", bio: "Profilo inventato per la demo." }, true);
  await folio(anna, "anna", { name: "Anna Esempio", city: "Roma", height: 181, bust: 86, waist: 62, hips: 90, size: "40", shoes: 40, hair: "Neri", eyes: "Marroni", languages: "Italiano, francese", bio: "Profilo inventato per la demo." }, true);
  await folio(sara, "sara", { name: "Sara Prova", city: "Torino", height: 175, hair: "Biondi", eyes: "Azzurri", languages: "Italiano" }, false);
  S.audit = [];
}
const STILLS = /*STILLS*/{};

// ---------- Photos: the drawn ones are files of the demo, the others are in this browser ----------
const urls = new Map();
const photo = (key) => urls.get(key) || "";
async function readyPhotos() {
  const keys = [...S.photos.map((p) => p.id + ".jpg"), ...live(S.recs, (r) => r.c === "receipts" && !r.deleted && JSON.parse(r.data).photoUploaded).map((r) => r.id)];
  for (const k of keys) {
    if (urls.has(k)) continue;
    if (S.still[k]) urls.set(k, BASE + S.still[k]);
    else { const b = await load("files", k); if (b) urls.set(k, URL.createObjectURL(b)); }
  }
}

// ---------- Answering the pages ----------
const answer = (url, method, body) => alone(async () => {
  changed = false;
  S = await load("state", "now");
  if (!S) { localStorage.removeItem(seat("admin")); localStorage.removeItem(seat("client")); await invent(); }
  const p = url.pathname.slice(url.pathname.indexOf("/api/")), req = { method, body, headers: {} }, res = { setHeader() {} };
  if (p === "/api/login") { // the right account at the wrong door: open the right one
    const b = await readJson(req), u = q.userByName.get(String(b.username || "").trim());
    if (u && !u.disabled && checkPassword(b.password, u.pw_hash) && !roleAllowed(site, u.role)) {
      const other = u.role === "admin" ? "admin" : "client";
      localStorage.setItem(seat(other), u.id);
      if (changed) await keep("state", "now", S);
      location.href = other === "admin" ? ADMIN_URL : CLIENT_URL;
      return { wait: true };
    }
  }
  if (p === "/api/logout") localStorage.removeItem(seat(site));
  try {
    if (p.startsWith("/api/public/")) portfolios.open(req, res, p.slice("/api/public/".length)); else await route(req, res, url, p);
  } catch (e) {
    if (!e.say) console.error(e);
    changed = false; fail(res, e.say ? e.code : 500, e.say || "Qualcosa non ha funzionato nella demo.");
  }
  if (changed) await keep("state", "now", S);
  await readyPhotos();
  return res;
});
const network = window.fetch.bind(window);
window.fetch = async (what, o = {}) => {
  const url = new URL(what?.url || what, location.href);
  if (!url.href.startsWith(BASE) || !url.pathname.includes("/api/")) return network(what, o);
  const r = await answer(url, (o.method || "GET").toUpperCase(), o.body);
  if (r.wait) return new Promise(() => {}); // the page is on its way to another address
  return new Response(JSON.stringify(r.body ?? null), { status: r.status, headers: { "Content-Type": "application/json" } });
};

// ---------- The small "Demo" button on every page ----------
async function restart() {
  await alone(async () => {
    await empty(await open()); await emptyApp();
    localStorage.removeItem(seat("admin")); localStorage.removeItem(seat("client"));
  });
  localStorage.setItem(`${NAME}-restart`, Date.now()); // the other open tabs start again too
  location.reload();
}
window.addEventListener("storage", (e) => { if (e.key === `${NAME}-restart`) location.reload(); });
function menu() {
  const here = location.pathname.startsWith(PATH + "sito/") ? "sito" : site, el = document.createElement("div");
  el.attachShadow({ mode: "open" }).innerHTML = `<style>
    :host { position: fixed; z-index: 60; right: 16px; bottom: 16px; font: 500 14px/1.3 system-ui, sans-serif; }
    ${here === "sito" ? "" : "@media (max-width: 820px) { :host { right: auto; left: 12px; bottom: calc(84px + env(safe-area-inset-bottom, 0px)); } nav { right: auto !important; left: 0; } }"}
    summary { list-style: none; cursor: pointer; padding: 9px 15px; border-radius: 99px; background: #ff5a00; color: #000; font-weight: 650; box-shadow: 0 2px 10px #0004; }
    summary::-webkit-details-marker { display: none; }
    :is(summary, a, button):focus-visible { outline: 3px solid #3b5bdb; outline-offset: 2px; }
    nav { position: absolute; right: 0; bottom: calc(100% + 8px); width: 236px; padding: 14px; border-radius: 14px; background: #fff; color: #111; box-shadow: 0 6px 30px #0005; }
    p { margin: 0 0 8px; color: #555; font-weight: 400; font-size: 13px; }
    a, button { display: block; width: 100%; box-sizing: border-box; padding: 10px; border: 0; border-radius: 8px; background: none; color: inherit; font: inherit; text-align: left; text-decoration: none; cursor: pointer; }
    :is(a, button):hover { background: #f1f1f1; } a[aria-current] { font-weight: 700; } button { color: #b3261e; }
  </style><details><summary>Demo</summary><nav aria-label="Demo">
    <p>Persone e lavori sono inventati. Quello che provi resta in questo browser.</p>
    <a href="${CLIENT_URL}" ${here === "client" ? 'aria-current="page"' : ""}>Area modelle</a><a href="${ADMIN_URL}" ${here === "admin" ? 'aria-current="page"' : ""}>Ufficio</a><a href="${SITE_URL}index.html#talent" ${here === "sito" ? 'aria-current="page"' : ""}>Sito con i talent</a>
    <button type="button">Ricomincia da capo</button></nav></details>`;
  const box = el.shadowRoot.querySelector("details"), again = el.shadowRoot.querySelector("button");
  again.addEventListener("click", () => { if (again.dataset.sure) return restart(); again.dataset.sure = 1; again.textContent = "Cancello le tue prove: tocca di nuovo"; });
  document.addEventListener("click", (e) => { if (!e.composedPath().includes(el)) box.open = false; });
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") box.open = false; });
  document.body.append(el);
}
document.readyState === "loading" ? document.addEventListener("DOMContentLoaded", menu) : menu();

// A first visit: nothing older may be left in the app's own copy.
const ready = alone(async () => { if (!(await load("state", "now"))) await emptyApp(); });
if (typeof GD !== "undefined") GD.lumia = BASE.replace(/\/$/, ""); // the website's pages
return { photo, ready };
})();
