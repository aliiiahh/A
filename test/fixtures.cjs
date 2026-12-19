// Valid (quality-gate-passing) model replies for tests. Allowed icon ids in tests: "tape" (+ whatever the request lists).
const item = (n, g) => ({ n, sp: "tape", d: "وصف قصير ومفهوم للغرض", b: "سلوك مضحك ومعروف عنه", g });
exports.sceneFx = (t) => ({ t: t || "الكهرب فصل وقت العزيمة", s: "في المطبخ والضيوف داخل", c: "طخّ!", q: "tape", a: "#3a2a1a", b: "#c08a3c", k: 2, ok: "رجعت الكهرب والضيوف ما حسّوا بشي!", kw: ["فيوز", "كشاف", "شمعة"], items: [item("كشاف الجوال", true), item("شريط لاصق", true), item("مروحة يد", false), item("شراب ناقص", false)] });
// Plan mode is a judge now: {verdict, comment, understanding}. Timeline/props/scene are built locally by the game.
exports.planFx = () => ({ verdict: "logical", comment: "لزّقت الفيوز بالشريط… ورجع النور قبل لا يحسون الضيوف!", understanding: "يلصق الفيوز المفصول بالشريط" });
