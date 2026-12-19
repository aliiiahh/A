// Run: node --test test/invite.test.mjs
// empty-plan behaviour, 6-char group code, WhatsApp invite link + og:image (QR png).
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import zlib from "node:zlib";
import { createRequire } from "node:module"; const { planFx } = createRequire(import.meta.url)("./fixtures.cjs");
import worker, { _test as T } from "../worker/ai-worker.mjs";

const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
const ENV = { GROQ_API_KEY: "TEST_KEY_NOT_REAL" }; let n = 0;
const post = b => worker.fetch(new Request("https://w.test/", { method: "POST", headers: { "x-forwarded-for": "66.6." + (++n >> 8) + "." + (n & 255) }, body: JSON.stringify(b) }), ENV);
const j = async r => JSON.parse(await r.text());
const base = { mode: "plan", sc: { t: "الدلة انكبت على السجادة" }, items: [{ id: "tape", n: "شريط لاصق" }], outcome: "saved", ids: ["tape", "bulb", "fan"] };
const mk = f => { const d = planFx(); f && f(d); return d; };
const empty = (o) => Object.assign({}, base, { room: "ep" + n, text: "", empty_plan: true }, o);

test("empty plan: prompt says no plan was written and forbids a story; verdict forced to empty_plan", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.comment = "دخل بدون خطة واعتمد على الشريط اللاصق!"; d.verdict = "logical"; }));
  const r = await post(empty()), b = await j(r); assert.equal(r.status, 200, JSON.stringify(b)); assert.equal(b.data.verdict, "empty_plan");
  const m = JSON.parse(calls[0].opt.body).messages;
  assert.match(m[0].content, /NO plan/); assert.match(m[1].content, /wrote NO plan/); assert.ok(!/plan, verbatim/.test(m[1].content));
});
test("empty plan flag is also inferred from a too-short text", () => {
  assert.equal(T.planRequest(Object.assign({}, base, { room: "x", text: " " })).emptyPlan, true);
  assert.equal(T.planRequest(Object.assign({}, base, { room: "x", text: "ا" })).emptyPlan, true);
  assert.equal(T.planRequest(Object.assign({}, base, { room: "x", text: "لزقتها" })).emptyPlan, false);
});
// ---- group code (client helpers extracted from index.html) ----
const html = fs.readFileSync(new URL("../index.html", import.meta.url), "utf8") + "\n" + fs.readdirSync(new URL("../js/", import.meta.url)).sort().map(f => fs.readFileSync(new URL("../js/" + f, import.meta.url), "utf8")).join("\n");
const GC = new Function("window", html.slice(html.indexOf("const GC={"), html.indexOf("const newCode")) + "; return GC;")({ crypto: globalThis.crypto });
test("group code: 6 chars from the unambiguous alphabet, unique, validated", () => {
  const seen = new Set();
  for (let i = 0; i < 500; i++) { const c = GC.gen(); assert.match(c, /^[A-HJ-NP-Z2-9]{6}$/); assert.ok(!/[01OI]/.test(c)); seen.add(c); }
  assert.ok(seen.size > 490);
  for (const c of ["K3THLR", "H28SLR", "SS23JA"]) assert.ok(GC.valid(c), c);
  for (const c of ["K3THL", "K3THLR1", "k3thlr", "K3THL0", "K3THLO", ""]) assert.ok(!GC.valid(c), c);
});
test("group code input: auto-uppercase, accepts paste of code / link / WhatsApp text", () => {
  assert.equal(GC.norm("k3t-hlr9"), "K3THLR"); assert.equal(GC.norm(" h28 slr "), "H28SLR");
  assert.equal(GC.parse("k3thlr"), "K3THLR");
  assert.equal(GC.parse("https://aliiiahh.github.io/Faz3ah/#ss23ja"), "SS23JA");
  assert.equal(GC.parse("https://ai-faz3ah.ihavetobeali.workers.dev/join/H28SLR"), "H28SLR");
  assert.equal(GC.parse("تعال فزّع معي في فزعة! الكود: K3THLR\nhttps://ai-faz3ah.x.dev/join/K3THLR"), "K3THLR");
  assert.ok(GC.valid(GC.parse(GC.gen())));
});
test("client wiring: code field, join button, barcode and copy exist; no WhatsApp button", () => {
  for (const id of ['id="gcode"', 'id="gjoin"', 'id="gc"', 'id="gshare"', 'id="qr"']) assert.ok(html.includes(id), id);
  assert.ok(!/wa\.me|واتساب/.test(html)); assert.ok(!html.includes("gwa") && !html.includes("waLink"), "no WhatsApp button"); assert.ok(!/K3THLR|H28SLR|SS23JA/.test(html.slice(html.indexOf("id=\"gcode\""), html.indexOf("id=\"gcode\"") + 400)), "no example code in the field"); assert.ok(!/QR\)/.test(html), "no QR in open-party label"); assert.match(html, /\/join\/"\+c/); assert.match(html, /autocapitalize="characters"/);
});

// ---- invite link + og:image ----
const get = (p) => worker.fetch(new Request("https://ai-faz3ah.ihavetobeali.workers.dev" + p), {});
test("invite page: og:title/description/image/url point at the code and the QR png; redirects to the game", async () => {
  const r = await get("/join/k3thlr"); const h = await r.text();
  assert.equal(r.status, 200); assert.match(r.headers.get("content-type"), /text\/html/);
  assert.match(h, /property="og:title" content="[^"]*K3THLR"/); assert.match(h, /property="og:description"/);
  assert.match(h, /property="og:image" content="https:\/\/ai-faz3ah\.ihavetobeali\.workers\.dev\/join\/K3THLR\.png"/);
  assert.match(h, /property="og:url" content="https:\/\/ai-faz3ah\.ihavetobeali\.workers\.dev\/join\/K3THLR"/);
  assert.match(h, /url=https:\/\/aliiiahh\.github\.io\/Faz3ah\/#K3THLR/);
  assert.deepEqual(Object.keys(T.inviteMeta("K3THLR", "https://x.dev")).sort(), ["description", "image", "target", "title", "url"]);
});
test("invite png: valid 1-bit PNG (signature, CRCs, inflates to the right size), square, readable size", async () => {
  const r = await get("/join/K3THLR.png"); const b = Buffer.from(await r.arrayBuffer());
  assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "image/png"); assert.ok(b.length > 1000 && b.length < 300000, "size " + b.length);
  assert.equal(b.subarray(0, 8).toString("hex"), "89504e470d0a1a0a");
  const w = b.readUInt32BE(16), hgt = b.readUInt32BE(20); assert.equal(w, hgt); assert.ok(w >= 300 && w <= 600); assert.equal(b[24], 1); assert.equal(b[25], 0);
  let p = 8; const chunks = []; while (p < b.length) { const len = b.readUInt32BE(p), type = b.subarray(p + 4, p + 8).toString(), data = b.subarray(p + 8, p + 8 + len); assert.equal(zlib.crc32 ? zlib.crc32(b.subarray(p + 4, p + 8 + len)) : b.readUInt32BE(p + 8 + len), b.readUInt32BE(p + 8 + len)); chunks.push([type, data]); p += 12 + len; }
  assert.deepEqual(chunks.map(c => c[0]), ["IHDR", "IDAT", "IEND"]);
  assert.equal(zlib.inflateSync(chunks[1][1]).length, (Math.ceil(w / 8) + 1) * hgt);
  assert.deepEqual(Buffer.from(T.qrPng(T.inviteUrl("K3THLR"))), b);
});
test("invite routes: bad codes are 404, POST/PUT rules unchanged", async () => {
  for (const p of ["/join/ABC", "/join/K3THL0", "/join/K3THLR1", "/x"]) assert.equal((await get(p)).status, 404, p);
  assert.equal((await worker.fetch(new Request("https://w.test/join/K3THLR", { method: "PUT" }), {})).status, 405);
  assert.equal(T.inviteUrl("K3THLR"), "https://aliiiahh.github.io/Faz3ah/#K3THLR");
});
