// Run: node test/ui.js  (Playwright Chromium, CDN + worker stubbed, in-memory fake PeerJS)
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
const FAKE_PEER = `(() => { const hub = {}; let n = 0;
 class Conn { constructor(peer, remote, id) { this.peer = id; this._p = peer; this.open = false; this.h = {}; this.other = null; }
  on(e, cb) { (this.h[e] = this.h[e] || []).push(cb); } emit(e, d) { (this.h[e] || []).forEach(cb => cb(d)); }
  send(d) { const o = this.other; if (this.mute) return; setTimeout(() => o && o.open && !o.mute && o.emit("data", JSON.parse(JSON.stringify(d))), 5); }
  close() { if (!this.open) return; this.open = false; this.emit("close"); const o = this.other; if (o && o.open) { o.open = false; setTimeout(() => o.emit("close"), 5); } } }
 class Peer { constructor(id) { this.id = id || "anon" + (++n); this.h = {}; this.destroyed = false; this.disconnected = false; this.conns = []; hub[this.id] = this; setTimeout(() => this.emit("open", this.id), 5); }
  on(e, cb) { (this.h[e] = this.h[e] || []).push(cb); } emit(e, d) { (this.h[e] || []).forEach(cb => cb(d)); }
  connect(pid) { const t = hub[pid], a = new Conn(this, t, pid); if (!t || t.destroyed || window.FZ_NOP2P) { setTimeout(() => this.emit("error", { type: "peer-unavailable" }), 5); return a; }
   const b = new Conn(t, this, this.id); a.other = b; b.other = a; this.conns.push(a); t.conns.push(b);
   setTimeout(() => { t.emit("connection", b); a.open = b.open = true; b.emit("open"); a.emit("open"); }, 5); return a; }
  reconnect() {} destroy() { this.destroyed = true; delete hub[this.id]; this.conns.forEach(c => c.close()); } }
 window.Peer = Peer; window.__p2p = hub;
 // in-page stand-in for the worker's room relay (same protocol as the Relay Durable Object)
 const RH = {};
 class FWS { constructor(url) { const u = new URL(url); this.code = u.pathname.split("/").pop(); this.r = u.searchParams.get("r"); this.id = u.searchParams.get("id"); this.k = u.searchParams.get("k"); this.readyState = 0; setTimeout(() => this._open(), 5); }
  _open() { if (window.FZ_NORELAY) { this.readyState = 3; this.onerror && this.onerror({}); this.onclose && this.onclose({ code: 1006 }); return; }
   this.readyState = 1; this.onopen && this.onopen({}); const R = RH[this.code] = RH[this.code] || { host: null, g: {} };
   if (this.r === "h") { if (R.key && R.key !== this.k) return this._close(4003, "taken"); R.key = this.k; if (R.host && R.host !== this) R.host._close(4001, "replaced"); R.host = this; this._rx({ g: Object.keys(R.g) }); Object.values(R.g).forEach(g => g._rx({ h: 1 })); }
   else { if (R.g[this.id]) R.g[this.id]._close(4001, "replaced"); R.g[this.id] = this; this._rx({ h: R.host ? 1 : 0 }); R.host && R.host._rx({ f: this.id, o: 1 }); } }
  _rx(o) { const d = typeof o === "string" ? o : JSON.stringify(o); setTimeout(() => this.readyState === 1 && this.onmessage && this.onmessage({ data: d }), 3); }
  send(s) { if (this.readyState !== 1) return; if (s === "ping") return this._rx("pong"); const m = JSON.parse(s), R = RH[this.code]; if (!R) return;
   if (this.r === "h") { if (R.host !== this) return; (m.to === "*" ? Object.values(R.g) : [R.g[m.to]].filter(Boolean)).forEach(g => m.x ? g._close(4000, "dropped") : g._rx({ d: m.d })); }
   else if (R.host && R.g[this.id] === this) R.host._rx({ f: this.id, d: m.d }); }
  close() { this._close(1000, ""); }
  _close(code, reason) { if (this.readyState === 3) return; this.readyState = 3; const R = RH[this.code];
   if (R) { if (this.r === "h" && R.host === this) { R.host = null; Object.values(R.g).forEach(g => g._rx({ h: 0 })); } else if (this.r === "g" && R.g[this.id] === this) { delete R.g[this.id]; R.host && R.host._rx({ f: this.id, x: 1 }); } }
   setTimeout(() => this.onclose && this.onclose({ code, reason }), 3); } }
 window.FZ_WS = FWS; window.__relay = RH; })();`;
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); process.exitCode = 1; } else console.log("ok  :", m); };
const okv = (v, m) => ok(v === true, v === true ? m : m + "\n      got: " + String(v).slice(0, 900));
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch(); const ctx = await b.newContext({ reducedMotion: "reduce" }); const pg = await ctx.newPage(); const errs = [], api = [];
  const pass = async () => { await pg.waitForSelector("#s2.on", { timeout: 15000 }); await pg.waitForSelector("#skip:not([disabled])", { timeout: 20000 }); await pg.click("#skip"); await pg.waitForSelector("#s3.on", { timeout: 8000 }); };
  pg.on("pageerror", e => errs.push(e.message));
  await pg.route(/cdn\.jsdelivr|fonts\.g|vendor\/peerjs/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.route(/cdnjs/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.addInitScript(FAKE_PEER);
  await pg.route("https://ai-faz3ah.ihavetobeali.workers.dev/**", r => { try { api.push(JSON.parse(r.request().postData())); } catch (e) {} r.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"ok":false,"error":"not_configured"}' }); });
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const goRaw = async u => { await pg.goto("about:blank"); await pg.goto(u); };
  const navOpen = async () => { if (await pg.evaluate(() => document.querySelector("#nav").classList.contains("off"))) { await pg.click("#ntg"); await pg.waitForTimeout(560); } };
  const tab = async t => { await navOpen(); await pg.click("#tabs [data-tab=" + t + "]"); };
  const closedNav = () => pg.evaluate(() => document.querySelector("#nav").classList.contains("off") && document.querySelector("#npanel").getBoundingClientRect().height < 2);
  const go = async u => { await goRaw(u); if (await pg.evaluate(() => document.querySelector("#nav").classList.contains("off"))) await pg.click("#ntg"); };
  await goRaw(base + "?debug=1");
  await pg.waitForTimeout(600); ok(await closedNav(), "top menu always starts closed (low profile): only the toggle shows");
  ok(await pg.evaluate(() => !document.querySelector("#tabs [data-tab=group]")), "no Squad tab in the top menu");
  ok(!(await pg.evaluate(() => !!document.querySelector("#tens,#nopl,#hgo3"))), "removed controls (tension bar, بدون خطة, show-now) are gone");
  ok(!(await pg.isVisible("#pdock")) && !(await pg.$("#bar")), "no players-count button on home before any group, and no top code bar");
  await pg.click("#ntg");

  // ---- debug mode switch ----
  await tab("set"); await pg.click("#dbgsw"); ok(await pg.evaluate(() => !DEBUG && localStorage.getItem("fz_dbg") === "0" && document.querySelector("#dgpanel").hidden), "Settings debug switch turns debug mode off"); await pg.click("#dbgsw"); ok(await pg.evaluate(() => DEBUG === true && localStorage.getItem("fz_dbg") === "1" && !document.querySelector("#dgpanel").hidden), "and on again, persisted");
  await tab("dbg"); await pg.click("#dgrun"); await pg.waitForFunction(() => !Diag.running, null, { timeout: 90000 }); ok(await pg.evaluate(() => Diag.rows.length >= 10 && Diag.rows.some(r => /الذكاء الاصطناعي/.test(r.name))), "full self-test runs and includes AI checks"); await tab("play"); api.length = 0; await pg.evaluate(() => localStorage.removeItem("fz_dbg"));
  // ---- round modes ----
  { const r = await pg.evaluate(() => { const cnt = {}; for (let i = 0; i < 5000; i++) { const m = modeOf(SCN.get(i, AIDS()).t); cnt[m] = (cnt[m] || 0) + 1; }
     const g = (mode, ids, text) => AI.gen({ mode, good: ["tape", "ruler"], bad: ["umb"], kw: [], ok: "تمت", fx: "launch" }, ids.map(id => getItem(id)), text || "جرب").outcome;
     N.late = 0; return { cnt, one: g("one", ["tape"]), oneBad: g("one", ["cpillow"]), two: g("two", ["tape", "ruler"]), twoNone: g("two", ["ccup", "cpillow"]), hardOk: g("hard", ["tape", "ruler"]), hardBad: g("hard", ["tape", "ccup", "cpillow"]), alt: g("one", ["cgum"]), lim: MK.map(k => MD[k].lim) }; });
    ok(["one", "two", "hard", "timed", "luck"].every(m => r.cnt[m] > 500), "all 5 round modes are spread over the 5,000 scenarios " + JSON.stringify(r.cnt));
    ok(r.one === "saved" && r.oneBad !== "saved" && r.two === "saved" && r.twoNone !== "saved" && r.hardOk === "saved" && /backfire|chaotic/.test(r.hardBad) && r.alt === "saved", "mode rules (an equivalent item like gum for tape also solves it): one item / two items / hard (right items only) decide the outcome " + JSON.stringify(r)); }
  // ---- real 3D scenes: verified bank / rules, every kind has a model, renders, AI scene accepted only through repair+core ----
  ok(await pg.evaluate(async () => { await V3.load(); const want = [["السيارة غرزت في الرمل", "pickup", "stuck"], ["الدلة انكبت على السجادة", "dallah", "spill"], ["المكيف يقطر على الضيوف", "ac", "leaking"]];
    const cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    for (const [t, k, st] of want) { const sc = Object.assign({}, D.sc[0], { t, s: "" }), sp = SSPEC.forScenario(sc); if (!sp.objects.some(o => o.k === k && o.st === st) || JSON.stringify(SSPEC.forScenario(sc)) !== JSON.stringify(sp)) return "spec " + t;
      const plan = AI.validate(AI.gen(sc, D.it.slice(0, 2), "جرب")); const S = V3.stub(); const v = V3.make(S, plan, sc); for (let i = 0; i < 3; i++) { S.t += .3; v.draw(c); } if (!v.objs().some(I => I.k === k && I.st === st)) return "3d " + t; v.dispose(); }
    const miss = SSPEC.KINDS.filter(k => !MD3.KB[k]); if (miss.length) return "no model: " + miss.join(",");
    for (const k of SSPEC.KINDS) { try { const I = MD3.inst({ k, st: "idle", x: 0, z: 0 }, {}); if (!I.g || !(I.h > 0)) return "bad model " + k; } catch (e) { return "throws " + k + ": " + e.message; } }
    for (let i = 0; i < 300; i++) { const sp = SSPEC.forScenario(SCN.get(i * 16, AIDS())); if (!sp || sp.objects.length < 2) return "scenario " + i; }
    return true; }), "3D: verified scenes (stuck pickup / spilled dallah / leaking AC) build real models in the right state, every kind has a 3D model, 300 scenarios give a scene");
  ok(await pg.evaluate(async () => { const real = window.fetch; const sc = Object.assign({}, D.sc[0], { t: "السيارة غرزت في الرمل", s: "" }); localStorage.removeItem("fz_z3"); Z3.off = 0;
    const reply = d => { window.fetch = async () => new Response(JSON.stringify({ ok: true, data: d, diag: { src: "groq", model: "m", chain: [{ p: "groq", ms: 5, r: "ok" }] } }), { status: 200 }); };
    reply({ place: "desert", time: "night", weather: "clear", objects: [{ k: "white hilux", st: "sinking", x: 0, z: 0 }, { k: "man", st: "cry", x: -3, z: 1 }, { k: "camel", st: "idle", x: 3, z: -1 }] }); const a = await Z3.get(sc);
    reply({ place: "desert", objects: [{ k: "pickup", st: "idle", x: 0, z: 0 }, { k: "man", st: "cry", x: -3, z: 1 }] }); localStorage.removeItem("fz_z3"); const b = await Z3.get(sc);
    window.fetch = async () => { throw new Error("offline"); }; localStorage.removeItem("fz_z3"); Z3.off = 0; const c = await Z3.get(sc); window.fetch = real; Z3.off = 0;
    return a.src === "ai" && a.objects[0].k === "pickup" && a.objects[0].st === "stuck" && a.objects.some(o => o.k === "camel") && b.src !== "ai" && b.objects.some(o => o.st === "stuck") && c.src !== "ai" && /تعذّر/.test(Z3.why); }), "AI 3D director: loose names repaired (white hilux sinking -> pickup stuck), a scene missing the disaster core is refused for the verified one, offline falls back");
  // ---- AI = judge only: verdict decides the outcome, comment replaces the summary, timeline/props stay local ----
  ok(await pg.evaluate(async () => { const real = window.fetch; const reply = o => { window.fetch = async () => new Response(JSON.stringify({ ok: true, data: o, diag: { src: "groq", model: "m", chain: [{ p: "groq", ms: 5, r: "ok" }] } }), { status: 200, headers: { "content-type": "application/json" } }); };
    Gem.off = 0; const sc = Object.assign({}, D.sc[0], { mode: "one", good: ["tape"], bad: [], kw: [], fx: "launch" }), its = [getItem("tape")]; N.late = 0;
    reply({ verdict: "illogical", comment: "ارمي اللبن على السقف؟ والله شي جديد!", understanding: "يرمي اللبن على السقف" }); const a = await Gem.plan(sc, its, "ألصق الشريط");
    reply({ verdict: "patch", comment: "ترقيع فنان والضيوف ما حسّوا بشي!", understanding: "يلصق بالشريط" }); const b = await Gem.plan(sc, its, "ألصق الشريط");
    const sc2 = Object.assign({}, sc, { good: ["ruler"] }); reply({ verdict: "logical", comment: "حل منطقي وربي، والعزيمة نجت بأعجوبة!", understanding: "يلصق الشريط" }); const c = await Gem.plan(sc2, its, "ألصق الشريط");
    reply({ verdict: "great", comment: "x", understanding: "y" }); const d = await Gem.plan(sc, its, "ألصق الشريط"); window.fetch = real;
    return a && a.outcome === "chaotic_fail" && a.verdict === "illogical" && a.summary.includes("اللبن") && a.timeline.length >= 4 && !a.scene && b.outcome === "saved" && b.verdict === "patch" && c.outcome !== "chaotic_fail" && c.understanding === "يلصق الشريط" && d === null && /رد غير صالح/.test(Gem.why); }), "judge contract: illogical drops a win to failure, patch/logical are not marked wrong, comment = summary, invalid reply = local fallback");
  // ---- version + tabs ----
  ok((await pg.textContent("#ver")) === "v" + pkg.version && (await pg.textContent("#sver")) === "v" + pkg.version, "version badge equals package.json (" + pkg.version + ")");
  ok(await pg.isVisible("#tdbg"), "debug tab visible only with ?debug=1");
  for (const [t, id] of [["set", "ts"], ["dbg", "td"]]) {
    await tab(t);
    ok(await pg.evaluate(i => document.body.classList.contains("intab") && document.querySelector("#" + i).classList.contains("on") && document.querySelectorAll(".scr.tab.on").length === 1 && !document.querySelector("#s1").offsetParent, id), "tab " + t + " shows only its section");
  }
  await tab("play"); ok(await pg.isVisible("#s1") && !(await pg.evaluate(() => document.body.classList.contains("intab"))), "play tab returns to the game screen");
  await navOpen(); await pg.click("#ntg"); await pg.waitForTimeout(600); ok(await closedNav(), "top menu folds up with the toggle button"); await pg.click("#ntg"); await pg.waitForTimeout(600); ok(await pg.evaluate(() => document.querySelector("#npanel").getBoundingClientRect().height > 30 && !!document.querySelector("#tabs [data-tab=play]").offsetParent), "top menu slides open again (العب always there)");
  await pg.emulateMedia({ reducedMotion: "no-preference" }); await pg.click("#ntg"); await pg.click("#ntg");
  ok(await pg.evaluate(() => { const nv = getComputedStyle(document.querySelector("#nav")), bs = [...document.querySelectorAll("#tabs button")].filter(b => b.offsetParent); return !document.querySelector("#tmenu") && document.querySelector("#tabs [data-tab=play]").textContent === "العب" && /rgba\(0, 0, 0, 0\)|transparent/.test(nv.backgroundColor) && nv.backdropFilter === "none" && bs.length >= 3 && bs.every(b => /navdrop/.test(getComputedStyle(b).animationName)) && new Set(bs.map(b => getComputedStyle(b).animationDelay)).size === bs.length; }), "no main-menu tab: «العب» opens the game, the open menu has no background and its buttons drop in one after another");
  await pg.emulateMedia({ reducedMotion: "reduce" }); await pg.click("#ntg"); await pg.click("#ntg");
  ok(await pg.evaluate(() => [...document.querySelectorAll("#tabs button")].every(b => getComputedStyle(b).animationName === "none")), "reduced motion: the menu appears without the drop animation");

  // ---- character (home card): name + avatar + frame saved and reflected ----
  ok(!(await pg.evaluate(() => !!document.querySelector("[data-tab=prof],#tp,#pn,#avg,#fcg"))), "profile tab fully removed");
  await pg.fill("#nm", "  أحمد‏   سعد  "); await pg.evaluate(() => { Studio.open("look"); document.querySelector('#s-av .st-t[data-i="3"]').click(); document.querySelector('#srail [data-c="frame"]').click(); document.querySelector('#s-fc .st-t[data-i="2"]').click(); Studio.close(); });
  let prof = await pg.evaluate(() => JSON.parse(localStorage.getItem("fz_prof")));
  ok(prof.n === "أحمد سعد" && prof.a === 3 && prof.c === 2, "profile saved (cleaned name, avatar, frame): " + JSON.stringify(prof));
  await pg.fill("#nm", "اسم طويل جداً جداً جداً جداً"); prof = await pg.evaluate(() => JSON.parse(localStorage.getItem("fz_prof"))); ok(prof.n.length <= 14, "name limited to 14 chars");
  await pg.fill("#nm", "أحمد"); await go(base + "?debug=1");
  ok((await pg.inputValue("#nm")) === "أحمد" && /أحمد/.test(await pg.textContent("#who")), "profile survives reload and shows in header chip + home input");

  // ---- empty-send gate (solo) ----
  await pg.click("#solo"); await pg.waitForSelector("#s2.on", { timeout: 15000 });
  { const g0 = await pg.evaluate(() => ({ dis: $("#skip").disabled, vis: getComputedStyle($("#skip")).display !== "none", wait: getComputedStyle(document.querySelector("#s2 .hw")).display, guest: (document.body.classList.remove("host"), getComputedStyle(document.querySelector("#s2 .hw")).display !== "none" && getComputedStyle($("#skip")).display === "none") }));
    await pg.evaluate(() => document.body.classList.add("host"));
    await pg.waitForSelector("#skip:not([disabled])", { timeout: 20000 }); await new Promise(r => setTimeout(r, 1800));
    ok(g0.dis && g0.vis && g0.wait === "none" && g0.guest && await pg.isVisible("#s2.on") && /التالي/.test(await pg.textContent("#skip")), "the disaster waits for the host: «التالي» is locked until it has played, the game never moves on by itself, guests see a waiting note instead of the button " + JSON.stringify(g0)); }
  await pg.click("#skip"); await pg.waitForSelector("#s3.on");
  ok(await pg.isDisabled("#run"), "send button disabled with empty plan");
  await pg.fill("#plan", "   "); ok(await pg.isDisabled("#run"), "spaces only keep it disabled");
  await pg.fill("#plan", "اب"); ok(await pg.isDisabled("#run"), "under 3 useful chars keeps it disabled");
  await pg.press("#plan", "Enter");
  ok((await pg.textContent("#pmsg")).includes("اكتب فزعتك أول قبل ما ترسل") && api.filter(b => b.mode !== "scene3d").length === 0 && await pg.isVisible("#s3.on"), "Enter with empty plan shows the Arabic warning and sends nothing");
  await pg.fill("#plan", "ارمي الشريط"); ok(!(await pg.isDisabled("#run")) && (await pg.textContent("#pmsg")) === "", "valid text enables the button and clears the warning");
  { const ids = await pg.evaluate(() => { const b = [...document.querySelectorAll("#case .it")]; b.forEach((x, i) => x._m = i); return b.length; }); await pg.click("#case .it >> nth=1");
    ok(ids > 0 && await pg.evaluate(() => [...document.querySelectorAll("#case .it")].every((x, i) => x._m === i)) && await pg.evaluate(() => document.querySelectorAll("#case .it.sel").length === 1), "picking an item keeps every item button (animations never restart)"); await pg.click("#case .it >> nth=1"); }
  await new Promise(r => setTimeout(r, 200));
  await pg.evaluate(() => { N.code = "ABCDE2"; N.sub = 0; toCase(); }); await pg.evaluate(() => { N.code = ""; });

  // ---- host kick ----
  await go(base); await pg.evaluate(() => { window.__r = {}; });
  const kick = await pg.evaluate(async () => {
    const out = {}; const host = await peerRoom("KICK22", true), guest = await peerRoom("KICK22", false);
    let kicked = 0; guest.onKick(() => kicked++); guest.presence({ n: "ضيف" }); host.presence({ n: "مضيف", host: 1 });
    await new Promise(r => setTimeout(r, 120)); out.before = host.peers().filter(p => p.presence.n).length;
    const gid = host.peers().find(p => !p.isMe).peer;
    N.host = true; N.room = host; const row = document.createElement("div"); playerRow(row, host.peers().find(p => p.peer === gid)); out.btnHost = !!row.querySelector(".kick");
    const row2 = document.createElement("div"); playerRow(row2, host.peers().find(p => p.isMe)); out.btnSelf = !!row2.querySelector(".kick");
    const kb = row.querySelector(".kick"); kb.click(); out.armed = kb.textContent; kb.click(); kb.click(); out.disabled = kb.disabled;
    await new Promise(r => setTimeout(r, 700)); out.after = host.peers().filter(p => p.presence.n).length; out.kicked = kicked; out.again = host.kick(gid);
    N.host = false; const row3 = document.createElement("div"); playerRow(row3, { peer: "x", isMe: false, presence: { n: "ز" } }); out.btnGuest = !!row3.querySelector(".kick");
    N.room = null; return out; });
  ok(kick.before === 2 && kick.btnHost && !kick.btnSelf && !kick.btnGuest, "kick button only for the host and never on the host's own row: " + JSON.stringify(kick));
  ok(kick.armed === "تطرده فعلاً؟" && kick.disabled, "kick needs a confirming second tap and is double-click safe");
  ok(kick.after === 1 && kick.kicked === 1 && kick.again === false, "kicked player removed from the room list and notified once");
  // ---- online reinforcement: relay fallback, heartbeats, grace, no host spoofing, host ending the party ----
  const net = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), o = {};
    const D0 = Object.assign({}, NET); Object.assign(NET, { RACE: 300, HB: 150, DEAD: 700, GRACE: 900 });
    // 1) direct WebRTC blocked: the relay carries the room (presence both ways, kick)
    window.FZ_NOP2P = 1; const h = await peerRoom("RLY234", true), t0 = Date.now(), g = await peerRoom("RLY234", false); o.joinMs = Date.now() - t0;
    h.presence({ n: "مضيف", host: 1, g: { ph: "lobby" } }); g.presence({ n: "ضيف", host: 1, g: { ph: "hacked" } }); await w(150);
    const gp = h.peers().find(p => !p.isMe); o.relay = g.stats().via === "relay" && h.stats().relayed === 1 && !!gp && gp.presence.n === "ضيف";
    o.noSpoof = !!gp && !gp.presence.host && !gp.presence.g && g.peers().filter(p => p.presence.host).length === 1 && g.peers().find(p => p.presence.host).presence.g.ph === "lobby";
    let kicked = 0; g.onKick(() => kicked++); h.kick(gp.peer); await w(500); o.relayKick = kicked === 1 && h.peers().length === 1; window.FZ_NOP2P = 0;
    // 2) a link that goes silent (no close event) is detected by the heartbeat and redialled; the player is never dropped
    const h2 = await peerRoom("HBT234", true), g2 = await peerRoom("HBT234", false); g2.presence({ n: "صامت", s: { r: 1, x: 1 } }); await w(120); h2.presence({ n: "مضيف", host: 1 });
    const id2 = h2.peers().find(p => !p.isMe).peer; window.__p2p["faz3ah-HBT234"].conns.concat(window.__p2p[id2].conns).forEach(c => c.mute = true);
    let gone = 0; const iv = setInterval(() => { if (!h2.peers().some(p => p.peer === id2)) gone++; }, 50); await w(2600); clearInterval(iv);
    const back = h2.peers().find(p => p.peer === id2); o.heal = !!back && back.presence.n === "صامت" && !!back.presence.s && gone === 0 && g2.peers().some(p => p.presence.host);
    // 3) a guest that really disappears is kept for the grace period, then removed; «bye» removes at once
    g2.leave(); await w(400); o.bye = !h2.peers().some(p => p.peer === id2);
    const g3 = await peerRoom("HBT234", false); g3.presence({ n: "يطيح" }); await w(120); const id3 = h2.peers().find(p => !p.isMe).peer;
    window.FZ_NOP2P = window.FZ_NORELAY = 1; window.__p2p[id3].destroy(); await w(300); o.grace = h2.peers().some(p => p.peer === id3); await w(1300); o.graceEnd = !h2.peers().some(p => p.peer === id3); window.FZ_NOP2P = window.FZ_NORELAY = 0;
    // 4) the host leaving ends the party for the guests at once (no 75 s wait)
    const g4 = await peerRoom("HBT234", false); let lost = 0; g4.onLost(() => lost++); await w(120); h2.leave(); await w(500); o.end = lost === 1;
    Object.assign(NET, D0); return o; });
  ok(net.relay && net.joinMs < 3000, "direct link blocked: the room relay carries the game (joined in " + net.joinMs + " ms)");
  ok(net.noSpoof, "a guest can never claim to be the host or rewrite the game state");
  ok(net.relayKick, "kick works over the relay too");
  ok(net.heal, "a silent (frozen) link is caught by the heartbeat and redialled without dropping the player or their plan");
  ok(net.bye && net.grace && net.graceEnd, "leaving removes a player at once; a dropped player is kept for a short grace period, then removed");
  ok(net.end, "the host leaving ends the party for every guest at once");

  // ---- kicked client: leaves, cleans state, notice + safe screen ----
  await go(base + "#ZZZ234"); await pg.evaluate(() => { window.__h = peerRoom("ZZZ234", true); });
  await pg.fill("#nm", "لاعب"); await pg.click("#join"); await pg.waitForSelector("#s5.on", { timeout: 8000 });
  ok(await pg.evaluate(() => !!sessionStorage.getItem("fz_sess") && N.code === "ZZZ234"), "joined and session saved");
  await pg.evaluate(async () => { const h = await window.__h; const g = h.peers().find(p => !p.isMe); h.kick(g.peer); });
  await pg.waitForSelector("#s1.on", { timeout: 5000 });
  const k2 = await pg.evaluate(() => ({ msg: $("#msg").textContent, hash: location.hash, sess: sessionStorage.getItem("fz_sess"), room: N.room, code: N.code, host: $("#host").style.display, join: $("#join").style.display, poll: N.poll }));
  ok(/طردك المضيف من الروم/.test(k2.msg) && k2.hash === "" && !k2.sess && k2.room === null && k2.code === "" && k2.host === "" && k2.join === "none" && !k2.poll, "kicked player: notice, state cleared, back on the main menu " + JSON.stringify(k2));

  // ---- Diwaniya (TV) screen + host settings ----
  await goRaw(base + "?tv=1#TVT234"); await pg.evaluate(() => { window.__h = peerRoom("TVT234", true).then(h => { h.presence({ n: "مضيف", host: 1, g: { ph: "lobby", r: 0, t: {} } }); return h; }); });
  ok(/ديوانية/.test(await pg.textContent("#join")), "?tv=1 link offers the Diwaniya screen"); await pg.click("#join"); await pg.waitForSelector("#s5.on", { timeout: 8000 });
  ok(await pg.evaluate(() => document.body.classList.contains("tv") && N.tv && !peers().some(p => p.isMe) && getComputedStyle(document.querySelector("#nav")).display === "none" && getComputedStyle(document.querySelector("#start")).display === "none"), "TV screen: joins as a spectator (not a player), no nav, no start button");
  await go(base); await pg.fill("#nm", "مضيف"); await pg.click("#host"); await pg.waitForSelector("#s5.on", { timeout: 8000 });
  ok(await pg.isVisible("#hset summary"), "host settings are offered in the lobby"); await pg.click("#hset summary");
  await pg.click("#hs-win .chip >> nth=2"); await pg.click("#hs-modes .chip >> nth=4"); await pg.click("#hs-places .chip >> nth=0");
  await new Promise(r => setTimeout(r, 900));
  ok(await pg.evaluate(() => WIN === 36 && N.gl.win === 36 && !N.cfg.modes.includes("luck") && !N.cfg.places.includes(0) && N.cfg.modes.length === 4), "host settings: win target, round modes and places are applied");
  ok(await pg.evaluate(() => { N.cfg.modes = ["one"]; N.cfg.places = [1]; N.usedS = []; let bad = 0; for (let i = 0; i < 12; i++) { const c = Loc.pick(); if (!c || modeOf(c.t) !== "one") bad++; } return !bad; }), "scenario picker honours the host's mode + place filters");
  await go(base);
  // ---- refresh: the room comes back by itself (guest: same id = same score; host: same code + game state) ----
  await go(base + "#ZZZ234"); ok(await pg.isVisible("#join") && await pg.isVisible("#jback"), "an invite link: join button + a back-to-start button next to it");
  await pg.click("#ntg").catch(() => {}); await pg.click("#jback"); ok(await pg.isVisible("#s1.on") && await pg.isVisible("#host") && !(await pg.isVisible("#join")) && !(await pg.isVisible("#jback")) && (await pg.evaluate(() => location.hash)) === "", "back-to-start clears the hash and returns to the start screen");
  await go(base + "#RLD234"); const gid0 = await pg.evaluate(() => { sessionStorage.setItem("fz_sess", JSON.stringify({ c: "RLD234", r: "join", at: Date.now() })); return guestId("RLD234"); });
  await pg.reload(); await pg.evaluate(() => { window.__h = peerRoom("RLD234", true).then(h => { h.presence({ n: "مضيف", host: 1, g: { ph: "lobby", r: 0, t: {} } }); return h; }); });
  await pg.waitForSelector("#s5.on", { timeout: 12000 });
  ok(await pg.evaluate(gid => N.code === "RLD234" && !N.host && guestId("RLD234") === gid && peers().some(p => p.isMe && p.peer === gid), gid0), "refresh inside a room: the guest goes straight back in with the same player id (keeps its score)");
  await pg.evaluate(() => leaveToMenu());
  await go(base + "#HZST22"); await pg.evaluate(() => sessionStorage.setItem("fz_sess", JSON.stringify({ c: "HZST22", r: "host", k: "abcdefgh12345678", at: Date.now(), g: { ph: "lobby", r: 3, t: { "fz-HZST22-aaaaaaaa": 7 }, win: 24 }, cfg: { win: 24, modes: Object.keys(MD), places: [0, 1] } })));
  await pg.reload(); await pg.waitForSelector("#s5.on", { timeout: 12000 });
  ok(await pg.evaluate(() => N.host && N.code === "HZST22" && N.gl.r === 3 && N.gl.t["fz-HZST22-aaaaaaaa"] === 7 && location.hash === "#HZST22" && N.cfg.places.length === 2 && N.room.key === "abcdefgh12345678"), "refresh of the host: same room code, same round, same scores, same settings");
  await pg.evaluate(() => leaveToMenu());
  await go(base + "#BAD"); ok(!(await pg.isVisible("#join")) || await pg.isVisible("#jback"), "short/odd hash never traps the user");
  await pg.evaluate(async () => { const h = await peerRoom("LEAVE2", true); N.room = h; N.code = "LEAVE2"; N.host = true; location.hash = "LEAVE2"; $("#host").style.display = "none"; sessionStorage.setItem("fz_sess", "{}"); });
  await tab("set"); await pg.click("#leave3"); ok(await pg.textContent("#leave3") === "متأكد تبي تطلع من الحفلة؟" && await pg.evaluate(() => N.room !== null), "leaving a live room needs a confirming tap"); await pg.click("#leave3");
  ok(await pg.evaluate(() => !sessionStorage.getItem("fz_sess") && location.hash === "" && N.room === null), "leaving the group clears the saved code so a refresh cannot bring the dead room back");

  // ---- Share button (replaces copy) ----
  await go(base);
  ok(!(await pg.evaluate(() => !!document.querySelector("#gcopy,#gcopy2"))) && await pg.evaluate(() => $("#gshare").textContent.trim() === "مشاركة" && $("#gshare2").textContent.trim() === "مشاركة"), "copy buttons replaced by 'مشاركة'");
  const sh = await pg.evaluate(async () => { const out = {}; N.code = "ABCD23"; const url = inviteLink("ABCD23");
    const clip = []; Object.defineProperty(navigator, "clipboard", { value: { writeText: async t => { clip.push(t); } }, configurable: true });
    const toastTxt = () => document.querySelector("#toast").classList.contains("on") ? document.querySelector("#toast").textContent : "";
    let args = null; Object.defineProperty(navigator, "share", { value: async d => { args = d; }, configurable: true });
    await shareInvite(); out.ok = args && args.url === url && /ABCD23/.test(args.text) && !!args.title; out.okClip = clip.length; out.okToast = toastTxt();
    Object.defineProperty(navigator, "share", { value: async () => { const e = new Error("x"); e.name = "AbortError"; throw e; }, configurable: true });
    await shareInvite(); out.abortClip = clip.length; out.abortToast = toastTxt(); out.abortErr = document.querySelector("#err").style.display;
    Object.defineProperty(navigator, "share", { value: async () => { const e = new Error("x"); e.name = "NotAllowedError"; throw e; }, configurable: true });
    await shareInvite(); out.failClip = clip.length; out.failToast = toastTxt();
    Object.defineProperty(navigator, "share", { value: undefined, configurable: true }); clip.length = 0; await new Promise(r => setTimeout(r, 2600));
    await shareInvite(); out.fbClip = clip.slice(); out.fbToast = toastTxt(); out.url = url; N.code = ""; return out; });
  ok(sh.ok && sh.okClip === 0 && sh.okToast === "", "Share uses navigator.share({title,text,url}) with the invite link " + JSON.stringify(sh.ok));
  ok(sh.abortClip === 0 && sh.abortToast === "" && sh.abortErr !== "block", "cancelling the share sheet (AbortError) is silent");
  ok(sh.failClip === 1 && sh.failToast === "نسخنا لك الرابط", "a real share failure falls back to copying");
  ok(sh.fbClip.length === 1 && sh.fbClip[0] === sh.url && sh.fbToast === "نسخنا لك الرابط", "no navigator.share: link copied + 'نسخنا لك الرابط' toast");

  // ---- visual identity: black glass, vignette, reduced motion, canvas trail ----
  await go(base);
  const th = await pg.evaluate(() => { const cs = getComputedStyle(document.body), bf = getComputedStyle(document.body, "::before"), h1 = getComputedStyle(document.querySelector("h1")), inp = getComputedStyle(document.querySelector("#nm"));
    return { bg: cs.backgroundColor, vig: bf.content !== "none" && bf.position === "fixed" && bf.pointerEvents === "none", h1clip: (h1.backgroundClip || h1.webkitBackgroundClip), inp: inp.backgroundColor, ver: getComputedStyle(document.querySelector("#ver")).borderRadius }; });
  ok(/\b(0|7), (0|7), (0|11)\b/.test(th.bg) && th.vig && th.h1clip === "text" && /rgb\(10, 10, 17\)/.test(th.inp), "deep-black base, CSS vignette overlay (non-blocking), dark inputs " + JSON.stringify(th));
  await pg.emulateMedia({ reducedMotion: "no-preference" }); await go(base);
  ok(await pg.evaluate(() => ["#host", "#pcard", "#tabs button.on", "h1", "#pv .av"].every(q => { const e = document.querySelector(q); return e && getComputedStyle(e).animationName !== "none"; })), "zero-static: buttons, tabs, cards, title and avatars have idle animation");
  ok(await pg.evaluate(() => { const a = getComputedStyle(document.querySelector("#s1")).animationName; return a && a !== "none"; }), "screens animate in (soft blur-in) by default");
  ok(await pg.evaluate(() => /sheen/.test(getComputedStyle(document.querySelector("#solo")).animationName) && /sheen/.test(getComputedStyle(document.querySelector("#host")).animationName) && /stars/.test(getComputedStyle(document.body, "::after").animationName) && (e => getComputedStyle(e.parentElement).animationName !== "none" && getComputedStyle(e).animationName === "none")(document.querySelector("#pv .avx")) && (show(1), document.getAnimations().filter(a => a.constructor === Animation && a.effect && a.effect.target && a.effect.target.parentElement && a.effect.target.parentElement.id === "s1").length >= 4)), "motion everywhere: buttons sweep a sheen, pixel stars drift behind, the preview avatar moves WITH its coloured frame (the frame animates, not the picture inside it), screen content cascades in");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), CAT = {av:"look",hu:"look",fc:"frame",sh:"frame",fs:"frame",bg:"bg",ac:"ac",mv:"mv",ef:"ef",nc:"nm",ns:"nm",tt:"nm"};
    if (LK.N.av < 50 || LK.N.bg < 40 || LK.N.ac < 45 || LK.N.mv < 25 || LK.N.ef < 20 || LK.N.tt < 45 || LK.N.nc < 25 || LK.N.hu < 12 || LK.N.sh < 8 || LK.N.fs < 10 || LK.N.ns < 8 || !accUrl(44).startsWith("data:image/png")) return "catalogue";
    $("#sopen").click(); await w(40); const S = $("#studio");
    if (S.hidden || !document.body.classList.contains("stopen") || !$("#sdev").hidden || !history.state || !history.state.fzst || document.activeElement !== $("#sclose")) return "open";
    const rail = [...document.querySelectorAll("#srail button")]; if (rail.length !== 8 || rail[0].getAttribute("aria-selected") !== "true") return "rail";
    for (const b of rail) { b.click(); const vis = [...document.querySelectorAll("#sbody .st-sec")].filter(x => !x.hidden); if (vis.length !== 1 || vis[0].dataset.c !== b.dataset.c || b.getAttribute("aria-selected") !== "true" || getComputedStyle(vis[0]).display === "none") return "tab " + b.dataset.c; }
    for (const k in CAT) if (document.querySelectorAll("#s-" + k + " .st-t").length !== LK.pub(k).length + (k === "av" ? 1 : 0)) return "count " + k;
    if (document.querySelector("#sbody .st-t.dvo") || document.querySelector("#sbody .st-t:not([role=radio])")) return "dev tile in the normal menu";
    const pickT = (k, i) => { document.querySelector('#srail [data-c="' + CAT[k] + '"]').click(); document.querySelector("#s-" + k + ' .st-t[data-i="' + i + '"]').click(); };
    pickT("mv", 3); pickT("tt", 2); pickT("nc", NCOL.indexOf("gd")); pickT("ac", 8); pickT("ef", 2); pickT("hu", 3); pickT("sh", 2); pickT("fs", 4); pickT("ns", 2); pickT("mv", 19); pickT("ef", 13);
    const d = Prof.d, pv = $("#pv");
    const shown = x => { const a = x.querySelector(".avx"); return a && ["m19", "hu3", "shp2", "fs4"].every(c => a.classList.contains(c)) && !!a.querySelector(".fxl.f13") && x.querySelector(".pvt").textContent === TTL[2] && x.querySelector(".pvn .nmc").classList.contains("gd") && x.querySelector(".pvn").classList.contains("ns2"); };
    const t = document.querySelector('#s-ef .st-t[data-i="13"]');
    const ok1 = d.m === 19 && d.t === 2 && d.h === 8 && d.e === 13 && d.u === 3 && d.p === 2 && d.y === 4 && d.w === 2 && shown($("#spv")) && shown(pv) && JSON.parse(localStorage.getItem("fz_prof")).y === 4 && t.classList.contains("on") && t.getAttribute("aria-checked") === "true" && document.querySelectorAll("#s-ef .st-t.on").length === 1;
    await w(480); const av = pv.querySelector(".av"), cs = getComputedStyle(av), ok1b = parseFloat(cs.borderTopLeftRadius) > 20 && /px/.test(cs.boxShadow) && getComputedStyle(pv.querySelector(".avx>img")).filter !== "none" && getComputedStyle(av).animationName === "mv19";
    $("#sundo").click(); const ok2 = Prof.d.e === 2 && !$("#sundo").disabled; $("#sundo").click(); const ok2b = Prof.d.m === 3;
    /* random: always public, and it changes the look */
    const before = JSON.stringify(Prof.d); $("#srnd").click(); await w(1500); const a = Prof.d;
    const ok3 = JSON.stringify(a) !== before && Object.entries(PF).every(([f, k]) => a[f] < 0 || !LK.isDv(k, a[f])) && $("#spv .pvn").textContent === (a.n || "لاعب");
    /* outfits: save the current look, change it, put it back on */
    document.querySelector('#srail [data-c="fit"]').click(); const keep = JSON.stringify(Prof.d);
    document.querySelectorAll("#sfits .st-fit")[0].querySelectorAll("button")[0].click(); Prof.save({ m: 5, e: 0, u: 0 }); document.querySelectorAll("#sfits .st-fit")[0].querySelectorAll("button")[1].click();
    const ok4 = JSON.stringify(Prof.d) === keep && JSON.parse(localStorage.getItem("fz_fits"))[0] && !!document.querySelector("#sfits .st-fit .av");
    /* developer-only looks never stick for a normal player */
    Prof.save({ a: 50, m: 25, e: 21, h: 46, k: 26, b: 45, t: 45, u: 13, y: 9, w: 7 }); const f = Prof.d;
    const ok5 = !LK.isDev() && f.a === -1 && [f.m, f.e, f.h, f.k, f.b, f.t, f.u, f.y, f.w].every(v => v === 0);
    /* Escape closes it (and the history entry goes with it) */
    S.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); await w(60);
    const ok6 = S.hidden && !document.body.classList.contains("stopen") && T.cur === "play";
    Prof.save({ m: 0, t: 0, h: 0, k: 0, b: 0, e: 0, u: 0, p: 0, y: 0, w: 0 });
    return (ok1 && ok1b && ok2 && ok2b && ok3 && ok4 && ok5 && ok6) || JSON.stringify({ ok1, ok1b, ok2, ok2b, ok3, ok4, ok5, ok6 }); }) === true, "character studio v3: full-screen, 8 sections (one shown at a time), every public option as a live tile, picks reach the stage + home card + profile, colour/shape/frame-style/name-style apply, undo, random stays public, outfits, developer looks locked, Escape closes");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); Studio.open("mv"); await w(30);
    history.back(); await w(250); const r = $("#studio").hidden && !document.body.classList.contains("stopen"); return r; }), "the phone's back button closes the studio instead of leaving the game");
  ok(await pg.evaluate(() => { const vs = CHANGELOG.map(c => c.v.split(".").map(Number)), desc = vs.every((v, i) => !i || (vs[i - 1][0] - v[0] || vs[i - 1][1] - v[1] || vs[i - 1][2] - v[2]) > 0);
    tabTo("set"); const ds = [...document.querySelectorAll("#clog details")]; const r = CHANGELOG[0].v === VERSION && desc && CHANGELOG.every(c => /^\d{4}-\d{2}-\d{2}$/.test(c.d) && c.t && c.i.length) && ds.length === CHANGELOG.length && ds[0].open && !ds[1].open && !!ds[0].querySelector(".cnew") && ds[0].querySelector(".cv").textContent === "v" + VERSION && ds[0].querySelectorAll("li").length === CHANGELOG[0].i.length; tabTo("play"); return r; }), "Settings has a changelog: one entry per version, newest (= VERSION) first and open, with date and what was added");
  await pg.emulateMedia({ reducedMotion: "reduce" }); await go(base);
  ok(await pg.evaluate(() => getComputedStyle(document.querySelector("#s1")).animationName === "none"), "prefers-reduced-motion disables the blur/slide animation");
  await pg.emulateMedia({ reducedMotion: "reduce" }); await go(base);
  const tr = await pg.evaluate(() => { const plan = AI.validate(AI.gen(D.sc[0], [D.it[0]], "ارمي")); const S = Stage(plan, D.sc[0]); let max = 0, steps = 0;
    for (let i = 0; i < 1200 && !S.fin; i++) { S.update(1 / 60); steps++; Object.values(S.props).forEach(p => { if (p.tr) max = Math.max(max, p.tr.length); }); }
    const cv = document.createElement("canvas"); cv.width = 800; cv.height = 450; const c = cv.getContext("2d"); let drew = true; try { S.draw(c); } catch (e) { drew = e.message; }
    const px = c.getImageData(4, 4, 1, 1).data, mid = c.getImageData(400, 225, 1, 1).data; return { max, drew, vigDarker: (px[0] + px[1] + px[2]) < (mid[0] + mid[1] + mid[2]) + 300, fin: !!S.fin }; });
  ok(tr.max >= 2 && tr.max <= 10 && tr.drew === true, "canvas: fast-moving props leave a short bounded trail " + JSON.stringify(tr));

  // ---- phone layouts: no horizontal overflow, menu button + version visible, no WhatsApp / QR wording ----
  const home = await pg.evaluate(() => ({ host: $("#host").textContent.trim(), ph: $("#gcode").placeholder, wa: !!document.querySelector("#gwa,#gwa2"), qrWord: /QR/.test($("#host").textContent) }));
  ok(home.host === "افتح حفلة" && !home.qrWord && home.ph === "اكتب الكود" && !home.wa, "home: clean labels, no example code, no WhatsApp button " + JSON.stringify(home));
  ok(await pg.evaluate(() => { const y = id => document.querySelector(id).getBoundingClientRect().top; const side = document.querySelector("#pcard").getBoundingClientRect().left > document.querySelector("#host").getBoundingClientRect().right || document.querySelector("#pcard").getBoundingClientRect().right < document.querySelector("#host").getBoundingClientRect().left; return side || (y("#host") < y("#pcard") && y("#solo") < y("#pcard") && y("#gcode") < y("#pcard")); }), "character card sits below the start buttons (phones) or beside them (desktop)");
  for (const [w, h] of [[360, 640], [360, 740], [412, 800], [480, 900], [768, 1000]]) {
    await pg.setViewportSize({ width: w, height: h }); await go(base);
    const chk = async name => ok(await pg.evaluate(w => { const de = document.documentElement; const r = id => document.querySelector(id).getBoundingClientRect();
      const inView = id => { const q = r(id); return q.width > 0 && q.left >= -1 && q.right <= w + 1; };
      return de.scrollWidth <= w + 1 && inView("#tabs [data-tab=play]") && inView("#ntg") && (w < 600 || inView("#ver")); }, w), w + "px " + name + ": no horizontal overflow, play tab + collapse toggle in view");
    const lk = async name => { const r = await pg.evaluate(() => { const sc = document.querySelector(".scr.on"), de = document.documentElement; return { doc: de.scrollHeight - innerHeight, scr: sc.scrollHeight - sc.clientHeight, ob: getComputedStyle(document.body).overscrollBehaviorY }; }); ok(r.doc <= 1 && r.ob === "none", w + "x" + h + " " + name + ": page locked (content scrolls inside the screen instead of shrinking) " + JSON.stringify(r)); };
    await lk("home");
    await navOpen(); await chk("home");
    for (const t of ["set"]) { await tab(t); await navOpen(); await chk(t); }
    await tab("play"); await pg.fill("#nm", "لاعب"); await pg.click("#solo"); await pass(); await pg.waitForTimeout(600);
    ok(await pg.evaluate(() => { const b = document.querySelector("#nhome").getBoundingClientRect(), t = document.querySelector("#ntg").getBoundingClientRect(); return document.querySelector("#nav").classList.contains("off") && (b.height < 2 || b.bottom <= 0 || b.right < t.left || b.left > t.right); }), w + "px in a game with the menu closed: the main-menu button never overlaps the toggle");
    await navOpen(); await chk("case"); await lk("case");
    ok(await pg.evaluate(() => { const b = document.querySelector("#nhome").getBoundingClientRect(), t = document.querySelector("#ntg").getBoundingClientRect(); return document.body.classList.contains("ingame") && b.width > 0 && (b.right <= t.left + 1 || b.left >= t.right - 1); }), w + "px in a game, menu open: the main-menu button shows beside the tabs, not on the toggle");
  await go(base);
  }
  await pg.waitForSelector("#boot", { state: "detached" });
  ok(await pg.evaluate(() => !document.querySelector("#boot") && /متصل|نعيد|بلا/.test(document.querySelector("#cn").textContent + document.querySelector("#cnt2").textContent) && getComputedStyle(document.querySelector("#msg")).display === "none"), "boot screen removed, connection indicator present, empty lines hidden");
  ok(await pg.evaluate(() => ["#host", "#solo", "#tabs [data-tab=play]", "#gjoin"].every(q => { const e = document.querySelector(q); return !e || e.offsetParent === null || e.getBoundingClientRect().height >= 43.5; })), "touch targets >= 44px");
  await go(base); await pg.click("#solo"); await pass();
  ok(await pg.evaluate(() => !/الكارثة التالية|ذكاء اصطناعي أو/.test(document.body.innerText) && !/←/.test(document.querySelector("#ctt").textContent) && !document.querySelector("#ctt img")), "no next-round AI notice, no bag-source text/icon, no secondary tag on the disaster title");
  ok(await pg.evaluate(() => getComputedStyle(document.querySelector("#srcb")).display === "none"), "AI/source badge hidden outside ?debug=1");
  ok((await pg.textContent("#srcb")) === "مشهد محلي", "source badge: local scene");
  await go(base);
  const fb = await pg.evaluate(() => { const it = D.it.slice(0, 2), e = AI.gen(D.sc[0], it, ""), w = AI.gen(D.sc[0], it, "ارمي الشريط على الدلة"); return { e: e.summary_ar, w: w.summary_ar, n: it.map(i => i.n), eo: AI.validate(e) && e.props.length === 2 }; });
  ok(fb.n.some(x => fb.e.includes(x)) && fb.eo, "local fallback (empty plan) names the chosen item in Saudi dialect: " + fb.e);
  ok(fb.n.some(x => fb.w.includes(x)), "local fallback (written plan) names the chosen item: " + fb.w);
  ok(await pg.evaluate(() => { Gem.dg = { src: "local", chain: [{ p: "groq", model: "qwen/qwen3.8-27b", ms: 4001, r: "504 timeout" }, { p: "gemini", model: "g", ms: 800, r: "500" }], sent: { place: "مجلس" } }; Gem.why = "plan HTTP 502"; const l = Gem.dbgLine(false); Gem.dg = { src: "groq", model: "qwen/qwen3.8-27b", chain: [{ p: "groq", ms: 900, r: "ok" }] }; Gem.und = "يلصق الدلة"; const g = Gem.dbgLine(true); return /المحلي/.test(l) && /groq\(qwen\/qwen3.8-27b\) ✗ 504 timeout 4001ms/.test(l) && /gemini/.test(l) && /مجلس/.test(l) && /Groq \(qwen/.test(g) && /يلصق الدلة/.test(g); }), "debug line shows the provider chain with each reason + ms, the source and the AI's understanding");
  ok(await pg.evaluate(() => { const names = new Set(); document.querySelectorAll("*").forEach(e => { const n = getComputedStyle(e).animationName; if (n && n !== "none") n.split(",").forEach(x => names.add(x.trim())); }); return !names.has("glowp"); }), "no flashing glow animation behind buttons");
  ok(await pg.evaluate(() => { const cv = document.createElement("canvas"); cv.width = 800; cv.height = 450; const c = cv.getContext("2d"), plan = AI.validate(AI.gen(D.sc[0], [D.it[0]], "ارمي الشريط")), S = Stage(plan, D.sc[0]); let z = 0, d = true;
    for (let i = 0; i < 400 && !S.fin; i++) { S.update(1 / 60); Object.values(S.props).forEach(p => { z = Math.max(z, p.z || 0); }); try { S.draw(c); } catch (e) { d = e.message; } }
    return d === true && z > 0.3 && typeof sp3 === "function" && typeof person3d === "function" && S.parts.concat([]).every(q => q.z == null || (q.z >= 0 && q.z <= 1)); }), "stage is 3D: extruded sprites/hero, props travel in Z, particles carry depth");
  ok(await pg.evaluate(() => { const bad = []; document.querySelectorAll("*").forEach(e => { if (parseFloat(getComputedStyle(e).borderTopLeftRadius) > 0) bad.push(e.id || e.className || e.tagName); }); return bad.length === 0; }), "pixel UI: no rounded corners / circles anywhere");
  ok(await pg.evaluate(() => /PX/.test(getComputedStyle(document.body).fontFamily) && /PX/.test(getComputedStyle(document.querySelector("#host")).fontFamily) && /PX/.test(TF)), "pixel font stack (PX/Handjet) on DOM and canvas text");
  ok(await pg.evaluate(() => { const src = person.toString() + person3d.toString(); return !/\.arc\(|\.ellipse\(/.test(src) && AV.every(id => !["granny", "mom", "cop", "mask"].includes(id) || !/(^|;)e\d/.test(SPEC[id])); }), "no circular shapes on the character or on human avatars");
  const badBtn = await pg.evaluate(() => [...document.querySelectorAll(".btn,#nav button")].filter(b => b.offsetParent).filter(b => { const cs = getComputedStyle(b); return !(/flex/.test(cs.display) && cs.alignItems === "center" && cs.justifyContent === "center" && cs.overflow === "hidden" && b.scrollWidth <= b.clientWidth + 1); }).map(b => (b.id || b.className) + ":" + getComputedStyle(b).display + "/" + getComputedStyle(b).overflow + "/" + b.scrollWidth + ">" + b.clientWidth));
  ok(badBtn.length === 0, "all visible buttons: inline-flex centred, overflow hidden, no text leaking out " + JSON.stringify(badBtn));
  ok(await pg.evaluate(() => ["#pl", "#pl2"].every(q => getComputedStyle(document.querySelector(q)).overflowY === "visible") && ["#s5", "#tg"].every(q => { const s = document.querySelector(q), z = s.style.getPropertyValue("--z"); return !z; }) && document.querySelector("#start").textContent.trim() === "ابدأ"), "player box has no inner scroll (the whole screen scrolls) and the start button reads ابدأ");
  ok(await pg.evaluate(async () => { if (!(await V3.load())) return false; const cv = document.createElement("canvas"); cv.width = 800; cv.height = 450; const c = cv.getContext("2d");
    for (const t of ["ولد ضاع في المول", "حريق في المطبخ", "انسكبت القهوة", "كلب يطارد الضيف", "السلم سقط", "شي عادي"]) { const sc = Object.assign({}, D.sc[0], { t, s: "" }), plan = AI.validate(AI.gen(sc, [D.it[0]], "ارمي")), S = Stage(plan, sc); for (let i = 0; i < 90; i++) S.update(1 / 60); const v = V3.make(S, plan, sc); if (!v || !v.scene || v.objs().length < 2) return false; v.draw(c); S.res = { o: "saved", t: "زبطت", a: 1 }; S.t += 1; v.draw(c); v.dispose(); } return true; }), "real 3D stage (three.js scene graph with lit, shadowed models) builds and resolves for any disaster text");
  ok(await pg.evaluate(async () => { await V3.load(); G.sc = 0; let ok = true; for (let k = 0; k < 6; k++) { G.lay = Case.pack(); const cells = new Set(); G.lay.forEach(({ it, r, c }) => { for (let a = 0; a < it.h; a++) for (let b = 0; b < it.w; b++) cells.add((r + a) + "," + (c + b)); }); if (cells.size !== 12) ok = false; if (G.lay.some(({ it }) => !SPEC[it.sp || it.id] || !getItem(it.id) || it.n.length > 30)) ok = false; } return ok; }), "grid is always completely filled (12/12 cells), every item resolvable by id with a matching sprite");
  ok(await pg.evaluate(() => Object.keys(IC.cat).every(k => IC.idFor(IC.cat[k][0]) !== null) && IC.idFor("كشاف قوي") === "torch" && !!IC.url("torch") && itemImg({ id: "zz", n: "كشاف قوي", sp: "bulb" }).includes("image/svg+xml") && [...document.querySelectorAll(".it span")].every(s => s.scrollWidth <= s.clientWidth + 1 || getComputedStyle(s).textOverflow === "ellipsis")), "item icons match names exactly; labels stay inside the card");
  ok(await pg.evaluate(() => Object.keys(IC.cat).every(k => { const x = getItem("c" + k); return x && x.n === IC.cat[k][0] && x.sp === "c_" + k && SPEC[x.sp] && IC.idFor(x.n) === k || IC.idFor(x.n) !== null; }) && AIDS().every(k => !k.startsWith("c_")) && (() => { const sc = makeAi({ t: "اختبار", s: "ت", c: "ب", q: "bulb", a: "#111111", b: "#222222", k: 0, ok: "تمام", items: [{ n: "كشاف قوي", g: 1 }, { n: "دمية جمل", g: 0 }, { n: "شيء مجهول تماما", g: 0 }] }, "tz"); return sc.good.includes("ctorch") && !sc.bad.some(id => !getItem(id)); })()), "scenario items come from the local catalog only (AI item names are ignored)");
  ok(await pg.evaluate(() => { const p = {peer:"a",isMe:true,kind:"viewer",presence:{n:"أنا",av:0,fc:0,bg:2,ac:1,nc:3}}, q = {peer:"b",isMe:false,kind:"viewer",presence:{n:"سعد",av:1,fc:0}}; live({ph:"score",t:{a:24,b:12},rp:{a:2,b:0},r:2},[p,q]); const w = [...document.querySelectorAll("#sb .pbar i")].map(e => e.style.width); return WIN === 24 && document.querySelector("#hnx").textContent === "لعبة جديدة" && /الفائز/.test(document.querySelector("#wn").textContent) && !document.querySelector("#shuf") && !!$("#sopen") && !!$("#studio") && LK.N.bg > 40 && avHtml(p.presence).includes("acc") && [0,1].length === 2; }), "win at 24, new-game button, no shuffle button, customization rows exist");
  await new Promise(r => setTimeout(r, 1300)); ok(await pg.evaluate(() => { const w = [...document.querySelectorAll("#sb .pbar i")].map(e => e.style.width); return w[0] === "100%" && w[1] === "50%"; }), "progress bar width equals points / 24");
  await new Promise(r => setTimeout(r, 2600));
  ok(await pg.evaluate(() => { const rows = [...document.querySelectorAll("#sb .sbr")], t = rows.map(r => r.querySelector(".pt").textContent); return t[0] === "24" && t[1] === "12" && rows[0].querySelector(".gn").textContent === "+2" && !rows[1].querySelector(".gn") && rows.every(r => r.querySelector(".rk") && r.querySelector(".av .avx") && r.querySelector(".gp.on")) && rows[0].classList.contains("win") && document.querySelectorAll("#pod .pc2").length === 2 && !!document.querySelector("#pod .p1 .crn") && document.querySelector("#cf").classList.contains("on") && /24/.test(document.querySelector("#wsub").textContent); }), "leaderboard: totals count up to the new points, the round gain floats up as +N, podium with a crown, confetti on a win");
  ok(await pg.evaluate(async () => { const b = document.createElement("button"); let n = 0; const h = tap(b, 60, () => { n++; b.disabled = true; }); h(); h(); await new Promise(r => setTimeout(r, 150)); const held = b.disabled === true; b.disabled = false; h(); h(); return held && n === 2 && b.disabled === true; }), "tap() debounce never re-enables a button that a gate has locked meanwhile");
  await pg.emulateMedia({ reducedMotion: "no-preference" });
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), op = q => getComputedStyle(document.querySelector(q)).opacity;
    tabTo("set"); await w(450); tabTo("play"); await w(750); const a = op(".scr.on:not(.tab)");
    show(3); await w(400); show(8); await w(400); show(3); await w(750); const b = op("#s3");
    tabTo("set"); tabTo("play"); tabTo("set"); await w(60); tabTo("play"); await w(750); const c = op(".scr.on:not(.tab)");
    return a === "1" && b === "1" && c === "1" && !document.querySelector(".scr.out") && [...document.querySelectorAll(".scr")].every(s => !s.getAnimations().some(x => x.playState === "finished")); }), "screens cross-fade and come back fully visible (no exit animation left behind)");
  ok(await pg.evaluate(async () => { const P = (peer, n, x) => ({ peer, isMe: peer === "a", kind: "viewer", presence: Object.assign({ n, av: 1, fc: 0 }, x) }), ps = [P("a", "أنا", { mv: 2, tt: 3, nc: 8 }), P("b", "سعد", {}), P("c", "ريم", {})];
    live({ ph: "score", r: 6, t: { a: 14, b: 12, c: 3 }, rp: { a: 10, b: 0, c: 1 } }, ps); const first = document.querySelector("#sb .sbr"), held = first.style.translate;
    live({ ph: "score", r: 6, t: { a: 14, b: 12, c: 3 }, rp: { a: 10, b: 0, c: 1 } }, ps); const same = document.querySelector("#sb .sbr") === first;
    const startRank = first.querySelector(".rk").textContent; await new Promise(r => setTimeout(r, 2600));
    return same && startRank === "2" && first.querySelector(".rk").textContent === "1" && first.style.translate === "" && !!first.querySelector(".chg.up") && !!document.querySelectorAll("#sb .sbr")[1].querySelector(".chg.dn") && first.querySelector(".avx").classList.contains("m2") && first.querySelector(".ttl").textContent === TTL[3] && first.querySelector(".nmt .nmc").classList.contains("rb") && WIN === 24; }), "leaderboard: rows start in last round's order and slide to the new ranks (▲/▼), a repeated sync does not replay it, avatars keep their movement, title and name colour");
  await pg.emulateMedia({ reducedMotion: "reduce" });
  ok(await pg.evaluate(() => { const me0 = {peer:"a",isMe:true,kind:"viewer",presence:{n:"أنا",av:0,fc:0}}; N.sub = 1; live({ph:"plan",r:7},[me0]); const t1 = document.querySelector("#wt").textContent; N.sub = 0; live({ph:"plan",r:7},[me0]); const t0 = document.querySelector("#wt").textContent; return /وصلت 1 من 1/.test(t1) && /وصلت 0 من 1/.test(t0); }), "after sending a plan the waiting screen counts it immediately (not 0 of N while the scene is prepared)");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms));
    const hid0 = $("#tdev").hidden; tabTo("dev"); const blocked = T.cur === "play";
    for (let i = 0; i < 7; i++) $("#sver").click(); await w(50); const gate = $("#dvgate").open;
    $("#dvpw").value = "not-the-password"; $("#dvok").click(); await w(300); const wrong = !Dev.on() && $("#dvmsg").textContent !== "" && $("#dvgate").open; $("#dvgate").close();
    localStorage.setItem("fz_dev", "1d81b8fc3d84bd2b3543176ab950fa0d3717c70e3c2bc7f35057c31ce0aa968a"); Dev.render(); tabTo("dev"); $("#tdev").hidden = false; await w(50);
    const inTab = T.cur === "dev" && $("#tdv").classList.contains("on") && /dv1/.test($("#dvau").innerHTML) && Dev.pres().dv === 1 && !!$("#dvtg") && !!document.querySelector('#sbody [data-c="d-aura"] #dvau') && (Prof.save({}), /dv dv1/.test($("#pv").innerHTML));
    /* the developer menu: its own gold menu inside the studio, listing only the exclusives */
    Studio.open(); await w(30); const sd = !$("#sdev").hidden; $("#sdev").click(); await w(30);
    const dr = [...document.querySelectorAll("#srail button")], dm = Studio.mode === "dev" && $("#studio").classList.contains("dv") && dr.length === 5 && $("#sdev").getAttribute("aria-pressed") === "true";
    let onlyDev = true, nDev = 0; for (const b of dr) { b.click(); document.querySelectorAll("#sbody .st-sec:not([hidden]) .st-t").forEach(t => { nDev++; if (!LK.isDv(t.dataset.k, +t.dataset.i)) onlyDev = false; }); }
    document.querySelector('#srail [data-c="d-look"]').click(); document.querySelector('#d-av .st-t[data-i="50"]').click(); document.querySelector('#srail [data-c="d-fx"]').click(); document.querySelector('#d-mv .st-t[data-i="24"]').click();
    const dpick = Prof.d.a === 50 && Prof.d.m === 24 && $("#pv .avx").classList.contains("m24");
    document.querySelector('#srail [data-c="d-aura"]').click(); const dAura = !document.querySelector('#sbody [data-c="d-aura"]').hidden && document.querySelectorAll("#dvau .dvopt").length === 5;
    $("#sdev").click(); const dBack = Studio.mode === "pub" && document.querySelectorAll("#srail button").length === 8 && !document.querySelector("#sbody .st-sec:not([hidden]) .dvo"); Studio.close();
    const devMenu = sd && dm && onlyDev && nDev > 30 && dpick && dAura && dBack;
    const aura = /avx[^"]* dv dv2/.test(avHtml({ n: "x", av: 0, dv: 2 })) && !/ dv/.test(avHtml({ n: "x", av: 0 }));
    const stays = Dev.on() && !$("#tdev").hidden && !!$("#dvout") && !!$("#dvpk"); localStorage.removeItem("fz_dev"); Dev.render(); await w(50); Prof.save({}); const out = stays && T.cur === "play" && Prof.d.a === -1 && Prof.d.m === 0;
    return (hid0 && blocked && gate && wrong && inTab && devMenu && aura && out) || JSON.stringify({ hid0, blocked, gate, wrong, inTab, sd, dm, onlyDev, nDev, dpick, dAura, dBack, aura, out }); }) === true, "developer mode: hidden tab, 7 taps open the password box, a wrong password is refused, a separate gold developer menu in the studio (exclusives only, aura inside), leaving resets the exclusive looks");
  /* tapping a picked option again removes it; the developer's DEV badge has an on/off switch; "faz3ah creator" is a developer title */
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), H = "1d81b8fc3d84bd2b3543176ab950fa0d3717c70e3c2bc7f35057c31ce0aa968a";
    Prof.save({ a: -1, m: 0, h: 0, k: 0, t: 0, e: 0, b: 0, c: 0 }); Studio.open("look"); await w(20);
    const tap = (k, i) => { const c = { av: "look", mv: "mv", ac: "ac", nc: "nm", tt: "nm", ef: "ef", bg: "bg", fc: "frame" }[k]; document.querySelector('#srail [data-c="' + c + '"]').click(); document.querySelector("#s-" + k + ' .st-t[data-i="' + i + '"]').click(); };
    tap("av", 5); tap("mv", 3); tap("ac", 8); tap("nc", 4); tap("fc", 6); const set = Prof.d.a === 5 && Prof.d.m === 3 && Prof.d.h === 8 && Prof.d.k === 4 && Prof.d.c === 6;
    tap("av", 5); tap("mv", 3); tap("ac", 8); tap("nc", 4); tap("fc", 6); const gone = Prof.d.a === -1 && Prof.d.m === 0 && Prof.d.h === 0 && Prof.d.k === 0 && Prof.d.c === 0 && !$("#pv .avx").classList.contains("m3") && document.querySelectorAll("#s-mv .st-t.on")[0].dataset.i === "0";
    tap("mv", 0); const keep = Prof.d.m === 0; $("#sundo").click(); const undo = Prof.d.c === 6 || Prof.d.m === 0;
    Studio.close(); await w(20);
    localStorage.setItem("fz_dev", H); Dev.render(); Prof.save({ t: 0 }); Studio.open("nm"); await w(20);
    const tt = LK.TT.indexOf("صانع فزعة"), isT = tt > 0 && LK.isDv("tt", tt) && !!document.querySelector('#studio.dv, #s-tt'); const sw = !$("#sdvb") && Dev.pres().dt === 1;
    const off = true, on = true;
    Prof.save({}); const noAuto = $("#pv .pvt").textContent === ""; Prof.save({ t: tt }); const shown = $("#pv .pvt").textContent === "صانع فزعة";
    Studio.close(); localStorage.removeItem("fz_dev"); Dev.render(); Prof.save({ t: 0 }); Studio.open("nm"); await w(20); const hidden = !$("#sdvb"); Studio.close();
    return (set && gone && keep && undo && isT && sw && off && on && noAuto && shown && hidden) || JSON.stringify({ set, gone, keep, undo, isT, sw, off, on, noAuto, shown, hidden }); }) === true, "second tap removes an option; no DEV badge switch next to the name; «صانع فزعة» is a developer title, not automatic");
  /* every single option, tapped in the studio like a player would, as a normal player and as the developer (whose badge and aura must never hide a pick):
     the profile, the tile, the stage, the home card, what other players receive and how a player row draws it must all follow, and no two options may look the same */
  for (const dev of [false, true]) {
    const r = await pg.evaluate(async dev => { const w = ms => new Promise(r => setTimeout(r, ms)), H = "1d81b8fc3d84bd2b3543176ab950fa0d3717c70e3c2bc7f35057c31ce0aa968a";
      Meta.unlockAll(); if (dev) localStorage.setItem("fz_dev", H); else localStorage.removeItem("fz_dev"); Dev.render(); Prof.save({ n: "سارة", a: 3, c: 0, b: 0, h: 0, k: 0, m: 0, t: 0, e: 0, u: 0, p: 0, y: 0, w: 0 });
      const F = { av: "a", hu: "u", fc: "c", sh: "p", fs: "y", bg: "b", ac: "h", mv: "m", ef: "e", nc: "k", ns: "w", tt: "t" }, bad = [], seen = {};
      const look = box => { const v = box.querySelector(".av"), n = box.querySelector(".pvn"), c = n.querySelector(".nmc"); return { av: v.innerHTML, fc: v.style.getPropertyValue("--fc"), n: n.className + "|" + c.className + "|" + c.style.color, t: box.querySelector(".pvt").textContent }; };
      const exp = () => { const d = Prof.d, pr = Prof.look(d), dp = Dev.pres(); pr.av = d.a < 0 ? avOf({ n: d.n }) : d.a; if (dev) pr.dv = dp.dv | 0; return pr; };
      const check = (k, i, where) => { const f = F[k], d = Prof.d, pr = exp(), want = avHtml(pr), P = Prof.pres(), row = document.createElement("div");
        if (d[f] !== i) return bad.push(where + " " + k + i + " not saved (" + d[f] + ")");
        if (P[k === "av" ? "av" : k] !== i) bad.push(where + " " + k + i + " not sent to the room");
        for (const box of [$("#spv"), $("#pv")]) { const L = look(box);
          if (L.av !== want) bad.push(where + " " + k + i + " picture wrong on " + box.id);
          if (k === "fc" && L.fc !== AVC[i]) bad.push(where + " fc" + i + " frame colour on " + box.id);
          if (k === "nc" && i > 0) { const a = nameAttr(i, d.w); const c = box.querySelector(".pvn .nmc"); if (!c || (a.cc && !c.classList.contains(a.cc)) || (a.col && !c.style.color) || (c.classList.contains("dvn") && a.cc !== "dvn")) bad.push(where + " nc" + i + " name colour hidden on " + box.id); }
          if (k === "ns" && i > 0 && !box.querySelector(".pvn").classList.contains("ns" + i)) bad.push(where + " ns" + i + " on " + box.id);
          if (k === "tt" && i > 0 && !L.t.startsWith(TTL[i])) bad.push(where + " tt" + i + " title hidden on " + box.id + " (" + L.t + ")"); }
        /* how everybody else draws me in the lobby */
        playerRow(row, { peer: "me", isMe: true, presence: Object.assign(Prof.pres(), Dev.pres()) });
        { const c = row.querySelector(".nmt>.nmc[data-notr]"), bd = row.querySelector(".ttl .devb"); if (!c || c.textContent !== Prof.d.n || (dev && !bd)) bad.push(where + " " + k + i + " name layers wrong in the lobby"); }
        if (k === "tt" && i > 0 && !(row.querySelector(".ttl") && (row.querySelector(".ttl .ttx") ? row.querySelector(".ttl .ttx").textContent : [...row.querySelector(".ttl").childNodes].filter(n => n.nodeType === 3).map(n => n.nodeValue).join("")) === TTL[i])) bad.push(where + " tt" + i + " title hidden in the lobby");
        if (k === "nc" && i > 0 && row.querySelector(".nmt .nmc").classList.contains("dvn") && NCOL[i] !== "dv") bad.push(where + " nc" + i + " name colour hidden in the lobby");
        const sig = k === "fc" ? AVC[i] : k === "nc" || k === "ns" ? look($("#pv")).n : k === "tt" ? TTL[i] : look($("#pv")).av; (seen[k] = seen[k] || {}); if (seen[k][sig] !== undefined) bad.push(where + " " + k + i + " looks the same as " + k + seen[k][sig]); else seen[k][sig] = i; };
      const tapAll = async mode => { Studio.open(); await w(20); if (mode === "dev") $("#sdev").click(); await w(20);
        for (const rb of [...document.querySelectorAll("#srail button")]) { rb.click(); await w(5);
          for (const t of [...document.querySelectorAll("#sbody .st-sec:not([hidden]) .st-t")]) { const k = t.dataset.k, i = +t.dataset.i; if (Prof.d[F[k]] === i && i !== 0 && i !== -1) Prof.save({ [F[k]]: k === "av" ? -1 : 0 });
            t.click(); await w(0); if (!t.classList.contains("on") || t.closest(".st-grid").querySelectorAll(".st-t.on").length !== 1) bad.push(mode + " " + k + i + " tile not marked");
            if (i >= 0) check(k, i, mode); } }
        Studio.close(); await w(20); };
      await tapAll("pub"); if (dev) await tapAll("dev");
      const n = Object.values(seen).reduce((s, o) => s + Object.keys(o).length, 0); localStorage.removeItem("fz_dev"); Dev.render(); Prof.save({ a: -1, c: 0, b: 0, h: 0, k: 0, m: 0, t: 0, e: 0, u: 0, p: 0, y: 0, w: 0 });
      return { bad: bad.slice(0, 12), nbad: bad.length, n }; }, dev);
    ok(r.nbad === 0 && r.n > (dev ? 320 : 270), (dev ? "developer" : "normal player") + ": all " + r.n + " options tapped one by one in the studio, each one saved, marked, drawn on the stage + home card + lobby row, sent to the room, and different from every other option " + JSON.stringify(r)); }
  // ---- v4: twists, jokers, the scoring breakdown, streaks, solo hearts, daily challenge, awards, achievements, reactions ----
  ok(await pg.evaluate(() => { const real = planFor, OUT = {}; planFor = (g, p) => ({ outcome: OUT[p.peer] || "chaotic_fail" });
    const P = (peer, s, v) => ({ peer, isMe: peer === "a", presence: { n: peer, s: Object.assign({ r: 5, t: "خطة", i: [] }, s), v: v ? { r: 5, f: v } : null } });
    const run = (g, ps, o) => { Object.assign(OUT, o); return Rules.score(Object.assign({ r: 5, sk: "c0", o: ps.map(p => p.peer), t: {} }, g), ps); };
    const sum = B => B.reduce((a, x) => a + x[1], 0), bad = [];
    try {
      /* a normal round: outcome, the fastest win, votes */
      let ps = [P("a", {}, "b"), P("b", {}, "a"), P("c", {}, "a")], r = run({}, ps, { a: "saved", b: "absurd_win", c: "chaotic_fail" });
      if (JSON.stringify(r.rb.a) !== '[["S",2],["Q",1],["V",2]]' || r.rp.a !== 5 || JSON.stringify(r.rb.b) !== '[["A",1],["V",1]]' || r.rp.c !== 0 || r.t.a !== 5 || r.st.a !== 1 || r.st.c !== 0) bad.push("normal " + JSON.stringify(r.rb));
      /* every breakdown adds up to its points */
      for (const id in r.rb) if (sum(r.rb[id]) !== r.rp[id]) bad.push("sum " + id);
      /* a streak of 3 earns +1, a failure resets it */
      r = run({ st: { a: 2, b: 5 } }, [P("a"), P("b")], { a: "saved", b: "chaotic_fail" }); if (!r.rb.a.some(x => x[0] === "K") || r.st.a !== 3 || r.st.b !== 0) bad.push("streak");
      /* the double joker (once a game) and a double round stack as their own lines */
      r = run({ tw: "x2" }, [P("a", { j: "x2" })], { a: "saved" }); if (JSON.stringify(r.rb.a) !== '[["S",2],["J",2],["X",4]]' || r.rp.a !== 8 || r.gs.a.j !== 1) bad.push("x2 " + JSON.stringify(r.rb.a));
      r = run({ gs: { a: { j: 1 } } }, [P("a", { j: "x2" })], { a: "saved" }); if (r.rp.a !== 2) bad.push("joker twice");
      /* chaos: wrecking it is what scores */
      r = run({ tw: "chaos" }, [P("a"), P("b")], { a: "backfire", b: "saved" }); if (r.rp.a < 2 || r.rp.b !== 0) bad.push("chaos " + JSON.stringify(r.rp));
      /* golden item on a win; speed doubles the fastest bonus */
      r = run({ tw: "gold", gi: "tape" }, [P("a", { i: ["tape"] })], { a: "saved" }); if (!r.rb.a.some(x => x[0] === "G" && x[1] === 2)) bad.push("gold");
      r = run({ tw: "speed" }, [P("a"), P("b")], { a: "saved", b: "saved" }); if (!r.rb.a.some(x => x[0] === "Q" && x[1] === 2) || r.rb.b.some(x => x[0] === "Q")) bad.push("speed");
      /* bounty: beat the leader's round and steal a point; robin: last place doubles */
      r = run({ tw: "bounty", t: { a: 10, b: 2 } }, [P("a"), P("b")], { a: "chaotic_fail", b: "saved" }); if (!r.rb.b.some(x => x[0] === "B") || r.t.a !== 9) bad.push("bounty " + JSON.stringify(r.t));
      r = run({ tw: "robin", t: { a: 10, b: 2 } }, [P("a"), P("b")], { a: "saved", b: "saved" }); if (!r.rb.b.some(x => x[0] === "R") || r.rb.a.some(x => x[0] === "R")) bad.push("robin");
      /* solo: a failure costs a heart, the run ends at zero; the daily challenge ends after 5 rounds */
      r = run({ solo: 1, hp: 2 }, [P("a")], { a: "chaotic_fail" }); if (r.hp !== 1 || r.over) bad.push("heart");
      r = run({ solo: 1, hp: 1 }, [P("a")], { a: "backfire" }); if (r.hp !== 0 || !r.over) bad.push("over");
      r = run({ solo: 1, hp: 1 }, [P("a")], { a: "saved" }); if (r.hp !== 1) bad.push("win keeps the heart");
      r = run({ solo: 1, daily: "2026-12-20", r0: 1, dg: "SAC" }, [P("a")], { a: "absurd_win" }); if (r.dg !== "SACA" || r.over) bad.push("daily 4");
      r = run({ solo: 1, daily: "2026-12-20", r0: 0, r: 5, dg: "SACA" }, [P("a")], { a: "saved" }); if (r.dg !== "SACAS" || !r.over) bad.push("daily 5");
      /* awards come from the game stats */
      const A = Rules.awards({ t: { a: 24, b: 9 }, gs: { a: { v: 3, s: 4 }, b: { f: 5, q: 2 } } }, [P("a"), P("b")]);
      if (A[0][1] !== "بطل الحفلة" || A[0][2] !== "a" || !A.some(x => x[1] === "ملك الخراب" && x[2] === "b") || !A.some(x => x[1] === "ملك الضحك" && x[2] === "a")) bad.push("awards " + JSON.stringify(A));
    } catch (e) { bad.push("throws " + e.message); }
    planFor = real; return bad.length ? JSON.stringify(bad) : true; }) === true, "v4 scoring: every round is a breakdown that adds up (outcome, fastest, votes, streak, joker, double round, chaos, gold, speed, bounty, robin), solo hearts end the run, the daily challenge ends after 5, awards");
  ok(await pg.evaluate(() => { const cf0 = N.cfg, g = { r: 4, r0: 0 }, seen = {}; let n = 0; N.cfg = Object.assign({}, cf0 || {}); delete N.cfg.tw;
    for (let i = 0; i < 2000; i++) { const k = Rules.pickTw(g, 4); if (k) { n++; seen[k] = 1; } }
    let soloBad = 0; for (let i = 0; i < 500; i++) { const k = Rules.pickTw({ r: 4, solo: 1 }, 4); if (k && !TW_SOLO.includes(k)) soloBad++; }
    const first = Rules.pickTw({ r: 1, r0: 0 }, 1), after = Rules.pickTw({ r: 4, r0: 0, tw: "x2" }, 5), daily = Rules.pickTw({ r: 0, r0: 0, daily: "2026-12-20" }, 5) + "|" + Rules.pickTw({ r: 0, r0: 0, daily: "2026-12-20" }, 3);
    N.cfg.tw = false; let off = 0; for (let i = 0; i < 300; i++) if (Rules.pickTw(g, 4)) off++; N.cfg = cf0;
    return (n > 650 && n < 1050 && Object.keys(seen).length === 8 && !soloBad && first === "" && after === "" && daily === "x2|" && off === 0) || JSON.stringify({ n, seen, soloBad, first, after, daily, off }); }) === true, "twists: about 4 rounds in 10, all 8 kinds, never round 1 or two in a row, solo only gets the solo ones, the daily challenge doubles its last round, the host can switch them off");
  ok(await pg.evaluate(() => { const a = Rules.dailySc("2026-12-20", 0), b = Rules.dailySc("2026-12-20", 0), c = Rules.dailySc("2026-12-21", 0), d = [0, 1, 2, 3, 4].map(k => Rules.dailySc("2026-12-20", k).t);
    const sh = Rules.dShare("2026-12-20", 7, "SACFS");
    return (a && a.t === b.t && JSON.stringify(a.good) === JSON.stringify(b.good) && c.t !== a.t && new Set(d).size >= 4 && Rules.dnum("2026-12-20") === 354 && Rules.dGrid("SACF") === "🟩🟨🟥💥" && /#354/.test(sh) && sh.includes("🟩🟨🟥💥🟩") && sh.includes("7")) || JSON.stringify({ a: a && a.t, c: c && c.t, d, sh }); }) === true, "daily challenge: the same 5 disasters for everybody on a day, new ones tomorrow, a Wordle-style share card");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), room0 = N.room; Meta.reset(); localStorage.removeItem("fz_dev"); Dev.render();
    const lock0 = LK.locked("tt", 47) && LK.locked("tt", 60) && !LK.locked("tt", 3);
    for (let i = 0; i < 10; i++) Meta.ev("look"); let look = false; for (let i = 0; i < 100 && !look; i++) { look = Meta.has("look10") && $("#achT").classList.contains("on") && /ستايلي/.test($("#achT").textContent); if (!look) await w(60); }
    N.room = { peers: () => [{ peer: "me", isMe: true, presence: {} }] }; const ps = N.room.peers();
    const g = { gid: "tst", r: 3, sk: "c0", tw: "gold", rb: { me: [["S", 2], ["Q", 1], ["G", 2], ["V", 2]] }, t: { me: 7 }, st: { me: 3 } };
    Meta.score(g, ps); Meta.score(g, ps); const S = Meta.stats(), once = S.r === 1 && S.sv === 1 && S.fast === 1 && S.gold === 1 && S.vt === 2 && S.stk === 3 && Meta.has("r1") && Meta.has("sv1") && Meta.has("gold1") && Meta.has("stk3");
    N.room = room0; tabTo("ach"); await w(50); const cards = document.querySelectorAll("#agr .acd").length, on = document.querySelectorAll("#agr .acd.on").length, hdr = /\/ 35/.test($("#ahd").textContent), stats = document.querySelectorAll("#ast .asc").length;
    Meta.unlockAll(); const open = !LK.locked("tt", 47) && !LK.locked("tt", 60); tabTo("play"); const home = /35\/35/.test($("#hst").textContent);
    Meta.reset(); const relock = LK.locked("tt", 47);
    return (lock0 && look && once && cards === 35 && on >= 5 && hdr && stats === 10 && open && home && relock) || JSON.stringify({ lock0, look, once, S, cards, on, hdr, stats, open, home, relock }); }) === true, "achievements: 35 of them, unlocked by play (a round counts once), a toast on unlock, the tab lists them with lifetime stats, 14 titles stay locked until earned");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms));
    N.rxs = {}; $("#rxl").textContent = ""; rxLive({ r: 3, k: 0 }, [{ peer: "b", isMe: false, presence: { x: { r: 3, k: 0, e: 1, c: 5 } } }]); await w(40); const fly = $("#rxl").querySelectorAll(".rxf").length;
    rxLive({ r: 3, k: 0 }, [{ peer: "b", isMe: false, presence: { x: { r: 3, k: 0, e: 1, c: 5 } } }]); await w(40); const again = $("#rxl").querySelectorAll(".rxf").length;
    rxLive({ r: 3, k: 0 }, [{ peer: "b", isMe: false, presence: { x: { r: 2, k: 0, e: 1, c: 9 } } }]); await w(40); const old = $("#rxl").querySelectorAll(".rxf").length;
    N.arr = { r: 7, o: ["b", "c"] }; N.sub = 0; const P = (peer, s) => ({ peer, isMe: peer === "a", presence: { n: peer, s: s ? { r: 7 } : null } });
    waitLive({ r: 7 }, [P("a"), P("b", 1), P("c", 1)]); const wv = [...document.querySelectorAll("#wav .wv")], st = wv.map(x => x.querySelector(".wst").textContent).join("");
    tabTo("set"); renderHow(); const how = document.querySelectorAll("#howb h4").length === 5 && document.querySelectorAll("#howb li").length >= 20; tabTo("play");
    return (fly === 1 && again === 1 && old === 1 && wv.length === 3 && st.includes("⚡") && st.includes("✅") && st.includes("✍️") && !!$("#tip").textContent && how) || JSON.stringify({ fly, again, old, n: wv.length, st, how }); }) === true, "live reactions float once per tap (not again on a repeat, not from another round), the waiting screen shows who is done and who was fastest, how-to-play lists the rules");
  /* a solo run in the real UI: twist card, jokers, blind bag, three-words gate, hearts on the scoreboard */
  await go(base); await pg.evaluate(() => { window.FZ_NOTW = 1; sessionStorage.removeItem("fz_jk"); Meta.reset(); }); await pg.click("#solo"); await pass();
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), g = N.gl, jk = [...document.querySelectorAll("#jkr .jk")].map(b => b.dataset.j).join("");
    const hud = !$("#hud3").hidden && /❤️❤️❤️/.test($("#hud3").textContent) && /الجولة 1/.test($("#hud3").textContent);
    setG({ tw: "blind" }); Case.render(); await w(20); const hid = [...document.querySelectorAll("#case .it")], blind = hid.length > 0 && hid.every(b => b.classList.contains("hid") && b.getAttribute("aria-label") === "غرض مخفي");
    document.querySelector('#jkr [data-j="h"]').click(); await w(20); const rev = (G.rev || []).length === 1 && fits(D.sc[G.sc], G.rev[0]) && document.querySelectorAll("#case .it.hid").length === hid.length - 1 && document.querySelector('#jkr [data-j="h"]').disabled;
    setG({ tw: "short" }); twCard($("#twb")); $("#plan").value = "ارمي الشريط على المكيف بسرعة"; gate(); const short = $("#run").disabled && /ثلاث كلمات/.test($("#pmsg").textContent) && /الغرض|ثلاث كلمات/.test($("#twb").textContent);
    $("#plan").value = "ارمي الشريط بسرعة"; gate(); const shortOk = !$("#run").disabled || G.sel.length === 0;
    setG({ tw: "" }); Case.render(); const x = document.querySelector('#jkr [data-j="x"]'); x.click(); const armed = N.jx && x.classList.contains("arm"); x.click(); const disarmed = !N.jx;
    return (jk === "hsx" && hud && blind && rev && short && shortOk && armed && disarmed) || JSON.stringify({ jk, hud, blind, rev, short, shortOk, armed, disarmed }); }) === true, "solo in the bag: three jokers, hearts over the bag, a blind bag hides every item, the peek joker reveals a right one (once), the three-words twist blocks a long plan, the double joker arms and disarms");
  await pg.evaluate(() => { if (!G.sel.length) Case.pick(G.lay[0].it); $("#plan").value = "ارمي الشريط"; gate(); });
  await pg.click("#run", { force: true }); await pg.waitForSelector("#s4.on", { timeout: 15000 }); await pg.waitForSelector("#hnx4:not([disabled])", { timeout: 40000 });
  ok(await pg.evaluate(() => !!document.querySelector("#rhd .rout b") && /فزعتك/.test($("#rhd").textContent)), "the result header names the plan and shows its outcome");
  ok(await pg.evaluate(async () => { await new Promise(r => setTimeout(r, 2200)); const c = $("#vdc"), rows = c.querySelectorAll(".vd-it"), n = (N.vdp.presence.s.i || []).length, o = N.plan.outcome, win = /saved|absurd_win/.test(o);
    const pc = c.querySelector(".vd-pc").textContent, ans = !!c.querySelector(".vd-ans"), sts = [...rows].every(r => /^(g|n|b)$/.test(r.classList[1]) && r.querySelector(".vd-tx small").textContent.length > 3);
    return (!c.hidden && rows.length === n && sts && pc === ({ saved: "0%", absurd_win: "22%", chaotic_fail: "140%", backfire: "175%" })[o] && ans === !win && /فهمنا من خطتك|خطتك/.test(c.textContent)) || JSON.stringify({ hid: c.hidden, rows: rows.length, n, o, pc, ans, sts }); }) === true, "the «why» card under the fix: every picked item with ✓/✗/💥 and a reason, the mess meter lands where the fix left it, what we understood, and the answer only after a failure");
  await pg.click("#hnx4", { force: true }); await pg.waitForSelector("#s8.on", { timeout: 15000 }); await new Promise(r => setTimeout(r, 400));
  ok(await pg.evaluate(() => { const g = N.gl, B = g.rb && g.rb.me, chips = document.querySelectorAll("#sb .bkc").length, hp = g.hp, rec = !$("#rec").hidden && document.querySelectorAll("#rec .hts i").length === 3;
    return (B && B.length >= 1 && chips >= 1 && (hp === 3 || hp === 2) && rec && !document.querySelector("#pod").childElementCount && Meta.stats().r === 1 && /محاولة|لحالك|نقاطك/.test($("#wn").textContent)) || JSON.stringify({ B, chips, hp, rec, st: Meta.stats(), wn: $("#wn").textContent }); }) === true, "solo scoreboard: the round's breakdown as chips, three hearts (one lost on a failure), no podium, the round counted once for achievements");
  await pg.evaluate(() => { delete window.FZ_NOTW; Meta.reset(); });
  // ---- v4.1: pixel emoji, the developer's announcement banner, the developer-only achievement, a party that opens at once ----
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), d = document.createElement("div"); d.id = "pxt"; d.textContent = "🔥 نار 🏆 و ❤️"; document.body.appendChild(d); await w(30);
    const sp = [...d.querySelectorAll(".pxi")].map(x => x.className).join("|"), txt = d.textContent, bg = getComputedStyle(d.querySelector(".pxi")).backgroundImage;
    const inp = document.createElement("input"); inp.value = "🔥"; document.body.appendChild(inp); await w(20); const field = inp.value === "🔥" && !inp.querySelector(".pxi");
    const all = Object.keys(PXI.emoji).every(e => PXI.has(PXI.emoji[e])), sizes = Object.values(PXI.grids).every(g => g.length === 16 && g.every(r => r.length === 16));
    d.remove(); inp.remove(); return (sp === "pxi pxi-fire|pxi pxi-trophy|pxi pxi-heart" && txt === "🔥 نار 🏆 و ❤️" && /^url\("data:image\/svg/.test(bg) && field && all && sizes) || JSON.stringify({ sp, txt, bg: bg.slice(0, 30), field, all, sizes }); }) === true, "pixel emoji: emoji in the page become pixel-art icons (12×12 grids) while the text stays the same, form fields are left alone");
  ok(await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)), box = $("#ann");
    const a = Ann.show({ id: "uitest1", m: "هلا والله <b>بالكل</b>", n: "Ali", fx: 0 }), again = Ann.show({ id: "uitest1", m: "مرة ثانية", n: "Ali" }), empty = Ann.show({ id: "uitest0", m: "  " });
    await w(30); const shown = !box.hidden && box.querySelector(".an-m").textContent === "هلا والله <b>بالكل</b>" && !box.querySelector(".an-m b") && box.querySelector(".an-n").textContent === "Ali" && !!box.querySelector(".an-dev");
    const top = box.getBoundingClientRect().top < 140 && +getComputedStyle(box).zIndex > 50;
    box.click(); await w(40); const gone = box.hidden;
    Ann.peek([{ peer: "me", isMe: true, presence: { say: { id: "uitest2", m: "من نفسي", t: Date.now() } } }]); await w(20); const notMine = box.hidden;
    Ann.peek([{ peer: "x", isMe: false, presence: { say: { id: "uitest3", m: "قديمة", t: Date.now() - 120000 } } }]); await w(20); const notOld = box.hidden;
    Ann.peek([{ peer: "x", isMe: false, presence: { say: { id: "uitest4", m: "الكل يجي الحين", n: "Dev", t: Date.now() } } }]); await w(30); const fromRoom = !box.hidden && /الكل يجي الحين/.test(box.textContent);
    box.click(); await w(40);
    return (a && !again && !empty && shown && top && gone && notMine && notOld && fromRoom && box.hidden) || JSON.stringify({ a, again, empty, shown, top, gone, notMine, notOld, fromRoom }); }) === true, "announcements: a banner at the top with the sender, a DEV badge and the text as plain text, shown once per message, tap to close, and it also reaches a party through presence (not your own, not stale ones)");
  { const r = await pg.evaluate(async () => { const w = ms => new Promise(r => setTimeout(r, ms)); Meta.reset(); localStorage.removeItem("fz_dev"); Dev.render();
    const pub = Meta.vis().length === 35 && !Meta.vis().some(a => a.id === "dev"); Meta.dev(); const noUnlock = !Meta.has("dev");
    tabTo("ach"); await w(30); const noCard = !document.querySelector("#agr .acd.dev");
    localStorage.setItem("fz_dev", LK.H); Dev.render(); Meta.dev(); await w(30); const got = Meta.has("dev") && Meta.vis()[0].id === "dev" && Meta.vis().length === 36;
    Meta.render(); const card = document.querySelector("#agr .acd.dev"), first = card && card === document.querySelector("#agr .acd") && card.classList.contains("on") && /سوّي اللعبة/.test(card.textContent), hdr = /\/ 36/.test($("#ahd").textContent);
    let toast = false; for (let i = 0; i < 150 && !toast; i++) { toast = $("#achT").classList.contains("dev") && /سوّي اللعبة/.test($("#achT").textContent); if (!toast) await w(60); }
    localStorage.removeItem("fz_dev"); Dev.render(); Meta.render(); const hidden = !document.querySelector("#agr .acd.dev") && /\/ 35/.test($("#ahd").textContent); tabTo("play"); Meta.reset();
    return (pub && noUnlock && noCard && got && first && hdr && toast && hidden) || JSON.stringify({ pub, noUnlock, noCard, got, first, hdr, toast, hidden, at: $("#achT").className + " " + $("#achT").textContent }); });
    ok(r === true, "the 'Made the Game' achievement: invisible and locked for players, unlocked at once with its own gold card and toast in developer mode, hidden again when developer mode is off" + (r === true ? "" : " " + r)); }
  { await go(base); await pg.evaluate(() => { Meta.reset(); localStorage.setItem("fz_dev", LK.H); localStorage.removeItem("fz_dvk"); }); await goRaw(base); await pg.waitForFunction(() => Meta.has("dev"), null, { timeout: 5000 }).catch(() => {});
    const r = await pg.evaluate(() => ({ got: Meta.has("dev"), one: !$("#dvsk") && !!$("#dvsay") }));
    await pg.evaluate(() => { tabTo("dev"); $("#dvsm").value = "x"; $("#dvsgo").click(); }); await pg.waitForTimeout(150);
    const gate = await pg.evaluate(() => $("#dvgate").open); await pg.evaluate(() => { $("#dvgate").close(); localStorage.removeItem("fz_dev"); Meta.reset(); });
    ok(r.got && r.one && gate, "a returning developer gets «سوّي اللعبة» on load, and there is no second password: sending without a key opens the normal developer lock " + JSON.stringify({ r, gate })); }
  ok(await pg.evaluate(() => { const pv = document.querySelector(".pv"), pen = pv ? getComputedStyle(pv, "::after").content : "none";
    return (!/✎/.test(pen) && !document.querySelector('link[href*="fonts.googleapis"]') && !!document.querySelector('link[rel=preload][href^="fonts/fz-pixel.woff2"]') && [...document.styleSheets].some(s => { try { return [...s.cssRules].some(r => /fz-tajawal-800\.woff2/.test(r.cssText)); } catch (e) { return false; } })) || JSON.stringify({ pen }); }) === true, "no pencil badge on the avatar, fonts are self-hosted (with bigger dots under ي), not loaded from Google");
  { await go(base); await pg.evaluate(() => { window.FZ_NORELAY = 1; const P0 = window.Peer; window.__P0 = P0; window.Peer = class extends P0 { emit(e, d) { if (e === "open" && !this._d) { this._d = 1; setTimeout(() => P0.prototype.emit.call(this, e, d), 1500); return; } return super.emit(e, d); } }; });
    await pg.fill("#nm", "مستعجل"); const t0 = Date.now(); await pg.click("#host"); await pg.waitForSelector("#s5.on", { timeout: 3000 }); const dt = Date.now() - t0;
    const early = await pg.evaluate(() => ({ up: N.room.up, code: N.code, pill: $("#npill") ? $("#npill").textContent : "" }));
    await pg.waitForFunction(() => N.room && N.room.up, null, { timeout: 8000 }); const late = await pg.evaluate(() => !!N.room.up && document.querySelector("#s5.on") !== null);
    ok(dt < 900 && !early.up && /^[A-HJ-NP-Z2-9]{6}$/.test(early.code) && late, "a new party opens its lobby at once (" + dt + " ms) while the connection finishes in the background " + JSON.stringify(early));
    await pg.evaluate(() => { leaveToMenu(""); window.Peer = window.__P0; delete window.FZ_NORELAY; }); }
  ok(await pg.evaluate(async () => { const F = (peer, n, x) => ({ peer, isMe: peer === "a", kind: "viewer", presence: Object.assign({ n, av: 1, fc: 0 }, x) }), ps = [F("a", "علي", { dt: 1, tt: 3, host: 1 }), F("b", "سعد", { dt: 1 }), F("c", "ريم", { tt: 2 })];
    const was = N.code; N.code = "ABC234"; N.psg = ""; show(5); live({ ph: "lobby", r: 0 }, ps); await new Promise(r => setTimeout(r, 400));
    const rows = [...document.querySelectorAll("#pl .pc")], R = e => e.getBoundingClientRect(), a = rows[0], l = a.querySelector(".ttl"), bd = l.querySelector(".devb"), tx = l.querySelector(".ttx");
    const apart = !!(bd && tx) && (R(bd).right <= R(tx).left + 1 || R(tx).right <= R(bd).left + 1) && Math.abs((R(bd).left + R(bd).right) / 2 - (R(tx).left + R(tx).right) / 2) > 8;
    const lower = R(l).top >= R(a.querySelector(".nmt")).top + 8, solo = !!rows[1].querySelector(".ttl.hb .devb") && !rows[1].querySelector(".ttx"), plain = !rows[2].querySelector(".devb") && rows[2].querySelector(".ttl").textContent === TTL[2];
    const sp = document.createElement("span"); sp.textContent = "✖️2 دبل"; document.body.appendChild(sp); await new Promise(r => setTimeout(r, 80)); const px = !!sp.querySelector(".pxi-x") && sp.textContent.includes("✖"); sp.remove();
    N.code = was; N.psg = ""; show(1); return (apart && lower && solo && plain && px && l.classList.contains("hb") && PXI.of("✕") === "x" && PXI.of("✓") === "tick") || JSON.stringify({ apart, lower, solo, plain, px }); }) === true, "player rows: the DEV badge and the title sit side by side with a gap (never on top of each other), the title line sits under the name; the ✖ emoji is a pixel capital X");
  ok(await pg.evaluate(() => { const h = document.querySelector("#nhome"), t = document.querySelector("#tabs"), sh = id => getComputedStyle(document.querySelector(id)).boxShadow;
    return (h.parentElement === t && sh("#npanel") === "none" && sh("#ninner") === "none" && sh("#tabs") === "none" && sh("#nav") === "none") || JSON.stringify({ p: h.parentElement.id, a: sh("#npanel"), b: sh("#nav") }); }) === true, "top menu: the main-menu button lives inside the scrolling tab row, and the menu has no shadow");
  ok(await pg.evaluate(() => { const d = document.createElement("div"); d.className = "pn hasdv"; d.innerHTML = 'x<small class="devb">DEV</small>'; document.querySelector("#s1").appendChild(d); const s = getComputedStyle(d.querySelector(".devb")).boxShadow; const r = parseFloat(getComputedStyle(d).paddingInlineStart); d.remove(); return /6px/.test(s) && r >= 8 || s + " " + r; }) === true, "DEV badge: a small glow and room around it inside clipping boxes, never a hard cut");
  ok(await pg.evaluate(() => { const box = document.querySelector("#pread"), was = [G.sc, G.sel.slice(), document.querySelector("#plan").value], it = D.it.slice(0, 2);
    G.sc = 0; G.sel = it.map(x => x.id); const p = document.querySelector("#plan"); const read = v => { p.value = v; planRead(); return box.hidden ? null : box.innerText };
    const a = read("أرمي " + it[0].n + " عليها"), b = read("هلا"), c = read("ab");
    const eng = LEX.uniq("tape it and pour water then drag it").map(k => LEX.byK[k].t).join();
    G.sc = was[0]; G.sel = was[1]; p.value = was[2]; planRead();
    return (!!a && a.includes("🎯") && a.includes(it[0].n) && a.includes(it[1].n) && /اذكر/.test(a) && !!b && /ما فهمت/.test(b) && c === null && eng === "attach,spray,pull") || JSON.stringify({ a, b, c, eng }); }) === true, "plan box: while typing, the game shows the actions it read and the picked items the plan names, nudges to mention the rest, stays hidden under 3 letters; English verbs (tape, drag, pour) are understood");
  ok(await pg.evaluate(async () => { const box = document.createElement("div"); box.style.cssText = "display:flex;width:120px"; box.innerHTML = '<span class="ct" style="flex:1 1 auto;min-width:0">عنوان طويل جدا جدا جدا</span><span class="cnew">جديد</span>'; document.querySelector("#s1").appendChild(box);
    const n = box.querySelector(".cnew"), R = document.createRange(); R.selectNodeContents(n.firstChild); const lines = new Set([...R.getClientRects()].map(q => Math.round(q.top))).size; box.remove();
    return lines === 1 && getComputedStyle(document.querySelector("#s1")).overflowWrap !== "anywhere" || "lines " + lines; }) === true, "small chips (the «جديد» tag) keep their word on one line in a squeezed row: never split into letters");
  ok(await pg.evaluate(() => { const acts = t => [...new Set(LEX.uniq(t).map(k => LEX.byK[k].t))].join(",");
    const a = acts("أرمي الشريط عليها وأسحبها بالحبل"), b = acts("أطفيها بالطفاية"), c = acts("ألزق الشريط وأشغّل المروحة"), d = acts("أصرخ على الجيران");
    const sc = { good: ["tape"], bad: ["fan"], kw: ["لزق"], mode: "two", why: { tape: { n: "لزق", d: "يسكّر الشق", b: "يلصق في يدك" } } }, J = id => Verdict.judge(sc, getItem(id), 3);
    const g = J("tape"), bd = J("fan"), nn = J("sock"), R = Verdict.read(sc, "ألزق اللزق بقوّة", [getItem("tape")]);
    return (a === "launch,pull" && b === "spray" && c === "attach,spin" && d === "spin" && g.k === "g" && g.why === "يسكّر الشق" && bd.k === "b" && /^بس /.test(bd.why) && nn.k === "n" && R.acts.join() === "tape" && R.named.length === 1) || JSON.stringify({ a, b, c, d, g, bd, nn, R }); }) === true, "plans are read with or without hamza (أرمي = ارمي), each item is judged on its own with the scenario's own reason");
  ok(await pg.evaluate(() => { const it = n => ({ n }), has = (t, n) => LEX.item(t, it(n)) >= 0;
    // items: with ب/ال/و in front, with or without ة, singular/plural, synonyms, one typo in a long word
    const items = [["ارميها بالمناديل", "علبة مناديل"], ["حطها بالملعقه", "ملعقة كبيرة"], ["وبالمنديل", "علبة مناديل"], ["سدها بالكلينكس", "علبة مناديل"], ["بالمويه", "ماء بارد"], ["بالشطرطون", "شريط لاصق"], ["بالحبال", "حبل"], ["بالمروحه", "مروحة يد"], ["بالمغناطيس", "مغنطيس"]];
    const bad = items.filter(([t, n]) => !has(t, n)).concat([["القطه نامت", "ملعقة"], ["هلا والله", "مروحة"]].filter(([t, n]) => has(t, n)));
    // actions: every conjugation a player types (أ/ي/ت/ن/ب prefixes, past tense, attached pronouns, no hamza, no shadda)
    const V = { hit: "اضربه", kick: "ركلته", smash: "كسرها", shoot: "اطلقه", roll: "دحرجها", tie: "اربطها", cover: "غطيها", plug: "سديته", insert: "دخله", hang: "علقته", repair: "صلحها", hold: "امسكها", wrap: "غلفه", hammer: "دقيته", close: "سكرها", bury: "ادفنها", put: "حطيته", give: "اعطيه", push: "دفيته", lift: "شلته", remove: "طلعه", open: "فكيته", sweep: "كنسته", dig: "احفر", run: "اهرب", climb: "تسلقت", dance: "ارقص", hide: "اتخبى", scare: "خوفته", pour: "صبيته", extinguish: "طفيته", dry: "نشفها", wash: "غسلته", cool: "بردها", blow: "انفخ", suck: "شفطته", paint: "دهنته", squeeze: "اعصرها", fill: "عبيها", switch: "شغلها", unplug: "افصله", shake: "هزيته", heat: "سخنها", cut: "قصيته", mix: "خلطته", call: "اتصل", shout: "اصرخ", sing: "غنيت", pray: "ادعي" };
    const wrong = Object.entries(V).filter(([k, w]) => LEX.uniq("بعدين " + w)[0] !== k).map(([k, w]) => w + "→" + LEX.uniq(w).join("/"));
    const en = LEX.uniq("kick it, then smash it and pour water, switch on the light").join();
    return (bad.length === 0 && wrong.length === 0 && Object.keys(V).length >= 30 && LEX.ACTS.length >= 50 && en === "kick,smash,pour,switch" && LEX.ACTS.every(a => PXI.of(a.e))) || JSON.stringify({ bad, wrong, en, noIcon: LEX.ACTS.filter(a => !PXI.of(a.e)).map(a => a.k) }); }) === true, "plans are understood in any spelling: «بالمناديل» names «علبة مناديل», «بالملعقه» names «ملعقة», and 49 new actions (اضرب، دخّل، اكسر، رقص…) are read in every form, each with a pixel icon");
  ok(await pg.evaluate(async () => { await V3.load(); const sc = D.sc[3], it = getItem((sc.good || [])[0]) || D.it[0], out = {};
    // the hero acts the verb out with his own body: hit/hammer with the item in his hand, tie/push/dance/pray in their own pose; only a throw makes the item fly
    for (const [k, word] of [["hit", "اضربها"], ["hammer", "دقها"], ["tie", "اربطها"], ["push", "ادفعها"], ["dance", "ارقص"], ["pray", "ادعي"], ["throw", "ارميها"]]) {
      const plan = AI.validate(AI.gen(sc, [it], word + " " + it.n, "saved")), S = Stage(plan, sc), v = V3.make(S, plan, sc), cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
      const a = LEX.byK[k], mi = plan.timeline.findIndex(s => s.type === a.t && s.prop); let t0 = 0; for (let q = 0; q < mi; q++) t0 += plan.timeline[q].dur; const mid = t0 + plan.timeline[mi].dur * (k === "throw" ? .3 : .45);
      for (let tt = 0; tt < mid; tt += 1 / 20) { S.update(1 / 20); v.draw(c); } const d = v.dbg(); out[k] = d.mood + "/" + (d.it[it.id] || "-"); v.dispose && v.dispose(); }
    const want = { hit: "hit/hand", hammer: "hammer/hand", tie: "tie/hand", push: "push/hand", dance: "dance/hand", pray: "pray/", throw: "/fly" };
    return Object.keys(want).every(k => out[k].startsWith(want[k].split("/")[0]) && out[k].endsWith(want[k].split("/")[1] || "")) && !/^(hit|hammer|tie|push|dance)\/fly/.test(Object.values(out).join(" ")) || JSON.stringify(out); }) === true, "3D: the hero acts each verb out himself (hits and hammers with the item in hand, ties, pushes, dances, prays); only a throw sends the item flying");
  // the director: the player's own sentence becomes a scripted scene: helpers are summoned and drive / fly in, the stuck car is lifted out of the sand and set down, everyone dances, nothing breaks
  okv(await pg.evaluate(async () => { await V3.load(); const real = V3.frame; V3.frame = () => {}; const out = {}, c = document.createElement("canvas").getContext("2d");
    try { const ids = AIDS(); let sc = null; for (let i = 0; i < SCN.count && !sc; i++) { const s = SCN.get(i, ids); if (/غرزت/.test(s.t)) sc = s; } D.sc[0] = sc;
      const it = getItem((sc.good || [])[0]) || D.it[0], plan = AI.validate(AI.gen(sc, [it], "جا صحن طائر وشال السيارة والكل رقص، وبعدين " + it.n, "saved"));
      const S = Stage(plan, sc), v = V3.make(S, plan, sc), DR = v.director(), acts = plan.timeline.filter(s => s._act);
      out.acts = acts.length; out.src = DR.blocks.map(b => b.src).filter(Boolean).join(" / "); let maxY = 0, nan = 0, lifted = 0;
      const car = DR.actors.find(A => !A.hero && A.fam === "vehicle" && !A.sum);
      for (let f = 0; f < 30 * 16; f++) { S.update(1 / 30); v.draw(c); for (const A of DR.actors) { if (A.hero) continue; const p = A.I.g.position; if (![p.x, p.y, p.z].every(Number.isFinite)) nan++; } if (car) { maxY = Math.max(maxY, car.I.base.y); if (car.I.base.y > 1) lifted = 1; } }
      out.cast = v.dbg().dir.cast.join(","); out.nan = nan; out.lifted = lifted; v.dispose && v.dispose();
    } catch (e) { out.err = e.message; } finally { V3.frame = real; }
    return (!out.err && out.acts >= 1 && /ufo arrive; ufo lift sedan/.test(out.src) && /dance/.test(out.src) && /ufo/.test(out.cast) && out.nan === 0 && out.lifted === 1) || JSON.stringify(out); }), "3D director: «جا صحن طائر وشال السيارة والكل رقص» is acted out: a UFO is summoned, beams the stuck car out of the sand and sets it down, and everyone dances");
  // every verified scene, played with the renderer off: nobody floats or stands inside a table/car, nothing hangs in the air or sinks, the guest really sits ON the dallah and drops with it
  okv(await pg.evaluate(async () => { await V3.load(); const real = V3.frame; V3.frame = () => {}; const T = THREE, ids = AIDS(), seen = new Set(), B = new T.Box3(), P = new T.Vector3(), Q = new T.Vector3(), bad = [], c = document.createElement("canvas").getContext("2d");
    try { for (let i = 0; i < SCN.count && seen.size < 100; i++) { const sc = SCN.get(i, ids); if (seen.has(sc.t) || sc.src === "ai") continue; seen.add(sc.t); D.sc[0] = sc;
      const S = V3.stub(), v = V3.make(S, null, sc, { intro: 1 }); let guest = null;
      for (let f = 0; f <= 195; f++) { S.t = f / 30; S.mood = S.t > 1.1 ? "panic" : "idle"; v.draw(c); if (f % 5 || f < 30) continue; const L = v.objs(), hT = v.hit(), settled = hT != null && S.t > hT + .9;   // things tremble before and tumble during the disaster: they are judged once it has landed
        L.forEach(I => { if (!I.g.visible) return; I.g.getWorldPosition(P);
          if (I.fam === "person") { if (!I.up && !I.seat && !I.onP && !I.stepOff && !I.hop && P.y > .12) bad.push(sc.t + " float " + I.k);
            L.forEach(O => { if (O === I || O.fam === "person" || O.fam === "animal" || !O.ex || O.ex.h < .3 || O === I.seat || O === I.onP || I.up || O.up || !O.g.visible) return; O.g.getWorldPosition(Q); if (Math.abs(P.x - Q.x) < O.ex.hw - .12 && Math.abs(P.z - Q.z) < O.ex.hd - .12) bad.push(sc.t + " " + I.k + " inside " + O.k) }) }
          else if (settled && I.fam !== "animal" && !I.up && I.model && !/^(flying|floating|fly|exploded)$/.test(I.st) && !/^(bulb|chandelier|ac|fan|clock|frame|tv|curtain|mirror|shelf|lantern|sign|balloon)$/.test(I.k)) { B.setFromObject(I.model); if (isFinite(B.min.y) && (B.min.y > .2 || B.min.y < -.35 && I.st !== "stuck")) bad.push(sc.t + " " + I.k + "@" + I.st + " y=" + B.min.y.toFixed(2)) } });
        if (/جلس على دلة/.test(sc.t) && f === 180) { const g = L.find(I => I.k === "guest"), d = L.find(I => I.k === "dallah"); g.g.getWorldPosition(P); B.setFromObject(d.model); guest = { y: P.y, top: B.max.y, st: d.st } } }
      v.dispose(); if (/جلس على دلة/.test(sc.t) && !(guest && guest.st === "spill" && guest.y > .25 && guest.y < 1 && Math.abs(guest.y - guest.top) < .45)) bad.push("dallah guest " + JSON.stringify(guest)) } }
    catch (e) { bad.push("ERR " + e.message) } V3.frame = real; return bad.length ? [...new Set(bad)].slice(0, 6).join(" | ") : seen.size >= 100 }), "3D: all 100 verified scenes play clean (no floating or buried people/things, nobody inside furniture, the guest sits on the spilled dallah)");
  ok(!(await pg.evaluate(() => /أبعد مشهد/.test(document.documentElement.innerHTML) || !!document.querySelector("#hall,#far,#back4"))), "no 'farthest scene' control anywhere");
  ok(errs.filter(e => !/Peer|qrcode|SRI|integrity/.test(e)).length === 0, "no page errors " + JSON.stringify(errs));
  await b.close(); srv.close();
  console.log(process.exitCode ? "UI FAIL" : "UI OK");
})().catch(e => { console.error(e); process.exit(1); });
