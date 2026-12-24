// Usage: node scripts/set-version.mjs [x.y.z | patch | minor]  -> writes the version to package.json (if given) and to the VERSION constant in js/01-data.js.
import fs from "node:fs"; import path from "node:path"; import { fileURLToPath } from "node:url";
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const pj = JSON.parse(fs.readFileSync(path.join(root, "package.json"), "utf8"));
const a = process.argv[2];
if (a === "patch" || a === "minor") { const [x, y, z] = pj.version.split(".").map(Number); pj.version = a === "minor" ? `${x}.${y + 1}.0` : `${x}.${y}.${z + 1}`; fs.writeFileSync(path.join(root, "package.json"), JSON.stringify(pj, null, 2) + "\n"); }
else if (a) { if (!/^\d+\.\d+\.\d+$/.test(process.argv[2])) throw new Error("version must be x.y.z"); pj.version = process.argv[2]; fs.writeFileSync(path.join(root, "package.json"), JSON.stringify(pj, null, 2) + "\n"); }
const f = path.join(root, "js/01-data.js"); let h = fs.readFileSync(f, "utf8");
h = h.replace(/const VERSION="[^"]*";/, `const VERSION="${pj.version}";`); fs.writeFileSync(f, h); console.log("version", pj.version);
// cache-bust the stylesheet link and the scripts: a new version never runs with an old app.css or an old script from the browser cache
{ const ix = path.join(root, "index.html"); let s = fs.readFileSync(ix, "utf8"); const n = s.replace(/app\.css(\?v=[^"]*)?"/, `app.css?v=${pj.version}"`).replace(/(<script defer src=")((?:js\/)?[a-z0-9-]+\.js)(?:\?v=[^"]*)?"/g, `$1$2?v=${pj.version}"`); const m = n.replace(/(js\/i18n-en\.js\?v=)[^"]*/g, `$1${pj.version}`); if (m !== s) fs.writeFileSync(ix, m); }
// rebuild the English dictionary too, so new changelog lines in scripts/i18n/*.tsv ship with the version
await import("./build-i18n.mjs");
