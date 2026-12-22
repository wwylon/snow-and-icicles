// Type definitions for snow-and-icicles

export type SnowPreset = 'gentle' | 'powder' | 'wet' | 'blizzard' | 'drizzle' | 'rain' | 'storm' | 'sleet' | 'confetti' | 'leaves' | 'petals' | 'hearts' | 'spiders';
export type SnowGlass = 'wet' | 'frost' | 'none';
export type SnowCrystal = 'stellar' | 'fern' | 'plate' | 'sector' | 'needle' | 'clump';

export interface SnowOptions {
  /** Style preset; explicit options override it. */
  preset?: SnowPreset | null;

  // ── falling snow ──
  /** Flake count multiplier (about 1 flake per 9000 px² of viewport). Default 1. */
  density?: number;
  /** Hard cap on falling flakes. Default 450. */
  maxFlakes?: number;
  /** Flake colours. */
  colors?: string[];
  /** Shapes used for close flakes. Default: all six. */
  crystalTypes?: SnowCrystal[];
  /** Share of close flakes drawn as detailed crystals, 0–1. Default 0.45. */
  crystalChance?: number;
  /** Flake size multiplier. Default 1. */
  sizeScale?: number;
  /** Fall speed multiplier. Default 1. */
  fallSpeed?: number;
  /** Distant tiny-flake layer multiplier (0 = off). Default 1. */
  mist?: number;
  /** Drifting distant haze, 0–1 (0 = off). Default 0.5. */
  fog?: number;

  // ── wind ──
  /** Base wind in px/frame at 60 fps; positive blows right. Default 0.25. */
  wind?: number;
  /** Random gusts. Default true. */
  gusts?: boolean;
  /** Gust strength multiplier. Default 1. */
  gustStrength?: number;
  /** Gust frequency multiplier. Default 1. */
  gustFrequency?: number;

  // ── piles ──
  /** Let snow pile up on elements. Default true. */
  pile?: boolean;
  /** Elements that collect snow. */
  pileSelector?: string;
  /** also find cards, panels and list rows by how they look (default false) */
  autoPile?: boolean;
  /** Max pile height, px. Default 22. */
  maxPileHeight?: number;
  /** How readily flakes stick. Default 1. */
  pileRate?: number;
  /** Slow melting per column per frame. Default 0.00004. */
  melt?: number;
  /** Snow curls over element edges. Default true. */
  overhang?: boolean;
  /** Icicles hang from snowy elements. Default true. */
  icicles?: boolean;
  /** Snow drift along the bottom of the window. Default true. */
  ground?: boolean;
  /** Max drift height, px. Default 38. */
  groundMaxHeight?: number;
  /** On light backgrounds, give snow a soft blue-grey edge so it stays visible. Default 'auto'. */
  contrast?: 'auto' | boolean;
  /** Pile fill colour. */
  pileColor?: string;
  /** Pile shadow colour (kept for compatibility). */
  pileShadow?: string;
  /** Shadow the snow casts onto the element under it. */
  pileCastShadow?: string;
  /** Seconds of snowfall to pre-fill at start, so piles and icicles are already there. Default 0. */
  warmup?: number;

  // ── the window pane ──
  /** 'wet': flakes melt into refracting drops; 'frost': frost grows and flakes freeze on; 'none'. Default 'wet'. */
  glass?: SnowGlass;
  /** How often close flakes hit the glass (0 = never). Default 1. */
  windowSnow?: number;
  /** In 'frost' mode, frost grows in from the edges. Default true. */
  frost?: boolean;
  /** How far frost reaches in, px. Default 150. */
  frostSize?: number;
  /** Random snowballs thrown at the window per minute (0 = only on demand). Default 0. */
  windowHits?: number;

  // ── interaction ──
  /** Pointer gust, digging, snowballs, icicle breaking. Default true. */
  interactive?: boolean;
  /** Pointer gust radius, px. Default 110. */
  pointerRadius?: number;
  /** Pointer gust strength multiplier. Default 1. */
  pointerStrength?: number;
  /** Digging half-width, px. Default 16. */
  digRadius?: number;
  /** Dig lightly by just moving over a pile. Default true. */
  hoverDig?: boolean;
  /** Pack snow dug while holding the pointer into a throwable snowball. Default true. */
  snowballs?: boolean;
  /** A thrown snowball left the screen at a side edge (so it can be passed to another screen). */
  onBallExit?: ((ball: SnowBallMessage) => void) | null;
  /** A snowball hit an element or the top of a pile. */
  onBallHit?: ((hit: { x: number; y: number; el: Element | null; top: boolean; ball: unknown }) => void) | null;
  /** Double-click empty space to throw a snowball at the window. Default true. */
  dblclickThrow?: boolean;
  /** Shaking the phone (or quickly shaking the browser window) shakes the snow off everything. Default true. */
  shake?: boolean;
  /** Folder holding crunch.mp3 and ice.mp3. Default: a sounds/ folder next to the script, else jsDelivr. false = synthesized sound only. */
  soundUrl?: string | false | null;
  /** 'rain' and 'sleet' use the same engine: streaks, splashes, drips under elements, a puddle with rings. Default 'snow'. */
  weather?: 'snow' | 'rain' | 'sleet';
  /** In rain: lightning flashes (with thunder) per minute on average. Default 0. */
  lightning?: number;
  /** 'auto' (default) steps down when frames run slow: fewer flakes, simpler crystals, no fog, painted drops, then 30 fps. 'high' never steps down. */
  quality?: 'auto' | 'high';
  /** Clicking a snowy element knocks its snow off. Default true. */
  clickShake?: boolean;
  /** Only snow between these dates each year, 'MM-DD' (may wrap over New Year). Default null = always. */
  from?: string | null;
  to?: string | null;
  /** Let snow settle on elements inside web components (open shadow roots). Default true. */
  shadowDom?: boolean;
  /** Keep the snow above open <dialog>s, popovers and fullscreen elements (uses the popover API). Default true. */
  topLayer?: boolean;
  /** Snow follows the visible top edge of images with see-through parts (same-site images). Default true. */
  imageShapes?: boolean;
  /** Other things falling instead of snow (presets set this). */
  fall?: 'confetti' | 'leaves' | 'petals' | 'hearts' | 'spiders' | null;
  /** With `fall`: keep the snow falling too. Default false. */
  withSnow?: boolean;
  /** false: no snow on phones and tablets (touch screens). Default true. */
  mobile?: boolean;
  /** 'auto': what falls depends on the date (confetti at New Year, spiders at Halloween...). */
  season?: 'auto' | null;
  /** Footprints in the drift at the bottom. Default true. */
  footprints?: boolean;
  /** Double-click the drift at the bottom to build a snowman. Default true. */
  snowmen?: boolean;
  /** Roll big snowballs through the snow, stack three into a snowman, dress it with props that fall. Default true. */
  rollSnowman?: boolean;
  /** Seconds a set-down snowball (and so a rolled snowman) takes to melt away (faster in rain and sleet); 0 = never. Default 360. */
  snowmanMelt?: number;
  /** A rare golden snowflake; clicking it celebrates and fires a 'snow:found' event. true or average seconds between them. Default false. */
  goldenFlake?: boolean | number;
  /** The W key blows a gust across the page. Default false. */
  windKey?: boolean;
  /** A small "snow by wwylon.com" link next to the ❄ switch, or your own text. Default false. */
  credit?: boolean | string;
  /** Tilting the phone makes the snow slide downhill and spill off the low edge. Default true. */
  tilt?: boolean;
  /** A small ❄ button for visitors to switch the snow off (remembered). Default false. */
  toggle?: boolean | 'bottom-right' | 'bottom-left' | 'top-right' | 'top-left';

  // ── sound ──
  /** Soft synthesized sounds (start after the first click/tap/key). Default false. */
  sound?: boolean;
  /** Sound volume, 0–1. Default 0.5. */
  volume?: number;

  // ── technical ──
  /** Canvas z-index. Default 2147483000. */
  zIndex?: number;
  /** Gentler snow and no gusts under prefers-reduced-motion. Default true. */
  respectReducedMotion?: boolean;
  /** ms between element re-scans. Default 700. */
  remeasureInterval?: number;
  /** Where the canvas is attached. Default document.body. */
  container?: HTMLElement | null;
}

export interface SnowAPI {
  readonly version: string;
  /** Is today inside the 'MM-DD' date range? */
  inSeason(from?: string | null, to?: string | null, now?: Date): boolean;
  readonly presets: Record<SnowPreset, SnowOptions>;
  readonly defaults: Required<Omit<SnowOptions, 'preset' | 'container'>> & Pick<SnowOptions, 'preset' | 'container'>;
  /** Start (or restart with new options). */
  start(options?: SnowOptions): SnowAPI;
  /** Change options live, keeping the snow already on the page. */
  set(options: SnowOptions): SnowAPI;
  /** Pause the animation; snow stays on screen. */
  stop(): SnowAPI;
  /** Resume after stop(). */
  resume(): SnowAPI;
  /** Remove everything: canvases, listeners, sounds. */
  destroy(): SnowAPI;
  /** Trigger a gust; direction -1 = left, 1 = right. */
  gust(strength?: number, direction?: -1 | 1): SnowAPI;
  /** Throw a snowball at the window, hitting at (x, y) in viewport px (random if omitted). */
  hitWindow(x?: number, y?: number): SnowAPI;
  /** A snowball arriving from another screen at an edge. */
  receiveBall(ball: SnowBallMessage): SnowAPI;
  /** A lightning flash, then thunder. dist 0 = overhead … 1 = far away. */
  lightning(dist?: number): SnowAPI;
  /** A burst of confetti from a point on the screen. */
  burst(x: number, y: number, n?: number): SnowAPI;
  /** Which preset `season: 'auto'` picks for a date (or null). */
  seasonPreset(date?: Date): SnowPreset | null;
  /** Shake the snow off everything, as if the phone was shaken. power ~0.5–2; dir -1 left, 1 right. */
  shake(power?: number, dir?: -1 | 1): SnowAPI;
  /** Turn sound on or off without restarting. */
  sound(on: boolean, volume?: number): SnowAPI;
  /** Set sound volume, 0–1. */
  volume(v: number): SnowAPI;
  /** Start from a <script data-snow …> tag's attributes. */
  autostart(scriptEl?: HTMLScriptElement): void;
  readonly running: boolean;
}

declare const Snow: SnowAPI;
export { Snow };
export default Snow;

/** A snowball crossing between screens: heights and speeds are fractions of the screen. */
export interface SnowBallMessage {
  edge: 'left' | 'right';
  y: number;
  vx: number;
  vy: number;
  amt?: number;
  id?: string;
  hops?: number;
  from?: string;
}
