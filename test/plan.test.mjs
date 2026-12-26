// Run: node --test test/plan.test.mjs
// What the 3D film understands of a plan: which item, what is done with it, to what, and WHERE it goes (under, on, beside, in front of,
// behind, between, inside, at the wheel, at the head). From the bug report: «حط اللوح تحت الكفر» must end under the tire.
import { _test as srv } from "../worker/ai-worker.mjs";
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js", "scenespec.js", "js/02b-who.js", "scenebank3d.js", "odds3d.js", "cine3d-world.js", "cine3d-cause.js", "cine3d-film.js", "cine3d-moves.js", "cine3d-tools.js", "cine3d-rig.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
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
  [HOLE, "رميت سنارة وصدت الجوال", "take phone"], [FRIDGE, "خليت الثلاجة تركض في البيت", "run fridge"], [CAR, "نفخت عليها وطارت السيارة", "blow | fly pickup"], [CAKE, "عملت من نفسي كيكة", "become → cake"], [AC, "فكيت المكيف", "remove ac"],
  [FRIDGE, "ارميها في المسبح", "throw fridge ⇄ pool*"], [FRIDGE, "ارميها على القرد", "throw fridge ⇄ monkey*"], [FRIDGE, "صغّر الثلاجة وحطها في جيبي", "shrink fridge | put fridge"],
  // 6.2.2: a thing the set has not is that very thing, not what the trouble is about; and words that only look like others
  [CAR, "كبرت المظلة", "grow umbrella*"], [AC, "قسمت البيتزا نصين", "split pizza*"], [CAKE, "لونت المظلة احمر", "paint umbrella*"], [HOLE, "صغرت المفتاح", "shrink c_key*"], [AC, "كسرت التلفزيون", "smash tv*"],
  [HOLE, "ارسلت قطة تجيب الجوال", "call | come | [cat]take"], [HOLE, "نزلت حبل فيه مغناطيس وطلعت الجوال", "put manhole @in | remove phone"], [CAR, "لبست بدلة فضاء وشلت السيارة", "wear | lift pickup"], [FRIDGE, "حطيت الثلاجة فوق جبل ثلج", "put fridge ⇄ mountain* @on"], [CAR, "صبيت صابون تحت الكفرات ودفيتها", "pour | push"], [CAKE, "ضربت الكيكة برجلي", "kick cake"],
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
// Common sense: a tool does the job it is made for. From the bug report: «i use a tire inflator and the character blows with his mouth».
test("a pump pumps, a jack lifts, a wrench turns: every tool is used as that tool", () => {
  const { CT } = vm.runInContext("({CT})", ctx), FLAT = "الإطار الاحتياطي فاضي";
  const deeds = (title, text, items, steps) => { const W = set(title), props = (items || []).map((n, i) => ({ id: "p" + i, label: n, icon: "" })); return CT.sense(CF.readPlan(Object.assign({ text, props }, steps ? { steps } : {}), W, props), { W, f: W.focus, opt: {} }).filter(o => !o.skip).map(o => (o.rig || o.k) + " " + (o.tgt ? o.tgt.k : "·")).join(" | "); };
  for (const t of ["استخدمت المنفاخ", "نفخت الكفر", "عبيت الكفر هوا بالمنفاخ", "وصلت المنفاخ بالكفر وضغطت", "ضخيت هوا في الكفر", "نفخته بالمنفاخ"]) assert.match(deeds(FLAT, t, ["منفاخ"]), /^pump (tire|suv)$/, t);
  for (const t of ["use the tire inflator on the tire", "inflated the tire with the pump", "pumped the tire"]) assert.match(deeds(FLAT, t, ["tire inflator"]), /^pump (tire|suv)$/, t);
  assert.match(deeds(FLAT, "نفخت الكفر", []), /^pump /); assert.match(deeds(FLAT, "رفعت السيارة بالجاك", ["جاك"]), /^jack suv$/); assert.match(deeds(FLAT, "رفعت السيارة بالجاك ونفخت الكفر بالمنفاخ", ["جاك", "منفاخ"]), /^jack suv \| pump (tire|suv)$/);
  assert.match(deeds(FLAT, "سويت شي", ["منفاخ"], [{ do: "inflate", a: "tire", with: "منفاخ" }]), /^pump (tire|suv)$/); assert.match(deeds(FLAT, "سويت شي", [], [{ do: "inflate", a: "tire", with: "pump" }]), /^pump (tire|suv)$/); assert.match(deeds(FLAT, "سويت شي", [], [{ do: "inflate", a: "man" }]), /^size man$/);
  const V = (id, k) => CT.verb({ m: "touch", p: "hammer", x: "fix" }, { k, it: { id, label: id, icon: "c_" + id } }, null);
  assert.deepEqual(["wrench", "pliers"].map(i => V(i, "repair").p), ["turn", "turn"]); assert.equal(V("torch", "use").p, "shine"); assert.equal(V("drum", "hit").p, "drum"); assert.equal(V("plunger", "use").p, "plunge"); assert.equal(V("glove", "hit").p, "punch"); assert.equal(V("lens", "use").p, "inspect");
  assert.equal(CT.verb({ p: "hammer", x: "fix" }, { k: "repair", it: null }, null).p, "tie", "nobody hammers with a bare fist");
});
// Common sense: «I found it» brings back the very thing that is missing, not a parcel, and a question is asked, not acted.
test("the missing shoe: found where he said, fetched, or asked about", () => {
  const { CT } = vm.runInContext("({CT})", ctx), T = "الحذاء اختفى من عند الباب";
  const deeds = (text, win = 1, steps) => { const W = set(T); return CT.lost(CF.readPlan(Object.assign({ text, props: [] }, steps ? { steps } : {}), W, []), { W, f: W.focus, win }).map(o => (o.rig || o.k) + (o.b && o.b.k ? " " + o.b.k : o.rack ? " rack" : "") + (o.it ? " " + o.it.icon : "")).join(" | "); };
  assert.equal(deeds("لقيت الفردة الثانية ورا الباب"), "found door c_shoe1"); assert.equal(deeds("دورت على الفردة الثانية ولقيتها ورا الباب"), "seek | found door c_shoe1");
  assert.equal(deeds("لقيت الحذاء الثاني تحت الدولاب"), "found rack c_shoe1"); assert.equal(deeds("لقيت الفردة الثانية ورا الباب", 0), "found door c_shoe2");
  for (const t of ["جبت الفردة الضايعة", "رجعت الحذاء الثاني", "استرجعت الحذاء", "brought the missing shoe"]) assert.equal(deeds(t), "fetch c_shoe1 | found c_shoe1", t);
  assert.match(deeds("دورت على الحذاء"), /^seek \| fetch c_shoe1 \| found c_shoe1$/); assert.equal(deeds("دورت على الحذاء", 0), "seek"); assert.doesNotMatch(deeds("اشتريت حذاء جديد"), /found/); assert.doesNotMatch(deeds("ما لقيت الحذاء", 0), /found/); assert.doesNotMatch(deeds("لبست حذاء العم الكبير"), /found/);
  // somebody else has it: he brings it, or he took it and has to give it back
  const by = (t, win, steps) => { const W = set(T); return CT.lost(CF.readPlan(Object.assign({ text: t, props: [] }, steps ? { steps } : {}), W, []), { W, f: W.focus, win: win == null ? 1 : win }).filter(o => !/^(come|call)$/.test(o.k)).map(o => (o.rig || o.k) + ":" + (o.who ? o.who.k : o.by ? o.by.c || (o.by === "hero" ? "hero" : W.A[o.by.i].k) : "me")).join(" "); };
  assert.equal(by("القط جاب لي الفردة الثانية"), "found:cat"); assert.equal(by("الشرطة لقت الحذاء ورجعته"), "found:police"); assert.equal(by("العم لقى الحذاء"), "found:elder"); assert.equal(by("the cat brought the other shoe"), "found:cat"); assert.equal(by("the police found the shoe"), "found:police");
  assert.equal(by("القط سرق الحذاء ورجعته منه"), "thief:cat found:me"); assert.equal(by("القرد سرق الحذاء ورجعته منه"), "thief:monkey found:me"); assert.equal(by("الضيف أخذ الحذاء بالغلط ورجعه"), "thief:guest found:guest"); assert.equal(by("الكلب سرقها"), "thief:dog"); assert.equal(by("القط سرقها"), "thief:cat"); assert.equal(by("الحرامي سرق الحذاء"), "thief:thief");
  for (const t of ["لحقت الحرامي وأخذت الحذاء منه", "I chased the thief and took the shoe from him"]) assert.equal(by(t), "chase:hero thief:thief found:me", t);
  assert.equal(by("مسكت الحرامي"), "hold:hero thief:thief"); assert.equal(by("مسكت القط وأخذت الحذاء منه"), "hold:hero thief:cat found:me"); assert.equal(by("ناديت الشرطة تمسك الحرامي"), "shout:me hold:police thief:thief");
  assert.equal(by("the dog stole it"), "thief:dog");
  assert.equal(by("شي", 1, [{ do: "carry", a: "shoe", by: "genie", cap: "الجني سرقها" }, { do: "put", a: "shoe", b: "door", rel: "beside", cap: "ورجعتها منه" }]), "thief:genie found:me");
  assert.equal(deeds("سألت الضيوف مين أخذ الحذاء"), "say"); assert.match(deeds("ناديت الشرطة تدور الحذاء"), /seek$/); assert.match(deeds("شي", 1, [{ do: "take", a: "shoe", b: "door", cap: "ولقيتها ورا الباب" }]), /found/);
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

test("whoever he hits, feeds or is robbed by is there, and does his part (the parrot is a parrot, not an eagle)", () => {
  const SHOE = "الحذاء اختفى من عند الباب", spec = () => SSPEC.forScenario(D.sc.find(s => s.t === SHOE) || { t: SHOE, s: "" });
  const ops = (text, names) => { const S = spec(), W = { A: S.objects.map((o, i) => ({ i, k: o.k, fam: SSPEC.FAMOF[o.k], per: SSPEC.FAMOF[o.k] === "person", ani: SSPEC.FAMOF[o.k] === "animal", st0: o.st })), spec: S, hero: null }; W.focus = W.A[S.focus | 0];
    const props = (names || []).map((n, i) => ({ id: "x" + i, label: n, icon: "" }));
    return CT.meet(CT.lost(CF.readPlan({ text, props }, W, props), { W, f: W.focus, win: true }), { W, f: W.focus, win: true }).map(o => (o.rig || o.k) + (o.tgt && o.tgt.k !== "shoe" ? ">" + o.tgt.k : o.to && o.to.c ? ">" + o.to.c : "") + (o.by && o.by.c ? " by " + o.by.c : "")).join(" · "); };
  const CT = vm.runInContext("CT", ctx);
  assert.match(ops("اخبط الببغاء بالسمكة", ["سمكة"]), /^(come( by parrot)? · )?hit>parrot( by hero)?$/);
  assert.equal(ops("اعطي القطة السمكة وترجع الحذاء", ["سمكة"]), "give>cat · found by cat");
  assert.equal(ops("اعطي الببغاء السمكة عشان يرجع الحذاء", ["سمكة"]), "give>parrot · found by parrot");
  assert.match(ops("اخبط الببغاء اللي سرق الحذاء"), /^come( by parrot)? · thief by parrot · hit>parrot( by hero)? · found/);
});

test("no two model files use one name (a hot-air balloon once stood in for the party balloons)", () => {
  const seen = {}, twice = [];
  for (const f of fs.readdirSync(new URL("..", import.meta.url)).filter(f => /^(kinds3d-.*|cast3d|odds3d)\.js$/.test(f)))
    for (const m of fs.readFileSync(new URL("../" + f, import.meta.url), "utf8").matchAll(/(?:^|[;\n ])D\("([a-z_0-9]+)"/g)) { if (seen[m[1]] && seen[m[1]] !== f) twice.push(m[1] + ": " + seen[m[1]] + ", " + f); seen[m[1]] = f; }
  assert.ok(Object.keys(seen).length > 200, Object.keys(seen).length + " models"); assert.deepEqual(twice, []);
});

test("the shader that inks the edges reads depth at full precision (phones drew black contour lines on floors and walls)", () => {
  const s = fs.readFileSync(new URL("../cine3d.js", import.meta.url), "utf8"), i = s.indexOf("PIXFS=");
  assert.ok(i > 0); assert.match(s.slice(i, i + 200), /precision highp float;\s*precision highp sampler2D;/);
});

test("the judge's reading of a plan keeps what the player does and drops the remarks", () => {
  const src = fs.readFileSync(new URL("../js/02-ai-schema.js", import.meta.url), "utf8"), i = src.indexOf(" what(u){"), j = src.indexOf("\n validate(j)", i), what = vm.runInContext("({" + src.slice(i, j).replace(/,\s*$/, "") + "})", ctx).what;
  for (const [a, b] of [["يخبط في الببغاء اللي مو موجود عشان الحذاء", "يخبط في الببغاء عشان الحذاء"], ["يرمي اللبن على السقف بدون علاقة بالولد", "يرمي اللبن على السقف"], ["يلوّح للجار الغير موجود", "يلوّح للجار"], ["يعطي القطة (غير موجودة) سمكة", "يعطي القطة سمكة"],
    ["يرش السكر على الأرض، وهذا ما له علاقة بالحذاء", "يرش السكر على الأرض"], ["يغني قدام الباب بس ما يحل المشكلة", "يغني قدام الباب"], ["يدخل بممسحة وسطل بدون أي خطة", "يدخل بممسحة وسطل بدون أي خطة"], ["يربط الحبل بسيارة ثانية ويرفع السيارة بالجاك", "يربط الحبل بسيارة ثانية ويرفع السيارة بالجاك"], ["يفتح الباب بدون مفتاح", "يفتح الباب بدون مفتاح"], ["يرقص بدون سبب", "يرقص"]]) assert.equal(what(a), b);
  assert.equal(what(undefined), undefined); assert.ok(what("ا".repeat(300)).length <= 120);
});
