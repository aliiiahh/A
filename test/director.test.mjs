// The 3D director (dir3d.js): its beat-script language, verb/cast registries and the Arabic/English story compiler.
// Pure logic, run in a vm with the real game files; the 3D runtime itself is exercised by test/ui.js.
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const R = new URL("../", import.meta.url).pathname;
const ctx = { console };
vm.createContext(ctx);
for (const f of ["scenespec.js", "scenebank3d.js", "js/02a-lex.js", "dir3d.js", "dir3d-verbs.js", "dir3d-story.js"])
  vm.runInContext(fs.readFileSync(R + f, "utf8").replace(/^const (SSPEC|SCENES3D|LEX|DIR3|STORY)=/m, "var $1="), ctx, { filename: f });
const run = (s) => vm.runInContext(s, ctx);
const DIR3 = run("DIR3"), STORY = run("STORY"), SSPEC = run("SSPEC"), SCENES3D = run("SCENES3D");

const CAST = [{ k: "guest" }, { k: "dallah" }, { k: "man" }, { k: "tent" }, { k: "sedan" }];
const story = (t, o) => STORY.script(STORY.compile(t, Object.assign({ cast: CAST, people: ["guest", "man"] }, o || {})));

test("registries hold a large verb and cast library", () => {
  const verbs = new Set(Object.values(DIR3.VERB).map((v) => v.name));
  assert.ok(verbs.size >= 100, "verbs: " + verbs.size);
  assert.ok(Object.keys(DIR3.CAST).length >= 24, "cast: " + Object.keys(DIR3.CAST).length);
  for (const k of ["helicopter", "plane", "ufo", "firetruck", "towtruck", "genie", "robot", "parachute"]) assert.ok(DIR3.CAST[k], k);
});

test("script language round-trips: subject, verb, target, args, parallel, pauses, speech", () => {
  const src = "summon firetruck as=truck; truck spray focus dur=2; & guest dance; +1 man say «يا سلام»";
  const { beats, fixes } = DIR3.check(src);
  assert.equal(fixes.length, 0, fixes.join());
  assert.equal(beats.length, 4);
  assert.equal(beats[1].who, "truck");
  assert.equal(beats[1].v, "spray");
  assert.equal(beats[1].a.dur, 2);
  assert.equal(beats[2].par, 1);
  assert.equal(beats[3].gap, 1);
  assert.equal(beats[3].txt, "يا سلام");
  assert.deepEqual(DIR3.check(DIR3.text(beats)).beats, beats);
});

test("check() repairs instead of rejecting: aliases, one typo, clamps, junk", () => {
  const { beats } = DIR3.check("guest dancce; man hammer focus dur=99; ;;; ??? blah; <script>x</script> hit focus");
  assert.equal(beats[0].v, "dance");
  assert.equal(beats[1].a.dur, 6);
  assert.ok(!JSON.stringify(beats).includes("<"));
  assert.equal(DIR3.check("x ".repeat(5000)).beats.length, 0);
  assert.ok(DIR3.check(Array(100).fill("guest dance").join(";")).beats.length <= 48);
  assert.doesNotThrow(() => DIR3.check(null));
  assert.doesNotThrow(() => DIR3.check([{ who: "guest", v: "cry" }, null, 7]));
});

test("story compiler: subjects, objects, word order and helpers", () => {
  const cases = [
    ["الضيف جلس على الدلة", "guest sit dallah"],
    ["ضربت المكيف وانفجر", "hit ac; ac explode"],
    ["الجدة صرخت والولد هرب", "grandma shout; boy run"],
    ["خل الجمل يسحب السيارة", "camel pull sedan"],
    ["الكلب اكل الكيكة", "dog eat cake"],
    ["الشرطي طارد الكلب", "police chase dog"],
    ["جبت هليكوبتر ورشت موية", "summon helicopter; helicopter spray"],
    ["جبت درون ورش المويه", "summon drone; drone spray"],
    ["جا صحن طائر وشال المشكلة", "ufo arrive; ufo lift focus"],
    ["جبت ونش وشال السيارة", "summon towtruck; towtruck lift sedan"],
    ["الضيف طاح وبكى", "guest fall; guest cry"],
    ["خليت الولد يغطيها ببطانية", "boy cover focus with=blanket"],
    ["the robot fixes it and everyone dances", "robot fix focus; guest dance; & man dance"],
  ];
  for (const [t, want] of cases) assert.equal(story(t, { good: true }), want, t);
});

test("story compiler: a failing plan's last action on the problem is the one that goes wrong", () => {
  assert.match(story("جبت ونش وشال السيارة", { good: false }), /towtruck lift sedan fail=1/);
  assert.doesNotMatch(story("جبت ونش وشال السيارة", { good: true }), /fail/);
});

test("story compiler: picked items stay with the plan, 'we' means everyone", () => {
  assert.equal(story("خل الحبل يسحب السيارة", { items: ["حبل"] }), "");
  assert.equal(story("صحيت الرجال ورقصنا"), "wake man; guest dance; & man dance");
});

test("story compiler never throws on junk and caps its length", () => {
  for (const t of ["", "   ", "؟؟؟", "a".repeat(3000), "و و و و", "خل", "جبت", "123 456", "🙂🙂"]) assert.doesNotThrow(() => STORY.compile(t, { cast: CAST }));
  const long = Array(40).fill("الضيف رقص").join(" و ");
  assert.ok(STORY.compile(long, { cast: CAST }).length <= 18);
});

test("bank level beats parse cleanly and name actors that are in their scene", () => {
  let n = 0;
  for (const k in SCENES3D) {
    const r = SSPEC.parseLine(SCENES3D[k]);
    assert.ok(r, k);
    if (!r.spec.beats) continue;
    n++;
    const { beats, fixes } = DIR3.check(r.spec.beats);
    assert.equal(fixes.length, 0, k + ": " + fixes.join());
    const kinds = new Set(r.spec.objects.map((o) => o.k));
    for (const b of beats) if (b.who) assert.ok(kinds.has(b.who), k + ": " + b.who);
  }
  assert.ok(n >= 12, "scenes with beats: " + n);
});

test("SceneSpec repair keeps an AI scene's beats, sanitised", () => {
  const r = SSPEC.repair({ place: "majlis", objects: [{ k: "dallah", st: "spill" }, { k: "guest", st: "shocked" }], beats: ["guest cry", "guest say «<b>هلا</b>»"] });
  assert.ok(r && r.spec.beats);
  assert.ok(!r.spec.beats.includes("<"));
  assert.match(r.spec.beats, /guest cry/);
});
