
// ---- selection logic (pure, deterministic) ----
// Item name -> game icon id (SPEC keys of index.html). First match wins; null when the name is unknown.
const ICON_KW = [
  [/نوكيا/, "nokia"], [/جوال|هاتف|موبايل/, "phone"], [/منبه/, "alarm"], [/مناديل|منديل|منشفة|شنطة|كمامة/, "tissue"],
  [/جرايد|ورقة|ورق|ملف|خريطة/, "papers"], [/كتاب|وصفة/, "book"], [/مروحة/, "fan"], [/كوب|كاس|فنجال|دلة|قهوة/, "cup"],
  [/شاي كرك|كرك/, "karak"], [/دلو|ماء|ماي|مويه|حليب|زيت|منظف/, "water"], [/ثلج/, "ice"], [/مظلة|غطاء|غطا|بلاستيك|كيس/, "umb"],
  [/شماغ/, "shmagh"], [/لزق|شريط|صمغ|شحم/, "tape"], [/وسادة|دبدوب|دمية/, "teddy"], [/حبل|خيط|كابل|شريط/, "rope"],
  [/سلم/, "ladder"], [/كشاف|ضو|مصباح/, "bulb"], [/فانوس|شمعة/, "lantern"], [/بخور|فحم|حطب|جمر|نار|موقد|فرن/, "fire"],
  [/مطرقة|مسمار|جاك|مفتاح|كماشة|وتد|حجر|لوح|خشب|مثقاب/, "hammer"], [/مسطرة|مكنسة|عصا/, "ruler"], [/عدسة|بوصلة/, "lens"],
  [/مغناطيس/, "magnet"], [/منفاخ/, "pump"], [/بالونة|بالون/, "balloon"], [/طبلة/, "drum"], [/بوق/, "horn"], [/قناع/, "mask"], [/مرآة/, "mirror"],
  [/عظمة/, "bone"], [/كرة/, "ball"], [/سمكة/, "fish"], [/كبة/, "yarn"], [/حذاء|نعال/, "shoe"], [/شراب/, "sock"],
  [/عسل|كريمة|سكر|تمر/, "honey"], [/بصل/, "onion"], [/سكين|ملعقة|صحن|قدر/, "pan"], [/خبز|سندويتش|رز/, "rice"],
  [/قفاز/, "glove"], [/ريال|عملة/, "coin"], [/مضرب/, "bat"], [/قط|هيل/, "cactus"], [/رمل|صندوق|كرسي/, "chair"], [/شنطة/, "tissue"],
];
function iconOf(name, ids) {
  const n = String(name || "");
  for (const [re, id] of ICON_KW) if (re.test(n) && (!ids || !ids.length || ids.includes(id))) return id;
  return null;
}
function hashStr(s) {
  let h = 2166136261;
  s = String(s);
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}
const PLACE_RE = [/مجلس|دلة|ضيف|ضيوف|بخور|السجاد|الكنب/, /شارع|سيارة|كفر|إشارة|دراجة|باص|فرامل|دوار|صراف/, /مكتب|اجتماع|مدير|طابعة|دوام|موظف|إيميل|ايميل|مصعد/, /حفل|عروس|عريس|كيكة|فرح|دي جي|ميكروفون|فستان|دبكة/, /مول|كاشير|عربة|المحل|باركنق/, /ورشة|مثقاب|مسمار|مطرقة|صبغ|سباك|ريشة/, /كشتة|مقلط|خيمة|صحرا|جمر|ثعلب|طلعة|مشواة/, /مطبخ|قدر|رز|طبخ|فرن|غاز|ثلاجة|زيت|مغسلة|محمصة/];
// Accepts a place name, an index 0..7, or free text (disaster title / room hint); returns 0..7 or -1.
function placeIndex(x) {
  if (typeof x === "number" && x >= 0 && x < PLACES.length) return x | 0;
  const s = String(x == null ? "" : x);
  const i = PLACES.indexOf(s.trim());
  if (i >= 0) return i;
  for (let k = 0; k < PLACE_RE.length; k++) if (PLACE_RE[k].test(s)) return k;
  return -1;
}
const sceneEx = r => ({ t: r[1], s: r[2], c: r[3], ok: r[4], items: r[5].map((x, i) => ({ n: x[0], d: x[1], b: x[2], g: i < 2 })) });
const planEx = r => ({ disaster: r[1], items: r[2], text: r[3], outcome: r[4], summary_ar: r[5] });
// Deterministic weighted pick: the same input always gives the same examples.
// Weight = +3 same place, +2 per example item whose icon is in `ids` (plan: the selected items), tiny hash tie-break.
function pickFewShot(o) {
  o = o || {};
  const mode = o.mode === "plan" ? "plan" : "scene", count = Math.max(1, Math.min(8, o.count == null ? 4 : o.count | 0));
  const place = placeIndex(o.room), ids = Array.isArray(o.ids) ? o.ids : [];
  const rows = mode === "plan" ? BANK_PL : BANK_SC;
  const seed = mode + "|" + place + "|" + ids.join(",") + "|" + (o.seed == null ? "" : o.seed);
  const skip = new Set((Array.isArray(o.skip) ? o.skip : []).map(String));
  const scored = rows.map((r, i) => {
    let w = (r[0] === place ? 3 : 0);
    const names = mode === "plan" ? r[2] : r[5].map(x => x[0]);
    for (const n of names) { const ic = iconOf(n); if (ic && ids.includes(ic)) w += 2; }
    if (skip.has(r[1])) w -= 100;
    return { r, w: w + (hashStr(seed + "#" + i) % 1000) / 1000 };
  }).sort((a, b) => b.w - a.w).slice(0, count).map(x => x.r);
  return scored.map(mode === "plan" ? planEx : sceneEx);
}
const PLACE_COLORS = [["#3a2a1a", "#c08a3c"], ["#1f2f4a", "#d9893a"], ["#1d2b3a", "#4aa3a0"], ["#3a1f4a", "#ff5ca8"], ["#2a2a4a", "#6a8cff"], ["#2d2a22", "#e0a030"], ["#3a2b1c", "#e8944a"], ["#2a3a2a", "#d8b04a"]];
const PLACE_BAG = [2, 0, 1, 2, 3, 1, 0, 2];
// Local fallback scene from the bank (used when the model is down). Items get icons from their names, else a deterministic pick from `ids`.
function bankScene(o) {
  o = o || {};
  const ids = Array.isArray(o.ids) ? o.ids : [], recent = new Set((Array.isArray(o.recent) ? o.recent : []).map(String));
  const place = placeIndex(o.room), seed = String(o.seed == null ? "" : o.seed);
  const pool = BANK_SC.map((r, i) => ({ r, i })).filter(x => !recent.has(x.r[1]));
  const near = pool.filter(x => x.r[0] === place);
  const from = near.length ? near : pool.length ? pool : BANK_SC.map((r, i) => ({ r, i }));
  const pick = from[hashStr(seed + "|" + place + "|" + from.length) % from.length].r;
  const used = new Set();
  const items = pick[5].map((x, i) => {
    let sp = iconOf(x[0], ids);
    if (!sp || (used.has(sp) && ids.length > 4)) sp = ids[(hashStr(x[0]) + i) % ids.length];
    used.add(sp);
    return { n: x[0], sp, d: x[1], b: x[2], g: i < 2 };
  });
  const [a, b] = PLACE_COLORS[pick[0]] || PLACE_COLORS[0];
  const kw = items.slice(0, 3).map(i => i.n.split(" ")[0]);
  return { t: pick[1], s: pick[2], c: pick[3], q: items[0].sp, a, b, k: PLACE_BAG[pick[0]] || 0, ok: pick[4], kw, items };
}
