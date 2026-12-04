#!/usr/bin/env node
/*
 * Load test for the recruitment backend.
 *
 * Simulates N students who each: sign up (through the test-only sign-up, since a script can't use Google), open the form,
 * save every answer, submit, (test tool) get shortlisted, then all rush to book an interview slot. Prints latency percentiles per step,
 * the error count, and checks that no slot was ever booked beyond its capacity.
 *
 * SAFETY - read before running:
 *  - It CREATES fake users (loadtest.student0001@vitstudent.ac.in ...) in the database behind --url.
 *    Run it against a TEST backend and a TEST database, never the real launch database.
 *  - It only runs if the server is in test mode (ENABLE_TEST_TOOLS=true, NODE_ENV not production),
 *    because it needs the test-only sign-up and the shortlist test tool. Sign-in with Google is not exercised here.
 *  - Clean up afterwards:  npx tsx scripts/load-test-cleanup.ts --yes
 *  - The test database needs slots for the domain (npm run db:seed creates sample ones).
 *
 * Usage:
 *   node scripts/load-test.js --url http://localhost:5000 --students 200 --concurrency 25 --domain TECHNICAL --yes
 * Options: --url (required) --students (default 100, max 9999) --concurrency (sign-up wave, default 25)
 *          --rush (simultaneous bookers, default 100) --domain (default TECHNICAL) --no-book --yes (required)
 */
const { performance } = require("perf_hooks");

// ---------- arguments ----------
function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    if (!argv[i].startsWith("--")) continue;
    const key = argv[i].slice(2);
    const next = argv[i + 1];
    if (next === undefined || next.startsWith("--")) out[key] = true;
    else { out[key] = next; i++; }
  }
  return out;
}
const args = parseArgs(process.argv.slice(2));
const BASE = String(args.url || "").replace(/\/+$/, "");
const STUDENTS = Math.min(Math.max(parseInt(args.students || "100", 10) || 100, 1), 9999);
const CONCURRENCY = Math.max(parseInt(args.concurrency || "25", 10) || 25, 1);
const RUSH = Math.max(parseInt(args.rush || "100", 10) || 100, 1);
const DOMAIN = String(args.domain || "TECHNICAL").toUpperCase();
const DO_BOOK = !args["no-book"];
const TIMEOUT_MS = 30000;

if (!BASE || !args.yes) {
  console.log("Usage: node scripts/load-test.js --url <backend address> [--students 200] [--concurrency 25] [--domain TECHNICAL] --yes");
  console.log("This creates fake users in the database behind that address. Read the notes at the top of this file, then add --yes.");
  process.exit(BASE ? 1 : 0);
}

// ---------- measuring ----------
const stats = new Map(); // step -> { lat: [], statuses: {}, unexpected: 0 }
const problems = new Map(); // message -> count
function record(step, ms, status, err, ok) {
  if (!stats.has(step)) stats.set(step, { lat: [], statuses: {}, unexpected: 0 });
  const s = stats.get(step);
  s.lat.push(ms);
  const key = err || String(status);
  s.statuses[key] = (s.statuses[key] || 0) + 1;
  if (!ok) {
    s.unexpected++;
    const msg = `${step}: ${err || status}`;
    problems.set(msg, (problems.get(msg) || 0) + 1);
  }
}
const pct = (arr, p) => { if (!arr.length) return 0; const a = arr.slice().sort((x, y) => x - y); return a[Math.min(a.length - 1, Math.floor((p / 100) * a.length))]; };

async function call(step, method, path, { token, body, okStatuses } = {}) {
  const t0 = performance.now();
  let status = 0, data = null, err = null;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    const res = await fetch(BASE + path, {
      method,
      headers: { "content-type": "application/json", ...(token ? { authorization: `Bearer ${token}` } : {}) },
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    status = res.status;
    try { data = await res.json(); } catch { data = null; }
  } catch (e) {
    err = e.name === "AbortError" ? "timeout" : (e.cause && e.cause.code) || e.message;
  } finally {
    clearTimeout(timer);
  }
  const ok = !err && (okStatuses ? okStatuses(status, data) : status >= 200 && status < 300);
  record(step, performance.now() - t0, status, err, ok);
  return { status, data, err, ok };
}

async function pool(items, size, fn) {
  let next = 0;
  const workers = Array.from({ length: Math.min(size, items.length) }, async () => {
    while (next < items.length) { const i = next++; await fn(items[i], i); }
  });
  await Promise.all(workers);
}

const pad = (n, w) => String(n).padStart(w, "0");
const istMonth = (offset = 0) => {
  const d = new Date(); d.setUTCMonth(d.getUTCMonth() + offset, 1);
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata", year: "numeric", month: "2-digit" }).format(d).replace(/\//g, "-").slice(0, 7);
};
const rand = (arr) => arr[Math.floor(Math.random() * arr.length)];

// ---------- one student's sign-up journey ----------
async function signupStudent(i) {
  const email = `loadtest.student${pad(i, 4)}@vitstudent.ac.in`;
  const su = await call("signup", "POST", "/api/test/signup", {
    body: {
      email, name: `Load Student ${pad(i, 4)}`, phone: "9" + pad(i, 9), regNumber: "24LTS" + pad(i, 4), domains: [DOMAIN],
    },
  });
  if (!su.ok || !su.data || !su.data.token) return null;
  const token = su.data.token;

  const form = await call("form-load", "GET", "/api/form", { token });
  if (!form.ok) return null;
  const app = (form.data.applications || []).find((a) => a.domain === DOMAIN);
  for (const q of (app && app.questions) || []) {
    const r = await call("form-save", "PUT", "/api/form/answers", { token, body: { questionId: q.id, text: `Load test answer from student ${i}.` } });
    if (!r.ok) return null;
  }
  const sub = await call("form-submit", "POST", "/api/form/submit", { token, body: { domain: DOMAIN } });
  if (!sub.ok) return null;
  const stage = await call("test-shortlist", "POST", "/api/test/stage", { token, body: { domain: DOMAIN, stage: "SHORTLISTED" } });
  if (!stage.ok) return null;
  await call("status", "GET", "/api/status", { token });
  return { i, email, token };
}

// ---------- booking rush ----------
const bookingOutcomes = {};
const bookedBySlot = new Map();
async function bookStudent(s) {
  const noteOutcome = (k) => { bookingOutcomes[k] = (bookingOutcomes[k] || 0) + 1; };
  let day = null;
  for (const m of [istMonth(0), istMonth(1)]) {
    const cal = await call("slots-calendar", "GET", `/api/slots/calendar?domain=${DOMAIN}&month=${m}`, { token: s.token });
    if (!cal.ok) { noteOutcome("error"); return; }
    const open = (cal.data.days || []).filter((d) => d.availableSlots > 0);
    if (open.length) { day = rand(open).date; break; }
  }
  if (!day) { noteOutcome("no open day"); return; }
  const list = await call("slots-list", "GET", `/api/slots?domain=${DOMAIN}&date=${day}`, { token: s.token });
  if (!list.ok) { noteOutcome("error"); return; }
  const open = (list.data.slots || []).filter((x) => x.remaining > 0);
  if (!open.length) { noteOutcome("day already full"); return; }
  const slot = rand(open);
  const r = await call("slot-book", "POST", "/api/slots/book", {
    token: s.token, body: { slotId: slot.id },
    // a refusal because the slot is taken is a correct answer; a server error or "contention" is a real problem
    okStatuses: (status, data) => status === 201 || (status === 409 && data && ["SLOT_FULL", "ALREADY_BOOKED", "SLOT_PAST"].includes(data.code)),
  });
  if (r.status === 201) { noteOutcome("booked"); bookedBySlot.set(slot.id, (bookedBySlot.get(slot.id) || 0) + 1); }
  else if (r.status === 409 && r.data && r.data.code === "SLOT_FULL") noteOutcome("slot taken (correct refusal)");
  else noteOutcome(r.ok ? "other refusal" : "ERROR");
}

async function openSlotsNow(token) {
  const out = new Map();
  for (const m of [istMonth(0), istMonth(1)]) {
    const cal = await call("setup-calendar", "GET", `/api/slots/calendar?domain=${DOMAIN}&month=${m}`, { token });
    if (!cal.ok) continue;
    for (const d of cal.data.days || []) {
      const l = await call("setup-slots", "GET", `/api/slots?domain=${DOMAIN}&date=${d.date}`, { token });
      for (const x of (l.ok && l.data.slots) || []) out.set(x.id, x.remaining);
    }
  }
  return out;
}

// ---------- run ----------
(async () => {
  console.log(`Target: ${BASE}\nStudents: ${STUDENTS}  sign-up concurrency: ${CONCURRENCY}  domain: ${DOMAIN}\n`);

  // preflight: only run against a server in test mode
  let cfg;
  try { cfg = await (await fetch(BASE + "/api/config")).json(); } catch (e) { console.log("Can't reach the server:", e.message); process.exit(2); }
  if (cfg.testTools !== true) {
    console.log("Refusing to run: this server is NOT in test mode (testTools is false).");
    console.log("The load test creates fake users, so it only runs against a test backend with ENABLE_TEST_TOOLS=true.");
    process.exit(2);
  }
  if (cfg.isOpen === false) { console.log("Refusing to run: applications are closed on this server."); process.exit(2); }

  const t0 = performance.now();
  const ids = Array.from({ length: STUDENTS }, (_, k) => k + 1);
  const signed = [];
  await pool(ids, CONCURRENCY, async (i) => { const s = await signupStudent(i); if (s) signed.push(s); });
  const signupSecs = (performance.now() - t0) / 1000;
  console.log(`Sign-up wave: ${signed.length}/${STUDENTS} students completed in ${signupSecs.toFixed(1)}s\n`);

  let overbooked = [];
  let rushSecs = 0;
  if (DO_BOOK && signed.length) {
    const initial = await openSlotsNow(signed[0].token);
    const capacity = [...initial.values()].reduce((a, b) => a + b, 0);
    console.log(`Slots open before the rush: ${initial.size} slots, ${capacity} places for ${signed.length} students\n`);
    const r0 = performance.now();
    await pool(signed, RUSH, bookStudent);
    rushSecs = (performance.now() - r0) / 1000;
    for (const [id, n] of bookedBySlot) if (n > (initial.get(id) ?? 0)) overbooked.push(`${id}: ${n} booked, only ${initial.get(id) ?? 0} places`);
    console.log(`Booking rush: ${rushSecs.toFixed(1)}s`);
    console.log("Outcomes:", JSON.stringify(bookingOutcomes));
    console.log(`Overbooking check: ${overbooked.length ? "FAILED " + overbooked.join("; ") : "OK (no slot booked beyond its places)"}\n`);
  }

  // report
  const rows = [...stats.entries()].filter(([k]) => !k.startsWith("setup-"));
  console.log("step".padEnd(16) + "calls".padStart(7) + "errors".padStart(8) + "p50 ms".padStart(9) + "p95 ms".padStart(9) + "p99 ms".padStart(9) + "max ms".padStart(9));
  let calls = 0, errors = 0;
  for (const [k, s] of rows) {
    calls += s.lat.length; errors += s.unexpected;
    console.log(k.padEnd(16) + String(s.lat.length).padStart(7) + String(s.unexpected).padStart(8) + pct(s.lat, 50).toFixed(0).padStart(9) + pct(s.lat, 95).toFixed(0).padStart(9) + pct(s.lat, 99).toFixed(0).padStart(9) + Math.max(...s.lat).toFixed(0).padStart(9));
  }
  const total = (performance.now() - t0) / 1000;
  console.log(`\nTotal: ${calls} requests in ${total.toFixed(1)}s (${(calls / total).toFixed(1)} requests/second), ${errors} unexpected errors`);
  if (problems.size) { console.log("\nProblems seen:"); for (const [m, n] of [...problems.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8)) console.log(`  ${n} x ${m}`); }
  console.log(`\nFake users were created. Clean up with: npx tsx scripts/load-test-cleanup.ts --yes`);
  process.exit(errors > 0 || overbooked.length > 0 || signed.length < STUDENTS ? 1 : 0);
})().catch((e) => { console.error("Load test crashed:", e); process.exit(2); });
