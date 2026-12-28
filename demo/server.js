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
const PHOTO_TYPES = new Set(["image/jpeg", "image/png", "image/webp", "application/pdf"]);
const COLLECTIONS = new Set(["people", "shifts", "payments", "receipts", "settings", "jobs", "places", "requests", "clients"]);
const ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const roleAllowed = (site, role) => site === "any" || (site === "admin" && role === "admin") || (site === "client" && role !== "admin");
const shortUrl = (u) => String(u || "").replace(/^https:\/\//, "").replace(/\/$/, "");
function wrongSiteMessage(site) {
  return site === "admin"
    ? `Questo è il sito dell'ufficio, per gli amministratori. La squadra accede da ${shortUrl(CLIENT_URL) || "il sito della squadra"}.`
    : `Gli amministratori accedono dal sito dell'ufficio: ${shortUrl(ADMIN_URL) || "il sito dell'ufficio"}.`;
}

const publicUser = (u) => ({ id: u.id, username: u.username, name: u.name, role: u.role, personId: u.person_id || null, pending: !!u.pending, company: u.company || "", clientName: u.client_name || "" });
const str = (v, max = 500) => String(v ?? "").slice(0, max);
function validUsername(u) { return /^[a-zA-Z0-9._@-]{3,40}$/.test(u); }
function validPassword(p) { return typeof p === "string" && p.length >= 8 && p.length <= 200; }
// ---------- Pay terms ----------
// A shift carries a snapshot of the pay terms it was logged under, so later rate
// changes don't rewrite history. Staff can't choose those terms: a staff edit keeps
// the shift's existing snapshot (same person), otherwise it takes the person's
// current terms. Mirrors payTerms() in the app; missing fields = hourly, no overtime.
const PAY_KEYS = ["payType", "rate", "dayRate", "halfDayRate", "halfDayUnder", "otAfter", "otMult"];
const posNum = (v) => { const n = Number(v); return Number.isFinite(n) && n > 0 ? n : 0; };
function payTermsOf(x) {
  const day = x.payType === "day";
  return {
    payType: day ? "day" : "hourly", rate: Number(x.rate) || 0,
    dayRate: day ? posNum(x.dayRate) : 0, halfDayRate: day ? posNum(x.halfDayRate) : 0, halfDayUnder: day ? posNum(x.halfDayUnder) : 0,
    otAfter: posNum(x.otAfter), otMult: posNum(x.otMult) || 1,
  };
}
function forceShiftTerms(prev, data) {
  if (prev && !prev.deleted && prev.personId === data.personId) {
    for (const k of PAY_KEYS) { if (k in prev) data[k] = prev[k]; else delete data[k]; }
    return true;
  }
  const rec = q.getRec.get("people", String(data.personId ?? ""));
  if (!rec || rec.deleted) return false;
  // Models are paid the fee on the job, so their hours carry no rate.
  const person = JSON.parse(rec.data);
  Object.assign(data, payTermsOf(person.role === "technician" ? person : {}));
  return true;
}

// ---------- Sync ----------
// Jobs (bookings) are admin-only to write: applyChange's staff branch denies any
// collection it doesn't list. Staff can read jobs, but not the client billing on them.
const JOB_MONEY_FIELDS = ["billing", "fee", "clientRate", "invoiceStatus", "clientPaidAt", "clientPayMethod", "clientPayNote", "crewPaid", "crewInvoice", "archived", "archivedAt", "payNote", "clientPays", "invoiceAskedAt"];
// Staff see only their own money. A login linked to a person on the board gets that
// person's rates, hours, receipts and payments, plus any hours or receipts the login
// entered itself. Everyone else on the board comes through as name, role and location,
// and other people's money records arrive as deletions so they vanish from devices.
// Where to send someone's money: they can change their own, the office anyone's; nobody else sees it.
const PAY_COORDS = { payHolder: 120, iban: 40, payOther: 500 };
const PERSON_MONEY_FIELDS = [...PAY_KEYS, ...Object.keys(PAY_COORDS)];
const ownsPerson = (user, personId) => !!user.person_id && personId === user.person_id;
function visibleTo(user, c, data) {
  if (user.role === "admin" || !data) return true;
  if (c === "requests" || c === "clients") return false; // customers' billing data: office only
  if (c === "payments") return ownsPerson(user, data.personId);
  if (c === "shifts" || c === "receipts") return ownsPerson(user, data.personId) || data.by === user.id;
  return true;
}
function redactFor(user, c, data) {
  if (user.role === "admin" || !data) return data;
  if (!visibleTo(user, c, data)) return { id: data.id, deleted: true, updatedAt: data.updatedAt };
  if (c === "jobs") {
    const out = { ...data };
    for (const k of JOB_MONEY_FIELDS) delete out[k];
    // Of what the models are paid for the job, only their own.
    const fee = user.person_id ? out.modelPay?.[user.person_id] : undefined;
    if (fee === undefined) delete out.modelPay; else out.modelPay = { [user.person_id]: fee };
    // Their own side of how it's paid, so their page shows the same balance as the office:
    // ticked as already paid, or paid by the customer directly.
    const mark = user.person_id ? data.crewPaid?.[user.person_id] : undefined;
    if (mark) out.crewPaid = { [user.person_id]: mark };
    if (user.person_id && data.clientPays === "models" && (data.people || []).includes(user.person_id)) out.clientPays = "models";
    return out;
  }
  if (c === "people" && !ownsPerson(user, data.id)) {
    const out = { ...data };
    for (const k of PERSON_MONEY_FIELDS) delete out[k];
    return out;
  }
  return data;
}

// Every device draws what others saved, so one value of the wrong type (a number where a date
// should be) would break everyone's screens. Known fields must have the type the app writes;
// empty is always fine. Mirrors tidy() in the app.
const DAY_FIELDS = new Set(["date", "endDate", "reimbursedAt", "clientPaidAt", "archivedAt"]);
const TEXT_FIELDS = new Set(["name", "role", "speciality", "phone", "location", "payType", ...Object.keys(PAY_COORDS), "personId", "jobId", "requestId", "userId",
  "job", "start", "end", "approval", "approvalNote", "method", "note", "category", "description", "status", "photoType",
  "client", "title", "call", "wrap", "notes", "payNote", "billing", "invoiceStatus", "clientPayMethod", "clientPayNote", "clientPays",
  "clientName", "contact", "reply", "company", "vat", "cf", "address", "zip", "city", "province", "country", "sdi", "pec", "email",
  "currency", "agencyName", "agencyAddress", "appServer"]);
const NUM_FIELDS = new Set(["rate", "dayRate", "halfDayRate", "halfDayUnder", "otAfter", "otMult", "hours", "amount", "receiptsAmount", "fee", "clientRate", "locationAt", "createdAt", "models", "technicians"]);
const LIST_FIELDS = new Set(["people", "receiptIds"]);
const isMap = (v) => typeof v === "object" && !Array.isArray(v);
const isNum = (v) => (typeof v === "number" || typeof v === "string") && Number.isFinite(Number(v));
function validFields(data) {
  return Object.entries(data).every(([k, v]) => {
    if (v === null || v === undefined || v === "") return true;
    if (DAY_FIELDS.has(k)) return typeof v === "string" && ISO_DAY.test(v);
    if (k === "currency") return typeof v === "string" && /^[A-Z]{3}$/.test(v);
    if (TEXT_FIELDS.has(k)) return typeof v === "string";
    if (NUM_FIELDS.has(k)) return isNum(v);
    if (LIST_FIELDS.has(k)) return Array.isArray(v) && v.every((x) => typeof x === "string");
    if (k === "modelPay") return isMap(v) && Object.values(v).every((x) => x === null || isNum(x));
    if (k === "crewPaid" || k === "crewInvoice") return isMap(v) && Object.values(v).every((x) => x === null || x === "" || (typeof x === "string" && ISO_DAY.test(x)));
    return true;
  });
}

// Applies one client change. Last writer wins by updatedAt. Staff accounts may
// log hours, add receipts, update anyone's location and their own payment details; everything that moves
// money (people, rates, payments, reimbursements, settings) is admin-only.
function applyChange(user, ch) {
  if (!ch || !COLLECTIONS.has(ch.c) || !ID_RE.test(String(ch.id)) || !ch.data || typeof ch.data !== "object" || Array.isArray(ch.data)) {
    return { result: "invalid" };
  }
  if (JSON.stringify(ch.data).length > 32 * 1024) return { result: "invalid" };
  const existing = q.getRec.get(ch.c, ch.id);
  if (!ch.data.deleted && !validFields(ch.data)) return { result: "invalid", existing }; // a deletion is never drawn
  const prev = existing ? JSON.parse(existing.data) : null;
  const t = Math.min(Number(ch.data.updatedAt) || Date.now(), Date.now() + 60e3);
  if (existing && existing.updated_at > t) return { result: "stale", existing };

  const admin = user.role === "admin";
  let data = { ...ch.data };
  if (!admin) {
    if (ch.c === "people") {
      if (!prev || prev.deleted) return { result: "denied", existing };
      const own = ownsPerson(user, ch.id), next = { ...prev, location: str(data.location, 200), locationAt: Number(data.locationAt) || Date.now() };
      if (own) for (const [k, max] of Object.entries(PAY_COORDS)) if (k in data) next[k] = str(data[k], max).trim();
      data = next;
    } else if (ch.c === "shifts" || ch.c === "receipts") {
      if (prev && prev.by !== user.id) return { result: "denied", existing };
      if (ch.c === "receipts") {
        data.status = prev?.status || "pending";
        data.reimbursedAt = prev?.reimbursedAt ?? null;
      }
      if (ch.c === "shifts" && !data.deleted && !forceShiftTerms(prev, data)) return { result: "denied", existing };
    } else {
      return { result: "denied", existing };
    }
  }
  // Once a photo is on the server, an edit made from an older copy can't unset it.
  if (ch.c === "receipts" && prev?.photoUploaded) {
    data.hasPhoto = true; data.photoType = prev.photoType; data.photoUploaded = true;
  }
  if (ch.c === "shifts" && !data.deleted) applyApproval(user, prev, data);
  data.id = ch.id;
  data.by = prev?.by ?? user.id;
  data.createdAt = prev?.createdAt ?? (Number(data.createdAt) || Date.now());
  data.updatedAt = t;
  data.deleted = !!data.deleted;

  const rev = q.bumpRev.get().value;
  q.upsertRec.run(ch.c, ch.id, JSON.stringify(data), t, rev, data.deleted ? 1 : 0);
  if (ch.c === "receipts" && data.deleted) fs.rm(photoPath(ch.id), { force: true }, () => {});
  if (ch.c === "people" && data.deleted) portfolios.forget(ch.id);
  auditChange(user, ch.c, ch.id, prev, data);
  return { result: "ok" };
}

// ---------- Approval of hours ----------
// Hours logged by staff wait for an admin. Only "approved" shifts count toward
// what is owed; a shift with no approval field (logged before this existed) is
// approved. Staff can't set these fields: they're derived here from the change.
const APPROVAL_FIELDS = ["approval", "approvalNote", "approvedBy", "approvedAt"];
const SHIFT_META = new Set(["id", "by", "createdAt", "updatedAt", "deleted", ...APPROVAL_FIELDS]);
function stable(v) {
  if (Array.isArray(v)) return "[" + v.map(stable).join(",") + "]";
  if (v && typeof v === "object") return "{" + Object.keys(v).filter((k) => v[k] !== undefined).sort().map((k) => JSON.stringify(k) + ":" + stable(v[k])).join(",") + "}";
  return JSON.stringify(v ?? null);
}
// What was worked (date, hours, rate, job…), ignoring bookkeeping fields.
const shiftContent = (s) => stable(Object.fromEntries(Object.entries(s || {}).filter(([k]) => !SHIFT_META.has(k))));
function applyApproval(user, prev, data) {
  const live = prev && !prev.deleted ? prev : null;
  const was = live ? live.approval || "approved" : null;
  if (user.role !== "admin") {
    if (!live || shiftContent(live) !== shiftContent(data)) {
      // New, or changed since it was reviewed: back in the queue.
      Object.assign(data, { approval: "pending", approvalNote: "", approvedBy: null, approvedAt: null });
    } else {
      for (const k of APPROVAL_FIELDS) data[k] = live[k] ?? (k === "approval" ? "approved" : null);
    }
    return;
  }
  if (!["approved", "rejected", "pending"].includes(data.approval)) data.approval = was || "approved";
  data.approvalNote = data.approval === "rejected" ? str(data.approvalNote, 300) : "";
  if (data.approval === "pending") { data.approvedBy = null; data.approvedAt = null; }
  else if (data.approval !== was) { data.approvedBy = user.id; data.approvedAt = Date.now(); }
  else { data.approvedBy = live?.approvedBy ?? user.id; data.approvedAt = live?.approvedAt ?? Date.now(); }
}

// ---------- Change history ----------
function personNameOf(id) {
  const r = id && q.getRec.get("people", id);
  return r ? JSON.parse(r.data).name || null : null;
}
function writeAudit(user, verb, { c = null, id = null, personId = null, personName = null, info = {} } = {}) {
  q.insertAudit.run(Date.now(), user.id, user.name, verb, c, id, personId, personName ?? personNameOf(personId), JSON.stringify(info));
}
const num = (v) => Math.round((Number(v) || 0) * 100) / 100;
function auditChange(user, c, id, prev, data) {
  const was = !!prev && !prev.deleted, is = !data.deleted;
  if (!was && !is) return;
  const strip = (o) => { const { updatedAt, ...rest } = o || {}; return stable(rest); };
  if (was && is && strip(prev) === strip(data)) return; // a resend of what's already stored
  const cur = is ? data : prev, add = !was, del = !is;
  let verb, info = {}, personId = cur.personId || null, personName = null;
  if (c === "shifts") {
    info = { hours: num(cur.hours), date: cur.date || "", job: str(cur.job, 80) };
    const before = was ? prev.approval || "approved" : null;
    if (add) { verb = "shift.add"; info.pending = data.approval === "pending"; }
    else if (del) verb = "shift.delete";
    else if (user.role === "admin" && data.approval !== before && data.approval !== "pending") {
      verb = data.approval === "approved" ? "shift.approve" : "shift.reject";
      if (data.approvalNote) info.note = data.approvalNote;
    } else { verb = "shift.edit"; info.reopened = before !== "pending" && data.approval === "pending"; }
  } else if (c === "receipts") {
    info = { amount: num(cur.amount), date: cur.date || "", category: cur.category || "", description: str(cur.description, 80) };
    if (add) verb = "receipt.add";
    else if (del) verb = "receipt.delete";
    else if (prev.status !== data.status) verb = data.status === "reimbursed" ? "receipt.reimburse" : "receipt.unreimburse";
    else verb = "receipt.edit";
  } else if (c === "payments") {
    info = { amount: num((Number(cur.amount) || 0) + (Number(cur.receiptsAmount) || 0)), receipts: (cur.receiptIds || []).length };
    verb = add ? "payment.add" : del ? "payment.delete" : "payment.edit";
  } else if (c === "people") {
    personId = id; personName = cur.name || null;
    const sameBut = (a, b) => strip({ ...a, location: 0, locationAt: 0 }) === strip({ ...b, location: 0, locationAt: 0 });
    if (add) verb = "person.add";
    else if (del) verb = "person.delete";
    else if (num(prev.rate) !== num(data.rate)) { verb = "person.rate"; info = { rate: num(data.rate) }; }
    else if (Object.keys(PAY_COORDS).some((k) => (prev[k] || "") !== (data[k] || ""))) verb = "person.paycoords"; // never the details themselves
    else if (sameBut(prev, data)) { verb = "person.checkin"; info = { location: str(data.location, 120) }; }
    else verb = "person.edit";
  } else if (c === "settings") {
    verb = "settings.edit"; info = { currency: str(cur.currency, 8) };
  } else if (c === "jobs") {
    // Only the settling of a job is history: client paid, a person ticked as paid, archived.
    if (add || del) return;
    info = { title: str([cur.title, cur.client].filter(Boolean).join(" · "), 120) };
    // What a model is paid for the job: one line per person whose amount changed.
    const was = prev.modelPay || {}, now = data.modelPay || {};
    for (const pid of new Set([...Object.keys(was), ...Object.keys(now)])) {
      if (was[pid] !== now[pid]) writeAudit(user, "job.fee", { c, id, personId: pid, info: { ...info, amount: now[pid] == null ? null : num(now[pid]) } });
    }
    const paidNow = Object.keys(data.crewPaid || {}).find((k) => !(prev.crewPaid || {})[k]);
    let fatNow;
    if (!!prev.archived !== !!data.archived) verb = data.archived ? "job.archive" : "job.unarchive";
    else if (prev.invoiceStatus !== data.invoiceStatus && data.invoiceStatus === "paid") verb = "job.clientpaid";
    else if (paidNow) { verb = "job.crewpaid"; personId = paidNow; }
    else if ((fatNow = Object.keys(data.crewInvoice || {}).find((k) => !(prev.crewInvoice || {})[k]))) { verb = "job.fattura"; personId = fatNow; }
    else return;
  } else if (c === "requests") {
    if (add || del || prev.status === data.status) return;
    verb = data.status === "accepted" ? "request.accept" : data.status === "declined" ? "request.decline" : null;
    if (!verb) return;
    personId = null;
    info = { title: str(cur.title, 120), client: str(cur.clientName, 80) };
  } else if (c === "places") {
    verb = add ? "place.add" : del ? "place.delete" : "place.edit"; info = { name: str(cur.name, 120) };
  } else if (c === "clients") {
    verb = add ? "client.add" : del ? "client.delete" : "client.edit"; info = { name: str(cur.name, 80) };
  } else return;
  writeAudit(user, verb, { c, id, personId, personName, info });
}

function handleSync(user, body) {
  const changes = Array.isArray(body.changes) ? body.changes.slice(0, 500) : [];
  const since = Math.max(0, Number(body.since) || 0);
  const fixes = [];
  let denied = 0;
  db.exec("BEGIN IMMEDIATE");
  try {
    for (const ch of changes) {
      const r = applyChange(user, ch);
      if (r.result === "ok") continue;
      if (r.result === "denied" || r.result === "invalid") denied++;
      // Tell the client what the server really holds so it can undo its copy.
      if (r.existing) fixes.push({ c: r.existing.c, id: r.existing.id, data: redactFor(user, r.existing.c, JSON.parse(r.existing.data)) });
      else if (ch && COLLECTIONS.has(ch.c) && ID_RE.test(String(ch.id))) fixes.push({ c: ch.c, id: ch.id, data: null });
    }
    db.exec("COMMIT");
  } catch (e) {
    db.exec("ROLLBACK");
    throw e;
  }
  const LIMIT = 2000;
  const rows = q.since.all(since, LIMIT + 1);
  const more = rows.length > LIMIT;
  const page = rows.slice(0, LIMIT);
  const rev = more ? page[page.length - 1].rev : q.curRev.get().value;
  return { rev, more, denied, records: page.map((r) => ({ c: r.c, id: r.id, data: redactFor(user, r.c, JSON.parse(r.data)) })), fixes, me: publicUser(user),
    // How many portfolios the office has to check, or how the person's own one stands.
    ...(user.role === "admin" ? { portfolios: portfolios.waiting() } : { portfolio: portfolios.brief(user.person_id) }) };
}


// ---------- Customers ----------
// A customer sees two things: the requests they sent, and the jobs done for them with the
// people sent. A job is theirs when it was created from one of their requests, or when the
// office has confirmed which client the account belongs to and the job is for that client.
const signups = new Map();
const signupThrottled = (ip) => { const e = signups.get(ip); return !!e && e.until > Date.now() && e.count >= 5; };
function noteSignup(ip) {
  const e = signups.get(ip);
  if (!e || e.until < Date.now()) signups.set(ip, { count: 1, until: Date.now() + 3600e3 }); else e.count++;
}
const sameName = (a, b) => String(a || "").trim().toLowerCase() === String(b || "").trim().toLowerCase();
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/, HHMM = /^\d{2}:\d{2}$/;
const myRequests = (user) => q.liveRecs.all("requests").map((r) => JSON.parse(r.data)).filter((r) => r.userId === user.id);
function clientOverview(user) {
  const requests = myRequests(user), mine = new Set(requests.map((r) => r.id));
  const people = new Map(q.liveRecs.all("people").map((r) => { const p = JSON.parse(r.data); return [p.id, p]; }));
  const jobs = q.liveRecs.all("jobs").map((r) => JSON.parse(r.data))
    .filter((j) => (j.requestId && mine.has(j.requestId)) || (user.client_name && sameName(j.client, user.client_name)))
    .map((j) => ({
      id: j.id, title: j.title || "", client: j.client || "", date: j.date || "", endDate: j.endDate || "", call: j.call || "", wrap: j.wrap || "", location: j.location || "",
      requestId: j.requestId || "",
      people: (j.people || []).map((id) => people.get(id)).filter(Boolean).map((p) => ({ name: p.name || "", role: p.role || "", speciality: p.speciality || "" })),
      payment: j.invoiceStatus === "paid" ? "paid" : j.invoiceStatus === "invoiced" ? "invoiced" : "none", paidAt: j.clientPaidAt || "",
      fee: j.billing === "hourly" ? null : Number(j.fee) || 0,
    }));
  const set = q.getRec.get("settings", "main"), settings = set && !set.deleted ? JSON.parse(set.data) : {};
  return {
    requests: requests.map(({ userId, by, ...r }) => r).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)),
    jobs: jobs.sort((a, b) => b.date.localeCompare(a.date)),
    currency: settings.currency || "EUR", agency: settings.agencyName || "",
  };
}
function putRecord(c, data) {
  q.upsertRec.run(c, data.id, JSON.stringify(data), data.updatedAt, q.bumpRev.get().value, data.deleted ? 1 : 0);
}
function clientRequest(res, user, b) {
  const title = str(b.title, 120).trim(), date = str(b.date, 10), endDate = str(b.endDate, 10);
  const count = (v) => Math.min(50, Math.max(0, Math.floor(Number(v) || 0)));
  if (!title) return fail(res, 400, "Scrivi per cosa ti servono le persone.");
  if (!ISO_DAY.test(date)) return fail(res, 400, "Scegli la data.");
  if (endDate && (!ISO_DAY.test(endDate) || endDate < date)) return fail(res, 400, "La data di fine viene prima dell'inizio.");
  const models = count(b.models), technicians = count(b.technicians);
  if (!models && !technicians) return fail(res, 400, "Indica quante persone ti servono.");
  if (myRequests(user).filter((r) => r.status === "new").length >= 20) return fail(res, 429, "Hai già molte richieste in attesa. Aspetta la risposta dell'ufficio.");
  const now = Date.now();
  const data = {
    id: crypto.randomUUID(), userId: user.id, by: user.id, clientName: user.client_name || user.company || user.name, contact: user.name, phone: user.phone || "",
    title, date, endDate: endDate > date ? endDate : "", call: HHMM.test(b.call) ? b.call : "", wrap: HHMM.test(b.wrap) ? b.wrap : "", location: str(b.location, 200).trim(),
    models, technicians, notes: str(b.notes, 1000).trim(), status: "new", jobId: "", createdAt: now, updatedAt: now, deleted: false,
  };
  putRecord("requests", data);
  writeAudit(user, "request.add", { c: "requests", id: data.id, info: { title, client: data.clientName } });
  return send(res, 200, { ok: true, id: data.id });
}
function clientCancel(res, user, id) {
  const rec = q.getRec.get("requests", id), r = rec && !rec.deleted ? JSON.parse(rec.data) : null;
  if (!r || r.userId !== user.id) return fail(res, 404, "Richiesta non trovata.");
  if (r.status !== "new") return fail(res, 409, "L'ufficio ha già risposto a questa richiesta.");
  putRecord("requests", { ...r, status: "cancelled", updatedAt: Date.now() });
  writeAudit(user, "request.cancel", { c: "requests", id, info: { title: r.title, client: r.clientName } });
  return send(res, 200, { ok: true });
}


const MAX_PHOTOS = 30;
const MAX_BYTES = 6 * 1024 * 1024;
const HAIR = ["Biondi", "Castani", "Neri", "Rossi", "Grigi", "Rasati", "Altro colore"];
const EYES = ["Azzurri", "Verdi", "Nocciola", "Marroni", "Neri", "Grigi"];
// Everything here is public once approved. Phone, email and notes are not in the list on purpose.
const FIELDS = {
  name: { label: "Nome", max: 60 }, city: { label: "Città", max: 60 },
  height: { label: "Altezza", from: 120, to: 220 }, bust: { label: "Petto", from: 50, to: 160 },
  waist: { label: "Vita", from: 40, to: 160 }, hips: { label: "Fianchi", from: 50, to: 170 },
  size: { label: "Taglia", max: 12 }, shoes: { label: "Scarpe", from: 30, to: 52 },
  hair: { label: "Capelli", of: HAIR }, eyes: { label: "Occhi", of: EYES },
  languages: { label: "Lingue", max: 120 }, bio: { label: "Presentazione", max: 600, lines: true },
  instagram: { label: "Instagram", max: 80 },
};
const refuse = (status, text) => { throw Object.assign(new Error(text), { say: text, code: status }); };

function readInfo(given) {
  const out = {};
  for (const [k, f] of Object.entries(FIELDS)) {
    let v = given?.[k];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string" && typeof v !== "number") refuse(400, `${f.label}: valore non valido.`);
    v = String(v).replace(/\r\n?/g, "\n").replace(f.lines ? /[\u0000-\u0009\u000b-\u001f\u007f]/g : /[\u0000-\u001f\u007f]/g, " ").trim();
    if (!v) continue;
    if (f.of && !f.of.includes(v)) refuse(400, `${f.label}: scegli una voce dell'elenco.`);
    if (f.max && v.length > f.max) refuse(400, `${f.label}: al massimo ${f.max} caratteri.`);
    if (f.from) {
      const n = Number(v.replace(",", "."));
      if (!(n >= f.from && n <= f.to) || n * 2 !== Math.round(n * 2)) refuse(400, `${f.label}: scrivi un numero tra ${f.from} e ${f.to}.`);
      v = n;
    }
    if (k === "instagram") {
      v = v.replace(/^(https?:\/\/)?(www\.)?instagram\.com\//i, "").replace(/^@/, "").replace(/[/?].*$/, "");
      if (!/^[A-Za-z0-9._]{1,30}$/.test(v)) refuse(400, "Instagram: scrivi solo il nome utente, per esempio anna.rossi");
    }
    out[k] = v;
  }
  return out;
}

function createPortfolios({ db, dataDir, siteUrl, getPerson, audit, send, fail, readBody, readJson }) {
  const DIR = path.join(dataDir, "portfolio");
  fs.mkdirSync(DIR, { recursive: true });
  const fileOf = (id) => path.join(DIR, `${id}.jpg`);
  const site = siteUrl ? siteUrl.replace(/\/*$/, "/") : "";

  // state: draft (being prepared, or changed since it was reviewed) → pending → approved or rejected.
  // version goes up with every change, so an approval only counts for the version that was looked at.
  db.exec(`
    CREATE TABLE IF NOT EXISTS portfolios (
      person_id TEXT PRIMARY KEY,
      slug TEXT UNIQUE,
      info TEXT NOT NULL DEFAULT '{}',
      state TEXT NOT NULL DEFAULT 'draft' CHECK (state IN ('draft','pending','approved','rejected')),
      note TEXT NOT NULL DEFAULT '',
      version INTEGER NOT NULL DEFAULT 1,
      live TEXT,
      live_at INTEGER,
      consent_at INTEGER,
      sent_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS portfolio_photos (
      id TEXT PRIMARY KEY,
      person_id TEXT NOT NULL,
      pos INTEGER NOT NULL,
      w INTEGER NOT NULL,
      h INTEGER NOT NULL,
      status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new','ok','no')),
      created_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS portfolio_photos_person ON portfolio_photos(person_id, pos);
  `);
  const q = {
    get: db.prepare("SELECT * FROM portfolios WHERE person_id = ?"),
    bySlug: db.prepare("SELECT * FROM portfolios WHERE slug = ?"),
    make: db.prepare("INSERT OR IGNORE INTO portfolios (person_id, info) VALUES (?, ?)"),
    put: db.prepare("UPDATE portfolios SET slug = ?, info = ?, state = ?, note = ?, version = ?, live = ?, live_at = ?, consent_at = ?, sent_at = ? WHERE person_id = ?"),
    office: db.prepare("SELECT * FROM portfolios WHERE state != 'draft' OR live IS NOT NULL ORDER BY state = 'pending' DESC, sent_at DESC"),
    live: db.prepare("SELECT * FROM portfolios WHERE live IS NOT NULL ORDER BY live_at"),
    waiting: db.prepare("SELECT person_id FROM portfolios WHERE state = 'pending'"),
    drop: db.prepare("DELETE FROM portfolios WHERE person_id = ?"),
    photos: db.prepare("SELECT id, w, h, status FROM portfolio_photos WHERE person_id = ? ORDER BY pos, created_at"),
    photo: db.prepare("SELECT * FROM portfolio_photos WHERE id = ?"),
    ends: db.prepare("SELECT COUNT(*) AS n, MIN(pos) AS first, MAX(pos) AS last FROM portfolio_photos WHERE person_id = ?"),
    addPhoto: db.prepare("INSERT INTO portfolio_photos (id, person_id, pos, w, h, created_at) VALUES (?, ?, ?, ?, ?, ?)"),
    movePhoto: db.prepare("UPDATE portfolio_photos SET pos = ? WHERE id = ?"),
    markPhoto: db.prepare("UPDATE portfolio_photos SET status = ? WHERE id = ?"),
    dropPhoto: db.prepare("DELETE FROM portfolio_photos WHERE id = ?"),
    dropPhotos: db.prepare("DELETE FROM portfolio_photos WHERE person_id = ?"),
  };
  const all = (fn) => { // every step or none
    db.exec("BEGIN IMMEDIATE");
    try { const r = fn(); db.exec("COMMIT"); return r; } catch (e) { db.exec("ROLLBACK"); throw e; }
  };

  // Portfolios are for models who are in the team now: removing the person takes theirs offline.
  const model = (id) => { const p = id ? getPerson(id) : null; return p && p.role !== "technician" ? p : null; };
  const read = (id) => { const r = q.get.get(id); return r && { ...r, info: JSON.parse(r.info), live: r.live ? JSON.parse(r.live) : null }; };
  const write = (r) => q.put.run(r.slug, JSON.stringify(r.info), r.state, r.note, r.version, r.live ? JSON.stringify(r.live) : null, r.live_at, r.consent_at, r.sent_at, r.person_id);
  const touch = (r) => { r.version++; if (r.state !== "pending") { r.state = "draft"; } write(r); };
  const pageOf = (r) => (site && r.live ? `${site}talent.html?m=${encodeURIComponent(r.slug)}` : "");
  const shape = (r, info, photos) => ({ personId: r.person_id, state: r.state, note: r.note, version: r.version, info, photos, live: r.live, url: pageOf(r), sentAt: r.sent_at, liveAt: r.live_at });

  const own = (r) => ({ ...shape(r, r.info, q.photos.all(r.person_id)), consent: !!r.consent_at, privacy: site && site + "privacy.html", max: MAX_PHOTOS, hair: HAIR, eyes: EYES });
  // The office sees what was sent. While a model is still preparing changes, it sees what is online.
  const forOffice = (r) => ({ name: model(r.person_id)?.name || "", ...(r.state === "draft" ? shape(r, r.live.info, r.live.photos.map((p) => ({ ...p, status: "ok" }))) : shape(r, r.info, q.photos.all(r.person_id))) });

  function freeSlug(name) {
    const base = name.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60) || "talent";
    for (let n = 1; ; n++) { const s = n === 1 ? base : `${base}-${n}`; if (!q.bySlug.get(s)) return s; }
  }
  function sendPhoto(res, id, cache) {
    fs.readFile(fileOf(id), (err, data) => {
      if (err) return fail(res, 404, "Non trovato.");
      send(res, 200, data, { "Content-Type": "image/jpeg", "Cache-Control": cache });
    });
  }

  // ---------- The model's own portfolio ----------
  async function mine(req, res, user, what) {
    const id = user.person_id, person = model(id);
    if (!person) return fail(res, 409, "Il portfolio è per modelli e modelle collegati alla squadra. Chiedi all'ufficio di collegare il tuo accesso.");
    if (!q.get.get(id)) q.make.run(id, JSON.stringify({ name: String(person.name || "").slice(0, FIELDS.name.max) }));
    if (what === "" && req.method === "GET") return send(res, 200, own(read(id)));
    if (req.method !== "POST") return fail(res, 405, "Metodo non consentito");

    if (what === "") {
      const info = readInfo((await readJson(req, 20_000))?.info), r = read(id);
      if (JSON.stringify(info) !== JSON.stringify(readInfo(r.info))) { r.info = info; touch(r); }
      return send(res, 200, own(read(id)));
    }
    if (what === "photos") {
      const full = () => q.ends.get(id).n >= MAX_PHOTOS && refuse(409, `Puoi caricare al massimo ${MAX_PHOTOS} foto. Eliminane una per aggiungerne un'altra.`);
      full();
      const pic = await cleanJpeg(await readBody(req, MAX_BYTES));
      if (!pic) refuse(415, "Usa una foto JPEG.");
      const photo = crypto.randomUUID();
      await fs.promises.writeFile(fileOf(photo), pic.data, { flag: "wx" });
      try {
        all(() => { full(); q.addPhoto.run(photo, id, (q.ends.get(id).last ?? 0) + 1, pic.w, pic.h, Date.now()); touch(read(id)); });
      } catch (e) { fs.rm(fileOf(photo), { force: true }, () => {}); throw e; }
      return send(res, 200, own(read(id)));
    }
    const m = what.match(/^photos\/([a-f0-9-]{36})\/(cover|delete)$/);
    if (m) {
      const photo = q.photo.get(m[1]);
      if (!photo || photo.person_id !== id) return fail(res, 404, "Foto non trovata.");
      if (m[2] === "cover") {
        if (q.photos.all(id)[0].id !== photo.id) all(() => { q.movePhoto.run(q.ends.get(id).first - 1, photo.id); touch(read(id)); });
        return send(res, 200, own(read(id)));
      }
      // A deleted photo leaves the website at once: nobody has to approve that.
      all(() => {
        const r = read(id);
        q.dropPhoto.run(photo.id);
        r.version++;
        if (r.live) {
          r.live.photos = r.live.photos.filter((x) => x.id !== photo.id);
          if (!r.live.photos.length) { r.live = null; if (r.state === "approved") r.state = "draft"; }
        }
        write(r);
      });
      fs.rm(fileOf(photo.id), { force: true }, () => {});
      return send(res, 200, own(read(id)));
    }
    if (what === "send") {
      const b = await readJson(req, 1000), r = read(id);
      if (r.state === "pending") return send(res, 200, own(r));
      if (!r.info.name) return fail(res, 400, "Scrivi il nome da mostrare sul sito.");
      if (!q.photos.all(id).some((x) => x.status !== "no")) return fail(res, 400, "Aggiungi almeno una foto.");
      if (!r.consent_at && b?.consent !== true) return fail(res, 400, "Per inviare il portfolio conferma di avere almeno 18 anni e di accettare la pubblicazione.");
      Object.assign(r, { state: "pending", note: "", sent_at: Date.now(), consent_at: r.consent_at || Date.now() });
      all(() => { write(r); audit(user, "portfolio.send", id); });
      return send(res, 200, own(read(id)));
    }
    if (what === "offline") { // also takes back the agreement to publish: sending again asks for it
      const r = read(id), was = !!r.live || r.state === "pending";
      Object.assign(r, { live: null, live_at: null, consent_at: null, state: "draft", note: "" });
      all(() => { write(r); if (was) audit(user, "portfolio.offline", id); });
      return send(res, 200, own(read(id)));
    }
    return fail(res, 404, "Non trovato.");
  }

  // ---------- The office ----------
  async function office(req, res, user, what) {
    if (user.role !== "admin") return fail(res, 403, "Solo gli amministratori controllano i portfolio.");
    const get = req.method === "GET";
    if (what === "" && get) {
      return send(res, 200, { portfolios: q.office.all().filter((r) => model(r.person_id)).map((r) => {
        const v = forOffice(read(r.person_id)), shown = v.photos.filter((p) => p.status !== "no");
        return { personId: v.personId, name: v.name, state: v.state, online: !!v.live, url: v.url, photos: shown.length, cover: shown[0]?.id || null, sentAt: v.sentAt };
      }) });
    }
    const m = what.match(/^\/([A-Za-z0-9_-]{1,64})(\/approve|\/reject|\/offline)?$/), id = m?.[1];
    const r = id && model(id) ? read(id) : null;
    if (!r || (r.state === "draft" && !r.live)) return fail(res, 404, "Nessun portfolio inviato da questa persona.");
    if (!m[2] && get) return send(res, 200, forOffice(r));
    if (!m[2] || req.method !== "POST") return fail(res, 405, "Metodo non consentito");
    const b = await readJson(req, 20_000), now = read(id); // read again: it may have changed while the request came in
    const note = String(b?.note ?? "").trim().slice(0, 500);

    if (m[2] === "/offline") {
      if (now.live) all(() => { write({ ...now, live: null, live_at: null, note: note || now.note, state: now.state === "approved" ? "rejected" : now.state }); audit(user, "portfolio.offline", id); });
      return send(res, 200, { ok: true });
    }
    if (now.state === "draft" || b?.version !== now.version) return fail(res, 409, "Il portfolio è cambiato mentre lo guardavi. Riaprilo e controlla la nuova versione.");
    if (m[2] === "/reject") {
      if (!note) return fail(res, 400, "Scrivi cosa va corretto.");
      all(() => { write({ ...now, state: "rejected", note }); audit(user, "portfolio.reject", id, { note: note.slice(0, 200) }); });
      return send(res, 200, { ok: true });
    }
    const photos = q.photos.all(id), chosen = new Set(Array.isArray(b.photos) ? b.photos : []);
    const shown = photos.filter((p) => chosen.has(p.id));
    if (!shown.length) return fail(res, 400, "Scegli almeno una foto da pubblicare.");
    all(() => {
      for (const p of photos) q.markPhoto.run(chosen.has(p.id) ? "ok" : "no", p.id);
      write({ ...now, state: "approved", note: "", slug: now.slug || freeSlug(now.info.name), live: { info: now.info, photos: shown.map(({ id: pid, w, h }) => ({ id: pid, w, h })) }, live_at: now.live_at || Date.now() });
      audit(user, "portfolio.approve", id, { photos: shown.length });
    });
    return send(res, 200, { ok: true, url: pageOf(read(id)) });
  }

  // ---------- What anyone can read ----------
  // For the agency's website, which lives at another address. Approved snapshots only.
  function open(req, res, what) {
    res.setHeader("Access-Control-Allow-Origin", "*");
    if (req.method !== "GET") return fail(res, 405, "Metodo non consentito");
    const fresh = { "Cache-Control": "public, max-age=60" };
    if (what === "talent") {
      return send(res, 200, { talent: q.live.all().filter((r) => model(r.person_id)).map((r) => {
        const { info, photos } = JSON.parse(r.live);
        return { slug: r.slug, name: info.name, city: info.city || "", cover: photos[0] };
      }) }, fresh);
    }
    const one = what.match(/^talent\/([a-z0-9-]{1,80})$/), pic = what.match(/^photos\/([a-f0-9-]{36})$/);
    if (one) {
      const r = q.bySlug.get(one[1]);
      if (!r?.live || !model(r.person_id)) return fail(res, 404, "Non trovato.");
      return send(res, 200, { slug: r.slug, ...JSON.parse(r.live) }, fresh);
    }
    if (pic) {
      const r = read(q.photo.get(pic[1])?.person_id ?? "");
      if (!r?.live?.photos.some((p) => p.id === pic[1]) || !model(r.person_id)) return fail(res, 404, "Non trovato.");
      return sendPhoto(res, pic[1], "public, max-age=3600");
    }
    return fail(res, 404, "Non trovato.");
  }

  return {
    // Returns true when the address was one of these.
    async handle(req, res, user, p) {
      const m = p.match(/^\/api\/(portfolio|portfolios)(\/.*)?$/);
      if (!m) return false;
      const rest = m[2] || "", file = rest.match(/^\/photos\/([a-f0-9-]{36})$/);
      try {
        if (m[1] === "portfolios") await office(req, res, user, rest);
        else if (file && req.method === "GET") {
          const photo = q.photo.get(file[1]);
          if (!photo || (user.role !== "admin" && photo.person_id !== user.person_id)) fail(res, 404, "Non trovato.");
          else sendPhoto(res, photo.id, "private, max-age=31536000, immutable");
        } else await mine(req, res, user, rest.slice(1));
      } catch (e) {
        if (!e.say) throw e;
        fail(res, e.code, e.say);
      }
      return true;
    },
    open,
    waiting: () => q.waiting.all().filter((r) => model(r.person_id)).length,
    brief: (id) => { const r = model(id) ? read(id) : null; return r ? { state: r.state, online: !!r.live, note: r.note } : null; },
    // The person was removed from the team: nothing of theirs is kept. Runs inside the caller's transaction.
    forget(id) {
      for (const p of q.photos.all(id)) fs.rm(fileOf(p.id), { force: true }, () => {});
      q.dropPhotos.run(id); q.drop.run(id);
    },
  };
}

const portfolios = createPortfolios({
  db, dataDir: DATA_DIR, siteUrl: SITE_URL, send, fail, readBody, readJson,
  getPerson: (id) => { const r = q.getRec.get("people", id); return r && !r.deleted ? JSON.parse(r.data) : null; },
  audit: (user, verb, personId, info) => writeAudit(user, verb, { personId, info }),
});


async function route(req, res, url, p) {
  const ip = "";
  if (p === "/api/site" && req.method === "GET") {
    return send(res, 200, { site, adminUrl: ADMIN_URL, clientUrl: CLIENT_URL, setupCode: !!SETUP_CODE, signups: SIGNUPS && site !== "admin" });
  }

  if (p === "/api/me" && req.method === "GET") {
    if (q.userCount.get().n === 0) {
      if (site === "client") return fail(res, 401, "Questo sito non è ancora stato configurato.");
      return send(res, 200, { needsSetup: true });
    }
    const u = currentUser(req);
    return u ? send(res, 200, { user: publicUser(u) }) : fail(res, 401, "Accesso non effettuato.");
  }

  if (p === "/api/setup" && req.method === "POST") {
    if (q.userCount.get().n !== 0) return fail(res, 409, "La configurazione è già stata completata.");
    if (site === "client") return fail(res, 403, wrongSiteMessage("client"));
    if (throttled(ip)) return fail(res, 429, "Troppi tentativi. Aspetta 15 minuti e riprova.");
    const b = await readJson(req);
    if (SETUP_CODE) {
      const given = Buffer.from(str(b.code, 200).trim()), want = Buffer.from(SETUP_CODE);
      if (given.length !== want.length || !crypto.timingSafeEqual(given, want)) { noteFail(ip); return fail(res, 403, "Il codice di attivazione non è corretto."); }
    }
    const username = str(b.username, 40).trim(), name = str(b.name, 80).trim();
    if (!validUsername(username)) return fail(res, 400, "Nome utente: 3–40 tra lettere, numeri o . _ @ -");
    if (!name) return fail(res, 400, "Inserisci il tuo nome.");
    if (!validPassword(b.password)) return fail(res, 400, "La password deve avere almeno 8 caratteri.");
    const user = { id: crypto.randomUUID(), username, name, role: "admin" };
    q.insertUser.run(user.id, username, name, hashPassword(b.password), "admin", Date.now());
    startSession(req, res, user);
    return send(res, 200, { user: publicUser(user) });
  }

  if (p === "/api/login" && req.method === "POST") {
    if (throttled(ip)) return fail(res, 429, "Troppi tentativi. Aspetta 15 minuti e riprova.");
    const b = await readJson(req, 10_000);
    const u = q.userByName.get(str(b.username, 40).trim());
    if (!u || u.disabled || !checkPassword(str(b.password, 200), u.pw_hash)) {
      noteFail(ip);
      return fail(res, 401, "Nome utente o password errati.");
    }
    loginFails.delete(ip);
    if (!roleAllowed(site, u.role)) return fail(res, 403, wrongSiteMessage(site));
    startSession(req, res, u);
    return send(res, 200, { user: publicUser(u) });
  }

  if (p === "/api/logout" && req.method === "POST") {
    // The office under a path has its own cookie; signing out there must end that session, not the team site's.
    const token = parseCookies(req)[cookieFor(req).name];
    if (token) q.deleteSession.run(sha256(token));
    res.setHeader("Set-Cookie", sessionCookie(req, "", 0));
    return send(res, 200, { ok: true });
  }

  // Anyone can register on the public site: people who work with the agency (they wait
  // for the office to approve them) and customers (they can send requests straight away).
  if (p === "/api/signup" && req.method === "POST") {
    if (!SIGNUPS || site === "admin") return fail(res, 403, "Le iscrizioni non sono aperte su questo sito.");
    if (q.userCount.get().n === 0) return fail(res, 409, "Questo sito non è ancora stato configurato.");
    if (signupThrottled(ip)) return fail(res, 429, "Troppe iscrizioni da questa connessione. Riprova più tardi.");
    const b = await readJson(req, 10_000);
    // Only the team signs up; customer accounts are made by the office (Impostazioni → Accessi).
    if (b.kind === "client") return fail(res, 403, "I clienti non si registrano: l'ufficio crea il loro accesso.");
    const kind = "staff";
    const username = str(b.username, 40).trim(), name = str(b.name, 80).trim();
    const company = kind === "client" ? str(b.company, 80).trim() : "", phone = str(b.phone, 40).trim();
    if (!name) return fail(res, 400, "Inserisci nome e cognome.");
    if (kind === "client" && !company) return fail(res, 400, "Inserisci il nome dell'azienda.");
    if (!validUsername(username)) return fail(res, 400, "Nome utente: 3–40 tra lettere, numeri o . _ @ -");
    if (!validPassword(b.password)) return fail(res, 400, "La password deve avere almeno 8 caratteri.");
    if (q.userByName.get(username)) return fail(res, 409, "Questo nome utente è già in uso.");
    const id = crypto.randomUUID();
    q.insertUser.run(id, username, name, hashPassword(b.password), kind, Date.now());
    db.prepare("UPDATE users SET pending = ?, company = ?, phone = ?, wants = ? WHERE id = ?")
      .run(kind === "staff" ? 1 : 0, company || null, phone || null, kind === "staff" ? (b.wants === "technician" ? "technician" : "model") : null, id);
    noteSignup(ip);
    const u = q.userById.get(id);
    writeAudit(u, "account.signup", { info: { target: name, role: kind, company } });
    startSession(req, res, u);
    return send(res, 200, { user: publicUser(u) });
  }

  // Everything below needs a signed-in user.
  const user = currentUser(req);
  if (!user) return fail(res, 401, "Accesso non effettuato.");

  // Customers have their own small API and nothing else (no sync: they never see the ledger).
  if (user.role === "client") {
    if (p === "/api/client/overview" && req.method === "GET") return send(res, 200, clientOverview(user));
    if (p === "/api/client/requests" && req.method === "POST") return clientRequest(res, user, await readJson(req, 20_000));
    const cr = p.match(/^\/api\/client\/requests\/([A-Za-z0-9_-]{1,64})\/cancel$/);
    if (cr && req.method === "POST") return clientCancel(res, user, cr[1]);
    if (p !== "/api/password") return fail(res, 403, "Non disponibile per gli account cliente.");
  }
  // A person who signed up sees nothing until the office approves them.
  if (user.role === "staff" && user.pending && p !== "/api/password") return fail(res, 403, "La tua iscrizione è in attesa di approvazione da parte dell'ufficio.");

  if (p === "/api/sync" && req.method === "POST") {
    const body = await readJson(req, 8 * 1024 * 1024);
    return send(res, 200, handleSync(user, body));
  }

  const photo = p.match(/^\/api\/photos\/([A-Za-z0-9_-]{1,64})$/);
  if (photo) {
    if (req.method === "PUT") return putPhoto(req, res, user, photo[1]);
    if (req.method === "GET") return getPhoto(req, res, user, photo[1]);
    return fail(res, 405, "Metodo non consentito");
  }

  if (p === "/api/password" && req.method === "POST") {
    const b = await readJson(req, 10_000);
    const full = q.userById.get(user.id);
    if (!checkPassword(str(b.current, 200), full.pw_hash)) return fail(res, 400, "La password attuale non è corretta.");
    if (!validPassword(b.password)) return fail(res, 400, "La nuova password deve avere almeno 8 caratteri.");
    db.prepare("UPDATE users SET pw_hash = ? WHERE id = ?").run(hashPassword(b.password), user.id);
    return send(res, 200, { ok: true });
  }

  // Change history (admin only), newest first, paged by id.
  if (p === "/api/audit" && req.method === "GET") {
    if (user.role !== "admin") return fail(res, 403, "Solo gli amministratori possono vedere il registro attività.");
    const before = Math.floor(Number(url.searchParams.get("before"))) || Number.MAX_SAFE_INTEGER;
    const limit = Math.min(100, Math.max(1, Math.floor(Number(url.searchParams.get("limit"))) || 50));
    const person = str(url.searchParams.get("person"), 64), by = str(url.searchParams.get("user"), 64);
    const rows = q.auditPage.all(before, person, person, by, by, limit + 1);
    const page = rows.slice(0, limit);
    return send(res, 200, {
      entries: page.map((r) => ({ id: r.id, at: r.at, userId: r.user_id, actor: r.cur_name || r.actor, verb: r.verb, c: r.c, recId: r.rec_id, personId: r.person_id, personName: r.person_name, info: JSON.parse(r.info) })),
      next: rows.length > limit ? page[page.length - 1].id : null,
    });
  }

  // Where people said they were, for the calendar: every check-in between two times.
  // Admins see everyone; staff only themselves (nothing, if their login isn't linked).
  if (p === "/api/checkins" && req.method === "GET") {
    const from = Math.floor(Number(url.searchParams.get("from"))) || 0;
    const to = Math.min(Math.floor(Number(url.searchParams.get("to"))) || 0, from + 62 * 864e5);
    const only = user.role === "admin" ? "" : user.person_id || "\u0000";
    const rows = to > from ? q.checkins.all(from, to, only, only) : [];
    return send(res, 200, { checkins: rows.map((r) => ({ at: r.at, personId: r.person_id, location: JSON.parse(r.info).location || "" })).filter((c) => c.location) });
  }

  if (await portfolios.handle(req, res, user, p)) return;
  if (p.startsWith("/api/reminders")) return remindersApi(req, res, user, p);
  if (p.startsWith("/api/billing")) return billingApi(req, res, user, p);
  if (p === "/api/mail" || p.startsWith("/api/mail/")) return mailApi(req, res, user, p);
  if (p.startsWith("/api/payment-reminders")) return paymentRemindersApi(req, res, user, p);

  // Account management (admin only).
  if (p.startsWith("/api/users")) {
    if (user.role !== "admin") return fail(res, 403, "Solo gli amministratori gestiscono gli account.");
    if (p === "/api/users" && req.method === "GET") return send(res, 200, { users: q.users.all() });
    if (p === "/api/users" && req.method === "POST") {
      const b = await readJson(req, 10_000);
      const username = str(b.username, 40).trim(), name = str(b.name, 80).trim();
      const role = b.role === "admin" ? "admin" : b.role === "client" ? "client" : "staff";
      const company = role === "client" ? str(b.company, 80).trim() : "";
      if (!validUsername(username)) return fail(res, 400, "Nome utente: 3–40 tra lettere, numeri o . _ @ -");
      if (!name) return fail(res, 400, "Inserisci il nome della persona.");
      if (role === "client" && !company) return fail(res, 400, "Inserisci il nome del cliente.");
      if (!validPassword(b.password)) return fail(res, 400, "La password deve avere almeno 8 caratteri.");
      if (q.userByName.get(username)) return fail(res, 409, "Questo nome utente è già in uso.");
      const id = crypto.randomUUID();
      q.insertUser.run(id, username, name, hashPassword(b.password), role, Date.now());
      if (company) db.prepare("UPDATE users SET company = ?, client_name = ? WHERE id = ?").run(company, company, id);
      writeAudit(user, "account.add", { info: { target: name, role } });
      return send(res, 200, { ok: true, id });
    }
    const m = p.match(/^\/api\/users\/([A-Za-z0-9-]{1,64})$/);
    if (m && req.method === "POST") {
      const target = q.userById.get(m[1]);
      if (!target) return fail(res, 404, "Account non trovato.");
      const b = await readJson(req, 10_000);
      if (target.id === user.id && (b.disabled || (b.role && b.role !== "admin"))) return fail(res, 400, "Non puoi disattivare o declassare il tuo account.");
      let personId;
      if (b.personId !== undefined) {
        personId = b.personId ? String(b.personId) : null;
        if (personId) {
          const rec = ID_RE.test(personId) && q.getRec.get("people", personId);
          if (!rec || rec.deleted) return fail(res, 400, "Questa persona non è in elenco.");
          const other = db.prepare("SELECT name FROM users WHERE person_id = ? AND id != ?").get(personId, target.id);
          if (other) return fail(res, 409, `${JSON.parse(rec.data).name} is already linked to ${other.name}'s login.`);
        }
      }
      const tgt = { target: target.name };
      if (b.password !== undefined) {
        if (!validPassword(b.password)) return fail(res, 400, "La password deve avere almeno 8 caratteri.");
        db.prepare("UPDATE users SET pw_hash = ? WHERE id = ?").run(hashPassword(b.password), target.id);
        if (target.id !== user.id) q.deleteUserSessions.run(target.id);
        writeAudit(user, "account.password", { info: tgt });
      }
      if (b.pending === false && target.pending) {
        db.prepare("UPDATE users SET pending = 0 WHERE id = ?").run(target.id);
        writeAudit(user, "account.approve", { info: tgt });
      }
      if (typeof b.clientName === "string" && target.role === "client" && str(b.clientName, 80).trim() !== (target.client_name || "")) {
        const cn = str(b.clientName, 80).trim();
        db.prepare("UPDATE users SET client_name = ? WHERE id = ?").run(cn || null, target.id);
        writeAudit(user, "account.client", { info: { ...tgt, client: cn } });
      }
      if ((b.role === "admin" || b.role === "staff") && b.role !== target.role && target.role !== "client") {
        db.prepare("UPDATE users SET role = ? WHERE id = ?").run(b.role, target.id);
        writeAudit(user, "account.role", { info: { ...tgt, role: b.role } });
      }
      if (typeof b.disabled === "boolean" && b.disabled !== !!target.disabled) {
        db.prepare("UPDATE users SET disabled = ? WHERE id = ?").run(b.disabled ? 1 : 0, target.id);
        if (b.disabled) q.deleteUserSessions.run(target.id);
        writeAudit(user, b.disabled ? "account.disable" : "account.enable", { info: tgt });
      }
      if (personId !== undefined && personId !== (target.person_id || null)) {
        db.prepare("UPDATE users SET person_id = ? WHERE id = ?").run(personId, target.id);
        writeAudit(user, personId ? "account.link" : "account.unlink", { personId: personId || target.person_id || null, info: tgt });
      }
      return send(res, 200, { ok: true });
    }
  }

  return fail(res, 404, "Non trovato.");
}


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
const STILLS = {"giulia":[{"id":"d0000000-0000-4000-8000-000000000001","file":"foto/giulia-1.svg","w":900,"h":1200},{"id":"d0000000-0000-4000-8000-000000000002","file":"foto/giulia-2.svg","w":900,"h":1200},{"id":"d0000000-0000-4000-8000-000000000003","file":"foto/giulia-3.svg","w":900,"h":1200}],"anna":[{"id":"d0000000-0000-4000-8000-000000000004","file":"foto/anna-1.svg","w":900,"h":1200},{"id":"d0000000-0000-4000-8000-000000000005","file":"foto/anna-2.svg","w":900,"h":1200},{"id":"d0000000-0000-4000-8000-000000000006","file":"foto/anna-3.svg","w":900,"h":1200}],"sara":[{"id":"d0000000-0000-4000-8000-000000000007","file":"foto/sara-1.svg","w":900,"h":1200},{"id":"d0000000-0000-4000-8000-000000000008","file":"foto/sara-2.svg","w":900,"h":1200}]};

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
