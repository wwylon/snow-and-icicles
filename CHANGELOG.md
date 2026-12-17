# Changelog

## [Unreleased]

## [0.5.0] - 2026-12-17

- More things fall: `preset: 'confetti'` (a click bursts confetti; `Snow.burst(x, y)`), `'leaves'`, `'petals'`, `'hearts'`, and `'spiders'` that drop on threads from elements and climb away from the pointer. They land on elements and ride along with them
- `mobile: false`; dates also as `1201`. Shopify theme app extension and Wix app files in `integrations/`
- `season: 'auto'`: confetti on New Year's Eve and Day, snow in winter, hearts for Valentine's, petals in spring, leaves in autumn, spiders in Halloween week, nothing in summer
- Fun: footprints in the drift at the bottom, double-click the drift to build a snowman, write in the frost (narrower wipe in frost mode), a rare golden snowflake (`goldenFlake`, fires `snow:found`), the W key blows a gust (`windKey`)

- Sticky score: `npm run test:sticky` checks 30 common page patterns in headless Chrome that every bit of snow sits on its element (100% of 46,679 snow columns)
- Moving elements: once something moves by itself, it is followed every frame until it stops (an animated card went from 67% to 100% well-placed snow)
- Carousels and scrolling panels: snow and icicles are cut at the container's sides, even while sliding

- Landing page: a "❄ Let it snow" bookmarklet to try the snow on any website in one click (needs the npm package published; sites with strict security settings get a message pointing to the extension)
- Fix: an idle phone running at 30 fps no longer lowers its own quality

- Snow lands on headings (`h1`, `h2`): on the letters of the first line, only as wide as the text, no icicles through them
- Images with see-through parts (logos, PNG/SVG/WebP from the same site): snow follows their visible top edge and slides off steep parts. `imageShapes: false` turns it off

- Snow rides along with elements that move by themselves (carousels, opening panels, animations)
- Phones: 30 frames a second after 30 s without touches or scrolling, to save battery
- `credit` option: a small "snow by wwylon.com" link next to the ❄ switch, off by default
- WordPress plugin (`wordpress/snow-and-icicles`): weather, season dates, ❄ switch, phones, sound
- Fix: the ❄ switch now also hides the snow piles (page layer)

- Phones: snow on buttons and cards no longer trails behind them while scrolling (piles and icicles now sit on a layer that scrolls with the page; snow on fixed and sticky elements stays put)
- Phones: the address bar sliding in and out no longer resizes and stretches the snow layers
- iPhone: motion access for tilt and shake is asked on the first tap anywhere, and asked again if that fails

- Tilt the phone (`tilt`): snow slides downhill along buttons and cards and spills off the low edge; icicles lean, falling snow and drops on the glass follow gravity

## [0.4.0] - 2026-12-13

- Lite build `dist/snow.lite.min.js` (`snow-and-icicles/lite`): no rain, no sound, about 24 KB gzipped (full: 28 KB)
- Busy pages: page reads (hit tests, colours) happen together at the start of each frame within ~1 ms, and the light-page check pauses while scrolling. GitHub median frame: 5.1 ms → 1.9 ms while scrolling
- Copy-paste guide for website builders: docs/PLATFORMS.md, and on the landing page

## [0.3.0] - 2026-12-13

- Snow stays in front of modal dialogs, popovers and fullscreen elements (`topLayer`), and piles on their buttons; snow behind a modal's backdrop is hidden
- Web components: snow settles inside open shadow roots, and clicks and hit tests reach inside them (`shadowDom`)

- Clicking a snowy element knocks its snow off (`clickShake`)
- Date range: `from` / `to` ('MM-DD'), so the script can stay on a site all year
- React (`useSnow`, `SnowEffect`), Vue (`useSnow`) and Svelte (`use:snow`) helpers: `snow-and-icicles/react`, `/vue`, `/svelte`

## [0.2.1] - 2026-12-13

- Faster:
  - automatic quality (`quality: 'auto'`) for slow devices;
  - piles are redrawn only when their shape changes (about 92% fewer redraws);
  - crystals are placed with one transform;
  - dark pages skip the light-page check per flake;
  - icicle and glint loops visit only the columns that can have them;
  - phones get at most 15 live drop lenses, and extra drops are painted instead.

## [0.2.0] - 2026-12-13

- Rain mode:
  - `weather: 'rain' | 'sleet'`, presets `drizzle`, `rain`, `storm` and `sleet`;
  - rain streaks and splashes, wet elements with drips underneath, a puddle with rings, drops on the glass;
  - lightning and thunder (`lightning`, `Snow.lightning()`), and rain sound;
  - rain melts lying snow and icicles.

## [0.1.1] - 2026-12-13

- Recorded snow crunch and icy rustle (two CC0 clips, 86 KB total, loaded only when sound is on; `soundUrl`). Wind, thud and icicle tinkle stay synthesized.
- Shake the phone or the browser window to shake the snow off (`shake`, `Snow.shake()`)
- Optional ❄ on/off switch for visitors (`toggle`)
- No snow on page-layout tables or on elements smaller than 24×12 px
- Blizzard snow also enters from the upwind side
- Pile ends round off at element edges

## [0.1.0] - 2026-12-13

First public release.

- Falling snow with depth, six crystal shapes, mist and distant fog
- Snow piles up on page elements, follows rounded corners, curls over the edges and casts a shadow
- Icicles grow under snowy elements; click or swipe to break them
- Wind gusts, turbulence and a pointer gust; dig with the pointer, pack and throw snowballs that stick to page elements
- The screen as a window: wet glass with refracting, merging drops and trails, or frozen glass you can wipe
- Snowballs thrown at the window from outside
- Soft synthesized sounds (off by default)
- Presets `gentle`, `powder`, `wet`, `blizzard`; `Snow.set()` changes options live
- Visible on light pages (`contrast: 'auto'`), `warmup` pre-fill, touch support
- Builds: ESM, UMD, minified, TypeScript types; Chrome extension (MV3)
