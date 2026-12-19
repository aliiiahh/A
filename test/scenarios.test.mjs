// Run: node --test test/scenarios.test.mjs
// The 5,000-scenario local bank: size, uniqueness, quality gate, determinism, no repeats, generated file in sync.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const S = require("../scenarios.js"); const T = (await import("../worker/ai-worker.mjs"))._test;
const IDS = "tape,ruler,umb,bat,fan,sock,water,rope,shoe,ice,papers,tissue,fish,yarn,phone,shirt,bone,nokia,karak,mobo,date,camel,mask,rice,shmagh,cd,remote,brick,gum,lens,teddy,drum,pan,brush,cactus,honey,wand,balloon,coin,magnet,alarm,glove,onion,plunger,flag,book,lantern,pad,egg,mirror,ladder,horn,rocket,cat,dog,fire,hammer,banana,pizza,ball,granny,mom,cup,chair,bulb,cop,drop".split(",");
const ALL = Array.from({ length: S.count }, (_, i) => S.get(i, IDS));

test("5,000 scenarios over the 8 places, evenly, all unique (title+situation+success line)", () => {
  assert.equal(S.count, 5000); assert.equal(ALL.length, 5000);
  assert.equal(new Set(ALL.map(x => x.t + "|" + x.s + "|" + x.ok)).size, 5000);
  const c = new Array(8).fill(0); ALL.forEach(x => c[x.place]++);
  assert.ok(c.every(n => n >= 500 && n <= 750), "place spread " + c);
  assert.deepEqual(S.places, ["مجلس", "شارع", "مكتب", "حفلة", "مول", "ورشة", "كشتة", "مطبخ"]);
  assert.ok(new Set(ALL.map(x => x.s)).size > 70, "real variety in the situation line");
});
test("every scenario passes the same quality gate as a model reply: no arrows, no broken Arabic, lengths, 2-3 good items", () => {
  const why = {};
  for (const x of ALL) {
    const v = T.validScene(x, IDS, x.place); if (v) why[v] = (why[v] || 0) + 1;
    assert.ok(x.ok.length <= 70 && x.s.length <= 30 && x.t.length <= 45, "client limits " + x.id);
    assert.ok(!/[→←⇒]|->|=>/.test(JSON.stringify(x)), "arrow " + x.id);
    assert.ok(Number.isInteger(x.env) && x.env >= 0 && x.env < 8);
  }
  assert.deepEqual(why, {});
});
test("deterministic: same index = same scenario; next() never repeats inside a session and rotates the places", () => {
  assert.deepEqual(S.get(1234, IDS), S.get(1234, IDS)); assert.notDeepEqual(S.get(1, IDS), S.get(2, IDS));
  const used = new Set(), places = [], got = []; let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  for (let i = 0; i < 400; i++) { const o = S.next(used, places, IDS, rnd); assert.ok(!used.has(o.id)); used.add(o.id); places.push(o.place); got.push(o.place); }
  assert.equal(used.size, 400);
  const same = got.filter((p, i) => i && p === got[i - 1]).length; assert.ok(same < 400 * 0.2, "same place twice in a row: " + same);
  const small = new Set(Array.from({ length: 4999 }, (_, i) => i)); assert.equal(S.next(small, [], IDS).id, 4999);
  assert.equal(S.next(new Set(Array.from({ length: 5000 }, (_, i) => i)), [], IDS), null);
});
test("scenarios.js is small (no big JSON) and in sync with the generator", () => {
  const before = fs.readFileSync(new URL("../scenarios.js", import.meta.url), "utf8");
  assert.ok(before.length < 120000, "size " + before.length);
  execFileSync(process.execPath, [new URL("../scripts/build-bank.mjs", import.meta.url).pathname], { stdio: "pipe" });
  assert.equal(fs.readFileSync(new URL("../scenarios.js", import.meta.url), "utf8"), before);
  execFileSync(process.execPath, [new URL("../scripts/sync-bank.mjs", import.meta.url).pathname, "--check"], { stdio: "pipe" });
});
