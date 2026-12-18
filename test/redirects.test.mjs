import test from "node:test"; import assert from "node:assert"; import fs from "node:fs";
const rules = fs.readFileSync(new URL("../_redirects", import.meta.url), "utf8").split("\n").map(l => l.trim()).filter(l => l && !l.startsWith("#")).map(l => l.split(/\s+/));
test("/api/ai is the first rule, forced, 200 proxy to the Worker", () => {
  assert.deepEqual(rules[0], ["/api/ai", "https://ai-faz3ah.ihavetobeali.workers.dev", "200!"]);
  assert.equal(rules.filter(r => r[0] === "/api/ai").length, 1);
});
test("wrangler name matches the deployed worker and holds no secret", () => {
  const w = fs.readFileSync(new URL("../worker/wrangler.toml", import.meta.url), "utf8");
  assert.match(w, /^name = "ai-faz3ah"/m); assert.ok(!/GEMINI_API_KEY\s*=/.test(w));
});
