// netlify/functions/ai.js
// Gemini proxy for "فزعة". The key lives ONLY in the Netlify env var GEMINI_API_KEY.
// The browser never sends or receives a key, and never sends a free-form prompt:
// it sends small structured fields and this function builds the prompt itself.

const MODEL = process.env.GEMINI_MODEL || "gemini-2.5-flash";
const ENDPOINT = "https://generativelanguage.googleapis.com/v1beta/models/" + MODEL + ":generateContent";
const TIMEOUT_MS = 8500;            // total budget for the upstream call(s); Netlify kills functions at 10s by default
const CACHE_TTL = 10 * 60 * 1000;   // plan cache lifetime
const CACHE_MAX = 300;
const POOL_MAX = 60;                // generated scenes kept for quota-saving reuse
const ROOM_PER_MIN = 14;            // requests per room per minute
const ROOM_PER_HOUR = 200;
const IP_PER_MIN = 40;

const OUTCOMES = ["saved", "chaotic_fail", "backfire", "absurd_win"];
const TYPES = ["enter", "move_to", "aim", "launch", "collide", "explode", "shake", "comic_callout", "result", "stamp", "jump", "pull", "spray", "attach", "spin"];

// In-memory state (per warm function instance; good enough to blunt abuse and save quota).
const cache = new Map();   // key -> {t, data}
const hits = new Map();    // "room:xxx" | "ip:xxx" -> number[] timestamps
const pool = [];           // previously generated scenes

const json = (status, obj, extra) => ({
  statusCode: status,
  headers: Object.assign({ "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" }, extra || {}),
  body: JSON.stringify(obj)
});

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

// ---------- upstream call (key goes only in the x-goog-api-key header, never in the URL) ----------
// NOTE: there is deliberately NO "Authorization: Bearer <key>" fallback. Standard AI Studio API keys
// authenticate via x-goog-api-key only; retrying with Bearer on 401/403 just doubled the upstream
// requests (and quota use) for every bad/blocked key. If 401/403 shows up after deploy, fix the key
// (restrictions, project, key type) instead of re-adding a retry.
async function callGemini(key, req) {
  const payload = {
    contents: [{ parts: [{ text: req.prompt }] }],
    generationConfig: { responseMimeType: "application/json", responseSchema: req.schema, temperature: req.temperature }
  };
  if (/^gemini-2\.5-flash/.test(MODEL)) payload.generationConfig.thinkingConfig = { thinkingBudget: 0 };
  const ac = new AbortController();
  const timer = setTimeout(() => ac.abort(), TIMEOUT_MS);
  try {
    const r = await fetch(ENDPOINT, { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": key }, body: JSON.stringify(payload), signal: ac.signal });
    if (!r.ok) return { status: r.status };
    const j = await r.json();
    const part = j && j.candidates && j.candidates[0] && j.candidates[0].content && j.candidates[0].content.parts && j.candidates[0].content.parts[0];
    if (!part || typeof part.text !== "string") return { status: 502 };
    return { text: part.text };
  } catch (e) {
    return { status: e && e.name === "AbortError" ? 504 : 502 };
  } finally { clearTimeout(timer); }
}

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return json(405, { ok: false, error: "method" }, { Allow: "POST" });
  const key = process.env.GEMINI_API_KEY;               // the ONLY place a key is read from
  if (!key) return json(503, { ok: false, error: "not_configured" });
  const raw = event.isBase64Encoded ? Buffer.from(event.body || "", "base64").toString("utf8") : (event.body || "");
  if (raw.length > 6000) return json(413, { ok: false, error: "too_large" });
  let body; try { body = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: "bad_json" }); }
  if (!body || typeof body !== "object") return json(400, { ok: false, error: "bad_body" });

  const h = event.headers || {};
  const ip = clean(h["x-nf-client-connection-ip"] || h["client-ip"] || (h["x-forwarded-for"] || "").split(",")[0] || "?", 60);
  const room = /^[a-z0-9]{1,12}$/.test(body.room || "") ? body.room : "solo";
  if (limited("ip:" + ip, IP_PER_MIN, 0) || limited("room:" + room, ROOM_PER_MIN, ROOM_PER_HOUR)) return json(429, { ok: false, error: "rate" }, { "Retry-After": "30" });

  const mode = body.mode;
  if (mode !== "plan" && mode !== "scene") return json(400, { ok: false, error: "mode" });
  const req = mode === "plan" ? planRequest(body) : sceneRequest(body);
  if (!req) return json(400, { ok: false, error: "fields" });

  const now = Date.now();
  if (mode === "plan") {
    const c = cache.get(req.cacheKey);
    if (c && now - c.t < CACHE_TTL) return json(200, { ok: true, data: c.data, cached: true });
  } else if (pool.length >= 20 && Math.random() < 0.5) {            // save quota: reuse an older scene not shown recently
    const fresh = pool.filter(s => !req.recent.includes(s.t));
    if (fresh.length) return json(200, { ok: true, data: fresh[Math.floor(Math.random() * fresh.length)], cached: true });
  }

  const r = await callGemini(key, req);
  if (!r.text) {
    if (mode === "scene" && pool.length) {                           // upstream trouble: serve a pooled scene instead of failing
      const fresh = pool.filter(s => !req.recent.includes(s.t));
      if (fresh.length) return json(200, { ok: true, data: fresh[Math.floor(Math.random() * fresh.length)], cached: true });
    }
    return json(r.status === 429 ? 429 : 502, { ok: false, error: "upstream_" + (r.status || 0) });
  }
  let data; try { data = JSON.parse(r.text); } catch (e) { return json(502, { ok: false, error: "bad_upstream" }); }
  if (mode === "plan") {
    cache.set(req.cacheKey, { t: now, data });
    if (cache.size > CACHE_MAX) { const old = [...cache.entries()].sort((a, b) => a[1].t - b[1].t).slice(0, 60); old.forEach(e => cache.delete(e[0])); }
  } else if (data && typeof data.t === "string") {
    pool.push(data); if (pool.length > POOL_MAX) pool.shift();
  }
  return json(200, { ok: true, data });
};

exports._test = { limited, cache, pool };
