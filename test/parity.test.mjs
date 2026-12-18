import test from "node:test"; import assert from "node:assert"; import fs from "node:fs";
const core = f => { const s = fs.readFileSync(new URL(f, import.meta.url), "utf8"); return s.slice(s.indexOf("// ===== CORE START"), s.indexOf("// ===== CORE END =====")); };
test("worker and Netlify function share the exact same core", () => {
  const a = core("../worker/ai-worker.mjs"), b = core("../netlify/functions/ai.js");
  assert.ok(a.length > 5000); assert.equal(a, b);
});
