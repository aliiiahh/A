https://aliiiahh.github.io/Faz3ah/

## Code layout (v2.1.5+)
- `index.html`: markup only. `app.css`: all styles (tidy with `python3 scripts/css-tidy.py app.css index.html js/*.js icons.js`, verify with `scripts/style-snapshot.cjs` + `scripts/style-diff.py`).
- `js/01-data.js` … `js/06-ui-party.js`: ordered classic scripts sharing one global scope (data, AI schema/validator, scene painting, engine, case + AI client, UI + party). Keep the order in `index.html`.
- Disasters are real 3D (three.js, lit + shadowed models), loaded lazily with `vendor/three.min.js`:
  - `scenespec.js`: SceneSpec v2 + DSL (`"place time weather | kind@state x,z key=val; … | core"`), `repair()` (never throws, maps loose words to real kinds/states), `covers()`, `forScenario()` (verified bank → rules → generic).
  - `scenebank3d.js`: one verified scene per base disaster (100).
  - Models: `models3d.js` (materials, textures, states, effects), `bake3d.js` (the modelling toolkit: vertex-coloured geometry merged into one mesh per material), `people3d.js` (people: rig, poses, cloth that follows the legs, faces, outfits), `animals3d.js`, `kinds3d-*.js` (one builder per kind of thing), `patch3d.js` (rope, tape and covers laid on the real shape of a thing), `env3d.js` (14 places, day/sunset/night, weather).
  - The film engine: `cine3d-world.js` (layout solver and paths: nothing overlaps), `cine3d-film.js` (compiles the disaster, and the player's sentence, into a film: cues, items, effects, shots), `cine3d.js` (`V3`: plays a film as a pure function of time, plans the camera, draws the 2D layer). `v.audit(step)` measures the real posed models at every step and lists whatever is wrong; `test/cine3d.js` runs it over every scene, verb and item.
  - The AI director (worker mode `scene3d`) writes each round's scene from the same vocabulary; the worker and the browser both refuse a scene that misses the disaster's core (e.g. `vehicle@stuck`), and the verified bank scene is used instead. The host packs the scene into the room state so every player sees the same one.
  - Previous 2.5D stage: `backup/v2.1.16/`.
- `icons.js` + `icongrid.js` (item drawings, regenerate the grid with `scripts/build-icongrid.mjs`), `scenarios.js` (generated, never hand-edit).
- Version: `node scripts/set-version.mjs patch|minor|x.y.z`; `git config core.hooksPath .githooks` auto-bumps the patch on each commit.
- Changelog: every version gets an entry at the top of `CHANGELOG` in `js/01-data.js` (Arabic, shown in Settings → سجل التحديثات). `test/ui.js` fails while `CHANGELOG[0].v` differs from `VERSION`, and the pre-commit hook prints a reminder when it bumps a version that has no entry.
