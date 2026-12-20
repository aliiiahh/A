# faz3ah lab

One page that runs the real game on several emulated devices at once and drives it.
Built for quick checks after a change: about 15 s for four platforms, no install, no network needed.

```
node tools/lab/run.cjs                 # iOS, Android, macOS, Linux: boot, layout, studio, English + online party
node tools/lab/run.cjs --all           # + iPhone SE, iPad, Galaxy, and a full solo round on each
node tools/lab/run.cjs --d se,galaxy --c boot,layout,studio --shots
node tools/lab/run.cjs --c party --net relay --lat 300 --host ios --guest linux
```

(Playwright comes from the environment. In the cloud container, prefix the command with `NODE_PATH=/opt/node-tools/node_modules`.)

Output: a short report in the terminal, `tools/lab/out/report.json`, and `tools/lab/out/lab.png`. With `--shots`, each device is also saved at true size as `out/<device>.png`. The exit code is 1 when any check fails.

In a browser, serve the repo root and open `/tools/lab/`. Tick devices and checks, then press Run. `?auto=1&d=…&c=…` starts on load; `window.LAB.report` holds the JSON.

## Devices

| id | device | os | viewport | touch |
|---|---|---|---|---|
| ios | iPhone 15 Pro, Safari 18 | iOS | 393×852 @3x | yes |
| se | iPhone SE, Safari 17 | iOS | 375×667 @2x | yes |
| ipad | iPad Air, Safari 18 (desktop-class UA) | iPadOS | 820×1180 @2x | yes |
| android | Pixel 9, Chrome 131 | Android | 412×915 @2.625x | yes |
| galaxy | Galaxy A15, Chrome 131 | Android | 360×800 @3x | yes |
| macos | MacBook Air, Safari 18 | macOS | 1440×900 @2x | no |
| linux | Ubuntu, Firefox 133 | Linux | 1366×768 @1x | no |

Each device gets:
- its own user agent, `platform`, `vendor`, `maxTouchPoints` and `devicePixelRatio`;
- `ontouchstart`, `(pointer)` and `(hover)` answers in `matchMedia`;
- its own localStorage and sessionStorage, prefixed in the lab's storage.

The game's first inline script calls `parent.LAB.attach(window)`, which applies all of this before any other script runs. The call does nothing outside the lab.

## Checks

| check | what it does | fails when |
|---|---|---|
| boot | loads the page, times it, counts long tasks, confirms the WebKit font path on Apple devices | page errors, or the wrong font path |
| layout | home screen: anything wider than the screen; tap targets under 40 px on touch devices (warning) | the page scrolls sideways, or something visible overflows |
| studio | opens the character studio, visits every section, picks in every grid, random, undo, Done | wrong section shown, the studio does not fill the screen, overflow, errors |
| solo | plays a whole round: disaster, bag, plan, solution, scores | stuck on a screen for 60 s (`--solot ms`), or errors |
| english | reloads in English, walks the studio, lists untranslated strings and Arabic left on screen (warning) | errors, or the page is not LTR |
| party | host on one device, guest on another, joined through the in-page network | any step below times out |

Party steps:
- **host**: the host gets a room code.
- **join**: the guest joins.
- **presence**: a look change reaches the host.
- **start**: both devices land on the disaster.
- **blip**: every link of the guest is cut, and the party must heal.
- **guest-reload**: the guest reloads and auto-rejoins.
- **host-reload**: the host reloads, keeps the same code and scores, and the guest is linked again.
- **end**: the guest is told the party ended.

## Network

The lab stands in for PeerJS (P2P) and for the worker's room relay, using the same protocol as `worker/ai-worker.mjs` `Relay`. Delivery is in order per receiver, with jittered latency (`--lat`, default 30 ms).

A close decided by the server arrives after any data already on its way, as a real close frame does.

`--net`:
- `p2p`: P2P first, then the relay.
- `relay`: P2P blocked, relay only.
- `live`: real PeerJS and the real worker. The worker may refuse a localhost origin.

The AI worker is stubbed (503), so rounds use the local banks. `--ai live` calls the real worker instead.

## Limits

- **Engine.** Every device runs on the engine that runs the lab, which is Chromium here. The tool emulates what a page can see (UA, platform, touch, sizes), not WebKit or Gecko rendering bugs. If WebKit or Firefox is installed for Playwright, `--engine webkit` or `--engine firefox` runs the whole lab on it.
- **Safe areas.** `env(safe-area-inset-*)` is 0 in every frame. The notch and home bar are drawn by the lab and are not seen by the page.
- **CSS media.** CSS `(hover)` and `(pointer)` media follow the real browser. Only `matchMedia` is emulated.
