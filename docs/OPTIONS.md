# Snow and Icicles: every option

The short version is in the [README](../README.md); try the options live on [snow-and-icicles.com](https://snow-and-icicles.com).

## Everything it does


- Depth-layered flakes: size, parallax speed, blur, flutter. Close flakes are 3D-tumbling crystals in six shapes: stellar, fern dendrite, hexagonal plate, sectored plate, needle and wet clump
- A distant layer of tiny, slow flakes and drifting fog banks for depth; the fog thickens when gusts blow
- Optional soft sounds, synthesized live (no audio files): a wind bed that swells with gusts, crunchy digging, snowball thuds, powder puffs and icicle tinkles. Off by default; starts after the first click, tap or key press
- Snowballs thrown at the window: they fly in from the scene, grow as they approach and smash onto the glass. On wet glass the splat slumps and melts into running drops; on frozen glass it sticks until wiped. Double-click empty space, call `Snow.hitWindow(x, y)`, or set `windowHits` for random ones
- Style presets: `gentle`, `powder`, `wet`, `blizzard`, switchable live with `Snow.set()`
- **Rain mode** (`drizzle`, `rain`, `storm`, `sleet`):
  - rain streaks that splash on element tops;
  - wet elements with drops swelling underneath and falling onto what's below;
  - a puddle with rings, and drops running down the glass;
  - lightning and thunder in a storm;
  - rain melts the snow already lying.
- Visible on light pages too: the library samples how bright the page is behind the snow and gives it a soft blue-grey edge on white
- `warmup`: the page can open with snow already lying around and icicles already hanging
- Thrown snowballs stick to whatever they hit and move with it as the page scrolls
- Shake the phone (or the browser window) and the snow tumbles off everything, icicles snap and drops run
- Optional ❄ switch so visitors can turn the snow off; their choice is remembered
- Uneven per-element snow piles that follow rounded corners (border-radius) and cast a soft shadow on the element, (height profile with angle-of-repose settling) that follow scroll and resize (ResizeObserver, scroll handling, periodic re-measure)
- Textured piles with blue-shaded hollows, grain and twinkling glints. Snow curls over element edges, icicles slowly grow from the bottom edge of snowy elements, and a drift builds up along the bottom of the window
- The screen is a window pane, either **wet** (flakes stick and melt into water drops that really refract the page behind them, merge when they touch, then grow heavy and run down, stretching, snagging and leaving fading trails) or **frozen** (frost creeps in from the edges and flakes freeze onto the glass). Drag the pointer to wipe it
- Knows what's on top: snow is hidden (and flakes don't land) wherever something covers an element's edge, like a sticky header, a modal or a badge poking out
- Lumps of packed snow break off heavy edges, get blown off by gusts or thrown up by digging; they tumble, shed powder and burst on impact
- Random gusts (strength, direction, duration) plus turbulence. Strong wind scours piles, pushes drifts downwind and drops snow off the edges
- Interactive: moving the pointer stirs up a small local gust, and dragging (or just sweeping) across a pile digs into it and spills the snow. A fast swipe, click or tap snaps icicles off. Hold the button down while digging to pack a snowball, then flick and release to throw it: it splats on elements or lands on piles. Works with mouse, pen and touch; the canvas stays `pointer-events: none`
- Full-page canvas overlay with `pointer-events: none`. Uses requestAnimationFrame, object pooling, a capped flake count and devicePixelRatio. Scales to pages with thousands of matching elements: only elements near the viewport are tracked (IntersectionObserver), flakes check landing spots through a spatial index, bare piles cost nothing, and overlap checks run on a small per-frame budget. Pauses when the tab is hidden and honours `prefers-reduced-motion`

## Use it

### Script tag (autostart)

```html
<script src="https://cdn.jsdelivr.net/gh/wwylon/snow-and-icicles@0.6/dist/snow.min.js" data-snow></script>
<!-- with options -->
<script src="snow.min.js" data-snow data-snow-preset="gentle" data-snow-warmup="30"></script>
<!-- or JSON -->
<script src="snow.umd.js" data-snow='{"wind":0.5,"pileSelector":".card, button"}'></script>
```

### ES module

```js
// npm i snow-and-icicles
import Snow from 'snow-and-icicles';

Snow.start({ density: 1.2, pileSelector: 'button, .card', warmup: 30 });
Snow.set({ preset: 'blizzard', glass: 'frost' }); // change it live; the snow already lying stays
Snow.gust(5, -1);   // manual gust: strength, direction (-1 left, 1 right)
Snow.stop();        // pause
Snow.resume();
Snow.destroy();     // remove the canvas and listeners
Snow.sound(true);   // turn soft sounds on (or off) without restarting
Snow.volume(0.3);
Snow.hitWindow(400, 300); // a snowball smacks into the window there
Snow.receiveBall({ edge: 'left', y: 0.4, vx: 0.01, vy: 0 }); // a snowball flies in from another screen
Snow.shake(1.5);          // shake all the snow off (0.5 gentle … 2 hard)
Snow.set({ preset: 'storm' }); // rain, wind, lightning and thunder
Snow.lightning(0.2);      // a flash now; thunder follows (0 = overhead … 1 = far)
```

## Options

| Option | Default | Description |
|---|---|---|
| `preset` | `null` | `'gentle'`, `'powder'`, `'wet'`, `'blizzard'`; rain: `'drizzle'`, `'rain'`, `'storm'`, `'sleet'`. other things: `'confetti'`, `'leaves'`, `'petals'`, `'hearts'`, `'spiders'`. Your own options override it |
| `season` | `null` | `'auto'`: confetti at New Year, snow in winter, hearts, petals, leaves, spiders at Halloween; nothing in summer |
| `mobile` | `true` | `false`: no snow on phones and tablets |
| `footprints`, `snowmen` | `true` | Footprints in the drift; double-click the drift to build a snowman |
| `rollSnowman` | `true` | Hold a snowball and roll it through the snow: it grows. Let go gently to set it down, or flick it to throw it (big ones fly heavier); drop a smaller one on top, three high makes a snowman. Dropped from high up, a ball breaks into smaller ones you can roll again. Then a hat, a carrot, eyes, buttons, stick arms and a scarf fall from the sky: drag them onto it. Fires `snow:snowman` on the document |
| `snowmanMelt` | `360` | Seconds a set-down snowball takes to melt: lumps break off, it sags into a puddle and finally slumps into the snow. Strong wind blows the hat off (4–6× faster in rain, about 2× in sleet); a rolled snowman melts with it and its things fall off. `0` = never |
| `goldenFlake` | `false` | A rare golden snowflake; clicking it fires `snow:found` |
| `windKey` | `false` | The W key blows a gust |
| `weather` | `'snow'` | `'rain'` or `'sleet'` (rain and snow mixed) |
| `lightning` | `0` | In rain: lightning flashes with thunder, per minute on average |
| `crystalTypes` | all six | Shapes for close flakes: `stellar`, `fern`, `plate`, `sector`, `needle`, `clump` |
| `crystalChance` | `0.45` | Share of close flakes drawn as crystals |
| `sizeScale` / `fallSpeed` | `1` | Flake size and fall speed multipliers |
| `density` | `1` | Flake count multiplier (about 1 flake per 9000 px² of viewport) |
| `maxFlakes` | `450` | Hard cap on falling flakes |
| `wind` | `0.25` | Base wind, px/frame (positive = right) |
| `gusts` | `true` | Enable random gusts |
| `gustStrength` | `1` | Gust strength multiplier |
| `gustFrequency` | `1` | Gust frequency multiplier |
| `pile` | `true` | Let snow accumulate on elements |
| `pileSelector` | `button, .btn, table, img, input, textarea, select, .card, h1, h2, [data-snow-pile]` | Elements that collect snow |
| `autoPile` | `false` | Also find cards, panels and list rows by how they look (a border, a background, a dividing line). Rows get a thin layer; icon-sized buttons, and buttons, fields and pictures inside those cards, stay bare. The browser extension uses this |
| `maxPileHeight` | `22` | Max pile height in px |
| `overhang` | `true` | Snow curls over the side edges of elements |
| `icicles` | `true` | Icicles hang from the bottom edge of snowy elements (and can be broken with the pointer) |
| `ground` | `true` | Snow drift along the bottom of the window |
| `groundMaxHeight` | `38` | Max drift height in px |
| `pileRate` | `1` | How readily flakes stick |
| `melt` | `0.00004` | Slow melting per column per frame |
| `colors` | `['#ffffff','#f4f8ff','#e8f1ff']` | Flake colours |
| `pileColor` / `pileShadow` | white / soft blue | Pile fill and shadow |
| `pileCastShadow` | `rgba(20,40,70,0.22)` | Shadow the snow casts onto the element |
| `zIndex` | `2147483000` | Canvas z-index |
| `respectReducedMotion` | `true` | Gentler, sparser snow and no gusts under `prefers-reduced-motion` |
| `interactive` | `true` | Pointer gust + digging (set `false` to disable) |
| `pointerRadius` | `110` | Pointer gust radius, px |
| `pointerStrength` | `1` | Pointer gust multiplier |
| `digRadius` | `16` | Digging half-width, px |
| `hoverDig` | `true` | Also dig lightly by moving over a pile; dragging always digs harder |
| `mist` | `1` | Distant tiny-flake layer multiplier (0 = off) |
| `fog` | `0.5` | Drifting distant haze, 0–1 (0 = off) |
| `sound` | `false` | Soft synthesized sounds |
| `volume` | `0.5` | Sound volume, 0–1 |
| `glass` | `'wet'` | `'wet'`, `'frost'` or `'none'` (presets pick one) |
| `windowSnow` | `1` | How often flakes stick to the glass (0 = off) |
| `frost` | `true` | In `'frost'` mode, frost creeping in from the window edges |
| `frostSize` | `150` | How far frost reaches in, px |
| `windowHits` | `0` | Random snowballs at the window per minute (0 = only on demand) |
| `dblclickThrow` | `true` | Double-click empty space to throw one at the window |
| `snowballs` | `true` | Pack snow dug while holding the pointer down into a throwable snowball |
| `onBallExit` | `null` | `function(ball)`: a thrown snowball left the screen at the left or right edge: `{ edge, y, vx, vy, amt, id, hops, from }`, heights and speeds as fractions of the screen. Pass it to another screen's `Snow.receiveBall(ball)` |
| `onBallHit` | `null` | `function({ x, y, el, top, ball })`: a snowball hit an element (or the top of a pile) |
| `imageShapes` | `true` | Snow follows the visible top edge of logos and other images with see-through parts (images from the same site) |
| `credit` | `false` | A small "snow by wwylon.com" link next to the ❄ switch (needs `toggle`) |
| `tilt` | `true` | Tilting the phone makes the snow slide downhill and spill off the low edge; icicles, falling snow and drops follow gravity |
| `shake` | `true` | Shaking the phone, or quickly shaking the browser window, shakes the snow off everything (iPhone asks for motion access after a tap) |
| `soundUrl` | next to the script | Folder with `crunch.mp3` and `ice.mp3` (two short CC0 recordings, see `NOTICE.md`; loaded only when sound is on). `false` = synthesized sound only |
| `quality` | `'auto'` | Steps down when frames run slow: fewer flakes and crystals → no fog → painted drops instead of live lenses → 30 fps; steps back up when frames are smooth. `'high'` never steps down |
| `clickShake` | `true` | Clicking a snowy button or card knocks its snow off |
| `from`, `to` | `null` | Only snow between these dates each year, `'MM-DD'`. `from: '12-01', to: '01-06'` lets you leave the script in all year |
| `topLayer` | `true` | Keep the snow in front of open `<dialog>`s, popovers and fullscreen elements, and pile it on their buttons (uses the browser's popover feature; older browsers keep the z-index) |
| `shadowDom` | `true` | Let snow settle on elements inside web components (open shadow roots) |
| `toggle` | `false` | A small ❄ button so visitors can switch the snow off; remembered per visitor. `true` or `'bottom-left'`, `'top-right'`, `'top-left'` |
| `warmup` | `0` | Seconds of snowfall already lying on the page at start (piles, icicles, frost) |
| `contrast` | `'auto'` | Soft blue-grey edge on snow over light backgrounds; `true` always, `false` never |
| `remeasureInterval` | `700` | ms between element re-scans |

### Files

| File | For |
|---|---|
| `dist/snow.min.js` | Script tag (UMD, minified) |
| `dist/snow.lite.min.js` | The same without rain and sound, about 39 KB gzipped (`snow-and-icicles/lite`) |
| `dist/react.mjs`, `vue.mjs`, `svelte.mjs` | Framework helpers |
| `dist/snow.mjs` / `dist/snow.min.mjs` | ES module |
| `dist/snow.umd.js` | CommonJS / AMD / script tag, readable |
| `dist/snow.d.ts` | TypeScript types |

### Content-Security-Policy

If your site sends a CSP, either serve `snow.min.js` from your own domain, or allow `https://cdn.jsdelivr.net` in `script-src`. The library makes no network requests unless sound is switched on: then it fetches two small sound files (`crunch.mp3`, `ice.mp3`, 86 KB) from next to the script, or from jsDelivr, so add that host to `connect-src`. `soundUrl: false` keeps it fully offline.

### React, Vue and Svelte

```js
// React
import { SnowEffect } from 'snow-and-icicles/react';
<SnowEffect preset="gentle" />          // or: useSnow({ preset: 'gentle' })

// Vue 3 (in setup)
import { useSnow } from 'snow-and-icicles/vue';
useSnow({ preset: 'gentle' });          // a ref works too, and changes apply live

// Svelte
import { snow } from 'snow-and-icicles/svelte';
<svelte:body use:snow={{ preset: 'gentle' }} />
```

There is one snow layer for the whole page: it starts when the component mounts and is removed when it unmounts.

Website builders (WordPress, Shopify, Webflow, Squarespace, Wix, Ghost, Carrd): see [docs/PLATFORMS.md](PLATFORMS.md).

## Develop

```sh
npm install            # only esbuild, for the minified files
npm run build          # dist/
npm test               # build, then check every build loads with the same API
python -m http.server  # then open /examples/basic.html (or /examples/stress.html?n=2000)
```
