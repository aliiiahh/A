// Visual-regression net for CSS work: dumps computed styles + boxes of every element in several screens/viewports.
// Usage: NODE_PATH=/opt/node-tools/node_modules node scripts/style-snapshot.cjs out.json
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
const FP = fs.readFileSync(path.join(root, "test/ui.js"), "utf8").match(/const FAKE_PEER = `([\s\S]*?)`;/)[1];
const PROPS = ["display","position","top","left","right","bottom","width","height","min-width","min-height","max-width","max-height","margin-top","margin-right","margin-bottom","margin-left","padding-top","padding-right","padding-bottom","padding-left","border-top-width","border-top-color","border-top-style","border-radius","color","background-color","background-image","font-size","font-weight","font-family","line-height","letter-spacing","text-align","opacity","transform","overflow-x","overflow-y","flex-direction","flex-wrap","flex-grow","flex-shrink","flex-basis","justify-content","align-items","gap","grid-template-columns","grid-auto-rows","grid-area","z-index","box-shadow","outline-style","white-space","text-overflow","filter","image-rendering","cursor","visibility","order","zoom","animation-name","text-shadow","direction","align-self","object-fit","aspect-ratio"];
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/?debug=1";
  const b = await chromium.launch(); const out = {};
  for (const [w, h] of [[390, 780], [1100, 800]]) {
    const ctx = await b.newContext({ viewport: { width: w, height: h }, reducedMotion: "reduce" }); const pg = await ctx.newPage();
    await pg.route(/cdn\.jsdelivr|cdnjs/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" })); await pg.route(/fonts\.g/, r => r.fulfill({ status: 200, body: "" }));
    await pg.route("https://ai-faz3ah.ihavetobeali.workers.dev/**", r => r.fulfill({ status: 503, headers: { "access-control-allow-origin": "*" }, body: "{}" }));
    await pg.addInitScript(FP); await pg.addInitScript(() => { Math.random = (() => { let s = 12345; return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296; })(); });
    await pg.goto(base); await pg.waitForTimeout(1500);
    const snap = async name => { out[w + ":" + name] = await pg.evaluate(P => { const r = []; const nm = e => e.tagName.toLowerCase() + (e.id ? "#" + e.id : "") + (typeof e.className === "string" && e.className ? "." + e.className.trim().split(/\s+/).join(".") : ""); document.querySelectorAll("body *").forEach((e, i) => { if (e.tagName === "SCRIPT" || e.tagName === "STYLE") return; const cs = getComputedStyle(e), bb = e.getBoundingClientRect(), o = [i + ":" + nm(e), Math.round(bb.width), Math.round(bb.height), Math.round(bb.x), Math.round(bb.y)]; P.forEach(p => o.push(cs.getPropertyValue(p))); r.push(o.join("|")); }); return r; }, PROPS); };
    await snap("home"); await pg.evaluate(() => { document.querySelector("#custo").open = true; }); await snap("home-custo");
    for (const t of ["group", "set", "dbg"]) { await pg.click(`#tabs [data-tab=${t}]`); await snap("tab-" + t); }
    await pg.click("#tabs [data-tab=play]"); await pg.click("#solo"); await pg.waitForSelector("#s3.on"); await pg.waitForTimeout(600); await pg.evaluate(() => { document.querySelector("#case").textContent = ""; document.querySelector("#insp").textContent = "x"; }); await snap("case");
    
    await pg.evaluate(() => { const p = { peer: "a", isMe: true, kind: "viewer", presence: { n: "أنا", av: 3, fc: 2, bg: 2, ac: 1, nc: 3 } }, q = { peer: "b", isMe: false, kind: "viewer", presence: { n: "سعد", av: 5, fc: 1 } }; live({ ph: "score", t: { a: 24, b: 12 }, rp: { a: 2, b: 0 }, r: 2 }, [p, q]); show(8); }); await pg.waitForTimeout(1300); await snap("score");
    await pg.evaluate(() => { show(7); }); await snap("vote"); await pg.evaluate(() => { show(5); }); await snap("lobby"); await pg.evaluate(() => { show(6); }); await snap("wait");
    await ctx.close();
  }
  await b.close(); srv.close(); fs.writeFileSync(process.argv[2], JSON.stringify(out)); console.log("snap", Object.keys(out).length, "screens");
})();
