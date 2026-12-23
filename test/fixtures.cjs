// Valid (quality-gate-passing) model replies for tests. Allowed icon ids in tests: "tape" (+ whatever the request lists).
const item = (n, g) => ({ n, sp: "tape", d: "وصف قصير ومفهوم للغرض", b: "سلوك مضحك ومعروف عنه", g });
exports.sceneFx = (t) => ({ t: t || "الكهرب فصل وقت العزيمة", s: "في المطبخ والضيوف داخل", c: "طخّ!", q: "tape", a: "#3a2a1a", b: "#c08a3c", k: 2, ok: "رجعت الكهرب والضيوف ما حسّوا بشي!", kw: ["فيوز", "كشاف", "شمعة"], items: [item("كشاف الجوال", true), item("شريط لاصق", true), item("مروحة يد", false), item("شراب ناقص", false)] });
// Plan mode is a judge now: {verdict, comment, understanding}. Timeline/props/scene are built locally by the game.
// a model reply that honours the "It MUST contain: k in state st; ..." line of the scene3d prompt (family names -> a member)
const FAMK = { vehicle: "pickup", person: "man", animal: "camel" };
exports.scene3dFx = (prompt) => { const m = /It MUST contain: (.*)\./.exec(prompt || ""), objects = [];
  (m ? m[1].split("; ") : []).forEach((c, i) => { const [k, st] = c.split(" in state "), kk = k.split(" or ")[0]; objects.push({ k: FAMK[kk] || kk, st: st ? st.split(" or ")[0] : undefined, x: i * 1.6 - 1, z: -0.4 }); });
  // a real model always writes a state: a core entry without one ("elder") gets the calm default of its family (the worker rejects a missing state)
  const W = require("fs").readFileSync(require("path").join(__dirname, "../worker/ai-worker.mjs"), "utf8"), m3 = /S3PEOPLE = new Set\("([^"]+)"/.exec(W), PPL = new Set(m3 ? m3[1].split(" ") : []);
  objects.forEach(o => { if (!o.st) o.st = PPL.has(o.k) ? "stand" : "idle"; }); objects.push({ k: "man", st: "sweat", x: -3.2, z: 1.2 }, { k: "camel", st: "idle", x: 3.3, z: -1.6 });
  return { place: "desert", time: "day", weather: "clear", focus: 0, objects }; };
exports.planFx = () => ({ verdict: "logical", comment: "لزّقت الفيوز بالشريط… ورجع النور قبل لا يحسون الضيوف!", understanding: "يلصق الفيوز المفصول بالشريط" });
// the plan written as acting steps for the film (mode "steps")
exports.stepsFx = () => ({ steps: [{ do: "stick", a: "tape", b: "wall", rel: "on", cap: "ارمي الشريط" }] });
