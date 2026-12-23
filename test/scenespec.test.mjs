// SceneSpec v2 (real 3D): parser / repair / verified bank / worker contract
import test from "node:test"; import assert from "node:assert/strict"; import { createRequire } from "node:module";
const req = createRequire(import.meta.url);
globalThis.SCENES3D = req("../scenebank3d.js");
const SSPEC = req("../scenespec.js");
import { _test } from "../worker/ai-worker.mjs";

test("bank: all 100 base disasters have a verified 3D scene that parses with zero repairs and contains its own core", () => {
  const titles = Object.keys(SCENES3D); assert.ok(titles.length >= 100);
  for (const t of titles) {
    const r = SSPEC.parseLine(SCENES3D[t]); assert.ok(r && r.spec, t); const sp = r.spec; assert.deepEqual(r.fixes, [], t + " -> " + r.fixes.join(","));
    assert.ok(sp.core && sp.core.length, "core for " + t); assert.ok(SSPEC.covers(r.spec, sp.core), "core covered: " + t);
    assert.ok(r.spec.objects.some(o => SSPEC.FAMOF[o.k] === "person"), "someone reacts in " + t);
    for (const o of r.spec.objects) assert.ok(SSPEC.KINDS.includes(o.k), o.k);
  }
});

test("sides: one place, several scenes; the same one on every device, and it survives the trip to the guests", () => {
  const line = SSPEC.parseLine("majlis/door day clear | door 0,-1; shoe@empty 1,1 | shoe"); assert.equal(line.spec.side, "door"); assert.deepEqual(line.fixes, []);
  assert.ok(SSPEC.parseLine("majlis/moon day clear | shoe 1,1 | shoe").fixes.length, "an unknown side is reported");
  const shoe = SSPEC.forScenario({ t: "الحذاء اختفى من عند الباب", s: "" }); assert.equal(shoe.side, "door"); assert.equal(SSPEC.unpack(SSPEC.pack(shoe)).side, "door");
  const seen = {}; for (const t of Object.keys(SCENES3D)) { const a = SSPEC.forScenario({ t, s: "x" }), b = SSPEC.forScenario({ t, s: "x" }); assert.equal(a.side, b.side); assert.ok(!("sides" in a)); assert.equal(SSPEC.unpack(SSPEC.pack(a)).side, a.side); if (a.side) { assert.ok(SSPEC.SIDES[a.place].includes(a.side)); seen[a.place + "/" + a.side] = 1; } }
  assert.ok(Object.keys(seen).length >= 20, "most sides are used: " + Object.keys(seen).length);
  assert.equal(SSPEC.repair({ place: "street", side: "door", objects: [{ k: "cat" }] }, {}).spec.side, undefined, "a side belongs to its own place");
  assert.equal(SSPEC.sideFor({ place: "kitchen", focus: 0, objects: [{ k: "sink", st: "flooded" }] }, ""), "sink");
});

test("repair: never throws on garbage, maps loose words to real kinds/states, keeps coordinates in range", () => {
  const junk = [null, 1, "x", [], {}, { objects: 5 }, { objects: [null, 1, "a", { k: 7 }] }, { place: "moon", objects: [{ k: "spaceship", st: "warp", x: 1e9, z: -1e9, s: 99, fx: ["laser"] }] }];
  for (let i = 0; i < 400; i++) { const o = { place: ["desert", "x", 3][i % 3], objects: Array.from({ length: i % 12 }, (_, j) => ({ k: ["car", "white hilux", "فنجان", "zzz", "", "dog"][j % 6], st: ["sinking", "broke", "", "on fire", 3][j % 5], x: (i * 7 % 23) - 11, z: (j * 5 % 13) - 6, on: j - 1, to: j + 9 })) }; junk.push(o); }
  for (const j of junk) { let r; assert.doesNotThrow(() => { r = SSPEC.repair(j, { place: "street" }); }); if (r) for (const o of r.spec.objects) { assert.ok(SSPEC.KINDS.includes(o.k)); assert.ok(Math.abs(o.x) <= 4.5 && Math.abs(o.z) <= 3); } }
  const r = SSPEC.repair({ place: "desert", objects: [{ k: "white hilux", st: "sinking" }, { k: "فنجان", st: "fallen" }, { k: "man", st: "cry" }] }, {});
  assert.equal(r.spec.objects[0].k, "pickup"); assert.equal(r.spec.objects[0].st, "stuck"); assert.equal(r.spec.objects[1].k, "finjan");
  assert.ok(SSPEC.covers(r.spec, ["vehicle@stuck"])); assert.ok(!SSPEC.covers(r.spec, ["dallah@spill"]));
});

test("forScenario: deterministic, bank first, rules for unseen disasters, always someone reacting", () => {
  const f = (t, s) => SSPEC.forScenario({ t, s: s || "" });
  assert.deepEqual(f("السيارة غرزت في الرمل"), f("السيارة غرزت في الرمل"));
  const a = f("السيارة غرزت في الرمل"); assert.equal(a.src, "bank"); assert.ok(a.objects.some(o => o.k === "pickup" && o.st === "stuck"));
  const b = f("الدلة انكبت على السجادة"); assert.ok(b.objects.some(o => o.k === "dallah" && o.st === "spill"));
  for (const t of ["شي غريب ما له كلمة", "المكيف يقطر على الضيوف", "الولد ضاع في المول", "حريق في المطبخ"]) { const sp = f(t); assert.ok(sp && sp.objects.length >= 2 && sp.objects.some(o => SSPEC.FAMOF[o.k] === "person"), t); }
  assert.ok(f("المكيف يقطر على الضيوف").objects.some(o => o.k === "ac"));
  assert.ok(!f("المكيف يقطر على الضيوف").objects.some(o => SSPEC.FAMOF[o.k] === "animal"), "'يقطر' is not a cat");
  const SC = req("../scenarios.js");
  for (let i = 0; i < 5000; i += 7) { const sp = SSPEC.forScenario(SC.get(i, ["tape"])); assert.ok(sp && sp.objects.length >= 2 && sp.objects.length <= 12, "scenario " + i); }
  const n = SSPEC.unpack(SSPEC.pack(a)); assert.deepEqual(n.objects.map(o => o.k + o.st), a.objects.map(o => o.k + o.st));
});

test("worker scene3d: same vocabulary as the browser, strict validation, core is enforced", () => {
  const v = SSPEC.vocab(); for (const k of ["kinds", "obj", "person", "animal", "fx", "places"]) assert.equal(_test.S3[k], v[k], "vocab " + k + " in sync");
  const good = { place: "desert", time: "day", weather: "clear", focus: 0, objects: [{ k: "pickup", st: "stuck", x: 0, z: -0.2, fx: ["dust"] }, { k: "man", st: "sweat", x: -3, z: 1 }] };
  const rq = _test.scene3dRequest({ t: "السيارة غرزت في الرمل", s: "", place: "كشتة", core: ["vehicle@stuck"] });
  assert.ok(rq && /MUST contain/.test(rq.prompt) && rq.cacheKey.startsWith("s3|"));
  assert.equal(_test.validScene3d(JSON.parse(JSON.stringify(good)), rq), null);
  assert.match(_test.validScene3d({ ...good, objects: [{ k: "pickup", st: "idle", x: 0, z: 0 }, { k: "man", st: "sweat", x: -3, z: 1 }] }, rq), /core/);
  assert.ok(_test.validScene3d({ ...good, place: "moon" }, rq)); assert.ok(_test.validScene3d({ ...good, objects: [{ k: "hovercraft", st: "stuck", x: 0, z: 0 }] }, rq));
  assert.ok(_test.validScene3d({ ...good, objects: [{ k: "pickup", st: "stuck", x: 0, z: 0 }] }, rq), "needs someone reacting");
});
