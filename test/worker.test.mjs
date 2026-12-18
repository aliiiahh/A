// Run: node --test test/worker.test.mjs
import test from "node:test"; import assert from "node:assert";
import worker, { _test } from "../worker/ai-worker.mjs";
const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] }));
const ENV = { GEMINI_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: "https://faz3ah.netlify.app" };
const post = (b, ip, env, hdr) => worker.fetch(new Request("https://w.test/", { method: "POST", headers: Object.assign({ "x-forwarded-for": ip || "1.1.1.1" }, hdr), body: typeof b === "string" ? b : JSON.stringify(b) }), env || ENV);
const plan = { mode: "plan", room: "p1ab", sc: { t: "x" }, items: [{ id: "tape", n: "شريط" }], text: "الصق", outcome: "saved", ids: ["tape", "bulb"] };
const j = async r => JSON.parse(await r.text());

test("method / missing key / origin", async () => {
  assert.equal((await worker.fetch(new Request("https://w.test/"), ENV)).status, 405);
  assert.equal((await post(plan, "5.5.5.5", {})).status, 503);
  assert.equal((await post(plan, "5.5.5.5", ENV, { origin: "https://evil.example" })).status, 403);
});
test("key only in header, plan cached, same response shape", async () => {
  reply = () => ok({ summary_ar: "s", outcome: "saved", props: [], timeline: [] });
  const r1 = await post(plan, "2.2.2.2", ENV, { origin: ENV.ALLOWED_ORIGIN }), r2 = await post(plan, "2.2.2.2");
  const b1 = await j(r1); assert.equal(r1.status, 200); assert.equal(b1.ok, true); assert.ok(b1.data.summary_ar);
  assert.equal((await j(r2)).cached, true); assert.equal(calls.length, 1);
  assert.equal(calls[0].opt.headers["x-goog-api-key"], "TEST_KEY_NOT_REAL");
  assert.ok(!calls[0].url.includes("TEST_KEY") && !calls[0].opt.body.includes("TEST_KEY") && !JSON.stringify(b1).includes("TEST_KEY"));
  assert.ok(calls[0].url.includes("gemini-2.5-flash"));
  assert.equal(r1.headers.get("x-fazaa-worker"), "ai-faz3ah");
  assert.equal(JSON.parse(calls[0].opt.body).generationConfig.thinkingConfig.thinkingBudget, 0);
});
test("upstream errors and bad input", async () => {
  calls.length = 0; reply = () => new Response("", { status: 403 });
  const r = await post(Object.assign({}, plan, { text: "other" }), "3.3.3.3"); assert.equal(r.status, 502); assert.equal((await j(r)).error, "upstream_403"); assert.equal(calls.length, 1);
  reply = () => new Response("", { status: 429 }); assert.equal((await post(Object.assign({}, plan, { text: "o2" }), "3.3.3.4")).status, 429);
  assert.equal((await post({ mode: "x" })).status, 400);
  assert.equal((await post({ mode: "plan", ids: [] })).status, 400);
  assert.equal((await post("{")).status, 400);
  assert.equal((await post("x".repeat(7000))).status, 413);
});
test("rate limits", async () => {
  reply = () => ok({ t: "a" }); let last;
  for (let i = 0; i < 41; i++) last = await post({ mode: "scene", room: "r" + (i % 30), ids: ["tape"], recent: [] }, "9.9.9.9");
  assert.equal(last.status, 429); assert.equal(last.headers.get("retry-after"), "30");
  for (let i = 0; i < 15; i++) last = await post({ mode: "scene", room: "same", ids: ["tape"], recent: [] }, "8.8.8." + i);
  assert.equal(last.status, 429);
});
test("scene is stored in pool and returned", async () => {
  reply = () => ok({ t: "عنوان" }); const rnd = Math.random; Math.random = () => 0.9; const r = await post({ mode: "scene", room: "pool1", ids: ["tape"], recent: [] }, "7.7.7.7");
  Math.random = rnd; assert.equal((await j(r)).data.t, "عنوان"); assert.ok(_test.pool.length >= 1);
});

test("404 from Gemini: retries once with the fallback model and exposes the reason", async () => {
  calls.length = 0; reply = () => new Response(JSON.stringify({ error: { status: "NOT_FOUND", message: "models/x is not found" } }), { status: 404 });
  const r = await post(Object.assign({}, plan, { text: "t404" }), "4.4.4.4"); const b = await j(r);
  assert.equal(calls.length, 2); assert.ok(calls[1].url.includes("gemini-flash-latest")); assert.ok(!JSON.stringify(calls[1].opt.body).includes("thinkingConfig"));
  assert.equal(r.status, 502); assert.equal(b.error, "upstream_404"); assert.match(b.detail, /NOT_FOUND/);
  calls.length = 0; let n = 0; reply = () => (++n === 1 ? new Response("", { status: 404 }) : ok({ summary_ar: "ok", outcome: "saved", props: [], timeline: [] }));
  const r2 = await post(Object.assign({}, plan, { text: "t404b" }), "4.4.4.5"); assert.equal(r2.status, 200); assert.equal(calls.length, 2);
});

test("mode aliases are accepted; unknown mode gives 400 with detail and src", async () => {
  reply = () => ok({ t: "alias" });
  const rnd = Math.random; Math.random = () => 0.9;
  for (const m of ["scene", "SCENE", "disaster", " scenario "]) assert.equal((await post({ mode: m, room: "al1", ids: ["tape"], recent: [] }, "6.6.6." + m.length)).status, 200, m);
  Math.random = rnd;
  const r = await post({ mode: "bogus", room: "al2", ids: ["tape"] }, "6.6.7.7"), b = await j(r);
  assert.equal(r.status, 400); assert.equal(b.error, "mode"); assert.match(b.detail, /plan\|scene/); assert.equal(b.src, "worker");
  assert.equal(r.headers.get("x-fazaa-source"), "worker");
});
test("503 not_configured explains itself", async () => {
  const b = await j(await post(plan, "5.5.5.9", {})); assert.equal(b.error, "not_configured"); assert.match(b.detail, /GEMINI_API_KEY/);
});

const GH = "https://aliiiahh.github.io";
test("CORS: preflight from GitHub Pages is allowed", async () => {
  const r = await worker.fetch(new Request("https://w.test/api/ai", { method: "OPTIONS", headers: { origin: GH, "access-control-request-method": "POST", "access-control-request-headers": "content-type" } }), { GEMINI_API_KEY: "TEST_KEY_NOT_REAL" });
  assert.equal(r.status, 204); assert.equal(r.headers.get("access-control-allow-origin"), GH);
  assert.match(r.headers.get("access-control-allow-methods"), /POST/); assert.match(r.headers.get("access-control-allow-headers"), /Content-Type/i);
  assert.ok(Number(r.headers.get("access-control-max-age")) > 0); assert.equal(await r.text(), "");
});
test("CORS: GitHub Pages works even when ALLOWED_ORIGIN still holds the old Netlify value; POST/errors carry ACAO + expose", async () => {
  reply = () => ok({ t: "cors" }); const rnd = Math.random; Math.random = () => 0.9;
  const r = await post({ mode: "scene", room: "cors1", ids: ["tape"], recent: [] }, "12.1.1.1", ENV, { origin: GH }); Math.random = rnd;
  assert.equal(r.status, 200); assert.equal(r.headers.get("access-control-allow-origin"), GH); assert.match(r.headers.get("access-control-expose-headers"), /X-Fazaa-Worker/); assert.equal(r.headers.get("vary"), "Origin");
  const bad = await post({ mode: "zzz", room: "cors2", ids: ["tape"] }, "12.1.1.2", ENV, { origin: GH }); assert.equal(bad.status, 400); assert.equal(bad.headers.get("access-control-allow-origin"), GH);
});
test("CORS: unknown origins are rejected without ACAO; no-origin (curl) still works; extra origins via ALLOWED_ORIGIN list", async () => {
  const ev = await post(plan, "12.2.2.2", ENV, { origin: "https://evil.example" }); assert.equal(ev.status, 403); assert.equal(ev.headers.get("access-control-allow-origin"), null);
  const pre = await worker.fetch(new Request("https://w.test/", { method: "OPTIONS", headers: { origin: "https://evil.example" } }), ENV); assert.equal(pre.status, 403);
  const e2 = { GEMINI_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: "https://a.example, https://b.example/" };
  assert.equal((await post({ mode: "x" }, "12.3.3.3", e2, { origin: "https://b.example" })).status, 400);
  assert.equal((await post({ mode: "x" }, "12.3.3.4", e2, {})).headers.get("access-control-allow-origin"), null);
});
