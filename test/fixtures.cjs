// Valid (quality-gate-passing) model replies for tests. Allowed icon ids in tests: "tape" (+ whatever the request lists).
const item = (n, g) => ({ n, sp: "tape", d: "وصف قصير ومفهوم للغرض", b: "سلوك مضحك ومعروف عنه", g });
exports.sceneFx = (t) => ({ t: t || "الكهرب فصل وقت العزيمة", s: "في المطبخ والضيوف داخل", c: "طخّ!", q: "tape", a: "#3a2a1a", b: "#c08a3c", k: 2, ok: "رجعت الكهرب والضيوف ما حسّوا بشي!", kw: ["فيوز", "كشاف", "شمعة"], items: [item("كشاف الجوال", true), item("شريط لاصق", true), item("مروحة يد", false), item("شراب ناقص", false)] });
exports.planFx = () => ({ summary_ar: "لزّقت الفيوز بالشريط… والعزيمة نجت بأعجوبة!", outcome: "saved", props: [{ id: "tape", label: "شريط لاصق", icon: "tape" }], timeline: [
  { type: "enter", prop: "tape", x: 200, y: 330, fx: -90, fy: 330, dur: 0.4 }, { type: "aim", prop: "tape", x: 330, y: 220, dur: 0.35 }, { type: "launch", prop: "tape", x: 590, y: 290, dur: 0.5 },
  { type: "collide", x: 590, y: 290, dur: 0.25 }, { type: "comic_callout", text: "لزّقناها!", x: 330, y: 120, dur: 0.7 }, { type: "shake", dur: 0.3 }, { type: "comic_callout", text: "رجع النور!", x: 540, y: 110, dur: 0.9 }, { type: "result", dur: 1.2 }] });
