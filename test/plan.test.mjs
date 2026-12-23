// Run: node --test test/plan.test.mjs
// What the 3D film understands of a plan: which item, what is done with it, to what, and WHERE it goes (under, on, beside, in front of,
// behind, between, inside, at the wheel, at the head). From the bug report: «حط اللوح تحت الكفر» must end under the tire.
import { _test as srv } from "../worker/ai-worker.mjs";
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js", "scenespec.js", "js/02b-who.js", "scenebank3d.js", "odds3d.js", "cine3d-world.js", "cine3d-film.js", "cine3d-moves.js", "cine3d-rig.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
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

// ---- 6.2: literally what he wrote, whoever and whatever it names («*»: brought in for the film, it was not in the scene) ----
function set(title) { const t = Object.keys(SCENES3D).find(x => x.startsWith(title)), spec = SSPEC.forScenario(D.sc.find(s => s.t === t) || { t, s: "" });
  const W = { A: spec.objects.map((o, i) => ({ i, k: o.k, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st, riders: [] })), spec, hero: null, env: { indoor: /majlis|office|party|mall|workshop|home|kitchen/.test(spec.place) } }; W.focus = W.A[spec.focus | 0]; W.n0 = W.A.length; return W; }
const nm = (W, A) => !A ? "·" : A.c ? "<" + A.c + ">" : A.k + (A.i >= W.n0 || A.ext ? "*" : "");
function acted(title, text) { const W = set(title);
  return CF.readPlan({ text, props: [] }, W, []).map(o => (o.by ? "[" + (typeof o.by === "string" ? o.by : [].concat(o.by).map(b => b.c || b.k).join("+")) + "]" : "") + o.k + (o.tgt ? " " + nm(W, o.tgt) : "") + (o.b ? " ⇄ " + nm(W, o.b) : "") + (o.rel ? " @" + o.rel : "") + (o.th ? " → " + (o.th.k || o.th) : "")).join(" | "); }
const CAR = "السيارة غرزت", CAKE = "الكيكة طاحت", SAYS = [
  // from the bug report: the rope goes from the car TO the pole, it is not wound round the car
  [CAR, "اربط السيارة بالعمود", "tie pickup ⇄ pole*"], [CAR, "أقوم بربط السيارة بالعمود", "tie pickup ⇄ pole*"], [CAR, "بربط العربية في العمود", "tie pickup ⇄ pole*"],
  [CAR, "اربط السيارة بالعمود ثم أسحبها", "tie pickup ⇄ pole* | pull pickup"], [CAR, "خذ الحبل واربط السيارة بالشجرة", "take | tie pickup ⇄ tree*"],
  // formal Arabic, Egyptian and Levantine say the same as Saudi
  [CAR, "أستعين بالجمل ليسحب السيارة", "pull pickup ⇄ camel*"], [CAR, "بدي جيب ونش يسحب السيارة", "pull pickup ⇄ towtruck*"], [CAR, "عايز أجيب ونش يسحب العربية", "pull pickup ⇄ towtruck*"], [CAR, "يجب أن أدفع السيارة", "push pickup"],
  [CAKE, "حط الكيكة فوق الطاولة", "put cake ⇄ round_table @on"], [CAKE, "ضع الكعكة فوق المائدة", "put cake ⇄ round_table @on"], [AC, "أنزع المكيف من الجدار", "remove ac"],
  // things act, change and go where he says
  [CAR, "خليت السيارة ترقص", "dance pickup"], [CAR, "السيارة تطير", "fly pickup"], [CAR, "اقلب السيارة", "flip pickup"], [CAR, "انسخ السيارة", "copy pickup"], [CAR, "جمّد السيارة", "freeze pickup"], [CAR, "حول السيارة إلى ديناصور", "become pickup → dino"],
  // 6.2.1: up on the roof with it, wrapped, licked, caught, run away, and what came of it
  [FRIDGE, "طلعت الثلاجة فوق السطح", "put fridge ⇄ house* @on"], [CAR, "علقت السيارة في النخلة", "put pickup ⇄ palm* @hang"], [CAR, "ركبت النخلة", "climb palm*"], [CAR, "لفيت السيارة بالبلاستيك", "cover pickup"], [CAKE, "لحست الكيكة من الأرض", "eat cake @mouth"],
  [HOLE, "رميت سنارة وصدت الجوال", "throw | take phone"], [FRIDGE, "خليت الثلاجة تركض في البيت", "run fridge"], [CAR, "نفخت عليها وطارت السيارة", "blow | fly pickup"], [CAKE, "عملت من نفسي كيكة", "become → cake"], [AC, "فكيت المكيف", "remove ac"],
  [FRIDGE, "ارميها في المسبح", "throw fridge ⇄ pool*"], [FRIDGE, "ارميها على القرد", "throw fridge ⇄ monkey*"], [FRIDGE, "صغّر الثلاجة وحطها في جيبي", "shrink fridge | put fridge"],
  // 6.2.2: a thing the set has not is that very thing, not what the trouble is about; and words that only look like others
  [CAR, "كبرت المظلة", "grow umbrella*"], [AC, "قسمت البيتزا نصين", "split pizza*"], [CAKE, "لونت المظلة احمر", "paint umbrella*"], [HOLE, "صغرت المفتاح", "shrink c_key*"], [AC, "كسرت التلفزيون", "smash tv*"],
  [HOLE, "ارسلت قطة تجيب الجوال", "call | come | [cat]take"], [HOLE, "نزلت حبل فيه مغناطيس وطلعت الجوال", "put manhole @in | put | remove phone"], [CAR, "لبست بدلة فضاء وشلت السيارة", "wear | lift pickup"], [FRIDGE, "حطيت الثلاجة فوق جبل ثلج", "put fridge ⇄ mountain* @on"], [CAR, "صبيت صابون تحت الكفرات ودفيتها", "pour | push"], [CAKE, "ضربت الكيكة برجلي", "kick cake"],
];
test("6.2: the plan is acted literally, in Saudi, formal Arabic, Egyptian and Levantine", () => {
  assert.deepEqual(SAYS.map(([s, t]) => t + " ⟶ " + acted(s, t)), SAYS.map(([, t, w]) => t + " ⟶ " + w));
});
test("6.2.1: creatures and storms come and do it themselves, he gets on their backs, and a hat goes on whatever he says", () => {
  // («who» does «what» to «whom»; mount: he is up on it)
  const who = (title, text, steps) => { const W = set(title); return CF.readPlan(Object.assign({ text, props: [] }, steps ? { steps } : {}), W, []).map(o => o.rig === "act" ? o.a.k + " " + o.do + (o.b ? " " + nm(W, o.b) : "") : o.rig === "appear" ? "+" + o.a.k : o.rig === "mount" ? "up " + o.a.k : o.rig === "drag" ? o.b.k + " drags " + o.a.k : o.rig === "effect" ? "fx " + o.fx + (o.tgt ? " " + nm(W, o.tgt) : "") : o.k + (o.it && !o.it.quiet ? " «" + o.it.label + "»" : "") + (o.tgt ? " " + nm(W, o.tgt) : "") + (o.rel ? " @" + o.rel : "")).join(" | "); };
  const L = [[CAR, "جا إعصار وشال السيارة", "+tornado | tornado lift pickup"], [CAR, "جبت زرافة ترفع السيارة", "+giraffe | giraffe lift pickup"], [CAR, "جا الديناصور وشال السيارة", "+dino | dino lift pickup"], [CAR, "الفيل سحب السيارة", "+elephant | elephant drags pickup"],
    [CAR, "خليت الدب يدف السيارة", "+bear | bear push pickup"], [CAR, "انادي بطريق عملاق يجلس فوق السيارة", "+penguin | penguin sit pickup"], [HOLE, "نزلت فار يجيب الجوال", "+mouse | mouse take phone"], [CAR, "الديناصور يرقص", "+dino | dino dance"],
    [CAR, "ركبت الفيل", "up elephant"], [CAR, "ركبت على ظهر النسر", "up eagle"], [CAR, "طلعت فوق الجبل", "up mountain"], [CAR, "رميت القرد على السيارة", "throw monkey*"], [CAR, "القدر فار", "shout"],
    [FRIDGE, "البس الثلاجة قبعة", "put «قبعة» fridge @on"], [CAR, "لبست تاج", "wear «تاج»"], [CAR, "ضربت السيارة بالسيف", "hit «سيف» pickup"]];
  assert.deepEqual(L.filter(q => q[2] !== "shout").map(([s, t]) => t + " ⟶ " + who(s, t)), L.filter(q => q[2] !== "shout").map(([, t, w]) => t + " ⟶ " + w));
  assert.ok(!/mouse/.test(who(CAR, "القدر فار")));   // («the pot boiled over» is no mouse)
  // the same from the server's steps: what is said of a thing is the thing's doing; the weather happens; nobody is called who is there already
  const S = [[[{ do: "fly", a: "pickup" }], "pickup fly"], [[{ do: "come", by: "wind" }, { do: "hit", by: "lightning", a: "pickup" }], "fx whirl | fx electric pickup"], [[{ do: "sleep", by: "pickup" }], "pickup sleep"], [[{ do: "come", by: "hurricane" }, { do: "lift", by: "hurricane", a: "pickup" }], "+tornado | tornado lift pickup"],
    [[{ do: "wear", a: "pickup", with: "hat" }], "put «قبعة» pickup @on"], [[{ do: "ride", a: "bear" }, { do: "dance", by: "bear" }], "up bear | bear dance"]];
  assert.deepEqual(S.map(([s]) => who(CAR, "سويت شي ما ينفهم", s)), S.map(q => q[1]));
});
test("what the game did not understand is told to the server, with what is on the set and its state", () => {
  const ask = (s, t) => { const u = CF.unread(D.sc.find(x => x.t.startsWith(s)), t, []); return u; };
  const a = ask(CAR, "اربط السيارة بالعمود"), b = ask(CAR, "حطيت زقرطانة تحت السيارة");
  assert.deepEqual([...a.miss], []); assert.match(b.miss.join(" "), /زقرطانه?ة?/); assert.ok(a.cast.every(c => /^[a-z_]+(:[a-z]+)?$/.test(c)), a.cast.join()); assert.ok(a.cast.includes("pickup:stuck"), a.cast.join());
});
test("the steps the server writes: every deed of its vocabulary is acted, every thing and helper it can name exists", () => {
  const { ODD, CRG, WHO, AI } = vm.runInContext("({ODD, CRG, WHO, AI: null})", ctx), W0 = set(CAR);
  const run = (s, things) => { const W = set(CAR); return CF.readPlan({ text: "سويت شي", props: [], steps: [s], things: things || [] }, W, []); };
  assert.deepEqual(srv.ACT.do.filter(k => !run({ do: k, a: "pickup", b: "wall", rel: "on", say: "هلا" }).length), []);
  assert.deepEqual(srv.ACT.extra.split(" ").filter(k => !ODD.has(k)), []); assert.deepEqual(srv.ACT.cast.split(" ").filter(c => !WHO.CAST[c]), []);
  const kinds = (srv.S3.kinds + " " + srv.ACT.extra + " " + srv.ACT.cast).split(" ").filter(Boolean);
  assert.deepEqual(kinds.filter(k => { const o = run({ do: "put", a: "pickup", b: k, rel: "beside" })[0]; return !o || !o.b || (o.b.k !== k && o.b.c !== k); }), []);
  // something nobody has a model for is built from the shapes the server drew
  const o = run({ do: "put", a: "penguin", b: "pickup", rel: "on" }, [{ n: "penguin", parts: [{ g: "ball", s: [1, 1.4, 1], p: [0, .7, 0], c: "#222222" }] }])[0]; assert.ok(o && o.a && o.b && o.b.k === "pickup");
  assert.ok(W0.focus && CRG);
});
