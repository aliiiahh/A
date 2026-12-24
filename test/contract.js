// Run: node test/contract.js — the REAL game page talks to the REAL worker code (Groq upstream mocked). Fails on any 400/non-200 or hidden fallback.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const { sceneFx, planFx, scene3dFx, stepsFx } = require("./fixtures.cjs");
const groq = (url, opt) => { const b = JSON.parse(opt.body), isScene = /"items"/.test(b.messages[1].content) && !/"timeline"/.test(b.messages[1].content);
  return Promise.resolve(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(/3D scene director/.test(b.messages[0].content) ? scene3dFx(b.messages[1].content) : /film director/.test(b.messages[0].content) ? stepsFx() : isScene ? sceneFx("كارثة تجريبية للعقد") : planFx()) } }] }))); };
(async () => {
  const realFetch = global.fetch; global.fetch = (u, o) => String(u).includes("api.groq.com") ? groq(u, o) : realFetch(u, o);
  const { default: worker } = await import("../worker/ai-worker.mjs");
  const srv = http.createServer((q, s) => { try { s.end(fs.readFileSync(path.join(root, q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1).split("?")[0]))); } catch (e) { s.statusCode = 404; s.end(); } });
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch(), pg = await (await b.newContext({ reducedMotion: "reduce" })).newPage(), seen = [], errs = [];
  pg.on("pageerror", e => errs.push(String(e)));
  await pg.route(/cdn\.|fonts\.g/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const API = "https://ai-faz3ah.ihavetobeali.workers.dev/api/ai", pageOrigin = base.slice(0, -1), relative = [];
  pg.on("request", q => { if (q.url().startsWith(base) && q.url().includes("/api/ai")) relative.push(q.url()); });
  await pg.route(API, async r => { const q = r.request(), body = q.postData(), h = q.headers();
    const resp = await worker.fetch(new Request(API, { method: q.method(), headers: h, body: q.method() === "POST" ? body : undefined }), { GROQ_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: pageOrigin });
    const text = await resp.text(); if (q.method() === "POST") seen.push({ mode: JSON.parse(body).mode, status: resp.status, via: resp.headers.get("x-faz3ah-worker") }); else seen.push({ preflight: resp.status });
    r.fulfill({ status: resp.status, headers: Object.fromEntries(resp.headers.entries()), body: text }); });
  await pg.goto(base + "?debug=1"); await pg.fill("#nm", "اختبار"); await pg.click("#solo");
  await pg.waitForSelector("#s2.on", { timeout: 15000 }); await pg.waitForSelector("#skip:not([disabled])", { timeout: 25000 }); await pg.click("#skip"); await pg.waitForSelector("#s3.on", { timeout: 8000 });
  await pg.fill("#plan", "ارمي الشريط"); await pg.click("#run");
  await pg.waitForSelector("#s4.on", { timeout: 15000 });
  const aist = await pg.evaluate(() => document.querySelector("#aist").textContent);
  // every story tells the judge what its right items do there, and says nothing about the wrong ones
  const told = await pg.evaluate(() => { const no = []; for (let i = 0; i < SCN.bases; i++) { const sc = makeAi(SCN.get(i, AIDS()));
    for (const g of sc.good) if (sc.why[g] && !Gem.why4(sc, getItem(g)).w) no.push(sc.t + ": " + g); for (const k in IC.cat) { const w = Gem.why4(sc, getItem("c" + k)).w; if (!!w !== fits(sc, "c" + k)) no.push(sc.t + ": (same job) " + k); } for (const x of sc.bad) if (!fits(sc, x) && Gem.why4(sc, getItem(x)).w) no.push(sc.t + ": (wrong) " + x); } return no; });
  console.log(JSON.stringify({ seen, relative, errs, aist, told }));
  await b.close(); srv.close();
  const modes = new Set(seen.map(x => x.mode)), posts = seen.filter(x => x.mode);
  if (errs.length || modes.has("scene") || !modes.has("plan") || !modes.has("scene3d") || !modes.has("steps") || !/المشهد ثلاثي الأبعاد: ai/.test(aist) || told.length || posts.some(x => x.status !== 200 || x.via !== "ai-faz3ah") || relative.length) { console.error("CONTRACT FAIL"); process.exit(1); }
  console.log("CONTRACT OK: scenarios are local (no scene call), plan is 200 through the worker code");
})().catch(e => { console.error(e); process.exit(1); });
