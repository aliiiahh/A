// Run: node test/contract.js — the REAL game page talks to the REAL worker code (Groq upstream mocked). Fails on any 400/non-200 or hidden fallback.
const { chromium } = require("playwright"); const http = require("http"), fs = require("fs"), path = require("path");
const root = path.join(__dirname, "..");
const ICONS = ["tape", "bulb", "shoe", "umb", "fan"];
const groq = (url, opt) => { const b = JSON.parse(opt.body), sc = /"t":/.test(b.messages[1].content) && /"items"/.test(b.messages[1].content) && !/"timeline"/.test(b.messages[1].content), out = sc ?
  { t: "كارثة تجريبية", s: "في الاختبار", c: "بوم!", q: "bulb", a: "#223344", b: "#8899aa", k: 1, ok: "انحلّت!", kw: ["شريط", "لزق", "حل"], items: ICONS.slice(0, 4).map((x, i) => ({ n: "غرض" + i, sp: x, d: "وصف", b: "سلوك", g: i < 2 })) } :
  { summary_ar: "مشهد تجريبي", outcome: "saved", props: [{ id: "tape", label: "شريط", icon: "tape" }], timeline: [{ type: "enter", prop: "tape", x: 300, y: 320, fx: -90, fy: 320, dur: .4 }, { type: "launch", prop: "tape", x: 590, y: 290, dur: .5 }, { type: "result", dur: 1 }] };
  return Promise.resolve(new Response(JSON.stringify({ choices: [{ message: { content: JSON.stringify(out) } }] }))); };
(async () => {
  const realFetch = global.fetch; global.fetch = (u, o) => String(u).includes("api.groq.com") ? groq(u, o) : realFetch(u, o);
  const { default: worker } = await import("../worker/ai-worker.mjs");
  const srv = http.createServer((q, s) => { try { s.end(fs.readFileSync(path.join(root, q.url.split("?")[0] === "/" ? "index.html" : q.url.slice(1)))); } catch (e) { s.statusCode = 404; s.end(); } });
  await new Promise(r => srv.listen(0, r)); const base = "http://127.0.0.1:" + srv.address().port + "/";
  const b = await chromium.launch(), pg = await b.newPage(), seen = [], errs = [];
  pg.on("pageerror", e => errs.push(String(e)));
  await pg.route(/cdn\.|fonts\.g/, r => r.fulfill({ status: 200, contentType: "text/javascript", body: "" }));
  const API = "https://ai-faz3ah.ihavetobeali.workers.dev/api/ai", pageOrigin = base.slice(0, -1), relative = [];
  pg.on("request", q => { if (q.url().startsWith(base) && q.url().includes("/api/ai")) relative.push(q.url()); });
  await pg.route(API, async r => { const q = r.request(), body = q.postData(), h = q.headers();
    const resp = await worker.fetch(new Request(API, { method: q.method(), headers: h, body: q.method() === "POST" ? body : undefined }), { GROQ_API_KEY: "TEST_KEY_NOT_REAL", ALLOWED_ORIGIN: pageOrigin });
    const text = await resp.text(); if (q.method() === "POST") seen.push({ mode: JSON.parse(body).mode, status: resp.status, via: resp.headers.get("x-fazaa-worker") }); else seen.push({ preflight: resp.status });
    r.fulfill({ status: resp.status, headers: Object.fromEntries(resp.headers.entries()), body: text }); });
  await pg.goto(base + "?debug=1"); await pg.fill("#nm", "اختبار"); await pg.click("#solo");
  await pg.waitForSelector("#s3.on", { timeout: 15000 });
  await pg.fill("#plan", "ارمي الشريط"); await pg.click("#run");
  await pg.waitForSelector("#s4.on", { timeout: 15000 });
  const aist = await pg.evaluate(() => document.querySelector("#aist").textContent);
  console.log(JSON.stringify({ seen, relative, errs, aist }));
  await b.close(); srv.close();
  const modes = new Set(seen.map(x => x.mode)), posts = seen.filter(x => x.mode);
  if (errs.length || !modes.has("scene") || !modes.has("plan") || posts.some(x => x.status !== 200 || x.via !== "ai-faz3ah") || relative.length) { console.error("CONTRACT FAIL"); process.exit(1); }
  console.log("CONTRACT OK: scene + plan both 200 through the worker code");
})().catch(e => { console.error(e); process.exit(1); });
