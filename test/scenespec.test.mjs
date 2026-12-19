import test from "node:test"; import assert from "node:assert/strict"; import fs from "node:fs"; import vm from "node:vm";
import { _test as W } from "../worker/ai-worker.mjs";
const ss = new vm.Script(fs.readFileSync(new URL("../scenespec.js", import.meta.url), "utf8") + "\n;SSPEC");
const SSPEC = ss.runInNewContext({});
test("scene vocabulary: the 3D composer (scenespec.js) and the Worker validator accept exactly the same kinds/states/effects", () => {
  const J = JSON.stringify; assert.equal(J(SSPEC.T), J(W.SS_T)); assert.equal(J(SSPEC.S), J(W.SS_S)); assert.equal(J(SSPEC.FX), J(W.SS_FX));
});
test("scene validator: literal actors required, terrain alone / unknown kinds / bad custom parts are rejected with a reason", () => {
  const ok = { actors: [{ t: "terrain", k: "sand", st: "dunes" }, { t: "vehicle", k: "pickup", st: "stuck", x: 0, z: 0.4, fx: ["dust"] }] };
  assert.equal(W.sceneIssue(ok), null); assert.ok(SSPEC.clean(ok));
  assert.match(W.sceneIssue(undefined), /scene\.actors missing/);
  assert.match(W.sceneIssue({ actors: [{ t: "terrain", k: "sand" }] }), /not only terrain/);
  assert.match(W.sceneIssue({ actors: [{ t: "vehicle", k: "hovercraft" }] }), /pickup\|sedan/);
  assert.match(W.sceneIssue({ actors: [{ t: "custom", parts: [] }] }), /parts/);
  assert.equal(W.sceneIssue({ actors: [{ t: "custom", name: "x", parts: [{ s: [1, 1, 1], p: [0, 0, 0], c: "#ff0000" }] }] }), null);
  assert.equal(SSPEC.clean({ actors: [{ t: "vehicle", k: "hovercraft" }] }), null);
  const c = SSPEC.clean({ actors: [{ t: "person", k: "boy", st: "cry", x: 99, z: -99, s: 9 }] }); assert.ok(c.actors[0].x === 4.5 && c.actors[0].z === -2.2 && c.actors[0].s === 1.8);
});
