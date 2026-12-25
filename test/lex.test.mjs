// Run: node --test test/lex.test.mjs
// LEX reads a plan the way players really write it: every item of the game (161 names) in every common spelling,
// with و/ال/بال in front, hamza and taa-marbuta variants, a possessive ending, a typo, inside a sentence. And the actions.
import test from "node:test"; import assert from "node:assert"; import fs from "node:fs"; import vm from "node:vm";

const ctx = { console, document: { documentElement: { classList: { contains: () => false } }, querySelector: () => null } };
ctx.window = ctx; vm.createContext(ctx);
for (const f of ["icons.js", "js/01-data.js", "js/02a-lex.js"]) vm.runInContext(fs.readFileSync(new URL("../" + f, import.meta.url), "utf8"), ctx, { filename: f });
const { LEX, names } = vm.runInContext("({LEX, names: [...new Set(D.it.map(i => i.n).concat(Object.keys(IC.cat).map(k => IC.cat[k][0])))]})", ctx);
const has = (t, n) => LEX.item(t, { n }) >= 0;

// the words a player would actually type for a name: no «subtitle», no model number
const core = n => n.replace(/«[^»]*»/g, " ").replace(/[0-9٠-٩]+/g, " ").replace(/[\u064B-\u0652]/g, "").trim().split(/\s+/).filter(Boolean);
const al = w => /^[اأإآ]ل/.test(w) && w.length > 3 ? w : "ال" + w;
const poss = w => /[ةه]$/.test(w) ? w.slice(0, -1) + "تي" : w + "ي";
function variants(n) {
  const w = core(n), last = w.length - 1, V = new Set([w.join(" ")]);
  V.add("و" + w.join(" "));                                                     // وجوال
  V.add(w.length > 1 ? ["ب" + w[0], ...w.slice(1, -1), al(w[last])].join(" ") : "بال" + w[0]);   // بيد الألعاب / بالجوال
  V.add(w.length > 1 ? ["و" + w[0], ...w.slice(1, -1), al(w[last])].join(" ") : "وال" + w[0]);   // ويد الالعاب / والجوال
  V.add(w.map(al).join(" "));                                                    // القميص الاحتياطي
  V.add(w.length > 1 ? [...w.slice(0, -1), "حق", al(w[last])].join(" ") : "لل" + w[0]);   // يد حق الألعاب / للجوال
  V.add(w.join(" ").replace(/[أإآ]/g, "ا").replace(/ة/g, "ه").replace(/ى/g, "ي"));          // no hamza, ه for ة
  V.add(w.map(x => x.replace(/^ا/, "أ")).join(" "));
  if (w.length === 1 && w[0].length >= 3) V.add(poss(w[0]));                                          // جوالي / شنطتي
  const L = w.reduce((a, x, i) => x.length > w[a].length ? i : a, 0);
  if (w[L].length >= 5) { const t = w.slice(); t[L] = t[L].slice(0, 2) + t[L].slice(3); V.add(t.join(" ")); }   // one letter missing
  return [...V];
}

test("every item of the game is found in every spelling a player uses (161 names x ~10 spellings, alone and in a sentence)", () => {
  assert.ok(names.length >= 130, "items loaded: " + names.length);
  const miss = [];
  for (const n of names) for (const v of variants(n)) {
    if (!has(v, n)) miss.push(n + " ← «" + v + "»");
    else if (!has("خذ " + v + " وحطه فوق الشي بسرعة", n)) miss.push(n + " ← (sentence) «" + v + "»");
  }
  assert.deepEqual(miss, []);
});

test("the plan from the screenshot: phone, game controller and sandwich are all read, and so are its verbs", () => {
  const t = "الارتفاع بأستعمال الجوال ويد الالعاب وكل السنودويتش";
  for (const n of ["جوال", "يد ألعاب", "سندويتش", "يد بلايستيشن"]) assert.ok(has(t, n), n);
  assert.ok(!has(t, "مناديل") && !has(t, "حبل") && !has(t, "سي دي ألعاب ٢٠٠٥"), "nothing else");
  assert.deepEqual(LEX.uniq(t), ["rise", "use", "eat"]);
  // the order the items are said in is kept
  const at = n => LEX.item(t, { n });
  assert.ok(at("جوال") < at("يد ألعاب") && at("يد ألعاب") < at("سندويتش"));
});

test("controller synonyms and spellings", () => {
  for (const t of ["العب بيد البلايستيشن", "بيد البلاستيشن", "جيب الجويستك", "يد السوني", "يد اللعب", "يد الألعاب حقتي", "the controller"])
    assert.ok(has(t, "يد ألعاب") || has(t, "game controller"), t);
});

test("a common word alone never names an item", () => {
  const plain = ["كل الناس يركضون بسرعة", "انا ما ادري وش اسوي", "نطلع برا ونستنى شوي", "يا جماعة الخير تعالوا", "لك الله يا بطل", "حطه هنا وخلاص",
    "اركض للباب وصرخ", "ارفع يدك", "يدي تعبت", "العاب نارية فوق"];
  for (const t of plain) { const hit = names.filter(n => has(t, n)); assert.deepEqual(hit, [], t); }
});

test("actions: eat (also «كل» before a food), play, use, rise, drink, sit, and plural verbs", () => {
  const A = t => LEX.uniq(t);
  assert.deepEqual(A("وكل السندويتش"), ["eat"]);
  assert.deepEqual(A("كل الناس"), []);
  assert.deepEqual(A("كلوا التمر"), ["eat"]);
  assert.deepEqual(A("العب بيد البلايستيشن"), ["play"]);
  assert.deepEqual(A("باستخدام الحبل"), ["use"]);
  assert.deepEqual(A("اشرب الماء واجلس على الكرسي"), ["drink", "sit"]);
  assert.deepEqual(A("كل الناس يركضون"), ["run"]);
  assert.deepEqual(A("ارمي الكورة"), ["throw"]);
  assert.ok(LEX.ACTS.every(a => a.m && a.l && a.e && a.w.length), "every action has a 3D move, a chip and a pop word");
});

test("the same deed in whichever Arabic: Saudi, formal, Egyptian, Levantine, the bare order and the name of the deed", () => {
  const V = { tie: "ربطت السيارة|أقوم بربط السيارة|سوف أربط السيارة|هربط العربية|ربط السيارة بالحبل|اربطي السيارة|قيّد السيارة|عن طريق ربط السيارة", put: "حطيت الكرسي|ضع الكرسي|سأضع الكرسي|وضعت الكرسي|هحط الكرسي|ثم ضعه فوق السيارة",
    pull: "سحبت السيارة|جذبت السيارة|سحب السيارة|يجب أن أسحب السيارة|حنسحب السيارة|جرّيت السيارة", throw: "رميت الثلاجة|ألقيت الثلاجة|ارموا الثلاجة|حدفت التلاجة|رمي الثلاجة من الشباك|ألقِ الثلاجة", become: "حولت السيارة إلى جمل|حوّل السيارة إلى جمل|تحويل السيارة إلى جمل",
    grow: "كبرت الكفر|كبّر الكفر|تكبير الكفر", shrink: "صغّر الثلاجة|صغرت الثلاجة|قلصت الثلاجة", squash: "فعصت السيارة|سحقت السيارة", stretch: "مدّد السلم|مطيت السلم", flip: "اقلب السيارة|اقلبي السيارة|شقلبت السيارة", split: "قسمت السيارة نصين|شطرت السيارة",
    freeze: "جمّد الماء|جمدت السيارة", melt: "ذوبت الحديد|أذبت الحديد|صهرت الحديد", vanish: "أخفيت السيارة|إخفاء السيارة", copy: "انسخ السيارة|استنسخت السيارة|سويت نسخة من السيارة", sink: "غرقت السيارة في البحر|أغرقت السيارة في البحر" };
  const miss = []; for (const k in V) for (const t of V[k].split("|")) if (!LEX.uniq(t).includes(k)) miss.push(k + " ← " + t + " (" + LEX.uniq(t).join() + ")");
  assert.deepEqual(miss, []);
});
test("a word that only looks like a deed stays what it is", () => {
  assert.deepEqual(["الناس حول السيارة", "الوضع صعب", "الطرق زحمة", "سيارة أكبر من هذي", "بعد السيارة"].map(t => t + ": " + LEX.uniq(t).join()), ["الناس حول السيارة: ", "الوضع صعب: ", "الطرق زحمة: ", "سيارة أكبر من هذي: ", "بعد السيارة: "]);
  assert.equal(LEX.norm("اربط").split(" ").length, 1); for (const t of ["سوف أقوم بسحب المركبة بواسطة الجمل", "أريد أن أضع اللوح تحت الإطار", "عايز أجيب ونش عشان يشيل العربية"]) assert.equal(LEX.norm(t).trim().split(/\s+/).length, t.split(" ").length);
});
test("words whose sense hangs on the next one: paying by phone, going up a ladder, lighting a fire, adding milk", () => {
  const V = [["دفعت بالجوال", "pay"], ["دفعت السيارة", "push"], ["طلعت السلم", "climb"], ["زدت الحليب على الشاي", "pour"], ["دورت الملف بالعدسة", "seek"], ["شبيت النار بالحطب", "switch"], ["هفيت على الجمر بالمروحة", "blow"], ["دورت العجلة", "spin"]];
  assert.deepEqual(V.filter(([t, k]) => LEX.uniq(t)[0] !== k).map(([t, k]) => k + " ← " + t + " (" + LEX.uniq(t).join() + ")"), []);
});
