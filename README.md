https://aliiiahh.github.io/A/

## Code layout (v2.1.5+)
- `index.html`: markup only. `app.css`: all styles (tidy with `python3 scripts/css-tidy.py app.css index.html js/*.js stage3d.js icons.js`, verify with `scripts/style-snapshot.cjs` + `scripts/style-diff.py`).
- `js/01-data.js` … `js/06-ui-party.js`: ordered classic scripts sharing one global scope (data, AI schema/validator, scene painting, engine, case + AI client, UI + party). Keep the order in `index.html`.
- `stage3d.js` (Three.js voxel stage, loads `vendor/three.min.js` lazily), `icons.js` + `icongrid.js` (item drawings, regenerate the grid with `scripts/build-icongrid.mjs`), `scenarios.js` (generated, never hand-edit).
- Version: `node scripts/set-version.mjs patch|minor|x.y.z`; `git config core.hooksPath .githooks` auto-bumps the patch on each commit.
