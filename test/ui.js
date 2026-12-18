// Run: node test/ui.js  (Playwright Chromium, CDN + worker stubbed, in-memory fake PeerJS)
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1); try { s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
const FAKE_PEER = `(() => { const hub = {}; let n = 0;
 class Conn { constructor(peer, remote, id) { this.peer = id; this._p = peer; this.open = false; this.h = {}; this.other = null; }
  on(e, cb) { (this.h[e] = this.h[e] || []).push(cb); } emit(e, d) { (this.h[e] || []).forEach(cb => cb(d)); }
  send(d) { const o = this.other; setTimeout(() => o && o.open && o.emit("data", JSON.parse(JSON.stringify(d))), 5); }
  close() { if (!this.open) return; this.open = false; this.emit("close"); const o = this.other; if (o && o.open) { o.open = false; setTimeout(() => o.emit("close"), 5); } } }
 class Peer { constructor(id) { this.id = id || "anon" + (++n); this.h = {}; this.destroyed = false; this.disconnected = false; this.conns = []; hub[this.id] = this; setTimeout(() => this.emit("open", this.id), 5); }
  on(e, cb) { (this.h[e] = this.h[e] || []).push(cb); } emit(e, d) { (this.h[e] || []).forEach(cb => cb(d)); }
  connect(pid) { const t = hub[pid], a = new Conn(this, t, pid); if (!t || t.destroyed) { setTimeout(() => this.emit("error", { type: "peer-unavailable" }), 5); return a; }
   const b = new Conn(t, this, this.id); a.other = b; b.other = a; this.conns.push(a); t.conns.push(b);
   setTimeout(() => { t.emit("connection", b); a.open = b.open = true; b.emit("open"); a.emit("open"); }, 5); return a; }
  reconnect() {} destroy() { this.destroyed = true; delete hub[this.id]; this.conns.forEach(c => c.close()); } }
 window.Peer = Peer; })();`;
const ok = (c, m) => { if (!c) { console.error("FAIL:", m); process.exitCode = 1; } else console.log("ok  :", m); };
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch(); const ctx = await b.newContext(); const pg = await ctx.newPage(); const errs = [], api = [];
  pg.on("pageerror", e => errs.push(e.message));
  await pg.route(/cdn\.jsdelivr|fonts\.g/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.route(/cdnjs/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.addInitScript(FAKE_PEER);
  await pg.route("https://ai-faz3ah.ihavetobeali.workers.dev/**", r => { try { api.push(JSON.parse(r.request().postData())); } catch (e) {} r.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" }, contentType: "application/json", body: '{"ok":false,"error":"not_configured"}' }); });
  const pkg = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
  const go = async u => { await pg.goto("about:blank"); await pg.goto(u); };
  await go(base + "?debug=1");

  // ---- version + tabs ----
  ok((await pg.textContent("#ver")) === "v" + pkg.version && (await pg.textContent("#sver")) === "v" + pkg.version, "version badge equals package.json (" + pkg.version + ")");
  ok(await pg.isVisible("#tdbg"), "debug tab visible only with ?debug=1");
  for (const [t, id] of [["group", "tg"], ["prof", "tp"], ["set", "ts"], ["dbg", "td"]]) {
    await pg.click(`#tabs [data-tab=${t}]`);
    ok(await pg.evaluate(i => document.body.classList.contains("intab") && document.querySelector("#" + i).classList.contains("on") && document.querySelectorAll(".scr.tab.on").length === 1 && !document.querySelector("#s1").offsetParent, id), "tab " + t + " shows only its section");
  }
  await pg.click("#tabs [data-tab=play]"); ok(await pg.isVisible("#s1") && !(await pg.evaluate(() => document.body.classList.contains("intab"))), "play tab returns to the game screen");

  // ---- profile: name + avatar saved and reflected ----
  await pg.click("#tabs [data-tab=prof]"); await pg.fill("#pn", "  أحمد‏   سعد  "); await pg.click("#avg button:nth-child(4)"); await pg.click("#fcg button:nth-child(3)");
  let prof = await pg.evaluate(() => JSON.parse(localStorage.getItem("fz_prof")));
  ok(prof.n === "أحمد سعد" && prof.a === 3 && prof.c === 2, "profile saved (cleaned name, avatar, frame): " + JSON.stringify(prof));
  await pg.fill("#pn", "اسم طويل جداً جداً جداً جداً"); prof = await pg.evaluate(() => JSON.parse(localStorage.getItem("fz_prof"))); ok(prof.n.length <= 14, "name limited to 14 chars");
  await pg.fill("#pn", "أحمد"); await go(base + "?debug=1");
  ok((await pg.inputValue("#nm")) === "أحمد" && /أحمد/.test(await pg.textContent("#who")), "profile survives reload and shows in header chip + home input");

  // ---- empty-send gate (solo) ----
  await pg.click("#solo"); await pg.waitForSelector("#s3.on");
  ok(await pg.isDisabled("#run"), "send button disabled with empty plan");
  await pg.fill("#plan", "   "); ok(await pg.isDisabled("#run"), "spaces only keep it disabled");
  await pg.fill("#plan", "اب"); ok(await pg.isDisabled("#run"), "under 3 useful chars keeps it disabled");
  await pg.press("#plan", "Enter");
  ok((await pg.textContent("#pmsg")).includes("اكتب فزعتك أولاً قبل الإرسال") && api.length === 0 && await pg.isVisible("#s3.on"), "Enter with empty plan shows the Arabic warning and sends nothing");
  ok(await pg.isVisible("#nopl"), "separate 'بدون خطة' button exists in solo only");
  await pg.fill("#plan", "ارمي الشريط"); ok(!(await pg.isDisabled("#run")) && (await pg.textContent("#pmsg")) === "", "valid text enables the button and clears the warning");
  await pg.fill("#plan", ""); await pg.click("#nopl"); ok((await pg.textContent("#pmsg")).includes("اختر غرضاً") && api.length === 0, "'بدون خطة' needs a selected item first");
  await pg.evaluate(() => { G.sel = [G.sel[0] || D.it[0].id]; }); await pg.click("#nopl"); await pg.waitForSelector("#s4.on, #s6.on", { timeout: 15000 });
  await pg.waitForFunction(() => true); await new Promise(r => setTimeout(r, 400));
  ok(api.length === 1 && api[0].mode === "plan" && api[0].empty_plan === true && api[0].text === "", "'بدون خطة' sends mode=plan with empty_plan:true");
  await pg.evaluate(() => { N.code = "ABCDE2"; N.sub = 0; toCase(); }); ok(!(await pg.isVisible("#nopl")), "'بدون خطة' hidden inside a group room"); await pg.evaluate(() => { N.code = ""; });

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
  ok(kick.armed === "تأكيد الطرد؟" && kick.disabled, "kick needs a confirming second tap and is double-click safe");
  ok(kick.after === 1 && kick.kicked === 1 && kick.again === false, "kicked player removed from the room list and notified once");

  // ---- kicked client: leaves, cleans state, notice + safe screen ----
  await go(base + "#ZZZ234"); await pg.evaluate(() => { window.__h = peerRoom("ZZZ234", true); });
  await pg.fill("#nm", "لاعب"); await pg.click("#join"); await pg.waitForSelector("#s5.on", { timeout: 8000 });
  ok(await pg.evaluate(() => !!sessionStorage.getItem("fz_sess") && N.code === "ZZZ234"), "joined and session saved");
  await pg.evaluate(async () => { const h = await window.__h; const g = h.peers().find(p => !p.isMe); h.kick(g.peer); });
  await pg.waitForSelector("#s1.on", { timeout: 5000 });
  const k2 = await pg.evaluate(() => ({ msg: $("#msg").textContent, hash: location.hash, sess: sessionStorage.getItem("fz_sess"), room: N.room, code: N.code, host: $("#host").style.display, join: $("#join").style.display, poll: N.poll }));
  ok(/تم استبعادك من الروم بواسطة المضيف/.test(k2.msg) && k2.hash === "" && !k2.sess && k2.room === null && k2.code === "" && k2.host === "" && k2.join === "none" && !k2.poll, "kicked player: notice, state cleared, back on the main menu " + JSON.stringify(k2));

  // ---- refresh: never stuck on a dead join screen ----
  await go(base + "#ZZZ234"); await pg.evaluate(() => sessionStorage.setItem("fz_sess", JSON.stringify({ c: "ZZZ234", r: "join" }))); await pg.reload();
  ok(await pg.isVisible("#join") && /أعد الانضمام/.test(await pg.textContent("#msg")) && await pg.isVisible("#tmenu"), "refresh with a saved joiner session: join button + always-visible main-menu button");
  await pg.click("#tmenu"); ok(await pg.isVisible("#s1.on") && await pg.isVisible("#host") && !(await pg.isVisible("#join")) && (await pg.evaluate(() => location.hash)) === "", "main-menu button clears the hash and returns to the start screen");
  await go(base + "#HOST22"); await pg.evaluate(() => sessionStorage.setItem("fz_sess", JSON.stringify({ c: "HOST22", r: "host" }))); await pg.reload();
  ok((await pg.evaluate(() => location.hash)) === "" && !(await pg.isVisible("#join")) && /انتهت حفلتك السابقة/.test(await pg.textContent("#msg")), "refresh of a dead host room: hash dropped, explanation shown, no stuck screen");
  await go(base + "#BAD"); ok(!(await pg.isVisible("#join")) || await pg.isVisible("#tmenu"), "short/odd hash never traps the user");
  await pg.evaluate(async () => { const h = await peerRoom("LEAVE2", true); N.room = h; N.code = "LEAVE2"; N.host = true; location.hash = "LEAVE2"; sessionStorage.setItem("fz_sess", "{}"); });
  await pg.click("#tmenu"); ok(await pg.textContent("#tmenu") === "تأكيد الخروج من الحفلة؟", "leaving a live room needs a confirming tap"); await pg.click("#tmenu");
  ok(await pg.evaluate(() => !sessionStorage.getItem("fz_sess") && location.hash === "" && N.room === null), "leaving the group clears the saved code so a refresh cannot bring the dead room back");

  // ---- phone layouts: no horizontal overflow, menu button + version visible, no WhatsApp / QR wording ----
  const home = await pg.evaluate(() => ({ host: $("#host").textContent.trim(), ph: $("#gcode").placeholder, wa: !!document.querySelector("#gwa,#gwa2"), qrWord: /QR/.test($("#host").textContent) }));
  ok(home.host === "افتح حفلة" && !home.qrWord && home.ph === "أدخل الكود" && !home.wa, "home: clean labels, no example code, no WhatsApp button " + JSON.stringify(home));
  ok(await pg.evaluate(() => { const y = id => document.querySelector(id).getBoundingClientRect().top; return y("#host") < y("#pcard") && y("#solo") < y("#pcard") && y("#gcode") < y("#pcard"); }), "character card sits below the start/join buttons");
  for (const [w, h] of [[360, 740], [412, 800], [480, 900], [768, 1000]]) {
    await pg.setViewportSize({ width: w, height: h }); await go(base);
    const chk = async name => ok(await pg.evaluate(w => { const de = document.documentElement; const r = id => document.querySelector(id).getBoundingClientRect();
      const inView = id => { const q = r(id); return q.width > 0 && q.left >= -1 && q.right <= w + 1; };
      return de.scrollWidth <= w + 1 && inView("#tmenu") && inView("#ver"); }, w), w + "px " + name + ": no horizontal overflow, menu button + version in view");
    await chk("home");
    for (const t of ["group", "prof", "set"]) { await pg.click("#tabs [data-tab=" + t + "]"); await chk(t); }
    await pg.click("#tabs [data-tab=play]"); await pg.fill("#nm", "لاعب"); await pg.click("#solo"); await pg.waitForSelector("#s3.on"); await chk("case");
  }
  ok(errs.filter(e => !/Peer|qrcode|SRI|integrity/.test(e)).length === 0, "no page errors " + JSON.stringify(errs));
  await b.close(); srv.close();
  console.log(process.exitCode ? "UI FAIL" : "UI OK");
})().catch(e => { console.error(e); process.exit(1); });
