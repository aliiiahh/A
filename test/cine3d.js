// Run: node test/cine3d.js [part…]   (parts: intro fix verbs1 verbs2 places helpers literal steps1 steps2 steps3 looks sides1 sides2 sides3; all of them, side by side, when none is named)
// The 3D films, watched by a machine. Every disaster of the bank is played as an intro, every one gets a fix film, and every action a plan can
// name is acted at least once. A film fails when: anything goes through anything, somebody walks or floats through the scenery, an item flies
// although the plan never said throw, an action or an item of the plan is not shown, the film is shorter than 10 s or longer than 50 s,
// the camera sits inside something or cuts off the head of the person it is about, or a thobe does not follow the legs under it.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const TYPE = { ".js": "text/javascript", ".css": "text/css", ".html": "text/html" };
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { const b = fs.readFileSync(path.join(root, f)); s.setHeader("content-type", TYPE[path.extname(f)] || "application/octet-stream"); s.end(b); } catch (e) { s.statusCode = 404; s.end(); } });
const PARTS = ["intro", "fix", "verbs1", "verbs2", "places", "helpers", "literal", "steps1", "steps2", "steps3", "looks", "sides1", "sides2", "sides3", "sense"], want = process.argv.slice(2).filter(a => PARTS.includes(a)), RUN = want.length ? want : PARTS;

/* runs in the page */
async function watch(part) {
  await V3.load();
  const titles = Object.keys(SCENES3D), bad = [], T = MD3.T, cat = Object.keys(IC.cat).map(k => getItem("c" + k)).filter(Boolean), OC = ["saved", "chaotic_fail", "backfire", "absurd_win"];
  const find = re => { const it = cat.find(i => re.test(i.n)); if (!it) throw new Error("no item " + re); return { id: it.id, label: it.n, icon: it.sp }; };
  const scene = t => Object.assign({}, D.sc[0], { t, s: "" }); let n = 0;
  const film = (t, plan, opt) => { n++; try { const v = V3.make(V3.stub(), plan, scene(t), opt || {}); if (!v) bad.push(t + ": no film"); return v; } catch (e) { bad.push(t + ": " + e.message); return null; } };
  const box = new T.Box3(), p = new T.Vector3();
  // the camera, four times a second: never in or against anything, never past the head of the person the shot is about
  const camera = v => {
    const F = v.film, W = v.W, cam = v.cam, all = W.A.slice(); if (W.hero && !all.includes(W.hero.A)) all.push(W.hero.A);
    for (let t = 0; t < F.dur; t += .25) {
      v.at(t); v.scene.updateMatrixWorld(true); cam.aspect = 16 / 9; cam.updateProjectionMatrix(); cam.updateMatrixWorld();
      const sh = F.shots.filter(s => s.t0 <= t).pop() || F.shots[0], who = new Set(sh.who || []), fol = sh.fol || sh.a.fol; if (fol) who.add(fol.A);
      const tv = Math.tan(cam.fov * Math.PI / 360), th = tv * 16 / 9;
      for (const A of all) {
        if (W.FLAT.test(A.k)) continue; let near = 9;
        A.I.g.traverseVisible(o => { if (!o.isMesh) return; if (!o.geometry.boundingBox) o.geometry.computeBoundingBox(); box.copy(o.geometry.boundingBox).applyMatrix4(o.matrixWorld); near = Math.min(near, box.distanceToPoint(cam.position)); });
        if (near < .12) return "the camera is inside " + A.k + " at " + t.toFixed(1);
        if (who.has(A) && A.per && A.I.R && A.I.R.head) { A.I.R.head.getWorldPosition(p); p.y += .75; p.applyMatrix4(cam.matrixWorldInverse); const y = p.z < -.1 ? p.y / (-p.z * tv) : 9, x = p.z < -.1 ? p.x / (-p.z * th) : 9; if (y > .9 || Math.abs(x) > 1.02) return "the head of " + A.k + " is cut off at " + t.toFixed(1); }
      }
    } return ""; };
  const THROW = /^(throw|shoot|roll|kick)$/;
  // one fix film, everything about it
  const check = (t, plan, o) => {
    const v = film(t, plan); if (!v) return; const F = v.film, name = "«" + plan.text + "» on «" + t + "» [" + plan.outcome + "]: ", ks = F.ops.map(x => x.k), out = v.audit(.25);
    if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long");
    if ((F.items || []).some(x => x.keys.some(k => k.m === "fly")) && !ks.some(k => THROW.test(k))) out.push("an item is thrown, nobody said throw");
    (o && o.verbs || []).forEach(k => { if (!ks.includes(k)) out.push("the action " + k + " is not acted (" + ks.join(",") + ")"); });
    plan.props.forEach(q => { if (!(F.items || []).some(x => x.p.id === q.id)) out.push("the item " + q.label + " is not shown"); });
    if (o && o.cam) { const c = camera(v); if (c) out.push(c); }
    if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); };

  if (part === "intro") for (const t of titles) {
    const v = film(t, null, { intro: 1 }); if (!v) continue; const a = v.audit(.25); if (v.W.lost && v.W.lost.length) a.push("left out: " + v.W.lost.join(",")); if (a.length) bad.push("the intro of «" + t + "»: " + a.slice(0, 3).join("; ")); v.dispose(); }

  if (part === "fix") {
    // the plan of the bug report, word for word
    const REPORT = { props: [find(/^جوال/), find(/^يد ألعاب/), find(/^سندويتش/)], text: "الارتفاع بأستعمال الجوال ويد الالعاب وكل السنودويتش" };
    const PL = [{ props: [find(/^لزق/), find(/قارورة ماء/)], text: "لزقته باللزق ثم رشيت عليه ماء" }, { props: [find(/^مطرقة/), find(/^كرة/)], text: "ضربته بالمطرقة وبعدين رميت عليه الكرة" }, { props: [find(/^حبل/), find(/^مظلة/)], text: "" }, { props: [find(/^سلّم/)], text: "صعدت على السلم وصلحته" }];
    titles.forEach((t, i) => { const q = PL[i % 4]; check(t, Object.assign({ outcome: OC[(i >> 2) % 4] }, q), { cam: i % 5 === 0 }); if (i % 4 === 0) check(t, Object.assign({ outcome: OC[(i >> 2) % 4] }, REPORT), { verbs: ["rise", "eat"], cam: i % 8 === 0 }); });
  }

  // played at sixty pictures a second: what is pulled at or lifted shakes in its place, and stands just where it stood when that is over
  if (part === "fix") for (const [t, text] of [["الطابعة علقت", "سحبت الطابعة ورفعتها"], ["الكنب انفتق", "رفعت الكنب ودفيته"], ["المكيف مات", "شلت المكيف وسحبته"]]) {
    const v = film(titles.find(x => x.startsWith(t)), { outcome: "backfire", props: [], text }); if (!v) continue;
    for (const w of v.film.wob || []) {
      const m = w.A.I.model; v.at(Math.max(0, w.t0 - .1)); const y0 = m.position.y, x0 = m.position.x; let up = 0;
      for (let q = w.t0 - .05; q < w.t1; q += 1 / 60) { v.at(q); up = Math.max(up, m.position.y - y0); }
      v.at(w.t1 + .02); if (up > .5 || Math.abs(m.position.y - y0) > .15 || Math.abs(m.position.x - x0) > .15) bad.push("«" + text + "»: " + w.A.k + " goes up " + up.toFixed(2) + " and stays at " + (m.position.y - y0).toFixed(2)); }
    v.dispose(); }

  if (part === "verbs1" || part === "verbs2") {
    const acts = Object.keys(LEX.byK), half = part === "verbs1" ? 0 : 1, SAID = { grow: "كبرت", shrink: "صغرت", stretch: "مديت", melt: "ذوبت", copy: "نسخت", sink: "غرقت", freeze: "جمدت", flip: "قلبت", vanish: "اخفيت" };
    acts.forEach((k, i) => { if (i % 2 !== half) return; const a = LEX.byK[k], it = cat.find((x, j) => LEX.afford(x.id) === k && j % 3 === i % 3) || cat[(i * 37) % cat.length];
      check(titles[(i * 7 + 5) % titles.length], { outcome: OC[i % 4], props: [{ id: it.id, label: it.n, icon: it.sp }], text: (SAID[k] || a.x[0]) + " " + it.n }, { verbs: k === "use" ? [] : [k], cam: 1 }); });
  }

  // «حط اللوح تحت الكفر» puts it under the tire: whatever the item, the place he says is where it ends up, on the floor or on something, never in the air
  if (part === "places") {
    const S = [["الكفر انفجر", "السيارة"], ["الكفر انفجر", "الكفر"], ["السيارة غرزت", "السيارة"], ["المكيف", "المكيف"], ["الثلاجة", "الثلاجة"], ["الكيكة طاحت", "الطاولة"], ["الكل نايم", "النايم"], ["الطابعة", "الطابعة"], ["الضيف جلس", "الضيف"]];
    const I = [/^لوح خشب/, /^طوبة/, /^وسادة/, /^كرسي/, /^دلو/, /^كتاب/, /^مطرقة/, /^كرة/, /^فانوس/], R = [["تحت", "under"], ["فوق", "on"], ["جنب", "beside"], ["قدام", "front"], ["ورا", "behind"]];
    S.forEach(([t, th], i) => R.forEach(([w, rel], j) => {
      const it = find(I[(i * 2 + j) % I.length]), plan = { props: [it], text: "حط " + it.label + " " + w + " " + th, outcome: OC[(i + j) % 4] }, name = "«" + plan.text + "» on «" + t + "»: ";
      const v = film(titles.find(x => x.startsWith(t)), plan); if (!v) return; const out = v.audit(.25), F = v.film, W = v.W, o = F.ops.find(o => o.it) || {}, ks = ((F.items[0] || {}).keys || []);
      if (o.rel !== rel || !o.tgt) out.push("read as " + o.rel + " of " + (o.tgt ? o.tgt.k : "nothing"));
      else if (!(o.tgt.per && rel === "on")) {   // (on somebody's head it is worn)
        const k = ks.filter(k => k.m === "at").pop(), b = W.box(o.tgt);
        if (!k) out.push("it is not put anywhere"); else {
          const d = W.cdist(b, k.p[0], k.p[2]);
          if (d > (rel === "on" ? .3 : b.y0 > 1.9 ? 2.2 : 1.9)) out.push("it is " + d.toFixed(1) + " away from " + o.tgt.k);
          if (rel === "on" ? !k.rs : k.p[1] > (o.tgt.sup ? b.y0 : 0) + .9) out.push("it hangs at " + k.p[1].toFixed(1)); } }
      if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); }));
    // what is put on top of something that moves goes with it, and is still up there at the end
    [["الباص فات", "الباص"], ["الخيمة طارت", "الخيمة"], ["السيارة غرزت", "السيارة"]].forEach(([t, th]) => ["saved", "backfire"].forEach(oc => { const it = find(/^دبدوب/), plan = { props: [it], text: "حط " + it.label + " فوق " + th, outcome: oc };
      const v = film(titles.find(x => x.startsWith(t)), plan); if (!v) return; const out = v.audit(.2), k = v.film.items[0].keys.slice(-1)[0]; if (k.m !== "at" || !k.rs) out.push("it is not on top any more at the end (" + k.m + ")");
      if (out.length) bad.push("«" + plan.text + "» on «" + t + "» [" + oc + "]: " + out.slice(0, 3).join("; ")); v.dispose(); }));
    // every item of the game is a real thing in the hand, not its picture
    for (const k of Object.keys(IC.cat)) { n++; const M = ITEM3D.make("c_" + k), b = M && M.box; if (!M || !(b.x1 - b.x0 > .05) || !(b.y1 - b.y0 > .01) || b.y0 < -.07 || Math.max(b.x1 - b.x0, b.y1 - b.y0, b.z1 - b.z0) > 3.2) bad.push("the item " + IC.cat[k][0] + " has no good model"); }
  }

  // the others who come when they are called, or who are there, and do what the plan says
  if (part === "helpers") {
    const H = [["السيارة غرزت", "اتصلت على السطحة وسحبت السيارة"], ["السيارة غرزت", "جا الهليكوبتر وشال السيارة"], ["السيارة غرزت", "ركبت الجمل ورحت للبقالة وجبت موية"], ["السيارة غرزت", "ناديت الشباب ودفينا السيارة"], ["المكيف", "طلبت من العامل يصلح المكيف"],
      ["المكيف", "صرخت على الضيف وطردته"], ["الكل نايم", "صحيت الكل"], ["الضيف جلس", "اعتذرت من الضيف وبست راسه"], ["الثلاجة", "وصل الدفاع المدني ورش الموية"], ["العروس", "العروس رقصت والكل صفق"], ["الجوال طاح", "جا الجني وطلع الجوال"], ["الكفر انفجر", "طلبت تاكسي ورحت الفندق"],
      ["الكنب", "كتبت رسالة وعلقتها على الجدار"], ["الشاي", "مسحت السفرة وضحكت"], ["الدراجة", "طرت فوق السجادة"], ["المصعد", "ضربت المصعد وبكيت"]];
    H.forEach(([t, text], i) => check(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text }, { cam: i % 2 === 0 }));
  }

  // every side of every place: it is drawn, what is built into its wall stands there, nobody walks into that wall and no camera looks from behind it
  if (/^sides/.test(part)) {
    const PLANS = ["دفيته بيدي", "ناديت العامل يصلحه", "شلته وحطيته بعيد"];
    Object.keys(SSPEC.SIDES).filter((p, i) => i % 3 === +part[5] - 1).forEach(p => {
      if (Object.keys(MD3.SIDES[p] || {}).sort().join() !== SSPEC.SIDES[p].slice().sort().join()) bad.push("the sides of " + p + " in scenespec.js and env3d-sides.js differ");
      SSPEC.SIDES[p].forEach((d, j) => {
        const mine = titles.filter(t => { const h = SCENES3D[t].split(" ")[0].split("/"); return h[0] === p && (h[1] || "").split("+").includes(d); }); if (!mine.length) bad.push("nothing happens at " + p + "/" + d);
        const other = titles.filter(t => SCENES3D[t].startsWith(p) && !mine.includes(t));
        mine.concat(other.slice(j * 2, j * 2 + 2)).forEach((t, i) => ["intro", "fix"].forEach(m => {
          const spec = SSPEC.forScenario(scene(t)); spec.side = d; if (i % 3 === 1) spec.time = "night";
          const v = film(t, m === "intro" ? null : { outcome: OC[i % 4], props: [], text: PLANS[(i + j) % 3] }, { intro: m === "intro", spec }); if (!v) return; const W = v.W, E = W.env, F = v.film, out = v.audit(.25), name = m + " of «" + t + "» at " + p + "/" + d + ": ";
          if (E.view !== d) out.push("another side is shown");
          if (mine.includes(t) && W.lost && W.lost.length) out.push("left out: " + W.lost.join(","));
          if (E.wall != null) { W.A.concat(W.hero ? [W.hero.A] : []).forEach(A => { if (!A.slot && !A.sup && A.z < E.wall + (A.per ? .5 : 0)) out.push(A.k + " stands in the wall (" + A.z.toFixed(1) + ")"); });
            for (let t = 0; t < Math.min(F.dur, 50); t += .5) { v.at(t); if (v.cam.position.z < E.wall + .3) { out.push("the camera is behind the wall at " + t.toFixed(1)); break; } const g = W.hero && W.hero.A.I.g; if (g && g.visible && g.position.z < E.wall + .35 && g.position.y < 1) { out.push("he is in the wall at " + t.toFixed(1)); break; } } }
          if (m === "intro" && mine.includes(t) && E.slots) W.A.forEach(A => { if (A.k in E.slots && !A.o.v && !A.sup && !/^(fallen|flying)$/.test(A.st0) && !A.slot) out.push(A.k + " is not in its place in the wall"); });
          if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); })); }); });
    // (the stolen shoe is stolen where shoes are left: at the door of the diwaniya, from outside)
    const sp = SSPEC.forScenario(scene(titles.find(t => t.startsWith("الحذاء اختفى")))); if (sp.place !== "majlis" || sp.side !== "door") bad.push("the shoe does not disappear at the door");
  }

  // whatever the in-game AI answers, there is a film, and it plays to the end: every verb it may use, done to him, to something new, with it and by it
  if (/^steps/.test(part)) {
    const ODDS = ["robot", "tree", "giraffe", "chair", "ball", "ant", "king", "moon"], SC = [["السيارة غرزت", "pickup"], ["الثلاجة", "fridge"], ["الكيكة طاحت", "cake"]];
    const run = (t, steps, text, i, clean) => { const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text, steps, ai: 1 }); if (!v) return; if (steps && v.film.ops.length === 0) bad.push("nothing is acted: " + JSON.stringify(steps)); try { const a = v.audit(clean ? .2 : .6); if (clean && a.length) bad.push(text + ": " + a[0]); } catch (e) { bad.push(JSON.stringify(steps || text) + ": " + e.message); } };
    window.__DO.forEach((d, i) => { if (i % 2 !== +part[5] - 1) return; /* (steps3: only what follows) */ const [t, f] = SC[i % 3], o = ODDS[i % 8], fx = d === "fx" ? { fx: "rain" } : {};
      run(t, [{ do: d, a: "me", ...fx }, { do: d, a: o, ...fx }], "سويت شي ما ينفهم", i); run(t, [{ do: d, a: f, b: o, rel: "on", ...fx }, { do: "go", b: "house", by: o }], "سويت شي ما ينفهم", i); run(t, [{ do: "copy", a: o, n: 3 }, { do: d, b: f, by: o, ...fx }], "سويت شي ما ينفهم", i); });
    if (part !== "steps3") return { n, bad };
    // (what it did answer once: a thing first acted upon, that then acts itself)
    run("السيارة غرزت", [{ do: "copy", a: "ant", n: 9 }, { do: "carry", a: "car", b: "ant", rel: "on" }, { do: "go", b: "house", by: "ant" }], "خليت مية نملة تشيل السيارة", 0, 1);
    run("الثلاجة", [{ do: "put", a: "fridge", b: "ac", rel: "on" }, { do: "put", a: "robot", b: "icecream", rel: "on" }, { do: "push", a: "icecream", b: "neighbors", by: "robot" }], "سويت روبوت يوزع آيس كريم", 0, 1);
    // (whoever was told goes on doing it, also where the answer does not say so again; and he sets it down where he was told to)
    const ends = (t, text, steps, who, what, on) => { const v = film(titles.find(x => x.startsWith(t)), { outcome: "saved", props: [], text, steps, ai: 1 }); if (!v) return; const o = v.film.ops.filter(o => o.tgt2).pop(), a = v.audit(.2); if (!o || o.a.k !== who || o.b.k !== what || o.tgt2.k !== on) bad.push(text + ": " + v.film.ops.map(o => o.k + (o.a && o.a.k || "")).join(" ")); else if (!o.b.sup && !(o.b.x !== undefined && /^(sea|pool)$/.test(on) && Math.abs(o.b.x - o.tgt2.x) < 3)) bad.push(text + ": it does not end up there"); if (a.length) bad.push(text + ": " + a[0]); };
    ends("الكيكة طاحت", "خليت الديناصور يحضن الكيكة ويرجعها على الطاولة", [{ do: "come", by: "dino", cap: "خليت الديناصور" }, { do: "carry", a: "cake", b: "round_table", cap: "يحضن الكيكة" }, { do: "put", a: "cake", b: "round_table", rel: "on" }], "dino", "cake", "round_table");
    ends("الثلاجة", "قلت للروبوت يشيل الثلاجة ويحطها فوق السيارة", [{ do: "say", a: "robot", say: "شيلها", cap: "قلت للروبوت" }, { do: "put", a: "fridge", b: "car", rel: "on", cap: "يشيل الثلاجة ويحطها فوق السيارة" }], "robot", "fridge", "sedan");
    ends("السيارة غرزت", "الأخطبوط يرمي السيارة في البحر", [{ do: "throw", a: "pickup", b: "sea", by: "octopus", rel: "in", cap: "الأخطبوط يرمي السيارة في البحر" }], "octopus", "pickup", "sea");
    // (and the same for whoever comes when he is called, as the game reads it by itself and as the AI answers it)
    const heft = (t, text, steps, who, what, on) => { const v = film(titles.find(x => x.startsWith(t)), Object.assign({ outcome: "saved", props: [], text }, steps ? { steps, ai: 1 } : {})); if (!v) return; const i = v.film.ops.findIndex(o => o.rig === "heft"), o = v.film.ops[i], a = v.audit(.2); if (!o || o.who.c !== who || o.a.k !== what || o.b.k !== on) bad.push(text + ": " + v.film.ops.map(o => o.k).join(" ")); else if (!v.film.tries.some(t => t.rig === "heft" && t.ok)) bad.push(text + ": it could not be shown"); if (a.length) bad.push(text + ": " + a[0]); };
    heft("الثلاجة", "ناديت روبوت يشيل الثلاجة ويحطها فوق السيارة وبعدين يرقص", null, "robot", "fridge", "sedan");
    heft("الثلاجة", "ناديت العامل يحط الثلاجة فوق السيارة", null, "worker", "fridge", "sedan");
    heft("السيارة غرزت", "جا العملاق ورمى السيارة في البحر", null, "giant", "pickup", "sea");
    heft("الثلاجة", "جا العملاق ورمى الثلاجة في البحر", null, "giant", "fridge", "sea");
    ends("الثلاجة", "الأخطبوط يرمي الثلاجة في البحر", null, "octopus", "fridge", "sea");
    heft("الثلاجة", "سويت شي ما ينفهم", [{ do: "put", a: "fridge", b: "car", rel: "on", by: "worker" }], "worker", "fridge", "sedan");
    // (and what is done to a thing shows on it, whoever does it: it melts, freezes, turns into something else; into the hole he goes)
    const done = (t, text, steps, ks) => { const v = film(titles.find(x => x.startsWith(t)), Object.assign({ outcome: "saved", props: [], text }, steps ? { steps, ai: 1 } : {})); if (!v) return; const O = v.film.ops, a = v.audit(.2); if (O.map(o => o.k + ":" + (o.rig || "")).filter(k => ks.includes(k)).length !== ks.length) bad.push(text + ": " + O.map(o => o.k + ":" + (o.rig || "")).join(" ")); else if (v.film.tries.some(t => t.rig && !t.ok)) bad.push(text + ": not shown"); const f = v.W.focus, c = v.film.cueOf(f); if (/ذوب/.test(text) && f.fp.y1 > 1.5) bad.push(text + ": it did not melt"); if (/حول/.test(text) && !c.skin) bad.push(text + ": it is what it was"); if (/جمد/.test(text) && !v.film.tints.some(t => t.A === f && t.col === 0xa8e4ff)) bad.push(text + ": no ice"); if (a.length) bad.push(text + ": " + a[0]); };
    done("الكيكة طاحت", "استدعيت تنين يذوب الكيكة", [{ do: "come", by: "dragon", cap: "استدعيت تنين" }, { do: "melt", a: "cake", cap: "يذوب الكيكة" }], ["melt:act"]);
    done("السيارة غرزت", "الروبوت حول السيارة إلى ديناصور", [{ do: "become", a: "pickup", b: "dino", by: "robot", cap: "الروبوت حول السيارة" }], ["become:works"]);
    done("الثلاجة", "جا الجني وجمد الثلاجة", null, ["freeze:works"]);
    done("الجوال طاح", "خليت البطريق ينزل البالوعة ويجيب الجوال ويحطه فوق الكرسي", [{ do: "come", by: "penguin", cap: "خليت البطريق" }, { do: "enter", b: "manhole", cap: "ينزل البالوعة" }, { do: "lift", a: "phone", cap: "ويجيب الجوال" }, { do: "put", a: "phone", b: "chair", rel: "on", cap: "ويحطه فوق الكرسي" }], ["enter:act", "lift:act", "put:act"]);
    ["جمدت نفسي", "لونت نفسي احمر", "ذوبت نفسي"].forEach((x, i) => run("السيارة غرزت", null, x, i, 1));
  }

  // literally what he wrote: the rope goes from the car to the pole, and whatever is named is changed, moved or danced as said
  if (part === "literal") {
    const HOLE1 = "الجوال طاح", TIRE = "الكفر انفجر", CAKE = "الكيكة طاحت", CAR = "السيارة غرزت", FR = "الثلاجة", AC = "المكيف", L = [[CAR, "اربط السيارة بالعمود", "tie", "pole"], [CAR, "سوف أقوم بربط المركبة بالشجرة", "tie", "tree"], [CAR, "اربط السيارة بالجمل وخليه يسحبها", 0, "camel"], [FR, "اربط الثلاجة بالعمود", "tie", "column"],
      [CAR, "شلت السيارة وحطيتها فوق القارب", "bring", "boat"], [FR, "صغّر الثلاجة وحطها في جيبي", "size"], [CAR, "حوّل السيارة إلى ديناصور", "become"], [CAR, "اقلب السيارة", "flip"], [CAR, "قسمت السيارة نصين", "split"], [AC, "كبّر المكيف", "size"], [FR, "ارم الثلاجة في المسبح", "toss", "pool"],
      [CAR, "خليت السيارة ترقص", "act"], [CAR, "انسخ السيارة", "dup"], [FR, "جمّد الثلاجة", "colour"], [AC, "اخفِ المكيف", "vanish"], ["الكيكة طاحت", "ضع الكعكة فوق المائدة", "bring", "round_table"], [CAR, "ادفعوا السيارة نحو البحر", 0, "sea"],
      [CAR, "جا إعصار وشال السيارة", "act", "tornado"], [CAR, "جبت زرافة ترفع السيارة", "act", "giraffe"], [CAR, "خليت الدب يدف السيارة", "act", "bear"], [HOLE1, "نزلت فار يجيب الجوال", "act", "mouse"], [CAR, "ركبت على الديناصور", "mount", "dino"], [FR, "طلعت فوق البيت", "mount", "house"], [CAR, "السيارة تطيح", "act"], [CAR, "نفخت عليها وطارت السيارة", 0], [CAR, "ركبت النخلة", "mount", "palm"], [FR, "طلعت الثلاجة فوق السطح", "bring", "house"], [FR, "خليت الثلاجة تركض في البيت", "act"],
      // the missing one of the pair is found where he said (or fetched), and set down on its dotted outline
      ["الحذاء اختفى", "دورت على الفردة الثانية ولقيتها ورا الباب", "found"], ["الحذاء اختفى", "لقيت الحذاء الثاني تحت الدولاب", "found"], ["الحذاء اختفى", "جبت الفردة الضايعة", "found"], ["الحذاء اختفى", "لحقت الحرامي وأخذت الحذاء منه", "found"], ["الحذاء اختفى", "found the other shoe behind the door", "found"], ["الحذاء اختفى", "القط سرق الحذاء ورجعته منه", "thief"], ["الحذاء اختفى", "القرد جاب الحذاء الثاني", "found"], ["الحذاء اختفى", "الجني سرق الحذاء", "thief"],
      // whoever he gives to, rides or hits stands there from the start, and does his part
      ["الحذاء اختفى", "اعطي القطة السمكة وترجع الحذاء", "found", "cat"], ["الحذاء اختفى", "اعطي الببغاء السمكة عشان يرجع الحذاء", "found", "parrot"], ["الحذاء اختفى", "اخبط الببغاء اللي سرق الحذاء", "thief"], ["الحذاء اختفى", "ركبت الببغاء", "mount", "bigparrot"], ["البالونة فرقعت", "حضنت العروس وهديتها"],
      // whatever has a name: things to eat, tools, toys, people of tales, and the moon up in the sky
      [CAR, "حطيت زلاجة تحت السيارة ودفيتها", "bring", "skate"], [CAR, "ناديت الملك يدف السيارة", 0, "king"], [CAR, "طيرت طيارة ورقية وربطتها بالسيارة", "moor", "kite"], [TIRE, "بدلت الكفر بدونات", "become"], [CAKE, "اكلت الكيكة وحطيت برقر مكانها", "pocket"], [FR, "رميت الثلاجة للقمر", "toss", "moon"], [TIRE, "جاء رائد فضاء واخذ السيارة للقمر", "voyage", "astronaut"], [FR, "طرت للقمر", "voyage", "moon"], [FR, "سكرت الباب", "shut"], [CAR, "عطيت الكنغر السيارة يشيلها", "act", "kangaroo"], [CAR, "حطيت دونات عملاقة فوق السيارة", "bring", "donut"], [CAR, "حولت السيارة الى بيتزا وأكلتها", "become"], [AC, "رميت القمر على المكيف", "toss", "moon"], [CAKE, "عزفت على القيثارة ورقصت", 0, 0, "x:guitar"], [FR, "قصيت السلك بالمقص", 0, 0, "x:scissors"], [CAR, "كبرت المظلة", "size", "umbrella"], [CAKE, "قسمت البيتزا نصين", "split", "pizza"], [AC, "كسرت التلفزيون", 0, "tv"], [HOLE1, "ارسلت قطة تجيب الجوال", 0, "cat"], [FR, "حطيت الثلاجة فوق جبل ثلج", "bring", "mountain"]];
    L.forEach(([t, text, rig, k, item], i) => {
      const name = "«" + text + "»: ", v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 2 ? 3 : 0], props: [], text }); if (!v) return; const out = v.audit(.2), F = v.film, W = v.W;
      if (rig && !F.ops.some(o => o.rig === rig)) out.push("acted as " + F.ops.map(o => o.rig || o.k)); const B = k && W.A.find(a => a.k === k); if (k && !B) out.push("there is no " + k); if (item && !F.items.some(q => q.p.id === item)) out.push("no " + item + " in his hand");
      if (F.dur < 10 || F.dur > 50) out.push(F.dur.toFixed(1) + " s long");
      if (rig === "tie") { const r = F.ropes.find(r => r.keep); if (!r) out.push("no rope is left between them"); else { const A = r.a.A || r.a, C = r.b.A; if (C !== B) out.push("the other end is not on the " + k); if (!A || A === B) out.push("both ends are on the " + k); } }
      if (out.length) bad.push(name + out.slice(0, 3).join("; ")); v.dispose(); });
    // the steps the server writes are acted as they are, with something it drew itself
    const T0 = [{ n: "penguin", parts: [{ g: "ball", s: [1, 1.5, 1], p: [0, .75, 0], c: "#222222" }, { g: "ball", s: [.6, .6, .6], p: [0, 1.7, 0], c: "#ffffff" }] }];
    [[CAR, [{ do: "tie", a: "pickup", b: "pole", cap: "اربطها" }, { do: "tow", a: "pickup" }]], [AC, [{ do: "put", a: "penguin", b: "ac", rel: "under", cap: "بطريق تحت المكيف" }]], [FR, [{ do: "swallow", by: "dino", a: "fridge" }, { do: "dance", by: "dino" }, { do: "fx", fx: "fireworks" }]], [CAR, [{ do: "fly", by: "pickup" }, { do: "say", say: "وداعاً" }]], [FR, [{ do: "wear", a: "fridge", with: "hat" }, { do: "sleep", by: "fridge" }]], [CAR, [{ do: "hit", by: "lightning", a: "pickup" }, { do: "ride", a: "bear" }, { do: "dance", by: "bear" }]]].forEach(([t, steps], i) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[i % 4], props: [], text: "كلام ما ينفهم أبداً", steps, things: T0 }); if (!v) return; const out = v.audit(.2); if (v.film.ops.length < steps.length) out.push("only " + v.film.ops.length + " of " + steps.length + " steps");
      if (out.length) bad.push("steps " + JSON.stringify(steps).slice(0, 60) + ": " + out.slice(0, 3).join("; ")); v.dispose(); });
    // what the game's AI answered to hard sentences: a board under the car is really under it (and goes with it), what was swapped is there and is ridden,
    // a rope holds both things, soup is poured, a crown stays on top of a cake that is set back on its feet
    const SK = [{ n: "hoverboard", parts: [{ g: "box", s: [1.5, .1, .5], p: [0, .25, 0], c: "#e0402f" }, { g: "cyl", s: [.2, .2, .6], p: [-.5, .1, 0], c: "#22262e" }, { g: "cyl", s: [.2, .2, .6], p: [.5, .1, 0], c: "#22262e" }] }], DN = [{ n: "donut", parts: [{ g: "ring", s: [1.8, .6, 1.8], p: [0, 0, 0], c: "#d99a55" }, { g: "ring", s: [1.7, .4, 1.7], p: [0, .3, 0], c: "#ff7ab8" }] }], at = (v, k, t) => { const c = v.film.cues.find(c => c.A.k === k); return CF.posAt(c, t); };
    [[CAR, [{ do: "put", a: "hoverboard", b: "pickup", rel: "under" }, { do: "push", a: "hoverboard", by: "fan" }], SK, v => { const t = v.film.hit - .4, a = at(v, "custom", t), b = at(v, "pickup", t), b0 = at(v, "pickup", 1); return Math.hypot(a.x - b.x, a.z - b.z) > .3 ? "the board is not under the car" : (b.y || 0) < .1 ? "the car is not up on the board" : Math.hypot(b.x - b0.x, b.z - b0.z) < .5 ? "the car did not roll" : ""; }],
      ["الكفر انفجر", [{ do: "swap", a: "tire", b: "donut" }, { do: "pour", a: "chocolate", b: "donut" }], DN, v => !v.film.ops.some(o => o.rig === "become") ? "no swap" : !v.film.ops.some(o => o.k === "pour" && o.tint) ? "no chocolate" : ""],
      [CAR, [{ do: "swap", a: "pickup", b: "camel" }, { do: "climb", a: "camel" }], [], v => v.film.ops[1].rig === "mount" && v.film.cues.some(c => c.A === v.W.hero.A && c.P.some(p => p.y > .8)) ? "" : "he is not up on the camel"],
      [AC, [{ do: "tie", a: "balloon", b: "ac" }], [], v => { const r = v.film.ropes.find(r => r.keep); return !r ? "no rope" : [r.a.A.k, r.b.A.k].sort().join() === "ac,balloon" ? "" : "the rope is on " + r.a.A.k; }],
      ["الكيكة طاحت", [{ do: "stick", a: "cake", b: "glue" }, { do: "put", a: "crown", b: "cake", rel: "on" }, { do: "sorry", b: "bride" }], [], v => { const c = v.film.cueOf(v.W.A.find(a => a.k === "cake")), k = v.film.items.find(i => i.p.id === "x:crown").keys.filter(k => k.m === "at").pop(); return c.S[0].v !== "fallen" ? "the cake did not fall" : c.S[c.S.length - 1].v === "fallen" ? "the cake is not set back on its feet" : !k || k.t < v.film.hit || k.p[1] < 1.2 ? "no crown on the cake at the end" : ""; }],
      [FR, [{ do: "put", a: "soup", b: "fridge", rel: "on" }], [], v => v.film.ops[0].k === "pour" ? "" : "not poured"], ["الدلة", [{ do: "flip", a: "carpet" }, { do: "sit", a: "carpet" }], [], v => v.film.tints && v.film.tints.length ? "" : "the carpet is not turned over"]].forEach(([t, steps, things, ok], i) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: OC[0], props: [], text: "كلام ما ينفهم أبداً", steps, things }); if (!v) return; const w = ok(v), out = v.audit(.2); if (w) out.unshift(w);
      if (out.length) bad.push("answer " + JSON.stringify(steps).slice(0, 60) + ": " + out.slice(0, 3).join("; ")); v.dispose(); });
  }

  // every deed has a result anyone would expect of it
  if (part === "sense") {
    const st = (F, A, t) => { const c = F.cueOf(A), s = c && c.S.filter(q => q.t <= t).pop(); return s ? s.v : A.st0; }, look = (t, text, o, fn) => {
      const v = film(titles.find(x => x.startsWith(t)), { outcome: o, props: [], text }); if (!v) return; const F = v.film, W = v.W, out = v.audit(.2), ops = F.ops.map(q => q.k).join(); fn(F, W, (ok, what) => { if (!ok) out.push(what + " (" + ops + ")"); });
      if (out.length) bad.push("«" + text + "» " + o + ": " + out.slice(0, 3).join("; ")); v.dispose(); };
    // it works: it comes right while he is at it, not a while after, and nobody cheers before that
    for (const [t, text] of [["الدلة انكبت", "نشفت القهوة بالمناديل"], ["الكنب انفتق", "لزقت الفتق باللزق"], ["الأنبوب يقطر", "لفيت الأنبوب باللزق"]]) look(t, text, "saved", (F, W, no) => {
      no(F.mode === "ok", "mode " + F.mode); no(st(F, W.focus, F.hit - 3) !== st(F, W.focus, F.hit + 1.2), "nothing changes when it is solved"); const h = F.cueOf(W.hero.A), c = h.Q.find(q => q.v === "cheer"); no(c && c.t > F.hit, "he cheers before it is solved"); });
    // it does not hold: right for a moment, then wrong again
    look("الكنب انفتق", "لزقت الفتق باللزق", "chaotic_fail", (F, W, no) => { no(F.mode === "fake" || F.mode === "worse", "mode " + F.mode); no(F.cueOf(W.hero.A).Q.some(q => /^(oops|cry)$/.test(q.v)), "he is not sorry"); });
    look("الأطفال حطوا لعبة", "طلعت اللعبة بالملعقة", "saved", (F, W, no) => { const A = W.A.find(a => a.k === "toy"); no(A && !A.sup, "the toy is still in the rice"); });
    look("الجوال طاح", "نزلت المغناطيس وطلعت الجوال", "saved", (F, W, no) => no(F.ops.length === 1 && F.ops[0].k === "remove" && F.ops[0].it, "the magnet does not pull it out"));
    look("الإشارة علقت", "اتصلت على البلدية", "saved", (F, W, no) => no(W.A.some(a => a.help), "nobody comes"));
    look("البالون الكبير", "طلعت السلم ومسكت البالون", "saved", (F, W, no) => no(F.ops.length === 1 && F.ops[0].then && F.items.some(q => /ladder/.test(q.p.id)), "no ladder under him"));
    look("الدبكة ما تمشي", "نشفت الأرض بالمنشفة", "saved", (F, W, no) => { const c = F.cueOf(W.A.find(a => a.k === "puddle")); no((c.hid || []).length, "the puddle is still there"); });
    look("الكهرب فصل", "شغلت الكشاف ونورت المجلس", "saved", (F, W, no) => no(F.dim.length && F.dim[F.dim.length - 1][1] === 0, "it is still dark"));
    look("الكلاب ركضت", "رميت العظمة للكلاب", "saved", (F, W, no) => { const c = F.cueOf(W.A.find(a => a.k === "dog")); no(c.Q.filter(q => q.t <= F.hit + 1.2).pop().v === "eat", "it does not eat the bone"); });
    look("القهوة الباردة", "شبيت النار بالحطب وسخنت القهوة", "saved", (F, W, no) => no(st(F, W.A.find(a => a.k === "fire_pit"), F.hit) === "on", "no fire"));
    look("الباص فات", "اتصلت على صاحبي يوصلني", "saved", (F, W, no) => no(F.ops.some(o => o.k === "ride") && !F.ops.some(o => o.k === "push"), "nobody drives him"));
    look("ماطر والشارع", "فتحت المظلة ومشيت", "saved", (F, W, no) => { const i = F.items.find(q => q.keys.some(k => k.m === "shade")); no(i && !i.keys.slice(i.keys.findIndex(k => k.m === "shade")).some(k => /^(hand|poof)$/.test(k.m)), "the umbrella shuts by itself"); });
  }
  if (part === "looks") {
    // every person, walking and running: the thobe (or gown) swings with the stride and holds both legs. And nothing of anybody is missing or broken.
    const sc = new T.Scene(), fx = MD3.FXSys(sc), v3 = new T.Vector3();
    for (const k of Object.keys(PPL.LOOK)) {
      n++; const I = MD3.inst({ k, st: "stand", x: 0, z: 0, seed: 3 }, { scene: sc, fx }); sc.add(I.g); const R = I.R; if (!R.skirt) { sc.remove(I.g); continue; }
      for (const run of [0, 1]) {
        const l = run ? 1.5 : 1.08, hem = [[1e9, -1e9], [1e9, -1e9]]; let out = 0, at = 0;
        const G = tt => { const s = 1 + tt * 2.4, o = {}; return { s, n: 1e6, l, run, first: 1, v: l * 2.4, at: (i, sd) => { o.x = sd * (run ? .1 : .13); o.z = (i - s) * l; o.yaw = 0; return o; } }; };
        for (let q = 0; q < 24; q++) {
          const t = q * .035 + .2; R.G = G(t); R.G2 = G(t - .085); R._ps = run ? "run" : "walk"; PPL.pose(R, R._ps, t, 0); I.g.updateMatrixWorld(true);
          // the lower half of the cloth, seen in the world: how far it reaches forward and back
          const m = R.skirt.isMesh ? R.skirt : R.skirt.m || R.skirt.mesh, pos = m.geometry.attributes.position; let y0 = 1e9, z0 = 1e9, z1 = -1e9;
          for (let i = 0; i < pos.count; i++) { v3.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v3.y < y0) y0 = v3.y; }
          for (let i = 0; i < pos.count; i++) { v3.fromBufferAttribute(pos, i).applyMatrix4(m.matrixWorld); if (v3.y < y0 + .3) { z0 = Math.min(z0, v3.z); z1 = Math.max(z1, v3.z); } }
          hem[0] = [Math.min(hem[0][0], z0), Math.max(hem[0][1], z0)]; hem[1] = [Math.min(hem[1][0], z1), Math.max(hem[1][1], z1)];
          if (!isFinite(z0) || !isFinite(z1)) { out = 9; at = t; }
        }
        const swing = Math.max(hem[0][1] - hem[0][0], hem[1][1] - hem[1][0]); if (out || !(swing > .12)) bad.push(k + (run ? " running" : " walking") + ": the cloth stands still (" + swing.toFixed(2) + ")" + (out ? " and is broken at " + at.toFixed(2) : ""));
      }
      sc.remove(I.g);
    }
    // every object of the game can be built in every state it can be in, and stands on the ground
    for (const k of SSPEC.KINDS) { n++; try { const I = MD3.inst({ k, st: "idle", x: 0, z: 0, seed: 5 }, { scene: sc, fx }); sc.add(I.g); I.g.updateMatrixWorld(true); box.setFromObject(I.g); if (box.isEmpty() || !isFinite(box.max.y)) bad.push(k + ": nothing to see"); sc.remove(I.g); } catch (e) { bad.push(k + ": " + e.message); } }
    // everything that has a name and is not of the scenes: it stands up, and what fits in a hand has a model for the hand too
    for (const k of ODD.KINDS) { n++; try { const I = MD3.inst({ k, st: "idle", x: 0, z: 0, seed: 5 }, { scene: sc, fx }); sc.add(I.g); if (I.tick) I.tick(0); I.g.updateMatrixWorld(true); box.setFromObject(I.g); if (box.isEmpty() || !isFinite(box.max.y) || box.max.y - box.min.y < .03) bad.push(k + ": nothing to see"); sc.remove(I.g); } catch (e) { bad.push(k + ": " + e.message); } }
    for (const k of ITEM3D.keys()) { n++; try { const g = ITEM3D.make(k), m = g && (g.g || g); if (!m) { bad.push("in the hand, " + k + ": nothing"); continue; } sc.add(m); m.updateMatrixWorld(true); box.setFromObject(m); if (box.isEmpty() || !isFinite(box.max.y)) bad.push("in the hand, " + k + ": nothing to see"); sc.remove(m); } catch (e) { bad.push("in the hand, " + k + ": " + e.message); } }
    // every place at every time of day
    for (const place of SSPEC.PLACES || ["majlis", "home", "street", "office", "party", "mall", "workshop", "desert", "kitchen", "park", "beach", "school", "farm", "parking"]) for (const time of ["day", "sunset", "night"]) { n++; try { const E = MD3.env(sc, place, time, "clear", fx, false); E.update(1); E.dim(1); E.dim(0); E.dispose(); } catch (e) { bad.push(place + " " + time + ": " + e.message); } }
  }
  return { n, bad };
}

(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/", t0 = Date.now();
  const b = await chromium.launch({ args: ["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader"] }); let fail = 0;
  const one = async part => {
    const pg = await (await b.newContext()).newPage(), errs = [];
    pg.on("pageerror", e => errs.push(e.message)); pg.on("console", m => { if (/cine3d:|3D|^(rig|help|moves|tools|who|cast|labels|patch|rope|top):/.test(m.text()) && /warn|error/.test(m.type())) errs.push(m.text().slice(0, 300)); });
    await pg.route(/cdn\.jsdelivr|fonts\.g|vendor\/peerjs|workers\.dev/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    await pg.goto(base, { waitUntil: "load" }); await pg.waitForFunction(() => typeof V3 !== "undefined" && typeof LEX !== "undefined");
    if (/^steps/.test(part)) await pg.evaluate(L => { window.__DO = L; }, (await import("../worker/ai-worker.mjs"))._test.ACT.do);
    const r = await pg.evaluate("(" + watch.toString() + ")(" + JSON.stringify(part) + ")"); r.bad.push(...errs); if (r.bad.length) fail = 1;
    console.log((r.bad.length ? "FAIL  " : "ok    ") + part + ": " + r.n + " checked, " + r.bad.length + " wrong (" + Math.round((Date.now() - t0) / 1000) + " s)"); r.bad.slice(0, 20).forEach(x => console.log("      " + x)); await pg.close(); };
  // four at a time
  const q = RUN.slice(); await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.shift()); }));
  await b.close(); srv.close(); console.log(fail ? "CINE3D FAIL" : "CINE3D OK"); process.exit(fail);
})().catch(e => { console.error(e); process.exit(1); });
