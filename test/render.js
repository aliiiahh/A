// Run: node test/render.js — Arabic canvas text: fits its box, wraps, RTL, no emoji-font space blow-up; quality gate rejects junk.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.end(fs.readFileSync(path.join(__dirname, "..", f))); } catch (e) { s.statusCode = 404; s.end(); } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const b = await chromium.launch(), pg = await b.newPage(), errs = [];
  pg.on("pageerror", e => errs.push(String(e)));
  await pg.route(/cdn\.|fonts\.g/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.goto("http://127.0.0.1:" + srv.address().port + "/");
  const r = await pg.evaluate(() => {
    const cv = document.createElement("canvas"); cv.width = 800; cv.height = 450; const c = cv.getContext("2d"), out = {};
    const long = "لزّقت الفيوز بالشريط… والعزيمة نجت بأعجوبة وكلهم يصفقون لك وما أحد انتبه للفوضى اللي ورا الكنب";
    const m = txt(c, long, 400, 60, 26, "#fff", "#000", 640, 2); out.fits = m.w <= 640.5; out.lines = m.n; out.size = m.z;
    const tiny = txt(c, "كلمةطويلةجداًبدونمسافاتأبداًأبداًأبداًأبداًأبداًأبداً", 100, 100, 26, "#fff", null, 120, 2); out.tinyFits = tiny.w <= 120.5;
    c.font = "900 26px " + TF; out.space = c.measureText(" ").width; out.dir = c.direction;
    out.tfNoEmoji = !/Emoji/i.test(TF);
    out.gate = { good: goodAr("لزّقت الفيوز بالشريط", 5, 45), latin: goodAr("This is English text", 5, 45), letters: goodAr("ح ا و ل ت ت ل ص ق", 5, 45), forms: goodAr("ﺣﺎوﻟﺖ ﺗﻠﺼﻖ", 5, 45), short: goodAr("لا", 5, 45) };
    out.favicon = !!document.querySelector('link[rel=icon]');
    return out;
  });
  console.log(JSON.stringify(r)); await b.close(); srv.close();
  const g = r.gate;
  if (errs.length || !r.fits || r.lines > 2 || !r.tinyFits || r.space > 12 || !r.tfNoEmoji || !r.favicon || !g.good || g.latin || g.letters || g.forms || g.short) { console.error("RENDER FAIL", errs); process.exit(1); }
  console.log("RENDER OK");
})().catch(e => { console.error(e); process.exit(1); });
