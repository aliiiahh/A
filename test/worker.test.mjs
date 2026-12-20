// Run: node --test test/worker.test.mjs
import test from "node:test"; import assert from "node:assert";
import { createRequire } from "node:module"; const { sceneFx, planFx } = createRequire(import.meta.url)("./fixtures.cjs");
import worker, { _test } from "../worker/ai-worker.mjs";
const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
const ENV = { GROQ_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: "https://aliiiahh.github.io" };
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
  const b1 = await j(r1); assert.equal(r1.status, 200); assert.equal(b1.ok, true); assert.ok(b1.data.comment); assert.equal(b1.data.verdict, "logical"); assert.equal(b1.diag.src, "groq"); assert.equal(b1.diag.chain[0].p, "groq");
  assert.equal((await j(r2)).cached, true); assert.equal(calls.length, 1);
  assert.equal(calls[0].opt.headers["Authorization"], "Bearer TEST_KEY_NOT_REAL");
  assert.ok(!calls[0].url.includes("TEST_KEY") && !calls[0].opt.body.includes("TEST_KEY") && !JSON.stringify(b1).includes("TEST_KEY"));
  const sent = JSON.parse(calls[0].opt.body); assert.equal(calls[0].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.equal(sent.model, "qwen/qwen3.8-27b"); assert.deepEqual(sent.response_format, { type: "json_object" });
  assert.match(sent.messages[1].content, /JSON schema/); assert.match(sent.messages[1].content, /"comment"/); assert.ok(!sent.messages[1].content.includes("\"OBJECT\""));
  assert.equal(r1.headers.get("x-faz3ah-worker"), "ai-faz3ah");
});
test("upstream errors and bad input", async () => {
  calls.length = 0; reply = () => new Response("", { status: 403 });
  const r = await post(Object.assign({}, plan, { text: "other" }), "3.3.3.3"); const b403 = await j(r); assert.equal(r.status, 502); assert.equal(b403.error, "providers_failed"); assert.match(b403.detail, /groq:403/); assert.equal(b403.diag.src, "local"); assert.equal(calls.length, 1);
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

test("chain: Groq 404 -> alternative model gpt-oss (reasoning low), remembered as dead, answer is 200", async () => {
  _test.deadModels.clear(); calls.length = 0;
  reply = () => (calls.length === 1 ? new Response(JSON.stringify({ error: { type: "invalid_request_error", code: "model_not_found", message: "The model does not exist" } }), { status: 404 }) : ok(planFx()));
  const r = await post(Object.assign({}, plan, { text: "t404" }), "4.4.4.4"), b = await j(r);
  assert.equal(r.status, 200); assert.equal(calls.length, 2); assert.equal(JSON.parse(calls[1].opt.body).model, "openai/gpt-oss-120b"); assert.equal(JSON.parse(calls[1].opt.body).reasoning_effort, "low");
  assert.equal(b.diag.model, "openai/gpt-oss-120b"); assert.match(b.diag.chain[0].r, /404/); assert.equal(b.diag.chain[1].r, "ok");
  calls.length = 0; await post(Object.assign({}, plan, { text: "t404c" }), "4.4.4.6"); assert.equal(calls.length, 1); assert.equal(JSON.parse(calls[0].opt.body).model, "openai/gpt-oss-120b", "dead model is not tried again");
  _test.deadModels.clear();
});
test("chain: Groq down -> Gemini Flash (key in x-goog-api-key header only); no GEMINI_API_KEY -> 502 with the reason of every step", async () => {
  _test.deadModels.clear(); calls.length = 0;
  const gem = o => new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(o) }] } }] }));
  reply = () => (calls.length === 1 ? new Response("", { status: 503 }) : gem(planFx()));
  const env = Object.assign({ GEMINI_API_KEY: "TEST_GEM_KEY" }, ENV);
  const r = await post(Object.assign({}, plan, { text: "g1" }), "4.4.5.1", env), b = await j(r);
  assert.equal(r.status, 200); assert.equal(b.diag.src, "gemini"); assert.equal(calls.length, 2); assert.match(calls[1].url, /generativelanguage\.googleapis\.com\/v1beta\/models\/gemini-2\.0-flash:generateContent$/);
  assert.equal(calls[1].opt.headers["x-goog-api-key"], "TEST_GEM_KEY"); assert.ok(!calls[1].url.includes("TEST_GEM") && !calls[1].opt.body.includes("TEST_GEM"));
  assert.equal(JSON.parse(calls[1].opt.body).generationConfig.responseMimeType, "application/json");
  assert.deepEqual(b.diag.chain.map(c => c.p), ["groq", "gemini"]); assert.match(b.diag.chain[0].r, /503/);
  calls.length = 0; reply = () => new Response("", { status: 500 });
  const r2 = await post(Object.assign({}, plan, { text: "g2" }), "4.4.5.2"), b2 = await j(r2);
  assert.equal(r2.status, 502); assert.equal(b2.error, "providers_failed"); assert.match(b2.detail, /groq:500/); assert.equal(calls.length, 1);
  calls.length = 0; const r3 = await post(Object.assign({}, plan, { text: "g3" }), "4.4.5.3", env), b3 = await j(r3);
  assert.equal(r3.status, 502); assert.equal(calls.length, 2); assert.match(b3.detail, /gemini:500/);
});
test("chain: Groq 429 (tokens per minute) on the first model -> second Groq model answers", async () => {
  _test.deadModels.clear(); calls.length = 0;
  reply = () => (calls.length === 1 ? new Response(JSON.stringify({ error: { type: "tokens", message: "Rate limit reached for model" } }), { status: 429 }) : ok(planFx()));
  const b = await j(await post(Object.assign({}, plan, { text: "t429x", room: "r429" }), "4.4.7.1")); assert.equal(b.diag.model, "openai/gpt-oss-120b"); assert.match(b.diag.chain[0].r, /429/); assert.equal(_test.deadModels.size, 0);
});
test("chain: fail-fast. A hanging provider is cut at PROVIDER_MS (4 s) and the next one answers", async () => {
  assert.equal(_test.PROVIDER_MS, 4000);
  const real = globalThis.fetch; let n = 0;
  globalThis.fetch = (url, opt) => new Promise((res, rej) => {
    if (++n === 1) { opt.signal.addEventListener("abort", () => rej(Object.assign(new Error("a"), { name: "AbortError" }))); return; }
    res(new Response(JSON.stringify({ candidates: [{ content: { parts: [{ text: JSON.stringify(planFx()) }] } }] })));
  });
  const t0 = Date.now(); const r = await post(Object.assign({}, plan, { text: "slow" }), "4.4.6.1", Object.assign({ GEMINI_API_KEY: "K" }, ENV)), b = await j(r);
  globalThis.fetch = real;
  assert.equal(r.status, 200); assert.equal(b.diag.src, "gemini"); assert.match(b.diag.chain[0].r, /504 timeout/); assert.ok(Date.now() - t0 >= 3900 && Date.now() - t0 < 6000, "cut at ~4 s: " + (Date.now() - t0));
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
test("CORS: GitHub Pages works POST/errors carry ACAO + expose", async () => {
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

test("GROQ_MODEL override is used; non-JSON / wrong-shape replies are 502 with a reason and are not cached", async () => {
  _test.deadModels.clear(); calls.length = 0; reply = () => ok(planFx());
  await worker.fetch(new Request("https://w.test/", { method: "POST", headers: { "x-forwarded-for": "13.1.1.1" }, body: JSON.stringify(Object.assign({}, plan, { text: "m1" })) }), Object.assign({}, ENV, { GROQ_MODEL: "meta-llama/llama-4-scout-17b-16e-instruct" }));
  assert.equal(JSON.parse(calls[0].opt.body).model, "meta-llama/llama-4-scout-17b-16e-instruct"); assert.ok(!("reasoning_effort" in JSON.parse(calls[0].opt.body)));
  reply = () => new Response(JSON.stringify({ choices: [{ message: { content: "not json" } }] }));
  let r = await post(Object.assign({}, plan, { text: "m2" }), "13.1.1.2"), b = await j(r); assert.equal(r.status, 502); assert.equal(b.error, "providers_failed"); assert.match(b.detail, /non-JSON/); assert.ok(b.diag.cats.includes("json_broken"));
  reply = () => ok({ hello: 1 }); r = await post(Object.assign({}, plan, { text: "m3" }), "13.1.1.3"); b = await j(r); assert.match(b.detail, /missing required fields/);
  reply = () => new Response("", { status: 429 }); r = await post(Object.assign({}, plan, { text: "m4" }), "13.1.1.4"); b = await j(r); assert.equal(r.status, 502); assert.match(b.detail, /groq:429/);
});

test("prompt: the judge sees disaster + items + the player's plan verbatim, Saudi examples, and asks only verdict/comment/understanding", async () => {
  calls.length = 0; reply = () => ok(planFx());
  await post({ mode: "plan", room: "fs1x", sc: { t: "الدلة انكبت على السجادة", s: "والضيف يطالع" }, items: [{ id: "tape", n: "شريط", d: "لاصق قوي" }, { id: "fan", n: "مروحة" }], text: "ألزق الدلة بالشريط", outcome: "saved", ids: ["tape", "fan"] }, "14.1.1.1");
  const body = JSON.parse(calls[0].opt.body), m = body.messages;
  assert.match(m[0].content, /Saudi dialect/); assert.match(m[0].content, /patch/); assert.ok(m[0].content.length < 1800); assert.ok(body.temperature >= 0.4 && body.temperature <= 0.55);
  assert.match(m[1].content, /الدلة انكبت على السجادة/); assert.match(m[1].content, /tape = شريط \(لاصق قوي\)/); assert.match(m[1].content, /ألزق الدلة بالشريط/); assert.match(m[1].content, /"verdict"/); assert.match(m[1].content, /"understanding"/);
  assert.ok(!/timeline|scene\.actors|props/.test(m[0].content + m[1].content), "no scene/timeline contract is sent to the model");
});
test("judge gate: verdict, a Saudi comment and an understanding line are required; broken forms / Latin are rejected", async () => {
  const bad = f => { const d = planFx(); f(d); return d; };
  for (const [name, d, re] of [
    ["verdict", bad(x => { x.verdict = "great"; }), /verdict/],
    ["no comment", bad(x => { x.comment = "تمام"; }), /comment/],
    ["presentation forms", bad(x => { x.comment = "ﺣﺎوﻟﺖ ﺗﻠﺼﻖ ﺍﻟﺸﺮﻳﻂ ﻫﻨﺎ"; }), /comment/],
    ["no understanding", bad(x => { delete x.understanding; }), /understanding/]]) {
    calls.length = 0; reply = () => ok(d); const r = await post(Object.assign({}, plan, { text: "qp-" + name, room: "qp" + name.length }), "14.3." + name.length + ".1"); const b = await j(r);
    assert.equal(r.status, 502, name); assert.match(b.detail, re, name); assert.equal(calls.length, 1, "one try per provider, no retry loop");
  }
});
test("judge: illogical / empty_plan stay as judged; empty plan always becomes empty_plan; outcome echoes the request", async () => {
  reply = () => ok(Object.assign(planFx(), { verdict: "illogical" }));
  let b = await j(await post(Object.assign({}, plan, { text: "illo1", room: "illo" }), "14.4.1.1")); assert.equal(b.data.verdict, "illogical"); assert.equal(b.data.outcome, "saved");
  reply = () => ok(Object.assign(planFx(), { verdict: "logical", comment: "دخل بدون خطة واعتمد على الشريط… وربي يستر عليه!" }));
  b = await j(await post({ mode: "plan", room: "ep1x", sc: { t: "x" }, items: [{ id: "tape", n: "الشريط" }], text: "", empty_plan: true, outcome: "chaotic_fail", ids: ["tape"] }, "14.4.1.2"));
  assert.equal(b.data.verdict, "empty_plan");
});
test("quality gate (scene): junk Arabic is rejected (no retry); the Worker then serves its bank scene and says why in diag.chain", async () => {
  _test.pool.length = 0; _test.deadModels.clear(); calls.length = 0; reply = () => ok(Object.assign(sceneFx(), { t: "English only title" }));
  const r = await post({ mode: "scene", room: "qg2", ids: ["tape"], recent: ["x1"] }, "14.2.2.2"), b = await j(r);
  assert.equal(r.status, 200); assert.equal(b.fallback, "bank"); assert.equal(calls.length, 1); assert.match(b.diag.chain[0].r, /^rejected: bad title/); assert.equal(b.diag.src, "bank");
});

test("live counter: heartbeats are counted by the Durable Object, ids are validated, no binding -> 503", async () => {
  const { Live } = await import("../worker/ai-worker.mjs");
  const obj = new Live({});
  const LIVE = { idFromName: n => n, get: () => ({ fetch: (u, o) => obj.fetch(new Request(u, o)) }) };
  const GH = "https://aliiiahh.github.io";
  const beat = (b, ip) => worker.fetch(new Request("https://w.test/live", { method: "POST", headers: { origin: GH, "content-type": "text/plain", "x-forwarded-for": ip }, body: JSON.stringify(b) }), { LIVE });
  let j = await (await beat({ id: "abc123x", r: "K3THLR", g: 1 }, "21.0.0.1")).json(); assert.equal(j.ok, true); assert.equal(j.n, 1); assert.equal(j.rooms, 1); assert.equal(j.play, 1);
  j = await (await beat({ id: "zzz999y" }, "21.0.0.2")).json(); assert.equal(j.n, 2); assert.equal(j.play, 1);
  j = await (await beat({ id: "<script>" }, "21.0.0.3")).json(); assert.equal(j.n, 2);
  j = await (await beat({ id: "zzz999y", bye: 1 }, "21.0.0.2")).json(); assert.equal(j.n, 1);
  const r = await beat({ id: "abc123x" }, "21.0.0.4"); assert.equal(r.headers.get("access-control-allow-origin"), GH);
  const no = await worker.fetch(new Request("https://w.test/live", { method: "POST", headers: { "x-forwarded-for": "21.0.0.5" }, body: "{}" }), {}); assert.equal(no.status, 503);
});
