# faz3ah (فزعة)

An Arabic (Saudi dialect) party game, deployed as a static site on GitHub Pages, plus one Cloudflare Worker.
- The English name is **faz3ah**.
- No build step: classic deferred scripts in `js/`, loaded in order by `index.html`, share one global scope. The 3D engine files are not in `index.html`: `V3.PACK` in `cine3d.js` lists them, and `V3.load()` fetches them after the first screen (add a new 3D file there). Top-level `const`s are not `window` properties.

## Check your work
- `NODE_PATH=/opt/node-tools/node_modules npm test` runs the whole suite (worker, ai, i18n, contract, smoke, render, ui). Run `node test/ui.js` alone for UI work (about 2 min).
- `NODE_PATH=/opt/node-tools/node_modules node tools/lab/run.cjs` runs the **lab** (about 15 s): the real game on emulated iOS, Android, macOS and Linux devices. It covers boot, layout overflow, tap targets, the character studio, English, and a two-device online party with link drops and reloads. Add `--all` for every device plus a solo round. See `tools/lab/README.md`.

## Conventions
- **English text**: Arabic is the source. English comes from `scripts/i18n/*.tsv` (`Arabic<TAB>English`). Rebuild with `node scripts/build-i18n.mjs`. Keep short, ambiguous words out of the shared dictionary, because it also translates fragments of game sentences.
- **Version**: the pre-commit hook bumps the version. To set it yourself, run `node scripts/set-version.mjs X.Y.Z` and commit with `FZ_NOBUMP=1`. `CHANGELOG[0].v` in `js/01-data.js` must equal `VERSION`, and the public changelog never mentions developer mode.
- **Worker**: `.github/workflows/deploy-worker.yml` deploys it on push when `worker/` changes.
- **Room codes**: six characters from `[A-HJ-NP-Z2-9]`.
