// worker/ai-worker.mjs
// Cloudflare Worker ("ai-faz3ah") = Groq proxy for "فزعة". Same core as netlify/functions/ai.js.
// Secrets/vars (set in Cloudflare, never in code): GROQ_API_KEY (secret, required), GROQ_MODEL (optional, default openai/gpt-oss-120b),
// ALLOWED_ORIGIN (optional, e.g. https://faz3ah.netlify.app). Every response carries X-Fazaa-Worker; errors also carry src:"worker".

// ===== CORE START (identical in worker/ai-worker.mjs and netlify/functions/ai.js; test/parity.test.mjs enforces it) =====
const DEFAULT_MODEL = "openai/gpt-oss-120b";   // override with env.GROQ_MODEL
const TIMEOUT_MS = 8500;
const CACHE_TTL = 10 * 60 * 1000;
const CACHE_MAX = 300;
const POOL_MAX = 60;
const ROOM_PER_MIN = 14;
const ROOM_PER_HOUR = 200;
const IP_PER_MIN = 40;
// Browsers on these origins may call the API (CORS). ALLOWED_ORIGIN (comma separated) adds more, e.g. a custom domain.
const DEFAULT_ORIGINS = ["https://aliiiahh.github.io"];

const OUTCOMES = ["saved", "chaotic_fail", "backfire", "absurd_win"];
const TYPES = ["enter", "move_to", "aim", "launch", "collide", "explode", "shake", "comic_callout", "result", "stamp", "jump", "pull", "spray", "attach", "spin"];

// In-memory state (per warm instance/isolate; blunts abuse and saves quota, resets on recycle).
const cache = new Map(), hits = new Map(), pool = [];

function limited(key, perMin, perHour) {
  const now = Date.now();
  const arr = (hits.get(key) || []).filter(t => now - t < 3600000);
  const lastMin = arr.filter(t => now - t < 60000).length;
  if (lastMin >= perMin || (perHour && arr.length >= perHour)) { hits.set(key, arr); return true; }
  arr.push(now); hits.set(key, arr);
  if (hits.size > 5000) { for (const k of hits.keys()) { hits.delete(k); if (hits.size < 2500) break; } }
  return false;
}

const clean = (v, n) => String(v == null ? "" : v).replace(/[\u0000-\u001f\u007f<>]/g, " ").trim().slice(0, n);
const idOk = s => typeof s === "string" && /^[a-zA-Z0-9_]{1,24}$/.test(s);

function sanitizeIds(a) {
  return (Array.isArray(a) ? a : []).filter(x => typeof x === "string" && /^[a-z0-9]{2,14}$/.test(x)).slice(0, 140);
}

// ---------- prompts + schemas (built here, not in the browser) ----------
function planRequest(b) {
  const items = (Array.isArray(b.items) ? b.items : []).slice(0, 2).filter(i => i && idOk(i.id)).map(i => ({ id: i.id, n: clean(i.n, 24) }));
  const text = clean(b.text, 120), outcome = OUTCOMES.includes(b.outcome) ? b.outcome : "chaotic_fail";
  const sc = clean(b.sc && b.sc.t, 70), ids = sanitizeIds(b.ids);
  if (!ids.length) return null;
  const prompt =
    "You direct a funny 2D comic stage (800x450 px, y grows downward). The disaster ('" + sc + "') sits at x=590,y=290. " +
    "The player's plan (Arabic): \"" + text + "\". Selected items (id=name): " + (items.map(i => i.id + "=" + i.n).join(", ") || "none") + ".\n" +
    "Allowed icon ids: " + ids.join(",") + ".\n" +
    "Rules: props must include every selected item using its exact id as prop id, plus up to 3 new objects mentioned in the plan (ids n1,n2,n3; icon = closest allowed id; short Arabic label). " +
    "timeline: 8 to 22 steps in order. First an 'enter' per prop (fx,fy = off-screen start such as -90; x,y = resting spot on the floor around y 300-350). " +
    "Then actions that literally follow the plan text: aim, launch (throw at the disaster), move_to, jump, attach (stick to the disaster), pull (drag the disaster to x,y), spray, spin, collide, explode, shake, comic_callout (short funny Arabic text). End with one 'result'. dur 0.2-1.2 seconds. " +
    "The outcome is FIXED to '" + outcome + "' (saved=solved, absurd_win=solved by silly luck, chaotic_fail=made worse, backfire=the item rebounds at the player near x=150). " +
    "summary_ar: one funny Arabic sentence under 60 characters. Keep it cartoonish and harmless.";
  const schema = {
    type: "OBJECT",
    properties: {
      summary_ar: { type: "STRING" }, outcome: { type: "STRING", enum: OUTCOMES },
      props: { type: "ARRAY", items: { type: "OBJECT", properties: { id: { type: "STRING" }, label: { type: "STRING" }, icon: { type: "STRING" } }, required: ["id", "label", "icon"] } },
      timeline: { type: "ARRAY", items: { type: "OBJECT", properties: { type: { type: "STRING", enum: TYPES }, prop: { type: "STRING" }, x: { type: "NUMBER" }, y: { type: "NUMBER" }, fx: { type: "NUMBER" }, fy: { type: "NUMBER" }, dur: { type: "NUMBER" }, text: { type: "STRING" } }, required: ["type", "dur"] } }
    },
    required: ["summary_ar", "outcome", "props", "timeline"]
  };
  return { prompt, schema, temperature: 0.9, cacheKey: "plan|" + sc + "|" + items.map(i => i.id).join(",") + "|" + text + "|" + outcome };
}

function sceneRequest(b) {
  const ids = sanitizeIds(b.ids), recent = (Array.isArray(b.recent) ? b.recent : []).slice(0, 8).map(x => clean(x, 50));
  if (!ids.length) return null;
  const prompt =
    "Invent ONE brand-new funny everyday cartoon disaster for an Arabic party game (harmless, no violence). Return JSON: t=short Arabic title, s=Arabic situation (e.g. going to an interview), " +
    "c=short Arabic comic sound word, q=problem icon id from the allowed list, a and b=two hex colors #rrggbb for a scene gradient, k=bag (0 school backpack,1 briefcase,2 pocket,3 fanny pack) matching the situation, " +
    "ok=funny Arabic success sentence, kw=3-5 Arabic words that would solve it, items=exactly 4 invented items {n Arabic name, sp icon id from list, d Arabic one-line description, b Arabic funny behavior, g true if it helps solve the disaster} with 2 or 3 of them g=true. " +
    "Do not repeat: " + recent.join(" | ") + ". Allowed icon ids: " + ids.join(",");
  const schema = {
    type: "OBJECT",
    properties: {
      t: { type: "STRING" }, s: { type: "STRING" }, c: { type: "STRING" }, q: { type: "STRING" }, a: { type: "STRING" }, b: { type: "STRING" }, k: { type: "INTEGER" }, ok: { type: "STRING" },
      kw: { type: "ARRAY", items: { type: "STRING" } },
      items: { type: "ARRAY", items: { type: "OBJECT", properties: { n: { type: "STRING" }, sp: { type: "STRING" }, d: { type: "STRING" }, b: { type: "STRING" }, g: { type: "BOOLEAN" } }, required: ["n", "sp", "d", "b", "g"] } }
    },
    required: ["t", "s", "c", "q", "a", "b", "k", "ok", "kw", "items"]
  };
  return { prompt, schema, temperature: 1.1, recent };
}

// ---------- upstream call: Groq (OpenAI-compatible chat completions). Key only in the Authorization header. ----------
const ENDPOINT = "https://api.groq.com/openai/v1/chat/completions";
const FALLBACK_MODEL = "llama-3.3-70b-versatile";   // used once if the configured model answers 404 (renamed/retired)
// The prompts' schemas were written with upper-case types; json_object mode does not enforce a schema, so we print it into the prompt.
const toJsonSchema = n => Array.isArray(n) ? n.map(toJsonSchema) : (n && typeof n === "object") ? Object.fromEntries(Object.entries(n).map(([k, v]) => [k, k === "type" && typeof v === "string" ? v.toLowerCase() : toJsonSchema(v)])) : n;
async function callOnce(env, req, model, deadline) {
  const left = deadline - Date.now();
  if (left < 800) return { status: 504 };
  const payload = {
    model,
    messages: [
      { role: "system", content: "You are a JSON API. Reply with exactly one valid JSON object and nothing else (no markdown fences, no commentary)." },
      { role: "user", content: req.prompt + "\n\nReturn ONLY a JSON object that conforms to this JSON schema (all required fields present):\n" + JSON.stringify(toJsonSchema(req.schema)) }
    ],
    response_format: { type: "json_object" },
    temperature: Math.min(req.temperature, 1),
    max_completion_tokens: 3000
  };
  // gpt-oss models reason before answering; "low" keeps the reply inside the few seconds the game waits.
  if (/^openai\/gpt-oss/.test(model)) payload.reasoning_effort = "low";
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), left);
  try {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "Authorization": "Bearer " + env.GROQ_API_KEY }, body: JSON.stringify(payload), signal: ac.signal });
    if (!r.ok) {
      let detail = ""; try { const e = JSON.parse(await r.text()); detail = clean(e && e.error && ((e.error.type || e.error.code || "error") + ": " + e.error.message), 200); } catch (x) {}
      return { status: r.status, detail, model };
    }
    const j = await r.json();
    const text = j && j.choices && j.choices[0] && j.choices[0].message && j.choices[0].message.content;
    if (typeof text !== "string" || !text.trim()) return { status: 502, detail: "empty_response", model };
    return { text, model };
  } catch (e) {
    return { status: e && e.name === "AbortError" ? 504 : 502, detail: e && e.name === "AbortError" ? "timeout" : "network", model };
  } finally { clearTimeout(timer); }
}

async function callModel(env, req) {
  const model = clean(env.GROQ_MODEL, 60).replace(/[^a-zA-Z0-9._\/-]/g, "") || DEFAULT_MODEL;
  const deadline = Date.now() + TIMEOUT_MS;
  let r = await callOnce(env, req, model, deadline);
  if (r.status === 404 && model !== FALLBACK_MODEL) r = await callOnce(env, req, FALLBACK_MODEL, deadline);
  return r;
}

// Accepts the canonical names plus a few aliases so a stale/odd client never gets a 400 "mode".
const MODES = { plan: "plan", act: "plan", acting: "plan", play: "plan", scene: "scene", disaster: "scene", scenario: "scene", catastrophe: "scene" };

// Transport independent: returns { status, obj, extra }. Every error carries status-source info: error, detail (+model) and src (set by the wrapper).
async function core(ctx, env) {
  const origin = ctx.get("origin");
  const allowed = DEFAULT_ORIGINS.concat(String(env.ALLOWED_ORIGIN || "").split(",").map(x => x.trim().replace(/\/$/, "")).filter(Boolean));
  const originOk = !origin || allowed.includes(origin);
  // CORS: reflect only an allowed origin; expose our diagnostic headers so the game can read them.
  const cors = origin && originOk ? { "Access-Control-Allow-Origin": origin, "Vary": "Origin", "Access-Control-Expose-Headers": "X-Fazaa-Worker, X-Fazaa-Source, Retry-After" } : {};
  const R = (status, obj, extra) => ({ status, obj, extra: Object.assign({}, cors, extra) });
  if (ctx.method === "OPTIONS") {   // preflight
    if (!originOk) return R(403, { ok: false, error: "origin", detail: "origin not allowed: " + clean(origin, 80) });
    return R(204, null, { "Access-Control-Allow-Methods": "POST, OPTIONS", "Access-Control-Allow-Headers": "Content-Type", "Access-Control-Max-Age": "86400" });
  }
  if (ctx.method !== "POST") return R(405, { ok: false, error: "method" }, { Allow: "POST, OPTIONS" });
  if (!originOk) return R(403, { ok: false, error: "origin", detail: "origin not allowed: " + clean(origin, 80) });
  const key = env.GROQ_API_KEY;
  if (!key) return R(503, { ok: false, error: "not_configured", detail: "GROQ_API_KEY secret is missing on this runtime" });
  const raw = ctx.raw || "";
  if (raw.length > 6000) return R(413, { ok: false, error: "too_large" });
  let body; try { body = JSON.parse(raw); } catch (e) { return R(400, { ok: false, error: "bad_json" }); }
  if (!body || typeof body !== "object" || Array.isArray(body)) return R(400, { ok: false, error: "bad_body" });

  // Visitor IP: Netlify proxy headers first, Cloudflare's as the fallback for direct calls.
  const ip = clean(ctx.get("x-nf-client-connection-ip") || (ctx.get("x-forwarded-for") || "").split(",")[0] || ctx.get("cf-connecting-ip") || ctx.get("client-ip") || "?", 60);
  const room = /^[a-z0-9]{1,12}$/.test(body.room || "") ? body.room : "solo";
  if (limited("ip:" + ip, IP_PER_MIN, 0) || limited("room:" + room, ROOM_PER_MIN, ROOM_PER_HOUR)) return R(429, { ok: false, error: "rate" }, { "Retry-After": "30" });

  const mode = MODES[String(body.mode == null ? "" : body.mode).trim().toLowerCase()];
  if (!mode) return R(400, { ok: false, error: "mode", detail: "expected plan|scene, got " + clean(body.mode, 20) });
  const req = mode === "plan" ? planRequest(body) : sceneRequest(body);
  if (!req) return R(400, { ok: false, error: "fields", detail: "ids missing or invalid" });

  const now = Date.now();
  if (mode === "plan") {
    const c = cache.get(req.cacheKey);
    if (c && now - c.t < CACHE_TTL) return R(200, { ok: true, data: c.data, cached: true });
  } else if (pool.length >= 20 && Math.random() < 0.5) {
    const fresh = pool.filter(s => !req.recent.includes(s.t));
    if (fresh.length) return R(200, { ok: true, data: fresh[Math.floor(Math.random() * fresh.length)], cached: true });
  }

  const r = await callModel(env, req);
  if (!r.text) {
    if (mode === "scene" && pool.length) {
      const fresh = pool.filter(s => !req.recent.includes(s.t));
      if (fresh.length) return R(200, { ok: true, data: fresh[Math.floor(Math.random() * fresh.length)], cached: true });
    }
    return R(r.status === 429 ? 429 : 502, { ok: false, error: "upstream_" + (r.status || 0), detail: r.detail || undefined, model: r.model || undefined });
  }
  let data; try { data = JSON.parse(r.text); } catch (e) { return R(502, { ok: false, error: "bad_upstream", detail: "model returned non-JSON text", model: r.model }); }
  const shapeOk = data && typeof data === "object" && (mode === "plan" ? Array.isArray(data.timeline) && Array.isArray(data.props) : typeof data.t === "string" && Array.isArray(data.items));
  if (!shapeOk) return R(502, { ok: false, error: "bad_upstream", detail: "JSON missing required fields for " + mode, model: r.model });
  if (mode === "plan") {
    cache.set(req.cacheKey, { t: now, data });
    if (cache.size > CACHE_MAX) { const old = [...cache.entries()].sort((a, b) => a[1].t - b[1].t).slice(0, 60); old.forEach(e => cache.delete(e[0])); }
  } else if (data && typeof data.t === "string") {
    pool.push(data); if (pool.length > POOL_MAX) pool.shift();
  }
  return R(200, { ok: true, data });
}
// ===== CORE END =====

const SRC = "worker";
export default {
  async fetch(request, env) {
    let r;
    try { r = await core({ method: request.method, get: n => request.headers.get(n), raw: request.method === "POST" ? await request.text() : "" }, env || {}); }
    catch (e) { r = { status: 500, obj: { ok: false, error: "internal", detail: clean(e && e.message, 120) } }; }
    if (r.obj && r.obj.ok === false) r.obj.src = SRC;
    return new Response(r.obj === null ? null : JSON.stringify(r.obj), { status: r.status, headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", "X-Fazaa-Worker": "ai-faz3ah", "X-Fazaa-Source": SRC }, r.extra || {}) });
  }
};
export const _test = { limited, cache, pool };
