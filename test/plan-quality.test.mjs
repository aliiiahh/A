// Run: node --test test/plan-quality.test.mjs
// plan contract: separate prompts, diagnostics (diag), softer shape filters, emoji ban, loose prop-name matching.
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
  calls.length = 0; reply = () => ok(mk(d => { d.summary_ar = "دخل بدون خطة واعتمد على الشريط اللاصق!"; }));
  await post(req({ text: "", empty_plan: true, sc: { t: "كارثة فاضية 1" } }));
  const e = JSON.parse(calls[0].opt.body).messages[0].content;
  calls.length = 0; reply = () => ok(mk());
  await post(req({ text: "الصق الدلة بالشريط", sc: { t: "كارثة مكتوبة 1" } }));
  const w = JSON.parse(calls[0].opt.body).messages[0].content;
  assert.match(e, /NO plan/); assert.ok(!/3 to 4 short physical beats/.test(e));
  assert.match(w, /3 to 4 short physical beats/); assert.ok(!/NO plan/.test(w));
  assert.notStrictEqual(e, w);
});
test("success carries diag: attempts, source, echo of what was sent", async () => {
  calls.length = 0; reply = () => ok(mk());
  const b = await j(await post(req({ text: "الصق الدلة بالشريط", sc: { t: "كارثة تشخيص 1" } })));
  assert.ok(b.ok && b.diag, JSON.stringify(b));
  assert.equal(b.diag.attempts, 1); assert.equal(b.diag.src, "groq"); assert.deepEqual(b.diag.rejected, []);
  assert.equal(b.diag.sent.place, "مجلس"); assert.equal(b.diag.sent.empty_plan, false); assert.deepEqual(b.diag.sent.items, ["tape"]); assert.equal(b.diag.sent.ids, 3);
});
test("rejection: both reasons + 2 attempts in diag, 502 bad_upstream", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.summary_ar = "الشريط → الحل"; }));
  const r = await post(req({ text: "الصق", sc: { t: "كارثة رفض 1" } })), b = await j(r);
  assert.equal(r.status, 502); assert.equal(b.error, "bad_upstream"); assert.equal(calls.length, 2);
  assert.equal(b.diag.attempts, 2); assert.equal(b.diag.src, "rejected"); assert.equal(b.diag.rejected.length, 2); assert.match(b.diag.rejected[0], /arrow/);
  assert.match(JSON.parse(calls[1].opt.body).messages[1].content, /reject_reason: /);
});
test("emoji inside the text is rejected", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.summary_ar = "لزّقها بالشريط اللاصق ونجت العزيمة 😂"; }));
  const b = await j(await post(req({ text: "الصق", sc: { t: "كارثة إيموجي 1" } })));
  assert.match(b.detail, /emoji/);
});
test("empty plan: soft wording of the tease is accepted (بلا خطه / ارتجال)", async () => {
  calls.length = 0; reply = () => ok(mk(d => { d.summary_ar = "ارتجل بالشريط اللاصق وطلع بطل!"; }));
  const r = await post(req({ text: "", empty_plan: true, sc: { t: "كارثة ارتجال 1" } })); assert.equal(r.status, 200, JSON.stringify(await j(r)));
});
test("an extra prop spelled differently from the player's text (same 3-letter root) is not rejected", async () => {
  calls.length = 0;
  reply = () => ok(mk(d => { d.props.push({ id: "n1", label: "مكنسه", icon: "fan" }); d.timeline.unshift({ type: "enter", prop: "n1", x: 300, y: 330, fx: -90, fy: 330, dur: 0.4 }); d.timeline.splice(d.timeline.length - 1, 0, { type: "move_to", prop: "n1", x: 400, y: 300, dur: 0.4 }); }));
  const r = await post(req({ text: "اضرب الدلة بالمكنسة والصق", sc: { t: "كارثة مكنسة 1" } })); assert.equal(r.status, 200, JSON.stringify(await j(r)));
});
