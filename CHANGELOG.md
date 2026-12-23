# Changelog

## [0.6.8] - 2026-12-23

### Added
- Ten more languages: German, Polish, French, Spanish, Brazilian Portuguese, Czech, Swedish, Norwegian, Danish and Finnish. The ❄ button speaks the page's language; the browser extension, the WordPress settings and the Shopify settings follow the browser's or the admin's language.

## [0.6.7] - 2026-12-22

### Added
- `autoPile`: finds cards, panels and list rows by how they look and lets snow settle on them, instead of on every small button. Off by default; the browser extension turns it on.

## [0.6.6] - 2026-12-19

### Fixed
- Snowman props are easier to grab (wider reach) and lie in the snow for 90 s instead of 45 s.
- Lumps breaking off a melting ball no longer heap up under it and lift the snowman into the air.

## [0.6.5] - 2026-12-19

- Big snowballs can be thrown too: flick and let go and they fly, slower and shorter than small ones, roll a little when they land, and break apart if they come down from high up. Let go gently and they are set down as before
- As a snowman's head melts its carrot droops, then drops out into the snow

## [0.6.4] - 2026-12-19

- Snowmen crumble as they melt instead of shrinking: lumps break off and fall into the snow, the balls sag, and in the end each one slumps into a heap
- A snowball that falls from high up (dropped from the top of the page, or the top of a snowman whose base melted) breaks into a few smaller balls when it hits the snow; pick one up and roll it to start a new snowman
- Strong wind blows the snowman's hat off

## [0.6.3] - 2026-12-19

- Snowmen melt 4–6 times faster in rain and about twice as fast in sleet

## [0.6.2] - 2026-12-19

## [0.6.2] - 2026-12-19

- Rolled snowmen melt slowly (about 6 minutes, `snowmanMelt`), leaving a puddle; when a ball melts away the snowman's things fall off

## [0.6.1] - 2026-12-18

- Nicer snowman: shaded, slightly lumpy snowballs with packing marks and sparkles; a top hat with holly, a curved carrot, coal eyes and buttons, forked snowy twig arms and a striped scarf with fringe. Props tumble as they fall and sit a little crooked when put on

## [0.6.0] - 2026-12-18

- Snowballs between screens: `onBallExit` reports a thrown snowball leaving at the left or right edge (height and speed as fractions of the screen), `Snow.receiveBall(ball)` throws one in at an edge, `onBallHit` reports what a snowball hit. Nothing networked in the library
- Spider webs: before the sticky spiral the spider swings back and forth across the lower radii a few times, so the part below the hub gets extra part-loops, as in real orb webs
- Build your own snowman: hold a snowball and roll it through the snow and it grows; let go to set it down, stack three (smaller on top) and it becomes a snowman. Then a hat, a carrot, eyes, buttons, stick arms and a scarf fall from the sky one by one: drag them onto it. Balls and props lying on an element move with it. `rollSnowman: false` turns it off
- A 10 s demo video (`docs/assets/demo.webm`) next to the GIF

## [0.5.1] - 2026-12-18

- Spiders are smaller and more real: eight jointed legs in the alternating gait, they crawl over the page in short dashes and run from the pointer. Some spin an orb web the way orb weavers do (a bridge thread on the wind, the Y, frame, radii, a temporary spiral out from the hub, then the sticky spiral from the outside in), across a gap between two elements or in a top corner of the window, and wait in the hub head down. Webs and hanging threads move in the wind; a fast swipe tears a web; webs tear when their elements move apart. When the weather changes they walk off and the webs fade (before, hanging spiders stayed on the page)
- Fixed: a lightning flash that started in snow (the button, Snow.lightning()) or just before the weather changed stayed on the screen instead of fading
- Spider webs: shaped like real orbs, each one different: an uneven frame of 4-7 threads held by anchor threads (some split in a Y) to the surfaces around it, never across another element, the hub above the middle, 12-28 radii, uneven spiral spacing with small gaps; built at a steady walking pace; a fast pointer breaks only the threads it passes through, the broken ends hang and swing in the wind, and the spider runs, comes back and mends the holes; webs and walking spiders move with the page when it scrolls. Spiders are pale over dark backgrounds and dark over light ones
- Spiders, leaves, petals and hearts melt the snow already lying on the page
- Wix embedded script loads the script from the GitHub copy on jsDelivr (like every other snippet)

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
