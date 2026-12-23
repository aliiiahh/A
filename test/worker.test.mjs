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

test("every scene of the bank may be served, whatever place and items were asked for", () => {
  const place = t => _test.BANK_SC.find(r => r[1] === t)[0], seen = new Set();
  for (const ids of [["tape"], ["shoe", "magnet", "balloon", "lens", "ruler", "drum", "mask"]]) for (let at = -1; at < 8; at++) for (let k = 0; k < 400; k++) {
    const s = _test.bankScene({ ids, room: at, recent: [], seed: "s" + k }); seen.add(s.t);
    assert.equal(_test.validScene(s, ids, place(s.t)) || "", "", s.t);
  }
  assert.equal(seen.size, _test.BANK_SC.length);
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

// ---- online room relay (Durable Object) with an in-memory hibernation state and fake sockets ----
const fakeRelay = () => {
  const socks = [], store = new Map();
  const state = { storage: { get: async k => store.get(k), put: async (k, v) => { store.set(k, v); } },
    acceptWebSocket(ws, tags) { ws.tags = tags; socks.push(ws); }, getWebSockets(tag) { return socks.filter(w => !w.closed && w.tags.includes(tag)); } };
  const sock = () => { const w = { got: [], att: null, closed: 0, send(m) { this.got.push(m === "pong" ? m : JSON.parse(m)); }, close(c) { this.closed = c || 1; }, serializeAttachment(a) { this.att = a; }, deserializeAttachment() { return this.att; } }; return w; };
  return { R: new _test.Relay(state), sock, store };
};
test("relay: guests reach the host and back, host reload with the same key, intruder host refused", async () => {
  const { R, sock } = fakeRelay();
  const g1 = sock(); assert.equal(await R.accept(g1, "g", "fz-ABCDEF-g1"), ""); assert.deepEqual(g1.got.pop(), { h: 0 });
  const h = sock(); assert.equal(await R.accept(h, "h", null, "hostkey123"), "");
  assert.deepEqual(h.got.shift(), { g: ["fz-ABCDEF-g1"] }); assert.deepEqual(g1.got.pop(), { h: 1 });
  const g2 = sock(); await R.accept(g2, "g", "g2-id"); assert.deepEqual(g2.got.pop(), { h: 1 }); assert.deepEqual(h.got.pop(), { f: "g2-id", o: 1 });
  await R.webSocketMessage(g1, JSON.stringify({ d: { t: "p", patch: { n: "x" } } })); assert.deepEqual(h.got.pop(), { f: "fz-ABCDEF-g1", d: { t: "p", patch: { n: "x" } } });
  await R.webSocketMessage(h, JSON.stringify({ to: "*", d: { t: "all" } })); assert.deepEqual(g1.got.pop(), { d: { t: "all" } }); assert.deepEqual(g2.got.pop(), { d: { t: "all" } });
  await R.webSocketMessage(h, JSON.stringify({ to: "g2-id", d: 7 })); assert.deepEqual(g2.got.pop(), { d: 7 }); assert.equal(g1.got.length, 0);
  await R.webSocketMessage(g1, "ping"); assert.equal(g1.got.pop(), "pong");
  await R.webSocketMessage(g1, "x".repeat(70000)); await R.webSocketMessage(g1, "{bad"); assert.equal(h.got.length, 0);   // oversized / broken frames are dropped
  const bad = sock(); assert.equal(await R.accept(bad, "h", null, "otherkey999"), "taken");                                 // someone else can't take the room
  const h2 = sock(); assert.equal(await R.accept(h2, "h", null, "hostkey123"), ""); assert.equal(h.closed, 4001);            // the host reloading replaces its old socket
  assert.deepEqual(h2.got.shift(), { g: ["fz-ABCDEF-g1", "g2-id"] });
  await R.webSocketMessage(h, JSON.stringify({ to: "*", d: "stale" })); assert.ok(!g1.got.some(m => m.d === "stale"));      // the replaced host socket is muted
  await R.webSocketMessage(h2, JSON.stringify({ to: "g2-id", x: 1 })); assert.equal(g2.closed, 4000);                         // host drops (kicks) a guest
  g1.closed = 1; await R.webSocketClose(g1, 1000); assert.deepEqual(h2.got.pop(), { f: "fz-ABCDEF-g1", x: 1 });              // guest leaves: the host hears it
  const g3 = sock(); await R.accept(g3, "g", "g3x"); h2.closed = 1; await R.webSocketClose(h2, 1006); assert.deepEqual(g3.got.pop(), { h: 0 });   // host gone: guests hear it
  assert.equal(await R.accept(sock(), "g", "bad id!"), "bad_id"); assert.equal(await R.accept(sock(), "h", null, "short"), "bad_key");
});
test("relay: a guest reconnecting with the same id replaces its old socket; the route checks origin, code and upgrade", async () => {
  const { R, sock } = fakeRelay();
  const h = sock(); await R.accept(h, "h", null, "hostkey123"); h.got.length = 0;
  const a = sock(); await R.accept(a, "g", "same"); const b = sock(); await R.accept(b, "g", "same");
  assert.equal(a.closed, 4001); a.closed = 1; await R.webSocketClose(a, 4001); assert.ok(!h.got.some(m => m.x), "the host is not told the player left when it is the same player coming back");
  const env = { ALLOWED_ORIGIN: "https://aliiiahh.github.io", RELAY: { idFromName: n => n, get: n => ({ fetch: async () => new Response("to-" + n) }) } };
  const rq = (u, h) => worker.fetch(new Request(u, { headers: h || {} }), env);
  assert.equal((await rq("https://w.test/relay/ABCDEF", { upgrade: "websocket", origin: "https://evil.example" })).status, 403);
  assert.equal((await rq("https://w.test/relay/ABCDEF")).status, 426);
  assert.equal((await rq("https://w.test/relay/ABCDE0", { upgrade: "websocket" })).status, 404);
  assert.equal(await (await rq("https://w.test/relay/abcdef?r=g&id=x", { upgrade: "websocket", origin: "https://aliiiahh.github.io" })).text(), "to-ABCDEF");
  assert.equal((await worker.fetch(new Request("https://w.test/relay/ABCDEF", { headers: { upgrade: "websocket" } }), {})).status, 503);
});

// ---- developer announcements (Durable Object "Say") ----
const fakeSay = () => {
  const socks = [], store = new Map();
  const state = { storage: { get: async k => store.get(k), put: async (k, v) => { store.set(k, v); } }, acceptWebSocket(ws) { socks.push(ws); }, getWebSockets() { return socks.filter(w => !w.closed); } };
  const sock = () => ({ got: [], closed: 0, send(m) { this.got.push(m === "pong" ? m : JSON.parse(m)); }, close(c) { this.closed = c || 1; } });
  return { S: new _test.Say(state), state, sock, socks, store };
};
test("announcements: a valid token reaches every open game at once; wrong token, empty text, no binding and bad origin are refused", async () => {
  const { S, state, sock } = fakeSay();
  const a = sock(), b = sock(), dead = sock(); state.acceptWebSocket(a); state.acceptWebSocket(b); state.acceptWebSocket(dead); dead.closed = 1;
  const TOKEN = "test-token-for-announcements", env = { SAY_HASH: await _test.sha256hex(TOKEN), SAY: { idFromName: n => n, get: () => ({ fetch: (u, o) => S.fetch(new Request(u, o)) }) } };
  const GH = "https://aliiiahh.github.io";
  const say = (body, ip, origin) => worker.fetch(new Request("https://w.test/live/say", { method: "POST", headers: { origin: origin || GH, "content-type": "text/plain", "x-forwarded-for": ip }, body: JSON.stringify(body) }), env);
  let r = await say({ k: TOKEN, m: "  هلا   والله <b>بالكل</b>  ", n: "Ali", fx: 9, id: "abc12345" }, "31.0.0.1"), j = await r.json();
  assert.equal(r.status, 200); assert.equal(j.ok, true); assert.equal(j.sent, 2); assert.equal(r.headers.get("access-control-allow-origin"), GH);
  const got = a.got.pop().say; assert.deepEqual(b.got.pop().say, got); assert.equal(dead.got.length, 0);
  assert.equal(got.m, "هلا والله b بالكل /b"); assert.equal(got.n, "Ali"); assert.equal(got.fx, 3); assert.equal(got.id, "abc12345"); assert.ok(got.t > 0);   // markup is defused, whitespace folded, fx clamped
  assert.equal((await say({ k: "wrong", m: "hi" }, "31.0.0.2")).status, 401);
  assert.equal((await say({ m: "hi" }, "31.0.0.3")).status, 401);
  assert.equal((await say({ k: TOKEN, m: "   " }, "31.0.0.4")).status, 400);
  assert.equal((await say({ k: TOKEN, m: "x".repeat(400) }, "31.0.0.5")).status, 200); assert.equal(a.got.pop().say.m.length, 140);
  assert.equal((await say({ k: TOKEN, m: "hi" }, "31.0.0.6", "https://evil.example")).status, 403);
  assert.equal((await worker.fetch(new Request("https://w.test/live/say", { method: "POST", headers: { "x-forwarded-for": "31.0.0.7" }, body: JSON.stringify({ k: TOKEN, m: "hi" }) }), {})).status, 503);
  for (let i = 0; i < 12; i++) await say({ k: TOKEN, m: "spam " + i }, "31.0.0.8");
  assert.equal((await say({ k: TOKEN, m: "one too many" }, "31.0.0.8")).status, 429);
  await S.webSocketMessage(a, "ping"); assert.equal(a.got.pop(), "pong");
  assert.notEqual(_test.SAY_HASH, env.SAY_HASH); assert.match(_test.SAY_HASH, /^[0-9a-f]{64}$/);
});
test("announcements: a game that connects shortly after still gets the latest line; the socket route checks origin and upgrade", async () => {
  const { S, store } = fakeSay();
  store.set("last", { id: "x1", m: "مرحبا", n: "Dev", fx: 0, t: Date.now() - 1000 });
  assert.deepEqual((await S.latest()).m, "مرحبا");
  const old = fakeSay(); old.store.set("last", { id: "x2", m: "قديم", n: "Dev", fx: 0, t: Date.now() - 60000 }); assert.equal(await old.S.latest(), null);
  const env = { ALLOWED_ORIGIN: "https://aliiiahh.github.io", SAY: { idFromName: n => n, get: n => ({ fetch: async () => new Response("say-" + n) }) } };
  const rq = (u, h) => worker.fetch(new Request(u, { headers: h || {} }), env);
  assert.equal((await rq("https://w.test/live/ws", { upgrade: "websocket", origin: "https://evil.example" })).status, 403);
  assert.equal((await rq("https://w.test/live/ws")).status, 426);
  assert.equal(await (await rq("https://w.test/live/ws", { upgrade: "websocket", origin: "https://aliiiahh.github.io" })).text(), "say-all");
  assert.equal((await worker.fetch(new Request("https://w.test/live/ws", { headers: { upgrade: "websocket" } }), {})).status, 503);
});

/* ===== the plan as acting steps for the 3D film ===== */
const film = { mode: "steps", room: "f1", sc: { t: "السيارة غرزت في الرمل", s: "في البر" }, cast: ["pickup", "man", "nonsense"], items: [{ n: "حبل" }], text: "اربط السيارة بالعمود واسحبها" };
test("steps: the film's prompt carries the plan, the set and the fixed vocabulary; the answer is cleaned", async () => {
  calls.length = 0;
  reply = () => ok({ steps: [{ do: "attach", a: "Pickup", b: "pole", rel: "to", cap: "اربط السيارة بالعمود" }, { do: "tow", a: "pickup", cap: "واسحبها", say: "<b>x</b>", n: 99, col: "red" }, { do: "nuke", a: "pickup" }], things: [{ n: "pickup", parts: [] }], verdict: "logical" });
  const r = await post(film, "31.1.1.1"), b = await j(r); assert.equal(r.status, 200, JSON.stringify(b));
  assert.deepEqual(b.data, { steps: [{ do: "tie", a: "pickup", b: "pole", rel: "beside", cap: "اربط السيارة بالعمود" }, { do: "tow", a: "pickup", n: 9, cap: "واسحبها" }] });
  const sent = JSON.parse(calls[0].opt.body); assert.match(sent.messages[1].content, /On the set \(kind:state\): pickup man\./); assert.match(sent.messages[1].content, /اربط السيارة بالعمود واسحبها/); assert.match(sent.messages[0].content, /EXACTLY what is written/);
  assert.equal((await j(await post(film, "31.1.1.1"))).cached, true); assert.equal(calls.length, 1);
  assert.equal((await post({ mode: "steps", sc: { t: "x" }, text: "" }, "31.1.1.2")).status, 400);
});
test("steps: the film's prompt asks for common sense about tools, and pumping is a deed of its own", () => {
  const r = _test.stepsRequest(film); assert.match(r.system, /COMMON SENSE/); assert.match(r.system, /inflate/); assert.match(r.prompt, /منفاخ/);
  const q = { steps: [{ do: "pump up", a: "tire", with: "منفاخ" }, { do: "jack", a: "suv", with: "جاك" }, { do: "tighten", a: "tire", with: "مفتاح ربط" }] };
  assert.equal(_test.validSteps(q, { text: "نفخت الكفر" }), null); assert.deepEqual(q.steps.map(s => s.do), ["inflate", "lift", "repair"]);
});
test("steps: only words he wrote are captions, made-up things are drawn within bounds, nothing usable is refused", () => {
  const d = { steps: [{ do: "put", a: "skateboard", b: "ac", rel: "over", cap: "كلام ما قاله" }, { do: "become", a: "ac" }, { do: "say", cap: "احط بطريق" }], things: [{ n: "skateboard", parts: [{ g: "blob", s: [99, 1, 1], p: [0, -5, 0], c: "blue" }, { g: "ball", s: [1, 1], p: [0, 0, 0] }] }, { n: "ghost", parts: [{ g: "box", s: [1, 1, 1], p: [0, 0, 0] }] }] };
  assert.equal(_test.validSteps(d, { text: "احط بطريق فوق المكيف" }), null);
  assert.deepEqual(d, { steps: [{ do: "put", a: "skateboard", b: "ac", rel: "on" }, { do: "say", cap: "احط بطريق", say: "احط بطريق" }], things: [{ n: "skateboard", parts: [{ g: "box", s: [5, 1, 1], p: [0, 0, 0], c: "#b9b2a4" }] }] });
  assert.equal(_test.validSteps({ steps: [{ do: "nuke" }] }, { text: "x" }), "no usable step"); assert.equal(_test.validSteps({}, { text: "x" }), "no steps");
  for (const e of _test.EX_STEPS) { const c = JSON.parse(JSON.stringify(e[4])); assert.equal(_test.validSteps(c, { text: e[3] }), null); assert.deepEqual(c, e[4], e[3]); }
  // a lifebuoy is a ring, by any name; to replace is to swap
  const q = { steps: [{ do: "replace", a: "tire", b: "lifebuoy" }], things: [{ n: "lifebuoy", parts: [{ g: "torus", s: [1, .4, 1], p: [0, 0, 0], c: "#d99a55" }] }] };
  assert.equal(_test.validSteps(q, { text: "بدلت الكفر بعوامة" }), null); assert.equal(q.steps[0].do, "swap"); assert.equal(q.things[0].parts[0].g, "ring");
});

test("steps: the film has its own models, so the judge's tokens a minute are never spent on it; alone, the judge's model helps out", async () => {
  _test.deadModels.clear(); const used = [], was = reply; reply = () => { used.push(JSON.parse(calls[calls.length - 1].opt.body).model); return new Response(JSON.stringify({ error: { type: "tokens", message: "Rate limit reached" } }), { status: 429 }); };
  await post(Object.assign({}, film, { room: "abc234", text: "اربط السيارة بالنخلة" }), "31.1.2.1"); assert.deepEqual(used, ["openai/gpt-oss-120b", "openai/gpt-oss-20b"]);
  used.length = 0; await post(Object.assign({}, film, { room: "solo", text: "اربط السيارة بالجدار" }), "31.1.2.2"); assert.deepEqual(used, ["openai/gpt-oss-120b", "openai/gpt-oss-20b", _test.DEFAULT_MODEL]);
  reply = was;
});
