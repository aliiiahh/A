# Vendored libraries

Served from this site so the game never depends on a third-party CDN being reachable.

| File | Library | Version | License |
|---|---|---|---|
| `three.min.js` | [three.js](https://github.com/mrdoob/three.js) | r150+ | MIT |
| `peerjs.min.js` | [PeerJS](https://github.com/peers/peerjs) | 1.5.4 (byte-identical to the npm `dist/peerjs.min.js`, sha384 `nlUQ8ZqC…`) | MIT |

## Fonts (`fonts/`)

Built by `scripts/fonts/patch-fonts.py` from the Google Fonts releases: subset to Arabic and Latin, and the two dots under ي drawn larger so they stay readable at small sizes. Renamed (`FZ Pixel`, `FZ Tajawal`) as the Reserved Font Name rules of the license ask for modified versions.

| File | Source font | License |
|---|---|---|
| `fz-pixel.woff2` | [Handjet](https://github.com/rosettatype/handjet) Bold | SIL Open Font License 1.1 |
| `fz-tajawal-500/800/900.woff2` | [Tajawal](https://github.com/googlefonts/tajawal) Medium, ExtraBold, Black | SIL Open Font License 1.1 |
