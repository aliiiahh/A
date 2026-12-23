// Run: node test/fit.js [WxH …] [--shots dir]   Every screen of the game fits one PC screen (no page scroll), at the window sizes PCs really have,
// and where a page is longer than the screen (settings, changelog, a tiny window) the mouse wheel moves it, wherever the pointer is.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, ".."), A = process.argv.slice(2), sd = A.includes("--shots") ? A[A.indexOf("--shots") + 1] : "", only = A.includes("--s") ? A[A.indexOf("--s") + 1].split(",") : null;
const SZ = A.filter(a => /^\d+x\d+$/.test(a)).map(a => a.split("x").map(Number)); if (!SZ.length) SZ.push([1280, 577], [1366, 625], [1536, 703], [1920, 937], [2560, 1297]);
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
/* a full party in one page: the host is me, the others are made up, and the game's own state machine draws every phase */
const PARTY = `window.FIT = (() => { const w = ms => new Promise(r => setTimeout(r, ms));
 const NM = ["أبو فهد","سعد","نورة","عبدالرحمن","ريم","خالد الحربي","لولوة","مشاري","جود","تركي"], TX = ["ربطت السيارة بالحبل وسحبتها مع الجمل لين طلعت من الرمل","حطيت لوح خشب تحت الكفر","ناديت العامل يدف السيارة وأنا أسوق","رشيت ماء","ركبت الجمل","نفخت البالونة","اتصلت بالجيران","رميت الجوال على الكفر وصرخت بأعلى صوتي","كبرت السيارة","رقصت"];
 let L = [], room = null;
 const mk = n => { L = Array.from({ length: n }, (_, i) => ({ peer: "p" + i, isMe: i === 0, kind: "viewer", presence: { n: NM[i], av: i, fc: i % 6, bg: i % 5, ac: i % 7, nc: i % 9, tt: i % 4, ...(i ? {} : { host: 1 }) } }));
  room = { peers: () => L, me: () => L[0], presence(x) { const p = L[0].presence; for (const k in x) if (x[k] === null) delete p[k]; else p[k] = x[k]; setTimeout(sync, 0); return Promise.resolve(); }, stats: () => ({ via: "p2p", relayed: 0, open: 1 }), leave() {}, kick() {}, onKick() {}, onLost() {}, onStatus() {} }; };
 const plan = (r, j) => { const sc = D.sc[G.sc]; L.forEach((p, i) => { const it = (sc.good || []).slice(0, 2), its = it.map(getItem).filter(Boolean); p.presence.s = { r, i: it, t: TX[i], ...(i === 2 ? { j: "x2" } : {}) }; }); };
 let SK = ""; return { w, keep() { SK = N.gl.sk; }, async party(n) { mk(n); N.room = room; N.code = "ABC234"; N.host = true; document.body.classList.add("host"); N.key = ""; N.psg = ""; N.gl = null; N.tv = 0; await setG({ ph: "lobby", r: 0, t: {}, win: 24 }); await w(500); },
  async phase(ph, x) { const g = N.gl; if (ph === "plan" || ph === "wait") { const r = (g.r || 0) + 1; N.sub = ph === "wait" ? 1 : 0; N.key = ""; if (ph === "wait") L[0].presence.s = { r, i: [], t: TX[0] }; await setG({ ph: "plan", r, sk: SK, ...(x || {}) }); if (ph === "wait") { L.slice(1, 4).forEach((p, i) => p.presence.s = { r, i: [], t: TX[i] }); show(6); sync(); } }
   else { if (ph !== "score" && !(L[0].presence.s && L[0].presence.s.r === g.r)) plan(g.r); await setG({ ph, sk: SK, k: 0, o: L.map(p => p.peer), ...(x || {}) }); } await w(700); }, L: () => L }; })();`;
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); process.exitCode = 1; } else console.log("ok  :", m); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/"; const b = await chromium.launch(); const bad = [], seen = new Set();
  await Promise.all(SZ.map(async ([w, h]) => {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }), pg = await ctx.newPage(); pg.on("pageerror", e => bad.push(w + "x" + h + " page error: " + e.message));
    await pg.route(/^https:\/\//, r => r.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" }, contentType: "text/javascript", body: "" })); await pg.route(/vendor\/peerjs/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
    const see = async (name, o = {}) => { if (only && !only.includes(name)) return; await pg.waitForTimeout(o.ms || 260); seen.add(name);
      const m = await pg.evaluate(() => { const D = document.documentElement, s = document.querySelector("#studio:not([hidden])") || document.querySelector("body.intab .scr.tab.on") || document.querySelector(".scr.on"), ih = innerHeight, iw = innerWidth, out = [];
        // what a player has to see or press lies inside the window, and is not cut off by a box around it
        s.querySelectorAll("button,input,canvas,h1,h2,.it,.sbr,.wv,.pc,.vc,.vdc,.insp,.pcard").forEach(e => { if (!e.offsetParent || e.closest(".fxl,[aria-hidden=true],details:not([open])") || getComputedStyle(e).visibility === "hidden") return; const r = e.getBoundingClientRect(); if (!r.width) return; const sb = e.closest(".st-body,.st-rail,.clog,#pl,#pl2"); if (sb) { const q = sb.getBoundingClientRect(); if (q.bottom <= ih + 1 && q.top >= -1 && /auto|scroll/.test(getComputedStyle(sb).overflowY)) return; } if (r.bottom > ih + 1 || r.top < -1 || r.right > iw + 1 || r.left < -1) out.push((e.id || e.className || e.tagName) + "@" + Math.round(r.left) + "," + Math.round(r.top) + "-" + Math.round(r.right) + "," + Math.round(r.bottom)); });
        const cv = s.querySelector("canvas:not(#qr):not(#qr2)"), cr = cv && cv.offsetParent && cv.getBoundingClientRect(); return { id: s.id, over: D.scrollHeight - ih, z: s.style.getPropertyValue("--fz") || "", out: out.slice(0, 4), cv: cr ? Math.round(cr.width) + "x" + Math.round(cr.height) : "" }; });
      if (sd) await pg.screenshot({ path: path.join(sd, name + "-" + w + ".png") });
      const wrong = !o.long && (m.over > 0 || m.out.length); if (A.includes("-v") || wrong) console.log((wrong ? "BAD " : "    ") + w + "x" + h + " " + name + " over " + m.over + (m.z ? " z" + m.z : "") + (m.cv ? " cv " + m.cv : "") + " " + m.out.join(" ")); if (wrong) bad.push(w + "x" + h + " " + name + " +" + m.over + " " + m.out.join(" ")); };
    await pg.goto(base + "?debug=1"); await pg.waitForTimeout(700); await pg.evaluate(PARTY); const E = (f, a) => pg.evaluate(f, a);
    await see("home"); await pg.click("#ntg"); await see("home-menu", { ms: 700 }); await pg.click("#ntg");
    await E(() => { try { Meta.render(); } catch (e) {} tabTo("ach"); }); await see("ach", { long: 1 }); await E(() => tabTo("set")); await see("set", { long: 1 }); await E(() => tabTo("play"));
    await pg.click("#pv"); await see("studio", { ms: 600 }); await pg.click("#sdone"); await pg.waitForTimeout(300);
    // a solo round
    await pg.click("#solo"); await pg.waitForSelector("#s2.on"); await see("intro", { ms: 900 }); /* (five films drawn at once without a graphics card take long; when the button comes is what ui.js looks at) */ await E(() => gateOn("#skip")); await pg.waitForSelector("#skip:not([disabled])", { timeout: 25000 }); await see("intro-next"); await pg.click("#skip"); await pg.waitForSelector("#s3.on"); await see("bag");
    await E(() => { const t = [...document.querySelectorAll("#case .it")]; t[0].click(); t[1] && t[1].click(); const p = document.querySelector("#plan"); p.value = "ربطت السيارة بالحبل وسحبتها مع الجمل لين طلعت من الرمل وبعدين رقصت"; p.dispatchEvent(new Event("input")); }); await see("bag-picked", { ms: 500 });
    await pg.click("#run"); await pg.waitForSelector("#s4.on", { timeout: 20000 }); await see("film"); await E(() => { gateOn("#hnx4"); }); await see("film-verdict", { ms: 500 });
    await pg.waitForSelector("#hnx4:not([disabled])", { timeout: 5000 }); await pg.waitForTimeout(950); await pg.click("#hnx4"); await pg.waitForSelector("#s8.on", { timeout: 8000 }); await see("solo-score", { ms: 900 });
    await E(() => { FIT.keep(); leaveToMenu(""); }); await pg.waitForTimeout(400);
    // a party: four, then ten
    for (const n of [4, 10]) { const k = "-" + n; await E(n => FIT.party(n), n); await see("lobby" + k); await E(() => tabTo("group")); await see("group" + k); await E(() => tabTo("play")); await E(() => FIT.phase("wait")); await see("wait" + k); await E(() => { N.sub = 0; return FIT.phase("plan", { tw: "short" }); }); await see("bag" + k);
      await E(() => FIT.phase("play")); await E(() => gateOn("#hnx4")); await see("film" + k, { ms: 500 }); await E(() => FIT.phase("vote")); await see("vote" + k);
      await E(n => { const t = {}, rp = {}, rb = {}; FIT.L().forEach((p, i) => { t[p.peer] = 14 - i; rp[p.peer] = i % 4; rb[p.peer] = [["S", 2], ["F", 1], ["V", 1]].slice(0, i % 4); }); return FIT.phase("score", { t, rp, rb, st: { p0: 3 } }); }, n); await see("score" + k, { ms: 700 });
      await E(() => { const t = {}, rp = {}; FIT.L().forEach((p, i) => { t[p.peer] = 25 - i * 2; rp[p.peer] = i % 4; }); return FIT.phase("score", { r: 9, t, rp, rb: {} }); }); await see("won" + k, { ms: 700 }); await E(() => leaveToMenu("")); await pg.waitForTimeout(300); }
    // the diwaniya's TV
    await E(() => document.body.classList.add("tv")); await E(() => { N.key = ""; return FIT.party(6); }); await E(() => { N.tv = 1; }); await see("tv-lobby", { ms: 500 }); await E(() => FIT.phase("play")); await see("tv-film", { ms: 500 }); await E(() => FIT.phase("vote")); await see("tv-vote");
    await E(() => { const t = {}, rp = {}; FIT.L().forEach((p, i) => { t[p.peer] = 14 - i; rp[p.peer] = i % 4; }); return FIT.phase("score", { t, rp, rb: {} }); }); await see("tv-score", { ms: 700 }); await E(() => { N.tv = 0; document.body.classList.remove("tv"); leaveToMenu(""); }); await pg.waitForTimeout(300);
    // the mouse wheel: over the changelog it moves the changelog; in a narrow window, where the page is longer than the window, it moves the page from anywhere
    const wheel = async (x, y, q) => { await E(() => scrollTo(0, 0)); await pg.mouse.move(x, y); await pg.mouse.wheel(0, 300); await pg.waitForTimeout(220); return E(q => Math.round(q ? document.querySelector(q).scrollTop : scrollY), q); }, W = [];
    await E(() => tabTo("set")); await pg.waitForTimeout(300); const cl = await E(() => { const r = document.querySelector("#clog").getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }); W.push(await wheel(cl[0], cl[1], "#clog"));
    await pg.setViewportSize({ width: 800, height: 520 }); await pg.waitForTimeout(300); for (const [x, y] of [[400, 200], [240, 300], [700, 500], [6, 300]]) W.push(await wheel(x, y)); await E(() => tabTo("play")); await pg.waitForTimeout(300); for (const [x, y] of [[400, 260], [30, 400]]) W.push(await wheel(x, y));
    if (W.some(y => y < 40)) bad.push(w + "x" + h + " the wheel does not scroll: " + W);
    await ctx.close(); }));
  bad.length = bad.length; ok(!bad.length, "every screen fits one PC screen without scrolling, and the wheel scrolls the long pages (" + SZ.map(s => s.join("x")).join(", ") + "; " + seen.size + " screens)" + (bad.length ? "\n      " + bad.slice(0, 30).join("\n      ") : ""));
  await b.close(); srv.close(); console.log(process.exitCode ? "FIT FAILED" : "FIT OK"); process.exit(process.exitCode || 0);
})().catch(e => { console.error(e); process.exit(1); });
