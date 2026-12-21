// Run: node test/smoke.js  (needs playwright + chromium). Stubs CDNs and /api/ai; plays a solo round.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const srv = http.createServer((q, s) => { const f = q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]; try { s.end(fs.readFileSync(path.join(root, f))); } catch (e) { s.statusCode = 404; s.end(); } });
(async () => {
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch(), pg = await (await b.newContext({ reducedMotion: "reduce" })).newPage(), errs = [], api = [];
  pg.on("pageerror", e => errs.push(String(e)));
  await pg.route(/cdn\.|fonts\.g/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  await pg.route("https://ai-faz3ah.ihavetobeali.workers.dev/**", async r => { const q = r.request(); const body = JSON.parse(q.postData()); api.push({ m: q.method(), auth: q.headers()["authorization"] || null, mode: body.mode, keys: Object.keys(body).sort().join() });
    r.fulfill({ status: 503, contentType: "application/json", body: '{"ok":false,"error":"not_configured"}' }); });
  await pg.goto(base); await pg.fill("#nm", "اختبار"); await pg.click("#solo");
  await pg.waitForSelector("#s2.on", { timeout: 15000 }); await pg.waitForSelector("#skip:not([disabled])", { timeout: 25000 }); await pg.click("#skip"); await pg.waitForSelector("#s3.on", { timeout: 8000 });          // chain: AI fails -> procedural scenario -> intro -> plan screen
  await pg.fill("#plan", "ارمي الشريط على المصيبة"); await pg.click("#run");
  await pg.waitForSelector("#s4.on", { timeout: 15000 });
  // the fix plays out, then waits for the host's «التالي» (never moves on by itself)
  const gate = { locked: await pg.isDisabled("#hnx4") }; await pg.waitForSelector("#hnx4:not([disabled])", { timeout: 40000 }); await new Promise(r => setTimeout(r, 1500));
  gate.stays = await pg.isVisible("#s4.on"); await pg.click("#hnx4"); await pg.waitForSelector("#s8.on", { timeout: 8000 }); gate.next = true;
  const hasKeyApis = await pg.evaluate(() => ["fz_key", "fz_ep"].map(k => localStorage.getItem(k)));
  console.log(JSON.stringify({ gate, errs, api, hasKeyApis, claude: await pg.evaluate(() => typeof window.claude) }, null, 1));
  await b.close(); srv.close();
  if (!gate.locked || !gate.stays || !gate.next || errs.length || api.some(a => a.m !== "POST" || a.auth)) process.exit(1);
})().catch(e => { console.error(e); process.exit(1); });
