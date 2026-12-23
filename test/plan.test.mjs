// Run: node --test test/plan.test.mjs
// What the 3D film understands of a plan: which item, what is done with it, to what, and WHERE it goes (under, on, beside, in front of,
// behind, between, inside, at the wheel, at the head). From the bug report: «حط اللوح تحت الكفر» must end under the tire.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js", "scenespec.js", "js/02b-who.js", "scenebank3d.js", "cine3d-world.js", "cine3d-film.js", "cine3d-moves.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
vm.runInContext("function getItem(id){return D.it.find(i=>i.id===id)||null}", ctx);
const { CF, SSPEC, D, SCENES3D, LEX } = vm.runInContext("({CF, SSPEC, D, SCENES3D, LEX})", ctx);

// «verb item → thing @relation:part+second thing», for every step that has an item (or a place)
function read(title, text, items) {
  const t = Object.keys(SCENES3D).find(x => x.startsWith(title)), spec = SSPEC.forScenario(D.sc.find(s => s.t === t) || { t, s: "" });
  const W = { A: spec.objects.map((o, i) => ({ i, k: o.k, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st })), spec, hero: null }; W.focus = W.A[spec.focus | 0];
  const props = (items || []).map((n, i) => { const it = D.it.find(q => q.n === n); return { id: it ? it.id : "x" + i, label: n, icon: "" }; });
  return CF.readPlan({ text, props }, W, props).filter(o => !o.by && (o.it || o.rel)).map(o => o.k + " " + (o.it ? o.it.label : "·") + (o.rel ? " @" + o.rel + (o.part ? ":" + o.part : "") + " " + (o.tgt ? o.tgt.k : "·") + (o.tgt2 ? "+" + o.tgt2.k : "") : "")).join(" · ");
}
const TIRE = "الكفر انفجر", SAND = "السيارة غرزت", FRIDGE = "الثلاجة", AC = "المكيف", HOLE = "الجوال طاح", SLEEP = "الكل نايم";
const CASES = [
  [TIRE, "حط اللوح تحت الكفر", "put لوح خشب @under tire"],
  [TIRE, "حطيت لوح خشب تحت كفر السيارة", "put لوح خشب @under:wheel sedan"],
  [TIRE, "دخلت اللوح تحت الكفر عشان يمشي", "insert لوح خشب @under tire"],
  [TIRE, "جبت لوح خشب وحطيته تحت الكفر", "fetch لوح خشب · put لوح خشب @under tire"],
  [TIRE, "حط تحت الكفر لوح", "put لوح خشب @under tire"],
  [TIRE, "وضعت اللوح أسفل الكفر", "put لوح خشب @under tire"],
  [TIRE, "اللوح تحت الكفر", "put لوح خشب @under tire"],
  [TIRE, "بحط لوح الخشب تحت الكفر ونمشي", "put لوح خشب @under tire"],
  [TIRE, "حط اللوح ورا الكفر", "put لوح خشب @behind tire"],
  [TIRE, "حط الطوبة قدام السيارة", "put طوبة @front sedan"],
  [TIRE, "حط الكرسي فوق السيارة", "put كرسي @on sedan"],
  [TIRE, "حط الشنطة بين السيارة والكفر", "put شنطة @between sedan+tire"],
  [TIRE, "رميت اللوح تحت السيارة", "throw لوح خشب @under sedan"],
  [TIRE, "put the plank under the tire", "put لوح خشب @under tire"],
  [SAND, "حطيت لوح تحت الكفرات", "put لوح خشب @under:wheel pickup"],
  [SAND, "احط اللوح تحت العجلات واطلع السيارة", "put لوح خشب @under:wheel pickup"],
  [SLEEP, "حط المخدة تحت راس النايم", "put وسادة @under:head man"],
  [FRIDGE, "حط الطوبة تحت الثلاجة", "put طوبة @under fridge"],
  [FRIDGE, "حط الثلج داخل الثلاجة", "put كيس ثلج @in fridge"],
  [FRIDGE, "حطيت المروحة قدام الثلاجة", "put مروحة يد @front fridge"],
  [AC, "حط الدلو تحت المكيف", "put دلو @under ac"],
  [HOLE, "نزلت الحبل داخل البالوعة", "put حبل @in manhole"],
  [HOLE, "حطيت المغناطيس في البالوعة", "put مغناطيس @in manhole"],
  // no place said: none is made up
  [TIRE, "ضربت بالمطرقة على الكفر", "hit مطرقة"],
  [TIRE, "غطيت السيارة بالشماغ", "cover شماغ"],
];
test("the place he says is the place he gets (items he did not pick are found by their name)", () => {
  assert.deepEqual(CASES.map(([s, t]) => t + " ⟶ " + read(s, t)), CASES.map(([, t, w]) => t + " ⟶ " + w));
});
test("the same with the item picked, as in the bug report: only one was allowed", () => {
  assert.equal(read(TIRE, "حط اللوح تحت الكفر", ["لوح خشب"]), "put لوح خشب @under tire");
  assert.equal(read(SAND, "حط اللوح تحت الكفر", ["لوح خشب"]), "put لوح خشب @under:wheel pickup");
});
test("the actions of 6.1, in the words people use", () => {
  const V = { "ركبت الحصان ورحت للبقالة": "ride,trip", "دقيت على الشرطة": "call", "دقيت على الباب": "hammer", "أخذت نفس وهديت": "breathe,calm", "طلعت فوق السطح": "climb", "طلعت الجوال من البالوعة": "remove",
    "جبت مكيف وركبته": "fetch,repair", "ركبت الكفر": "repair", "بنيت جسر وعديت": "build", "صحيت الكل": "wake", "طردت الكل من المكتب": "expel", "بكيت وبعدين ضحكت": "cry,laugh", "كتبت رسالة": "write", "خيطت الكنب": "sew",
    "سبحت في الموية": "swim", "زحفت تحت الطاولة": "crawl", "دفعت الحساب": "pay", "بعت السيارة": "sell", "فجرت الصخرة": "blast", "حلقت شعري": "cut", "حلقت في السما": "fly", "وصلت السلك": "connect", "عالجت المصاب": "heal",
    "دغدغت الضيف": "tickle", "سجلت فيديو": "film", "سويت كبسة": "cook", "سويت نفسي نايم": "sleep", "ride the horse and call the police": "ride,call" };
  assert.deepEqual(Object.keys(V).map(t => t + " ⟶ " + LEX.uniq(t).join()), Object.entries(V).map(([t, w]) => t + " ⟶ " + w));
});
