#!/usr/bin/env node
/* faz3ah lab, headless: serves the repo, opens tools/lab/ in Chromium, waits for the report, prints it short.
   node tools/lab/run.cjs                         4 platforms (iOS, Android, macOS, Linux): boot, layout, studio, English + an online party
   node tools/lab/run.cjs --all                   every device and every check (adds iPhone SE, iPad, Galaxy, a solo round each)
   node tools/lab/run.cjs --d ios,se --c boot,layout,studio --net relay --lat 120 --shots
   Flags: --d devices  --c checks  --net p2p|relay|live  --ai stub|live  --lat ms  --solo ios,linux  --host ios --guest android
          --shots (one PNG per device, true size, in tools/lab/out/)  --json (print the whole report)  --engine chromium|webkit|firefox
   Writes tools/lab/out/report.json and tools/lab/out/lab.png. Exit code 1 when a check fails. */
const http = require("http"), fs = require("fs"), path = require("path");
const pw = require("playwright");
const root = path.join(__dirname, "..", ".."), out = path.join(__dirname, "out");
const A = process.argv.slice(2), arg = (k, d) => { const i = A.indexOf("--" + k); return i < 0 ? d : (A[i + 1] && !A[i + 1].startsWith("--") ? A[i + 1] : true); };
const ALL = !!arg("all");
const q = new URLSearchParams({ auto: "1",
  d: arg("d", ALL ? "ios,se,ipad,android,galaxy,macos,linux" : "ios,android,macos,linux"),
  c: arg("c", ALL ? "boot,layout,studio,solo,english,party" : "boot,layout,studio,english,party"),
  net: arg("net", "p2p"), ai: arg("ai", "stub"), lat: arg("lat", "30") });
for (const k of ["solo", "host", "guest"]) if (arg(k)) q.set(k, arg(k));
if (arg("shots")) q.set("scale", "1");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".mjs": "text/javascript", ".css": "text/css", ".json": "application/json", ".png": "image/png", ".svg": "image/svg+xml", ".woff2": "font/woff2" };
const srv = http.createServer((rq, rs) => { let f = decodeURIComponent(rq.url.split("?")[0]); if (f.endsWith("/")) f += "index.html";
  const p = path.join(root, f); if (!p.startsWith(root)) { rs.statusCode = 403; return rs.end(); }
  fs.readFile(p, (e, b) => { if (e) { rs.statusCode = 404; return rs.end(); } rs.setHeader("content-type", TYPES[path.extname(p)] || "application/octet-stream"); rs.setHeader("cache-control", "no-store"); rs.end(b); }); });
const icon = { pass: "✓", warn: "!", fail: "✗" }, pad = (s, n) => String(s).padEnd(n);
(async () => {
  await new Promise(r => srv.listen(0, "127.0.0.1", r)); const url = "http://127.0.0.1:" + srv.address().port + "/tools/lab/?" + q;
  const eng = pw[arg("engine", "chromium")] || pw.chromium; let b;
  try { b = await eng.launch(); } catch (e) { console.error("cannot launch " + arg("engine", "chromium") + ": " + e.message.split("\n")[0] + " (falling back to chromium)"); b = await pw.chromium.launch(); }
  const pg = await b.newPage({ viewport: { width: 1680, height: 1050 } });
  pg.on("pageerror", e => console.error("lab page error:", e.message));
  const t0 = Date.now(); await pg.goto(url);
  await pg.waitForFunction(() => window.LAB && LAB.done, null, { timeout: 600000, polling: 500 });
  const R = await pg.evaluate(() => LAB.report);
  fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, "report.json"), JSON.stringify(R, null, 1));
  await pg.evaluate(() => scrollTo(0, 0)); await pg.screenshot({ path: path.join(out, "lab.png"), fullPage: true });
  if (arg("shots")) for (const el of await pg.$$(".dev[data-id] .scr")) { const id = await el.evaluate(e => e.closest(".dev").dataset.id); await el.screenshot({ path: path.join(out, id + ".png") }); }
  if (arg("json")) console.log(JSON.stringify(R, null, 1));
  console.log("faz3ah lab · " + q.get("net") + " · ai " + q.get("ai") + " · " + ((Date.now() - t0) / 1000).toFixed(1) + "s\n");
  for (const [id, d] of Object.entries(R.devices)) { console.log(pad(id, 8) + pad(d.os, 8) + pad(d.viewport, 10) + d.name);
    for (const [k, c] of Object.entries(d.checks)) console.log("   " + icon[c.st] + " " + pad(k, 8) + c.msg); }
  if (R.party) { console.log("party"); for (const [k, c] of Object.entries(R.party)) console.log("   " + icon[c.st] + " " + pad(k, 13) + c.msg); }
  const bad = [...Object.entries(R.devices).flatMap(([id, d]) => Object.entries(d.checks).map(([k, c]) => [id + "." + k, c])), ...Object.entries(R.party || {}).map(([k, c]) => ["party." + k, c])].filter(([, c]) => c.st !== "pass");
  if (bad.length) { console.log("\ndetails"); for (const [k, c] of bad) { const { st, msg, ...det } = c; console.log(" " + icon[st] + " " + k + ": " + JSON.stringify(det).slice(0, 700)); } }
  console.log("\n" + R.summary.pass + " pass · " + R.summary.warn + " warn · " + R.summary.fail + " fail   → tools/lab/out/report.json, lab.png");
  await b.close(); srv.close(); process.exitCode = R.summary.fail ? 1 : 0;
})().catch(e => { console.error(e); srv.close(); process.exit(2); });
