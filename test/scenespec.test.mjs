import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
const ss = new vm.Script(fs.readFileSync(new URL("../scenespec.js", import.meta.url), "utf8") + "\n;SSPEC");
const SSPEC = ss.runInNewContext({});
test("scene spec: clean() clamps and rejects unknown kinds", () => {
  const ok = { actors: [{ t: "terrain", k: "sand", st: "dunes" }, { t: "vehicle", k: "pickup", st: "stuck", x: 0, z: 0.4, fx: ["dust"] }] };
  assert.ok(SSPEC.clean(ok)); assert.equal(SSPEC.clean({ actors: [{ t: "vehicle", k: "hovercraft" }] }), null);
  const c = SSPEC.clean({ actors: [{ t: "person", k: "boy", st: "cry", x: 99, z: -99, s: 9 }] }); assert.ok(c.actors[0].x === 4.5 && c.actors[0].z === -2.2 && c.actors[0].s === 1.8);
});
import { createRequire } from "node:module";
test("local templates: deterministic, always a valid spec with terrain first and at least one person, 25+ rules, keyword -> literal disaster", () => {
  assert.ok(SSPEC.RULES.length >= 25);
  const f = (t, env) => SSPEC.forScenario({ t, s: "", env }), names = sp => sp.actors.map(a => a.t + ":" + a.k + ":" + (a.st || ""));
  assert.deepEqual(f("السيارة غرزت في الرمل", 6), f("السيارة غرزت في الرمل", 6));
  assert.ok(names(f("السيارة غرزت في الرمل", 6)).includes("vehicle:pickup:stuck")); assert.equal(f("السيارة غرزت في الرمل", 6).actors[0].k, "sand");
  assert.ok(names(f("الولد ضاع في المول", 4)).includes("person:boy:cry"));
  assert.ok(names(f("المكيف يقطر على الضيوف", 2)).includes("prop:ac:leaking"));
  assert.ok(!names(f("المكيف يقطر على الضيوف", 2)).some(n => /^animal/.test(n)), "'يقطر' is not a cat");
  for (const env of [0, 1, 2, 3, 4, 5, 6, 7, undefined]) { const sp = f("شي غريب ما له كلمة", env); assert.ok(sp && sp.actors.length >= 3 && sp.actors[0].t === "terrain" && sp.actors.some(a => a.t === "person")); }
  const SC = createRequire(import.meta.url)("../scenarios.js");
  for (let i = 0; i < 5000; i += 7) { const sp = SSPEC.forScenario(SC.get(i, ["tape"])); assert.ok(sp && sp.actors.length >= 2 && sp.actors.length <= 8, "scenario " + i); }
});
