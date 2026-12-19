// Run: node --test test/worker.test.mjs
import test from "node:test"; import assert from "node:assert";
import { createRequire } from "node:module"; const { sceneFx, planFx } = createRequire(import.meta.url)("./fixtures.cjs");
import worker, { _test } from "../worker/ai-worker.mjs";
const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
const ENV = { GROQ_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: "https://faz3ah.netlify.app" };
const post = (b, ip, env, hdr) => worker.fetch(new Request("https://w.test/", { method: "POST", headers: Object.assign({ "x-forwarded-for": ip || "1.1.1.1" }, hdr), body: typeof b === "string" ? b : JSON.stringify(b) }), env || ENV);
const plan = { mode: "plan", room: "p1ab", sc: { t: "x" }, items: [{ id: "tape", n: "شريط" }], text: "الصق", outcome: "saved", ids: ["tape", "bulb"] };
const j = async r => JSON.parse(await r.text());

test("method / missing key / origin", async () => {
  assert.equal((await worker.fetch(new Request("https://w.test/", { method: "PUT" }), ENV)).status, 405); assert.equal((await worker.fetch(new Request("https://w.test/"), ENV)).status, 404);
  assert.equal((await post(plan, "5.5.5.5", {})).status, 503);
  assert.equal((await post(plan, "5.5.5.5", ENV, { origin: "https://evil.example" })).status, 403);
});
test("key only in header, plan cached, same response shape", async () => {
  reply = () => ok(planFx());
  const r1 = await post(plan, "2.2.2.2", ENV, { origin: ENV.ALLOWED_ORIGIN }), r2 = await post(plan, "2.2.2.2");
  const b1 = await j(r1); assert.equal(r1.status, 200); assert.equal(b1.ok, true); assert.ok(b1.data.summary_ar);
  assert.equal((await j(r2)).cached, true); assert.equal(calls.length, 1);
  assert.equal(calls[0].opt.headers["Authorization"], "Bearer TEST_KEY_NOT_REAL");
  assert.ok(!calls[0].url.includes("TEST_KEY") && !calls[0].opt.body.includes("TEST_KEY") && !JSON.stringify(b1).includes("TEST_KEY"));
  const sent = JSON.parse(calls[0].opt.body); assert.equal(calls[0].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(sent.model, "openai/gpt-oss-120b"); assert.deepEqual(sent.response_format, { type: "json_object" }); assert.equal(sent.reasoning_effort, "low");
  assert.match(sent.messages[1].content, /JSON schema/); assert.match(sent.messages[1].content, /"summary_ar"/); assert.ok(!sent.messages[1].content.includes("\"OBJECT\""));
  assert.equal(r1.headers.get("x-faz3ah-worker"), "ai-faz3ah");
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
  reply = () => ok(sceneFx("عنوان طويل للكارثة")); let last;
  for (let i = 0; i < 41; i++) last = await post({ mode: "scene", room: "r" + (i % 30), ids: ["tape"], recent: [] }, "9.9.9.9");
  assert.equal(last.status, 429); assert.equal(last.headers.get("retry-after"), "30");
  for (let i = 0; i < 15; i++) last = await post({ mode: "scene", room: "same", ids: ["tape"], recent: [] }, "8.8.8." + i);
  assert.equal(last.status, 429);
});
test("scene is stored in pool and returned", async () => {
  reply = () => ok(sceneFx("عنوان طويل للكارثة")); const rnd = Math.random; Math.random = () => 0.9; const r = await post({ mode: "scene", room: "pool1", ids: ["tape"], recent: [] }, "7.7.7.7");
  Math.random = rnd; assert.equal((await j(r)).data.t, "عنوان طويل للكارثة"); assert.ok(_test.pool.length >= 1);
});

test("404 from Gemini: retries once with the fallback model and exposes the reason", async () => {
  calls.length = 0; reply = () => new Response(JSON.stringify({ error: { type: "invalid_request_error", code: "model_not_found", message: "The model does not exist" } }), { status: 404 });
  const r = await post(Object.assign({}, plan, { text: "t404" }), "4.4.4.4"); const b = await j(r);
  assert.equal(calls.length, 2); assert.equal(JSON.parse(calls[1].opt.body).model, "llama-3.3-70b-versatile"); assert.ok(!("reasoning_effort" in JSON.parse(calls[1].opt.body)));
  assert.equal(r.status, 502); assert.equal(b.error, "upstream_404"); assert.match(b.detail, /model does not exist/);
  calls.length = 0; let n = 0; reply = () => (++n === 1 ? new Response("", { status: 404 }) : ok(planFx()));
  const r2 = await post(Object.assign({}, plan, { text: "t404b" }), "4.4.4.5"); assert.equal(r2.status, 200); assert.equal(calls.length, 2);
});

test("mode aliases are accepted; unknown mode gives 400 with detail and src", async () => {
  reply = () => ok(sceneFx("عنوان طويل للكارثة"));
  const rnd = Math.random; Math.random = () => 0.9;
  for (const m of ["scene", "SCENE", "disaster", " scenario "]) assert.equal((await post({ mode: m, room: "al1", ids: ["tape"], recent: [] }, "6.6.6." + m.length)).status, 200, m);
  Math.random = rnd;
  const r = await post({ mode: "bogus", room: "al2", ids: ["tape"] }, "6.6.7.7"), b = await j(r);
  assert.equal(r.status, 400); assert.equal(b.error, "mode"); assert.match(b.detail, /plan\|scene/); assert.equal(b.src, "worker");
  assert.equal(r.headers.get("x-faz3ah-source"), "worker");
});
test("503 not_configured explains itself", async () => {
  const b = await j(await post(plan, "5.5.5.9", {})); assert.equal(b.error, "not_configured"); assert.match(b.detail, /GROQ_API_KEY/);
});

const GH = "https://aliiiahh.github.io";
test("CORS: preflight from GitHub Pages is allowed", async () => {
  const r = await worker.fetch(new Request("https://w.test/api/ai", { method: "OPTIONS", headers: { origin: GH, "access-control-request-method": "POST", "access-control-request-headers": "content-type" } }), { GROQ_API_KEY: "TEST_KEY_NOT_REAL" });
  assert.equal(r.status, 204); assert.equal(r.headers.get("access-control-allow-origin"), GH);
  assert.match(r.headers.get("access-control-allow-methods"), /POST/); assert.match(r.headers.get("access-control-allow-headers"), /Content-Type/i);
  assert.ok(Number(r.headers.get("access-control-max-age")) > 0); assert.equal(await r.text(), "");
});
test("CORS: GitHub Pages works even when ALLOWED_ORIGIN still holds the old Netlify value; POST/errors carry ACAO + expose", async () => {
  reply = () => ok(sceneFx("عنوان طويل للكارثة")); const rnd = Math.random; Math.random = () => 0.9;
  const r = await post({ mode: "scene", room: "cors1", ids: ["tape"], recent: [] }, "12.1.1.1", ENV, { origin: GH }); Math.random = rnd;
  assert.equal(r.status, 200); assert.equal(r.headers.get("access-control-allow-origin"), GH); assert.match(r.headers.get("access-control-expose-headers"), /X-Faz3ah-Worker/); assert.equal(r.headers.get("vary"), "Origin");
  const bad = await post({ mode: "zzz", room: "cors2", ids: ["tape"] }, "12.1.1.2", ENV, { origin: GH }); assert.equal(bad.status, 400); assert.equal(bad.headers.get("access-control-allow-origin"), GH);
});
test("CORS: unknown origins are rejected without ACAO; no-origin (curl) still works; extra origins via ALLOWED_ORIGIN list", async () => {
  const ev = await post(plan, "12.2.2.2", ENV, { origin: "https://evil.example" }); assert.equal(ev.status, 403); assert.equal(ev.headers.get("access-control-allow-origin"), null);
  const pre = await worker.fetch(new Request("https://w.test/", { method: "OPTIONS", headers: { origin: "https://evil.example" } }), ENV); assert.equal(pre.status, 403);
  const e2 = { GROQ_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: "https://a.example, https://b.example/" };
  assert.equal((await post({ mode: "x" }, "12.3.3.3", e2, { origin: "https://b.example" })).status, 400);
  assert.equal((await post({ mode: "x" }, "12.3.3.4", e2, {})).headers.get("access-control-allow-origin"), null);
});

test("GROQ_MODEL override is used; non-JSON / wrong-shape replies are 502 bad_upstream with a reason and are not cached", async () => {
  calls.length = 0; reply = () => ok(planFx());
  await worker.fetch(new Request("https://w.test/", { method: "POST", headers: { "x-forwarded-for": "13.1.1.1" }, body: JSON.stringify(Object.assign({}, plan, { text: "m1" })) }), Object.assign({}, ENV, { GROQ_MODEL: "meta-llama/llama-4-scout-17b-16e-instruct" }));
  assert.equal(JSON.parse(calls[0].opt.body).model, "meta-llama/llama-4-scout-17b-16e-instruct"); assert.ok(!("reasoning_effort" in JSON.parse(calls[0].opt.body)));
  reply = () => new Response(JSON.stringify({ choices: [{ message: { content: "not json" } }] }));
  let r = await post(Object.assign({}, plan, { text: "m2" }), "13.1.1.2"), b = await j(r); assert.equal(r.status, 502); assert.equal(b.error, "bad_upstream"); assert.match(b.detail, /non-JSON/);
  reply = () => ok({ hello: 1 }); r = await post(Object.assign({}, plan, { text: "m3" }), "13.1.1.3"); b = await j(r); assert.equal(b.error, "bad_upstream"); assert.match(b.detail, /missing required fields/);
  reply = () => new Response("", { status: 429 }); assert.equal((await post(Object.assign({}, plan, { text: "m4" }), "13.1.1.4")).status, 429);
});

test("prompt: Saudi system prompt + few-shot example, in both modes", async () => {
  calls.length = 0; reply = () => ok(planFx());
  await post(Object.assign({}, plan, { text: "fs1" }), "14.1.1.1");
  const m = JSON.parse(calls[0].opt.body).messages; assert.match(m[0].content, /Saudi dialect/); assert.match(m[0].content, /BANNED/); assert.match(m[0].content, /ترقيع/); assert.ok(m[0].content.length < 3200); assert.ok(JSON.parse(calls[0].opt.body).temperature >= 0.45 && JSON.parse(calls[0].opt.body).temperature <= 0.65);
  assert.match(m[1].content, /example replies/); assert.match(m[1].content, /ربطت الحبل بالهايلوكس/);
});
test("quality gate: junk Arabic is rejected, one retry names the problem, second bad reply = 502 with reason", async () => {
  const junk = () => { const d = sceneFx("ح ا و ل ت ت ل ص ق"); return d; };
  calls.length = 0; let n = 0; reply = () => ok(++n === 1 ? junk() : sceneFx("عنوان بعد التصحيح"));
  const rnd = Math.random; Math.random = () => 0.9;
  let r = await post({ mode: "scene", room: "qg1", ids: ["tape"], recent: [] }, "14.2.2.1"); Math.random = rnd;
  assert.equal(r.status, 200); assert.equal(calls.length, 2); assert.match(JSON.parse(calls[1].opt.body).messages[1].content, /reject_reason: rejected: bad title/);
  assert.equal((await j(r)).data.t, "عنوان بعد التصحيح");
  _test.pool.length = 0; calls.length = 0; reply = () => ok(Object.assign(sceneFx(), { t: "English only title" }));
  r = await post({ mode: "scene", room: "qg2", ids: ["tape"], recent: ["x1"] }, "14.2.2.2"); const b = await j(r);
  assert.equal(r.status, 502); assert.equal(b.error, "bad_upstream"); assert.match(b.detail, /^rejected: bad title/); assert.equal(calls.length, 2);
});
test("quality gate (plan): selected item must appear, callouts must be Arabic, broken forms rejected", async () => {
  const bad = (f) => { const d = planFx(); f(d); return d; };
  for (const [name, d, re] of [
    ["missing item", bad(x => { x.props[0].id = "zzz"; x.timeline.forEach(t => { if (t.prop) t.prop = "zzz"; }); }), /selected item missing/],
    ["latin callout", bad(x => { x.timeline[4].text = "Boom!!"; }), /callout/],
    ["presentation forms", bad(x => { x.summary_ar = "ﺣﺎوﻟﺖ ﺗﻠﺼﻖ ﺍﻟﺸﺮﻳﻂ ﻫﻨﺎ"; }), /summary/],
    ["too short", bad(x => { x.summary_ar = "تمام"; }), /summary/]]) {
    calls.length = 0; reply = () => ok(d); const r = await post(Object.assign({}, plan, { text: "qp-" + name, room: "qp" + name.length }), "14.3." + name.length + ".1"); const b = await j(r);
    assert.equal(r.status, 502, name); assert.match(b.detail, re, name);
  }
});
