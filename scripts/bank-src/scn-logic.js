
// ---- 5,000 local scenarios = 100 hand-written bases x 10 situations (third party / immediate effect) x 5 reactions ----
// Deterministic: scenario i is always the same. Nothing is stored per scenario, so there is no big JSON to download.
const ENV_OF_PLACE = [2, 0, 1, 3, 4, 5, 6, 7];   // bank place index -> index used by the game's stage (envOf)
const stripEnd = s => String(s).replace(/[\s!.،؟?]+$/, "");
function scenario(i, ids) {
  i = ((i % SC_COUNT) + SC_COUNT) % SC_COUNT;
  const base = i % BANK_SC.length, v = Math.floor(i / BANK_SC.length), r = BANK_SC[base];
  const tpIdx = v % 10, rx = Math.floor(v / 10) % REACT.length;
  const s = tpIdx === 0 ? r[2] : TP[r[0]][tpIdx - 1];
  const ok = stripEnd(r[4]) + " " + REACT[rx] + "!";
  const used = new Set();
  const items = r[5].map((x, k) => {
    let sp = iconOf(x[0], ids);
    if (!sp || (used.has(sp) && ids.length > 4)) sp = ids[(hashStr(x[0]) + k) % ids.length];
    used.add(sp);
    return { n: x[0], sp, d: x[1], b: x[2], g: k < 2 };
  });
  const c = PLACE_COLORS[r[0]] || PLACE_COLORS[0];
  return { id: i, place: r[0], env: ENV_OF_PLACE[r[0]], t: r[1], s, c: r[3], q: items[0].sp, a: c[0], b: c[1], k: PLACE_BAG[r[0]] || 0, ok, kw: items.slice(0, 3).map(x => x.n.split(" ")[0]), items };
}
// Picks a scenario not used in this room / on this device, rotating through the 8 places. `used` = Set of ids, `lastPlaces` = array.
function nextScenario(used, lastPlaces, ids, rnd) {
  rnd = rnd || Math.random;
  const avoid = new Set((lastPlaces || []).slice(-2));
  let best = -1, bs = 1e9;
  for (let t = 0; t < 40; t++) {
    const i = Math.floor(rnd() * SC_COUNT); if (used.has(i)) continue;
    const p = BANK_SC[i % BANK_SC.length][0], sc = (avoid.has(p) ? 5 : 0) + rnd();
    if (sc < bs) { bs = sc; best = i; }
  }
  if (best < 0) { for (let i = 0; i < SC_COUNT; i++) if (!used.has(i)) { best = i; break; } }
  return best < 0 ? null : scenario(best, ids);
}
