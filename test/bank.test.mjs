// Run: node --test test/bank.test.mjs
// Bank of 200 Saudi examples, deterministic few-shot picking, strict quality gate, provider chain/502 flow, bank fallback, region parity.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { createRequire } from "node:module"; const { sceneFx, planFx } = createRequire(import.meta.url)("./fixtures.cjs");
import worker, { _test as T } from "../worker/ai-worker.mjs";
import * as bank from "../worker/few-shot-bank.mjs";

const IDS = "tape,ruler,umb,bat,fan,sock,water,rope,shoe,ice,papers,tissue,fish,yarn,phone,shirt,bone,nokia,karak,mobo,date,camel,mask,rice,shmagh,cd,remote,brick,gum,lens,teddy,drum,pan,brush,cactus,honey,wand,balloon,coin,magnet,alarm,glove,onion,plunger,flag,book,lantern,pad,egg,mirror,ladder,horn,rocket,cat,dog,fire,hammer,banana,pizza,ball,granny,mom,cup,chair,bulb,cop,drop".split(",");
const calls = []; let reply;
globalThis.fetch = async (url, opt) => { calls.push({ url, opt }); return reply(); };
const ok = o => new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(o) } }] }));
const ENV = { GROQ_API_KEY: "TEST_KEY_NOT_REAL" };
let ipn = 0;
const post = b => worker.fetch(new Request("https://w.test/", { method: "POST", headers: { "x-forwarded-for": "77.7." + (++ipn >> 8) + "." + (ipn & 255) }, body: JSON.stringify(b) }), ENV);
const j = async r => JSON.parse(await r.text());
const plan = (o) => Object.assign({ mode: "plan", room: "bk" + ipn, sc: { t: "الدلة انكبت على السجادة" }, items: [{ id: "tape", n: "شريط لاصق" }], text: "لزقتها وسحبتها", outcome: "saved", ids: ["tape", "bulb", "fan"] }, o);

test("bank: 200 examples, 100 scene + 100 plan, spread over the 8 places", () => {
  assert.equal(bank.BANK_SC.length, 100); assert.equal(bank.BANK_PL.length, 100);
  assert.deepEqual(bank.PLACES, ["مجلس", "شارع", "مكتب", "حفلة", "مول", "ورشة", "كشتة", "مطبخ"]);
  for (const rows of [bank.BANK_SC, bank.BANK_PL]) {
    const c = new Array(8).fill(0); rows.forEach(r => c[r[0]]++);
    assert.ok(c.every(n => n === 12 || n === 13), "even spread " + c);
    assert.equal(new Set(rows.map(r => r[1] + "|" + (r[3] || ""))).size, rows.length, "no duplicate examples");
  }
  assert.equal(new Set(bank.BANK_SC.map(r => r[1])).size, 100, "scene titles unique");
});
test("bank: every scene example passes the same gate the model reply must pass", () => {
  for (const r of bank.BANK_SC) {
    const sc = bank.bankScene({ ids: IDS, room: r[0], recent: bank.BANK_SC.filter(x => x !== r).map(x => x[1]), seed: "t" });
    assert.equal(sc.t, r[1]);
    assert.equal(T.validScene(sc, IDS, r[0]), null, r[1]);
  }
});
test("bank: every plan example is clean Saudi text (no arrows/banned phrases/dangling endings) and names its items", () => {
  for (const r of bank.BANK_PL) {
    assert.equal(T.textIssues([r[5], r[6], r[7]].filter(Boolean), bank.PLACES[r[0]]), null, r[1]);
    assert.ok(["saved", "chaotic_fail", "backfire", "absurd_win"].includes(r[4]), r[1]);
    assert.ok(r[5].length >= 10 && r[5].length <= 70, "summary length " + r[1]);
  }
  const outs = new Set(bank.BANK_PL.map(r => r[4])); assert.equal(outs.size, 4);
});
test("pickFewShot: deterministic, close to room and ids, count respected", () => {
  const a = bank.pickFewShot({ mode: "scene", room: "مطبخ", ids: IDS, count: 4 }), b = bank.pickFewShot({ mode: "scene", room: "مطبخ", ids: IDS, count: 4 });
  assert.deepEqual(a, b); assert.equal(a.length, 4);
  const kitchen = new Set(bank.BANK_SC.filter(r => r[0] === 7).map(r => r[1]));
  assert.ok(a.every(x => kitchen.has(x.t)), "all picks from the requested place");
  const p = bank.pickFewShot({ mode: "plan", room: "مجلس", ids: ["tissue", "fan"], count: 3 });
  assert.equal(p.length, 3); assert.ok(p.some(x => x.items.some(n => /مناديل|مروحة/.test(n))), "item closeness");
  assert.notDeepEqual(bank.pickFewShot({ mode: "plan", room: "شارع", ids: ["rope"], count: 4 }), bank.pickFewShot({ mode: "plan", room: "مطبخ", ids: ["fan"], count: 4 }));
  assert.equal(bank.pickFewShot({ mode: "plan", room: "xx", ids: [], count: 20 }).length, 8);
});
test("gate: arrows, banned phrases, خيمة outside كشتة, repeats and cut-off lines are rejected", () => {
  const bad = [["الطلب جاهز → جيبك", /arrow/], ["الطلب جاهز -> جيبك", /arrow/], ["يرقص فوق السطح", /banned/], ["الطلب جاهز يا غالي", /banned/], ["المطر يرقص", /banned/],
    ["السماء صارت فطائر", /banned/], ["نصبنا الخيمة في المطبخ", /خيمة/], ["جبته وجبته وجبته تماماً", /repeated|3 times/], ["شوي شوي", /repeated/], ["مسحتها وقلت والله و", /dangling/], ["قلت له لا تكلمني بس", /dangling/]];
  for (const [t, re] of bad) assert.match(T.textIssues([t], "مطبخ") || "ok", re, t);
  assert.equal(T.textIssues(["نصبنا الخيمة في الكشتة"], "كشتة"), null);
  assert.equal(T.textIssues(["نصبنا الخيمة قبل المغرب في الصحرا"], "شارع"), null);
  assert.equal(T.textIssues(["الكهرب فصل والضيوف داخل", "مسحتها وقلت هذي بركة"], "مجلس"), null);
});
test("e2e gate: a rejected judge reply is not retried: 502 providers_failed with the reason, temperature in range", async () => {
  const bad = Object.assign(planFx(), { comment: "الطلب جاهز → جيبك" });
  calls.length = 0; reply = () => ok(bad);
  const r = await post(plan({ text: "e2e-a" })); const b = await j(r);
  assert.equal(r.status, 502); assert.equal(b.error, "providers_failed"); assert.match(b.detail, /arrow/); assert.equal(calls.length, 1);
  assert.ok(JSON.parse(calls[0].opt.body).temperature >= 0.4 && JSON.parse(calls[0].opt.body).temperature <= 0.55);
  calls.length = 0; reply = () => ok(planFx()); assert.equal((await post(plan({ text: "e2e-b" }))).status, 200);
});
test("gate (scene): title word count, thin situation, duplicate items, خيمة", () => {
  const f = o => T.validScene(Object.assign(sceneFx("الكهرب فصل وقت العزيمة"), o), ["tape"], -1);
  assert.equal(f({}), null);
  assert.match(f({ t: "كارثة" }), /bad title|3-7/); assert.match(f({ t: "كارثة المطبخ" }), /3-7 words/);
  assert.match(f({ t: "الكهرب فصل وقت العزيمة الكبيرة جداً على الكل عندنا" }), /bad title|3-7/);
  assert.match(f({ s: "المطبخ" }), /thin|bad/);
  assert.match(f({ ok: "جبت العيد → تمام الحمد" }), /arrow/);
  const it = sceneFx().items; assert.match(f({ items: [it[0], it[0], it[2], it[3]] }), /duplicate/);
  assert.match(f({ ok: "نصبنا خيمة بالمكتب والكل ضحك" }), /خيمة/);
});
test("outage: scene mode falls back to a valid bank scene; plan keeps the 502", async () => {
  T.pool.length = 0; calls.length = 0; reply = () => new Response("", { status: 503 });
  const r = await post({ mode: "scene", room: "bko1", ids: IDS, place: "مطبخ", recent: [] }); const b = await j(r);
  assert.equal(r.status, 200); assert.equal(b.fallback, "bank"); assert.equal(T.validScene(b.data, IDS, 7), null); assert.ok(bank.BANK_SC.some(x => x[1] === b.data.t));
  const p = await post(plan({ text: "outage" })); assert.equal(p.status, 502);
});
test("prompt: place + few-shot lines are injected, and the model default does not depend on GROQ_MODEL", async () => {
  T.pool.length = 0; calls.length = 0; reply = () => ok(sceneFx("الكهرب فصل وقت العزيمة"));
  await post({ mode: "scene", room: "bko2", ids: ["tape"], place: "كشتة", recent: [] });
  const sent = JSON.parse(calls[0].opt.body), u = sent.messages[1].content;
  assert.equal(sent.model, "qwen/qwen3.8-27b"); assert.match(u, /Place: كشتة/); assert.match(u, /Tone examples/);
  assert.ok(bank.BANK_SC.filter(x => x[0] === 6).some(x => u.includes(x[1])), "examples come from the same place");
  const pr = T.planRequest(plan({ items: [{ id: "tissue", n: "مناديل" }], sc: { t: "الدلة انكبت على السجادة" }, ids: ["tissue", "fan"] }));
  assert.match(pr.prompt, /Examples for OTHER/); assert.equal(pr.place, 0); assert.deepEqual(pr.itemNames, ["مناديل"]);
});
test("the judge is told what a right item does in this story, and only then", () => {
  const sc = { t: "الحذاء اختفى من عند الباب" }, it = { id: "tissue", n: "سمكة", d: "سمكة زرقاء" }, w = "تلهي القطة وترجع الحذاء";
  const on = T.planRequest(plan({ items: [{ ...it, w }], sc, ids: ["tissue"] })).prompt, off = T.planRequest(plan({ items: [it], sc, ids: ["tissue"] })).prompt;
  assert.ok(on.includes("[SOLVES IT HERE: " + w + "]")); assert.match(on, /NEVER illogical/);
  assert.ok(!/SOLVES IT HERE/.test(off)); assert.ok(off.includes("(سمكة زرقاء)"));
  assert.ok(!/SOLVES IT HERE =/.test(T.planRequest(plan({ items: [{ ...it, w }], sc, ids: ["tissue"], text: " ", empty_plan: true })).prompt), "no plan: nothing was guessed");
});
test("regions: bank is inlined in the worker, equals the module, and sync is a no-op", () => {
  const region = f => { const s = fs.readFileSync(new URL(f, import.meta.url), "utf8"); const a = s.indexOf("// ===== BANK START"), b = s.indexOf("// ===== BANK END ====="); return s.slice(a, b); };
  const w = region("../worker/ai-worker.mjs");
  assert.ok(w.length > 20000);
  const mod = fs.readFileSync(new URL("../worker/few-shot-bank.mjs", import.meta.url), "utf8");
  assert.ok(w.includes(mod.slice(mod.indexOf("const PLACES"), mod.indexOf("\nexport {"))), "inlined region == module body");
  assert.ok(!/^export /m.test(w));
  execFileSync(process.execPath, [new URL("../scripts/sync-bank.mjs", import.meta.url).pathname, "--check"], { stdio: "pipe" });
});
