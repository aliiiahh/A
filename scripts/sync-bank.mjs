// Inlines worker/few-shot-bank.mjs (export stripped) into the CORE of netlify/functions/ai.js (BANK region),
// then copies the whole CORE region of ai.js into worker/ai-worker.mjs, so both runtimes stay byte-identical.
// Usage: node scripts/sync-bank.mjs [--check]   (--check exits 1 when something would change)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const rd = f => fs.readFileSync(path.join(root, f), "utf8");
const CORE_S = "// ===== CORE START", CORE_E = "// ===== CORE END =====";
const BANK_S = "// ===== BANK START (generated from worker/few-shot-bank.mjs by scripts/sync-bank.mjs; do not edit here) =====\n", BANK_E = "// ===== BANK END =====\n";
export function bankRegion() {
  const src = rd("worker/few-shot-bank.mjs").replace(/^\/\/ worker\/few-shot-bank\.mjs:[\s\S]*?\n(?=const PLACES)/, "").replace(/\nexport \{[^}]*\};\n$/, "\n");
  return BANK_S + src + BANK_E;
}
function withBank(core) {
  const region = bankRegion();
  const a = core.indexOf(BANK_S), b = core.indexOf(BANK_E);
  if (a >= 0 && b > a) return core.slice(0, a) + region + core.slice(b + BANK_E.length);
  const nl = core.indexOf("\n") + 1;   // right after the CORE START line
  return core.slice(0, nl) + region + core.slice(nl);
}
const coreOf = s => s.slice(s.indexOf(CORE_S), s.indexOf(CORE_E));
const ai = rd("netlify/functions/ai.js"), wk = rd("worker/ai-worker.mjs");
const newCore = withBank(coreOf(ai));
const ai2 = ai.replace(coreOf(ai), () => newCore), wk2 = wk.replace(coreOf(wk), () => newCore);
if (process.argv.includes("--check")) { if (ai2 !== ai || wk2 !== wk) { console.error("bank/core out of sync: run node scripts/sync-bank.mjs"); process.exit(1); } console.log("in sync"); }
else { fs.writeFileSync(path.join(root, "netlify/functions/ai.js"), ai2); fs.writeFileSync(path.join(root, "worker/ai-worker.mjs"), wk2); console.log("synced", newCore.length, "bytes of core"); }
