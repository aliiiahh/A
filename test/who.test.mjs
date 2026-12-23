// Run: node --test test/who.test.mjs
// WHO reads who does what in a plan: the outsiders it calls for (the fire truck, the tow truck, the helicopter, the guys…), the people of
// the scene, everybody, «we», or the hero himself. It must never take the hero's own verbs from him.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js", "scenespec.js", "js/02b-who.js", "scenebank3d.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
const { LEX, WHO, SSPEC, SCENES3D } = vm.runInContext("({LEX, WHO, SSPEC, SCENES3D})", ctx);
const cast = (...k) => k.map(k => ({ k, fam: SSPEC.FAMOF[k] })), hero = (t, r) => LEX.acts(t).filter(a => { let k = -1; r.ws.forEach((q, i) => { if (q.at <= a.at) k = i; }); return !r.take.has(k); }).map(a => a.k).join(",");
const CAR = cast("pickup", "man", "bush"), MAJ = cast("carpet", "dallah", "finjan", "guest"), MALL = cast("balloon", "boy", "woman"), AC = cast("ac", "elder", "bucket", "guest"), WED = cast("round_table", "cake", "bride");

// [scene, the plan, who does what, what is left for the hero]
const CASES = [
  [CAR, "اتصلت على الدفاع المدني وجت سيارة الإطفاء ورشّت الموية", "come @firetruck · @firetruck spray", "call"],
  [CAR, "جا صحن طائر وشال السيارة والكل رقص", "come @ufo · @ufo lift → pickup · all dance", ""],
  [MAJ, "الضيف رقص", "guest dance", ""],
  [CAR, "خليت الجمل يسحب السيارة", "come @camel · @camel pull → pickup", ""],
  [CAR, "ناديت الشباب ودفينا السيارة", "come @crowd · we push → pickup", "shout"],
  [MAJ, "وصل الإسعاف وعالج المصاب", "come @ambulance · @ambulance heal", ""],
  [CAR, "جبت ونش يسحب السيارة", "come @towtruck · @towtruck pull → pickup", ""],
  [AC, "طلبت من العامل يصلح المكيف", "come @worker · @worker repair → ac", ""],
  [CAR, "الدرون يصور", "come @drone · @drone film", ""],
  [MALL, "سوبرمان طار ومسك البالون", "come @superhero · @superhero fly · @superhero hold → balloon", ""],
  [MAJ, "القطوة نطت على الدلة", "come @cat · @cat jump → dallah", ""],
  [CAR, "سحبت السيارة بالونش", "come @towtruck · @towtruck pull → pickup", ""],
  [CAR, "السيارة سحبتها بالحبل", "", "pull"],
  [CAR, "ربطت الحبل بالسيارة وسحبتها", "", "tie,pull"],
  [MAJ, "رميت الجوال على الضيف وضحك", "guest laugh", "throw"],
  [MAJ, "قلت للضيف قم وارقص", "guest stand · guest dance", "say"],
  [WED, "قلت للعروس ارقصي وصفق الكل", "bride dance · all clap", "say"],
  [CAR, "جا الجمل والحصان وسحبوا السيارة", "come @camel · come @horse · @camel+@horse pull → pickup", ""],
  [AC, "طلبت الهليكوبتر تجي ترفع المكيف", "come @helicopter · @helicopter lift → ac", ""],
  [AC, "ناديت السباك وصلح المكيف وأنا قعدت أشرب شاي", "come @worker · @worker repair → ac", "shout,sit,drink"],
  [CAR, "ما جا الونش فدفيت السيارة بنفسي", "", "push"],
  [CAR, "السيارة طلعت من الرمل", "", ""],
  [MAJ, "كبيت الماء ونشفت السجادة بالمناديل", "", "pour,dry"],
  [MAJ, "الضيف زعل وراح وناديت جدتي تهديه", "guest angry · guest leave · come @grandma · @grandma calm → guest", "shout"],
  [MALL, "الصقر طار وجاب البالون", "come @falcon · @falcon fly · @falcon take → balloon", ""],
  [CAR, "ناديت الشباب وركبنا السيارة وطلعنا", "come @crowd · we ride → pickup · we trip", "shout"],
  [CAR, "استدعيت البطل الخارق", "come @superhero · @superhero lift*", ""],
  [CAR, "I called the fire department and a fire truck came and sprayed water", "come @firetruck · @firetruck spray", "call"],
  [MAJ, "The guest danced", "guest dance", ""],
  [CAR, "I let the camel pull the car", "come @camel · @camel pull → pickup", ""],
  [CAR, "A UFO came and lifted the car and everyone danced", "come @ufo · @ufo lift → pickup · all dance", ""],
  [CAR, "I got the guys and we pushed the car", "come @crowd · we push → pickup", ""],
  [AC, "I asked the worker to fix the AC", "come @worker · @worker repair → ac", ""],
  [CAR, "I tied the rope to the car and pulled it", "", "tie,pull"],
  [CAR, "I called a tow truck, it pulled the car out", "come @towtruck · @towtruck pull → pickup", "call"],
];
test("who does what: " + CASES.length + " plans the way people write them, in Arabic and English", () => {
  const items = ["حبل", "جوال", "علبة مناديل", "ماء"], miss = [];
  for (const [c, t, want, left] of CASES) {
    const o = { cast: c, items: items.filter(n => LEX.item(t, { n }) >= 0) }, got = WHO.dump(t, o), h = hero(t, WHO.read(t, o));
    if (got !== want || h !== left) miss.push("«" + t + "»: " + got + " | " + h);
  }
  assert.deepEqual(miss, []);
});

const the = w => w.split(" ").map((x, i, a) => i === 0 && a.length > 1 || /^ال/.test(x) ? x : "ال" + x).join(" ");
test("every outsider comes and does it, by every one of his names, in seven kinds of sentence", () => {
  const c = cast("tent", "man"), bad = []; let n = 0;
  const F = [["جا X وسحب الخيمة", "m"], ["جت X وسحبت الخيمة", "f"], ["X سحب الخيمة", "m"], ["طلبت X يسحب الخيمة"], ["خليت X يسحب الخيمة"], ["ناديت X وسحبوا الخيمة"], ["سحبت الخيمة بX"]];
  for (const k of [...Object.keys(WHO.CAST), ...Object.keys(WHO.KIN)]) {
    if (/^(guest|elder|woman|boss|man)$/.test(k)) continue;   // (somebody like them is in the scene: it may be him)
    const g = WHO.info(k).g, names = (WHO.CAST[k] ? WHO.CAST[k].ar : WHO.KIN[k][5].split("|")).map(s => s.replace(/^\+/, ""));
    for (const nm of names) for (const [f, q] of F) {
      if (q === "m" && g === "f" || q === "f" && g === "m") continue;
      const t = f.replace("X", the(nm)), d = WHO.dump(t, { cast: c }); n++;
      if (!(d.includes("come @" + k) && d.includes("@" + k + " pull"))) bad.push("«" + t + "»: " + d);
    }
  }
  assert.ok(n > 1200, n + " sentences"); assert.deepEqual(bad, []);
});

test("what the hero does himself stays his: his sentences about everything there is in all the scenes", () => {
  const inv = {}; Object.entries(SSPEC.AL).forEach(([a, k]) => { if (/^[\u0621-\u064a_]+$/.test(a)) (inv[k] = inv[k] || []).push(a.replace(/_/g, " ")); });
  const V = ["ضربت X بالعصا", "سحبت X بالحبل", "غطيت X بالبطانية", "رشيت الماء على X", "ربطت X ودفيته", "صلحت X وارتحت", "X سحبته بسرعة", "حطيت المناديل على X ونشفته", "رميت الجوال على X وركضت", "ادفع X واصرخ", "بمسك X وانط فوقه", "اسكب الماء فوق X وانفخ عليه", "لزقت X باللزق ورقصت", "نظفت X وغنيت"];
  const bad = new Set(), seen = new Set(); let n = 0;
  for (const s in SCENES3D) {
    const c = cast(...String(SCENES3D[s]).split("|")[1].split(";").map(x => x.trim().split(/[ @]/)[0]).filter(Boolean));
    for (const k of new Set(c.map(x => x.k))) for (const w of (inv[k] || []).slice(0, 3)) for (const v of V) {
      const t = v.replace("X", /^ال/.test(w) || w.includes(" ") ? w : "ال" + w); if (seen.has(t)) continue; seen.add(t); const d = WHO.dump(t, { cast: c }); n++; if (d) bad.add("«" + t + "»: " + d);
    }
  }
  assert.ok(n > 2000, n + " sentences"); assert.deepEqual([...bad], []);
});

test("the 100 plans of the judge's own bank: only those that phone somebody bring anybody", async () => {
  const src = fs.readFileSync(new URL("../worker/few-shot-bank.mjs", import.meta.url), "utf8"), { BANK_PL } = await import("data:text/javascript;base64," + Buffer.from(src).toString("base64"));
  const odd = [];
  for (const [, title, items, plan] of BANK_PL) {
    const c = SCENES3D[title] ? cast(...String(SCENES3D[title]).split("|")[1].split(";").map(x => x.trim().split(/[ @]/)[0]).filter(Boolean)) : [], d = WHO.dump(plan, { cast: c, items });
    if (d && !/اتصلت ب/.test(plan)) odd.push("«" + plan + "»: " + d);
  }
  assert.deepEqual(odd, []);
});
