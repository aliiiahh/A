// Usage: node scripts/set-version.mjs [x.y.z]  -> writes the version to package.json (if given) and to the VERSION constant in index.html.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pj = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
if (process.argv[2]) { if (!/^\d+\.\d+\.\d+$/.test(process.argv[2])) throw new Error("version must be x.y.z"); pj.version = process.argv[2]; fs.writeFileSync(path.join(root, "package.json"), JSON.stringify(pj, null, 2) + "\n"); }
const f = path.join(root, "index.html"); let h = fs.readFileSync(f, "utf8");
h = h.replace(/const VERSION="[^"]*";/, `const VERSION="${pj.version}";`); fs.writeFileSync(f, h); console.log("version", pj.version);
