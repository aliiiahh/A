// Run: node --test test/
const test = require("node:test"), assert = require("node:assert");
const { sceneFx, planFx } = require("./fixtures.cjs");
process.env.GROQ_API_KEY = "TEST_KEY_NOT_REAL";
const calls = []; let reply;
global.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => ({ ok: true, status: 200, json: async () => ({ choices: [{ message: { content: JSON.stringify(o) } }] }) });
const { handler, _test } = require("../netlify/functions/ai.js");
const post = (b, ip) => handler({ httpMethod: "POST", headers: { "x-nf-client-connection-ip": ip || "1.1.1.1" }, body: JSON.stringify(b) });
const plan = { mode: "plan", room: "p1ab", sc: { t: "x" }, items: [{ id: "tape", n: "شريط" }], text: "الصق", outcome: "saved", ids: ["tape", "bulb"] };

test("rejects non-POST and missing key", async () => {
  assert.equal((await handler({ httpMethod: "PUT" })).statusCode, 405);
  delete process.env.GROQ_API_KEY; assert.equal((await post(plan)).statusCode, 503); process.env.GROQ_API_KEY = "TEST_KEY_NOT_REAL";
});
test("key only in the Authorization Bearer header, never URL/body; plan is cached", async () => {
  reply = () => ok(planFx());
  const r1 = await post(plan, "2.2.2.2"), r2 = await post(plan, "2.2.2.2");
  assert.equal(r1.statusCode, 200); assert.equal(JSON.parse(r2.body).cached, true); assert.equal(calls.length, 1);
  assert.equal(calls[0].opt.headers["Authorization"], "Bearer TEST_KEY_NOT_REAL"); assert.equal(calls[0].url, "https://api.groq.com/openai/v1/chat/completions");
  assert.ok(!calls[0].url.includes("TEST_KEY")); assert.ok(!calls[0].opt.body.includes("TEST_KEY")); assert.ok(!JSON.stringify(r1).includes("TEST_KEY"));
});
test("403 upstream = one call, no retry", async () => {
  calls.length = 0; reply = () => ({ ok: false, status: 403 });
  const r = await post(Object.assign({}, plan, { text: "other" }), "3.3.3.3");
  assert.equal(calls.length, 1); assert.equal(r.statusCode, 502);
});
test("bad input handling", async () => {
  assert.equal((await post({ mode: "x" })).statusCode, 400);
  assert.equal((await post({ mode: "plan", ids: [] })).statusCode, 400);
  assert.equal((await handler({ httpMethod: "POST", headers: {}, body: "{" })).statusCode, 400);
  assert.equal((await handler({ httpMethod: "POST", headers: {}, body: "x".repeat(7000) })).statusCode, 413);
});
test("rate limits: per IP/min and per room/min", async () => {
  reply = () => ok(sceneFx("عنوان طويل للكارثة"));
  let last; for (let i = 0; i < 41; i++) last = await post({ mode: "scene", room: "r" + (i % 30), ids: ["tape"], recent: [] }, "9.9.9.9");
  assert.equal(last.statusCode, 429);
  for (let i = 0; i < 15; i++) last = await post({ mode: "scene", room: "same", ids: ["tape"], recent: [] }, "8.8.8." + i);
  assert.equal(last.statusCode, 429);
});

test("netlify function: same contract, marks its source", async () => {
  reply = () => ok(sceneFx("عنوان طويل للكارثة"));
  const r = await post({ mode: "disaster", room: "nf1", ids: ["tape"], recent: [] }, "10.1.1.1"); assert.equal(r.statusCode, 200);
  const bad = await post({ mode: "zzz", room: "nf1", ids: ["tape"] }, "10.1.1.2"), b = JSON.parse(bad.body);
  assert.equal(bad.statusCode, 400); assert.equal(b.src, "netlify-function"); assert.equal(bad.headers["X-Faz3ah-Source"], "netlify-function"); assert.match(b.detail, /plan\|scene/);
});
