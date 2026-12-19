#!/usr/bin/env node
// Usage: node scripts/check-api.mjs [workerUrl] [pageOrigin]   (Node 18+; if Node cannot reach the net behind a proxy use the curl commands in worker/README.md)
// Sends the browser's CORS preflight (OPTIONS) and a real POST {mode:"scene"} exactly as the GitHub Pages game does, printing status, CORS headers and detail.
const worker = (process.argv[2] || "https://ai-faz3ah.ihavetobeali.workers.dev").replace(/\/$/, "") + "/api/ai";
const origin = process.argv[3] || "https://aliiiahh.github.io";
const body = JSON.stringify({ mode: "scene", room: "chk1", ids: ["tape", "bulb", "shoe", "umb", "fan", "sock"], recent: [] });
const hint = { 200: "OK", 204: "preflight OK", 400: "bad request (see detail)", 403: "origin not allowed / key blocked", 404: "not found", 405: "wrong method", 429: "rate limit / quota", 502: "upstream (Groq) error: read detail", 503: "not_configured (secret missing) or upstream overloaded" };
async function hit(label, opt) {
  const t = Date.now();
  try {
    const r = await fetch(worker, Object.assign({ signal: AbortSignal.timeout(20000) }, opt)); const txt = (await r.text()).slice(0, 220).replace(/\s+/g, " ");
    console.log(`${label}\n  status ${r.status} ${hint[r.status] || ""} | ${Date.now() - t}ms\n  x-faz3ah-worker=${r.headers.get("x-faz3ah-worker")} | access-control-allow-origin=${r.headers.get("access-control-allow-origin")} | allow-headers=${r.headers.get("access-control-allow-headers")}\n  body: ${txt}\n`);
  } catch (e) { console.log(`${label}\n  FAILED: ${e.cause && e.cause.code || e.message}\n`); }
}
(async () => {
  await hit("1) preflight OPTIONS (browser sends this first)", { method: "OPTIONS", headers: { Origin: origin, "Access-Control-Request-Method": "POST", "Access-Control-Request-Headers": "content-type" } });
  await hit("2) POST scene from " + origin, { method: "POST", headers: { "Content-Type": "application/json", Origin: origin }, body });
  console.log("1 must be 204 with access-control-allow-origin=" + origin + ". If 403 or no CORS headers => old worker still deployed. 2 = 502 => read detail (Gemini side).");
})();
