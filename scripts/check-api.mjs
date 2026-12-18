#!/usr/bin/env node
// Usage: node scripts/check-api.mjs [site] [worker]
//   defaults: https://faz3ah.netlify.app  https://ai-faz3ah.ihavetobeali.workers.dev
// Sends GET (expects 405 "method") and a real POST {mode:"scene"} to <site>/api/ai and to the worker directly,
// printing the real status, who answered (x-fazaa-worker = Cloudflare Worker, x-nf-request-id = Netlify) and a body preview.
const site = (process.argv[2] || "https://faz3ah.netlify.app").replace(/\/$/, "");
const worker = (process.argv[3] || "https://ai-faz3ah.ihavetobeali.workers.dev").replace(/\/$/, "");
const ids = ["tape", "bulb", "shoe", "umb", "fan", "sock"];
const scene = { mode: "scene", room: "chk1", ids, recent: [] };
const hint = { 200: "OK", 400: "bad request (fields)", 401: "key rejected", 403: "key blocked OR Origin not allowed (ALLOWED_ORIGIN)", 404: "route/worker not found", 405: "wrong method (expected for GET)", 429: "rate limit / Gemini quota", 502: "Gemini upstream error: read body.detail (404 = model name not found)", 503: "not_configured: GEMINI_API_KEY secret missing on the Worker", 504: "timeout" };
async function hit(label, url, opt) {
  const t = Date.now();
  try {
    const r = await fetch(url, Object.assign({ signal: AbortSignal.timeout(20000) }, opt));
    const body = (await r.text()).slice(0, 160).replace(/\s+/g, " ");
    const who = r.headers.get("x-fazaa-source") === "netlify-function" ? "Netlify FUNCTION (old deploy: redirect not applied)" : r.headers.get("x-fazaa-worker") ? "Cloudflare Worker (" + r.headers.get("x-fazaa-worker") + ")" : r.headers.get("x-nf-request-id") ? "Netlify (no worker header!)" : "unknown";
    console.log(`${label}\n  ${opt.method} ${url}\n  status ${r.status} ${hint[r.status] || ""} | ${Date.now() - t}ms | answered by: ${who}\n  body: ${body}\n`);
  } catch (e) { console.log(`${label}\n  ${opt.method} ${url}\n  FAILED: ${e.cause && e.cause.code || e.message}\n`); }
}
const post = { method: "POST", headers: { "Content-Type": "application/json", Origin: site }, body: JSON.stringify(scene) };
(async () => {
  await hit("1) site GET  (expect 405 + answered by Worker)", site + "/api/ai", { method: "GET" });
  await hit("2) site POST (real scene request through the Netlify redirect)", site + "/api/ai", post);
  await hit("3) worker GET", worker, { method: "GET" });
  await hit("4) worker POST (direct, bypasses Netlify)", worker, post);
  console.log("Reading: 2 fails but 4 works => redirect/deploy problem on Netlify. 4 = 503 => secret missing. 4 = 403 => key blocked or ALLOWED_ORIGIN mismatch. 4 = 502 => Gemini rejected the call (check model/key/quota).");
})();
