// Run: node --test test/plan-quality.test.mjs
// Plan = judge contract: {verdict, comment, understanding}; one system prompt per case, diag.chain, emoji ban, empty plan.
import test from "node:test"; import assert from "node:assert"; import { createRequire } from "node:module";
const { planFx } = createRequire(import.meta.url)("./fixtures.cjs");
import worker from "../worker/ai-worker.mjs";

const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
const ENV = { GROQ_API_KEY: "TEST_KEY_NOT_REAL" }; let n = 0;
const post = b => worker.fetch(new Request("https://w.test/", { method: "POST", headers: { "x-forwarded-for": "77.7." + (++n >> 8) + "." + (n & 255) }, body: JSON.stringify(b) }), ENV);
const j = async r => JSON.parse(await r.text());
const base = { mode: "plan", sc: { t: "الدلة انكبت على السجادة" }, items: [{ id: "tape", n: "شريط لاصق" }], outcome: "saved", ids: ["tape", "bulb", "fan"], place: "مجلس" };
const mk = f => { const d = planFx(); f && f(d); return d; };
const req = o => Object.assign({}, base, { room: "pq" + (++n) }, o);

test("written vs empty plans use two different system prompts", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.comment = "دخل بدون خطة واعتمد على الشريط اللاصق!"; }));
  await post(req({ text: "", empty_plan: true, sc: { t: "كارثة فاضية 1" } }));
  const e = JSON.parse(calls[0].opt.body).messages[0].content;
  calls.length = 0; reply = () => ok(mk());
  await post(req({ text: "الصق الدلة بالشريط", sc: { t: "كارثة مكتوبة 1" } }));
  const w = JSON.parse(calls[0].opt.body).messages[0].content;
  assert.match(e, /NO plan/); assert.ok(!/NO plan/.test(w)); assert.notStrictEqual(e, w);
});
test("success carries diag: chain, source, echo of what was sent", async () => {
  calls.length = 0; reply = () => ok(mk());
  const b = await j(await post(req({ text: "الصق الدلة بالشريط", sc: { t: "كارثة تشخيص 1" } })));
  assert.ok(b.ok && b.diag, JSON.stringify(b));
  assert.equal(b.diag.attempts, 1); assert.equal(b.diag.src, "groq"); assert.deepEqual(b.diag.rejected, []); assert.equal(b.diag.chain[0].r, "ok"); assert.ok(b.diag.chain[0].ms >= 0);
  assert.equal(b.diag.sent.place, "مجلس"); assert.equal(b.diag.sent.empty_plan, false); assert.deepEqual(b.diag.sent.items, ["tape"]); assert.equal(b.diag.sent.ids, 3);
  assert.equal(b.data.understanding, "يلصق الفيوز المفصول بالشريط");
});
test("rejection: reason + category in diag, 502 providers_failed, no second call", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.comment = "الشريط → الحل"; }));
  const r = await post(req({ text: "الصق", sc: { t: "كارثة رفض 1" } })), b = await j(r);
  assert.equal(r.status, 502); assert.equal(b.error, "providers_failed"); assert.equal(calls.length, 1);
  assert.equal(b.diag.src, "local"); assert.equal(b.diag.rejected.length, 1); assert.match(b.diag.rejected[0], /arrow/); assert.deepEqual(b.diag.cats, ["quality"]);
});
test("emoji inside the comment is rejected", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.comment = "لزّقها بالشريط اللاصق ونجت العزيمة 😂"; }));
  assert.match((await j(await post(req({ text: "الصق", sc: { t: "كارثة إيموجي 1" } })))).detail, /emoji/);
});
test("empty plan: verdict is forced to empty_plan whatever the model says", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.verdict = "logical"; d.comment = "ارتجل بالشريط اللاصق وطلع بطل!"; }));
  const r = await post(req({ text: "", empty_plan: true, sc: { t: "كارثة ارتجال 1" } })), b = await j(r); assert.equal(r.status, 200, JSON.stringify(b)); assert.equal(b.data.verdict, "empty_plan");
});
