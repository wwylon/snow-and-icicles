(function (root, factory) {
  var currentScript = typeof document !== 'undefined' ? document.currentScript : null;
  var Snow = factory();
  if (typeof define === 'function' && define.amd) define([], function () { return Snow; });
  else if (typeof module === 'object' && module.exports) { module.exports = Snow; module.exports.default = Snow; }
  else root.Snow = Snow;
  if (currentScript && currentScript.hasAttribute('data-snow')) Snow.autostart(currentScript);
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';
/*!
 * Snow and Icicles — realistic falling snow that piles up on page elements and gets blown around by wind gusts.
 * MIT License. Zero dependencies.
 */

const DEFAULTS = {
  density: 1,            // multiplier for flake count (1 ≈ 1 flake per 9000 px² of viewport)
  maxFlakes: 450,        // hard cap on simultaneously active flakes
  wind: 0.25,            // base wind (px/frame at 60fps, positive = right)
  gusts: true,           // enable irregular gusts
  gustStrength: 1,       // gust strength multiplier
  gustFrequency: 1,      // gusts per ~10s multiplier
  pile: true,            // let flakes accumulate on elements
  pileSelector: 'button, .btn, table, img, input, textarea, select, .card, h1, h2, [data-snow-pile]',
  autoPile: false,       // also find cards, panels and list rows by how they look (a border, a background, a dividing line);
                         // small controls, and controls inside those cards, then stay bare
  maxPileHeight: 22,     // px
  overhang: true,         // snow curls over the side edges of elements
  icicles: true,          // small icicles slowly form under deep piles
  ground: true,           // snow drift builds up along the bottom of the window
  groundMaxHeight: 38,    // px
  pileRate: 1,           // how readily flakes stick
  melt: 0.00004,         // pile height lost per column per frame (very slow)
  colors: ['#ffffff', '#f4f8ff', '#e8f1ff'],
  pileColor: '#ffffff',
  contrast: 'auto',      // on light backgrounds, give snow a soft blue-grey edge so it stays visible: 'auto' | true | false
  pileShadow: 'rgba(120,150,190,0.35)',
  pileCastShadow: 'rgba(20,40,70,0.22)', // shadow the snow casts on the element below it
  preset: null,           // 'gentle' | 'powder' | 'wet' | 'blizzard' (explicit options override it)
  crystalTypes: ['stellar', 'fern', 'plate', 'sector', 'needle', 'clump'],// shapes used for close flakes
  crystalChance: 0.45,    // share of close flakes drawn as detailed crystals
  sizeScale: 1,           // flake size multiplier
  fallSpeed: 1,           // fall speed multiplier
  warmup: 0,              // seconds of snowfall to fast-forward at start, so piles and icicles are already there
  zIndex: 2147483000,
  respectReducedMotion: true,
  remeasureInterval: 700, // ms between full element re-scans
  container: null,        // defaults to document.body
  interactive: true,      // pointer makes a small local gust and can dig into piles
  pointerRadius: 110,     // px of influence around the pointer for the gust
  pointerStrength: 1,     // gust strength multiplier
  digRadius: 16,          // px half-width of the digging tool
  hoverDig: true,         // also dig by simply moving over a pile (drag always digs, harder)
  mist: 1,                // distant layer of tiny, slow flakes for depth (0 = off)
  fog: 0.5,               // drifting haze in the distance, 0..1 (0 = off)
  sound: false,           // soft synthesized sounds: wind, crunch, thuds, icicle tinkles (starts after the first click/tap/key)
  volume: 0.5,            // 0..1
  glass: 'wet',           // the screen as a window pane: 'wet' (flakes melt into running droplets),
                          // 'frost' (frost creeps in from the edges, flakes freeze on) or 'none'
  windowSnow: 1,          // how often close flakes hit the glass and stick (0 = never)
  frost: true,            // in 'frost' mode: let frost grow from the edges
  frostSize: 150,         // px, how far frost reaches in from the edges
  windowHits: 0,          // snowballs thrown at the window from outside, per minute on average (0 = only on demand)
  dblclickThrow: true,    // double-click/tap empty space to throw a snowball at the window there
  snowballs: true,        // snow dug while holding the pointer down forms a snowball; release to throw it
  onBallExit: null,       // function(ball): a thrown snowball left the screen at the left or right edge, see Snow.receiveBall
  onBallHit: null,        // function({ x, y, el, ball }): a snowball hit an element (el) or the top of a pile
  soundUrl: null,         // folder with crunch.mp3 and ice.mp3 (default: next to the script, else jsDelivr); false = synthesized only
  toggle: false,          // show a small ❄ button so visitors can switch the snow off (remembered): true | 'bottom-left' | 'top-right' | 'top-left'
  mobile: true,           // false: no snow on phones and tablets
  season: null,           // 'auto': confetti at New Year, snow in winter, spiders at Halloween, leaves in autumn, hearts, petals
  weather: 'snow',        // 'snow' | 'rain' | 'sleet' (rain and snow mixed)
  footprints: true,       // the pointer walking over the drift at the bottom leaves footprints
  snowmen: true,          // double-click the drift at the bottom to build a snowman there
  snowmanMelt: 360,       // seconds a set-down ball takes to melt away (0 = never)
  rollSnowman: true,      // hold a snowball and roll it through the snow to grow it, let go to set it down, stack three
                          // into a snowman; a hat, a carrot, eyes, buttons, arms and a scarf fall to dress it
  goldenFlake: false,     // now and then a golden snowflake falls; clicking it celebrates (and fires 'snow:found'). Or seconds between them
  windKey: false,         // the W key blows a gust across the page
  withSnow: false,        // with `fall`: keep the snow falling too
  fall: null,             // other things falling: 'confetti' | 'leaves' | 'petals' | 'hearts' | 'spiders'
  lightning: 0,           // in rain: lightning flashes (with thunder) per minute on average
  quality: 'auto',        // 'auto' steps down (fewer flakes, simpler crystals, no fog, painted drops, 30 fps) when frames run slow; 'high' never does
  clickShake: true,       // clicking a snowy button or card knocks its snow off
  from: null,             // only snow between these dates each year, 'MM-DD' (e.g. '12-01' to '01-06'); null = always
  to: null,
  shadowDom: true,        // also let snow settle on elements inside web components (open shadow roots)
  topLayer: true,         // keep the snow above open <dialog>s, popovers and fullscreen elements
  imageShapes: true,       // snow follows the visible top edge of see-through images (logos)
  credit: false,           // a small "snow by wwylon.com" link next to the ❄ switch (or your own text)
  tilt: true,             // tilting the phone makes the snow slide downhill and spill off the low edge
  shake: true             // shaking the phone (or quickly shaking the browser window) shakes the snow off everything
};

const TAU = Math.PI * 2;
const COL = 3; // px per pile column

function rand(a, b) { return a + Math.random() * (b - a); }
function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }

/* ---------- flake sprites (pre-rendered for speed) ---------- */
function makeSprite(color, blur, star) {
  const s = 64;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const g = c.getContext('2d');
  const r = s / 2;
  if (star) {
    // small dendritic crystal for the large, close flakes
    g.translate(r, r);
    g.strokeStyle = color;
    g.lineCap = 'round';
    g.lineWidth = 2.4;
    g.globalAlpha = 0.9;
    for (let i = 0; i < 6; i++) {
      g.rotate(TAU / 6);
      g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -r * 0.82); g.stroke();
      g.beginPath(); g.moveTo(0, -r * 0.45); g.lineTo(-r * 0.2, -r * 0.62);
      g.moveTo(0, -r * 0.45); g.lineTo(r * 0.2, -r * 0.62); g.stroke();
    }
    const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.35);
    gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(255,255,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.35, 0, TAU); g.fill();
    return c;
  }
  const inner = clamp(0.55 - blur * 0.45, 0.05, 0.55);
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, color);
  gr.addColorStop(inner, color);
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr;
  g.beginPath(); g.arc(r, r, r, 0, TAU); g.fill();
  return c;
}

/* ---------- crystal variants for close flakes ---------- */
const CRYSTALS = ['stellar', 'fern', 'plate', 'sector', 'needle', 'clump'];

function makeCrystal(color, type) {
  const S = 64, r = S / 2;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  g.translate(r, r);
  g.strokeStyle = g.fillStyle = color;
  g.lineCap = g.lineJoin = 'round';
  const arm = (fn) => { for (let i = 0; i < 6; i++) { g.rotate(TAU / 6); fn(); } };
  const line = (x1, y1, x2, y2) => { g.beginPath(); g.moveTo(x1, y1); g.lineTo(x2, y2); g.stroke(); };
  const hex = (rad) => { g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * TAU / 6; g.lineTo(Math.cos(a) * rad, Math.sin(a) * rad); } g.closePath(); };
  g.globalAlpha = 0.92;
  if (type === 'stellar') {
    g.lineWidth = 2.4;
    arm(() => { line(0, 0, 0, -r * 0.82); line(0, -r * 0.45, -r * 0.2, -r * 0.62); line(0, -r * 0.45, r * 0.2, -r * 0.62); });
  } else if (type === 'fern') {
    // fern-like dendrite: many side branches that get shorter toward the tip
    g.lineWidth = 1.7;
    arm(() => {
      line(0, 0, 0, -r * 0.9);
      for (let k = 1; k <= 4; k++) {
        const y = -r * (0.18 + k * 0.16), l = r * 0.26 * (1 - k * 0.17);
        line(0, y, -l, y - l * 0.75); line(0, y, l, y - l * 0.75);
      }
    });
  } else if (type === 'plate') {
    // hexagonal plate with ridges
    g.globalAlpha = 0.55; hex(r * 0.62); g.fill();
    g.globalAlpha = 0.95; g.lineWidth = 1.6; hex(r * 0.62); g.stroke();
    g.lineWidth = 1; hex(r * 0.36); g.stroke();
    arm(() => line(0, -r * 0.36 * 0.87, 0, -r * 0.62 * 0.87));
  } else if (type === 'sector') {
    // sectored plate: broad arms ending in small plates
    g.lineWidth = 1.4;
    arm(() => {
      g.globalAlpha = 0.5;
      g.beginPath(); g.moveTo(0, 0); g.lineTo(-r * 0.16, -r * 0.55); g.lineTo(0, -r * 0.8); g.lineTo(r * 0.16, -r * 0.55); g.closePath(); g.fill();
      g.globalAlpha = 0.95; g.stroke(); line(0, 0, 0, -r * 0.8);
    });
  } else if (type === 'needle') {
    // column / needle crystal
    g.rotate(0.4);
    g.globalAlpha = 0.6; g.fillRect(-r * 0.09, -r * 0.8, r * 0.18, r * 1.6);
    g.globalAlpha = 0.95; g.lineWidth = 1.2; g.strokeRect(-r * 0.09, -r * 0.8, r * 0.18, r * 1.6);
  } else {
    // clump: several crystals stuck together (wet snow aggregate)
    for (let k = 0; k < 7; k++) {
      const a = Math.random() * TAU, d = Math.random() * r * 0.42, rad = r * rand(0.18, 0.34);
      const gr = g.createRadialGradient(Math.cos(a) * d, Math.sin(a) * d, 0, Math.cos(a) * d, Math.sin(a) * d, rad);
      gr.addColorStop(0, color); gr.addColorStop(0.6, color); gr.addColorStop(1, 'rgba(255,255,255,0)');
      g.globalAlpha = 0.85; g.fillStyle = gr;
      g.beginPath(); g.arc(Math.cos(a) * d, Math.sin(a) * d, rad, 0, TAU); g.fill();
    }
    return c;
  }
  // glowing core shared by the crystal types
  const gr = g.createRadialGradient(0, 0, 0, 0, 0, r * 0.3);
  gr.addColorStop(0, color); gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.globalAlpha = 0.9; g.fillStyle = gr; g.beginPath(); g.arc(0, 0, r * 0.3, 0, TAU); g.fill();
  return c;
}

/* ---------- frost texture (tiles seamlessly as a pattern) ---------- */
function makeFrostTile(size) {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const g = c.getContext('2d');
  g.fillStyle = 'rgba(228,240,255,0.42)';
  g.fillRect(0, 0, size, size);
  // fine grain of rime
  for (let k = 0; k < size * size / 18; k++) {
    g.fillStyle = 'rgba(255,255,255,' + rand(0.15, 0.5).toFixed(2) + ')';
    g.fillRect(Math.random() * size, Math.random() * size, rand(0.6, 1.4), rand(0.6, 1.4));
  }
  g.lineCap = 'round';
  // feathery ice-fern strokes, drawn 3x3 times shifted so the tile wraps without seams
  const strokes = [];
  for (let k = 0; k < 70; k++) {
    const x = Math.random() * size, y = Math.random() * size, a = Math.random() * TAU, L = rand(6, 30);
    strokes.push([x, y, a, L, rand(0.25, 0.6)]);
  }
  for (let ox = -size; ox <= size; ox += size) for (let oy = -size; oy <= size; oy += size) {
    for (const [x, y, a, L, al] of strokes) {
      g.strokeStyle = 'rgba(255,255,255,' + al + ')';
      g.lineWidth = 0.8;
      const ex = x + ox + Math.cos(a) * L, ey = y + oy + Math.sin(a) * L;
      g.beginPath(); g.moveTo(x + ox, y + oy); g.lineTo(ex, ey); g.stroke();
      for (let b = 1; b <= 3; b++) {
        const t = b / 4, bx = x + ox + Math.cos(a) * L * t, by = y + oy + Math.sin(a) * L * t, bl = L * 0.3 * (1 - t);
        g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.7) * bl, by + Math.sin(a + 0.7) * bl);
        g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.7) * bl, by + Math.sin(a - 0.7) * bl); g.stroke();
      }
    }
  }
  return c;
}
const FROST_CELL = 10;
const BUCKET = 96; // px width of the landing-check strips

/* ---------- soft sounds, synthesized with Web Audio (no files) ----------
   One shared audio context for the page. Browsers only allow audio after a user gesture,
   so it is created on the first click / tap / key press after sound is enabled. */
// lite-cut:start sound
// where the recorded sounds live: next to this script (…/sounds/), else the npm copy on jsDelivr
const SCRIPT_SRC = typeof document !== 'undefined' && document.currentScript && document.currentScript.src;
const SOUND_BASE = SCRIPT_SRC ? SCRIPT_SRC.replace(/[^/]*$/, '') + 'sounds/'
  : 'https://cdn.jsdelivr.net/npm/snow-and-icicles@0.6.8/dist/sounds/'; // the build pins the version

const Sound = {
  base: null, samples: {}, iceGain: null,
  ctx: null, master: null, noise: null, windGain: null, windBP: null, on: false, vol: 0.5, last: {},
  _waiting: false,
  enable(on, vol) {
    this.on = !!on;
    if (vol != null) this.vol = clamp(+vol, 0, 1);
    if (!this.on) { this._fadeWind(0); return; }
    if (this.ctx) { this.ctx.resume(); if (this.master) this.master.gain.setTargetAtTime(this.vol, this.ctx.currentTime, 0.1); if (this.outBus) this.outBus.gain.setTargetAtTime(this.vol, this.ctx.currentTime, 0.1); return; }
    if (this._waiting || typeof window === 'undefined') return;
    // already inside a click/tap (e.g. a 'sound on' button): start right away
    if (typeof navigator !== 'undefined' && navigator.userActivation && navigator.userActivation.isActive) { this._init(); return; }
    this._waiting = true;
    const unlock = () => {
      window.removeEventListener('pointerdown', unlock, true);
      window.removeEventListener('keydown', unlock, true);
      this._waiting = false;
      if (this.on) this._init();
    };
    window.addEventListener('pointerdown', unlock, true);
    window.addEventListener('keydown', unlock, true);
  },
  _init() {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC || this.ctx) return;
    const ctx = this.ctx = new AC();
    this.master = ctx.createGain();
    this.master.gain.value = this.vol;
    // everything is heard as if through snow and a closed window: soft low-pass + a short, dark room tail
    const muffle = ctx.createBiquadFilter();
    muffle.type = 'lowpass'; muffle.frequency.value = 900; muffle.Q.value = 0.4;
    this.master.connect(muffle);
    muffle.connect(ctx.destination);
    const irLen = (ctx.sampleRate * 1.4) | 0, ir = ctx.createBuffer(2, irLen, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch);
      let lp = 0;
      for (let i = 0; i < irLen; i++) { lp += (Math.random() * 2 - 1 - lp) * 0.08; d[i] = lp * Math.pow(1 - i / irLen, 3); }
    }
    const verb = ctx.createConvolver(); verb.buffer = ir;
    const wet = ctx.createGain(); wet.gain.value = 0.35;
    muffle.connect(verb); verb.connect(wet); wet.connect(ctx.destination);
    // 2 s of white noise, reused by every sound
    const len = ctx.sampleRate * 2, buf = ctx.createBuffer(1, len, ctx.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    // wind bed: looping noise -> band-pass -> low-pass -> gain
    const src = ctx.createBufferSource(); src.buffer = buf; src.loop = true;
    const bp = this.windBP = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 200; bp.Q.value = 0.6;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 550;
    const g = this.windGain = ctx.createGain(); g.gain.value = 0;
    src.connect(bp); bp.connect(lp); lp.connect(g); g.connect(this.master);
    src.start();
    // outside sounds (rain) skip the heavy window muffle: a lighter low-pass straight to the speakers
    const out = this.outBus = ctx.createGain(); out.gain.value = this.vol;
    const olp = ctx.createBiquadFilter(); olp.type = 'lowpass'; olp.frequency.value = 3200;
    out.connect(olp); olp.connect(ctx.destination); olp.connect(verb);
    this._loadSamples();
  },
  // steady rain: two bands of looping noise; level follows how hard it rains
  rain(level) {
    if (!this.ready()) return;
    const ctx = this.ctx, now = ctx.currentTime;
    if (!this.rainGain) {
      if (level <= 0) return;
      const g = this.rainGain = ctx.createGain(); g.gain.value = 0;
      for (const [f, q, v] of [[700, 0.5, 0.6], [2400, 0.7, 0.35]]) {
        const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true; src.playbackRate.value = rand(0.9, 1.1);
        const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = f; bp.Q.value = q;
        const gv = ctx.createGain(); gv.gain.value = v;
        src.connect(bp); bp.connect(gv); gv.connect(g); src.start(now, Math.random());
      }
      g.connect(this.outBus);
    }
    this.rainGain.gain.setTargetAtTime(Math.min(0.5, level * 0.22), now, 0.8);
  },
  // a drop on something close: a tiny tick
  patter(z) {
    if (!this.ready() || !this._throttle('patter', 45) || Math.random() > 0.5) return;
    const ctx = this.ctx, now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noise;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = rand(1800, 4200); f.Q.value = 2.5;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(0.05 + z * 0.08, now + 0.003); g.gain.exponentialRampToValueAtTime(0.0005, now + 0.04);
    src.connect(f); f.connect(g); g.connect(this.outBus);
    src.start(now, Math.random() * 1.5, 0.06);
  },
  // thunder: a crack (when close) and a long, rolling rumble
  thunder(near) {
    if (!this.ready()) return;
    const ctx = this.ctx, now = ctx.currentTime, dur = 3 + (1 - near) * 3;
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.loop = true; src.playbackRate.value = 0.35;
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.setValueAtTime(260 + near * 500, now); lp.frequency.exponentialRampToValueAtTime(70, now + dur);
    const g = ctx.createGain(), peak = 0.25 + near * 0.55;
    g.gain.setValueAtTime(0, now); g.gain.linearRampToValueAtTime(peak, now + 0.08 + (1 - near) * 0.5);
    // the roll: a few swells as the sound comes back from far clouds
    for (let k = 1; k < 4; k++) g.gain.linearRampToValueAtTime(peak * rand(0.35, 0.9), now + dur * k / 4);
    g.gain.linearRampToValueAtTime(0.0001, now + dur);
    src.connect(lp); lp.connect(g); g.connect(this.master);
    src.start(now, Math.random()); src.stop(now + dur + 0.1);
  },
  // two short CC0 recordings (see NOTICE.md): snow crunch grains and an icy rustle under the wind.
  // Loaded only once sound is on; until then, or if they can't load, everything stays synthesized.
  _loadSamples() {
    const base = this.base === false ? null : (this.base || SOUND_BASE);
    if (!base || typeof fetch !== 'function') return;
    for (const name of ['crunch', 'ice']) {
      fetch(base + name + '.mp3')
        .then(r => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
        .then(b => new Promise((ok, no) => this.ctx.decodeAudioData(b, ok, no)))
        .then(buf => { this.samples[name] = buf; if (name === 'ice') this._iceBed(buf); })
        .catch(() => { /* stay synthesized */ });
    }
  },
  _iceBed(buf) {
    const ctx = this.ctx, src = ctx.createBufferSource();
    src.buffer = buf; src.loop = true; src.loopStart = 0.05; src.loopEnd = buf.duration - 0.05;
    const g = this.iceGain = ctx.createGain(); g.gain.value = 0;
    src.connect(g); g.connect(this.master); src.start();
  },
  // a short slice of a recording, with a soft fade in and out
  _grain(buf, dur, gain, rate) {
    const ctx = this.ctx, now = ctx.currentTime, src = ctx.createBufferSource();
    src.buffer = buf; src.playbackRate.value = rate;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.012);
    g.gain.setTargetAtTime(0, now + dur * 0.6, dur * 0.2);
    src.connect(g); g.connect(this.master);
    src.start(now, Math.random() * Math.max(0, buf.duration - dur * rate - 0.05), dur * rate + 0.05);
  },
  ready() { return this.on && this.ctx && this.ctx.state === 'running'; },
  setVolume(v) {
    this.vol = clamp(+v, 0, 1);
    if (this.master) this.master.gain.setTargetAtTime(this.vol, this.ctx.currentTime, 0.1);
    if (this.outBus) this.outBus.gain.setTargetAtTime(this.vol, this.ctx.currentTime, 0.1);
  },
  wind(w, t) {
    if (!this.ready()) return;
    const a = Math.abs(w), now = this.ctx.currentTime;
    // soft constant breeze, swelling with gusts; a slow wobble keeps it alive
    this.windGain.gain.setTargetAtTime(0.04 + Math.min(0.2, a * 0.045), now, 0.6);
    this.windBP.frequency.setTargetAtTime(150 + a * 45 + Math.sin(t * 0.7) * 25, now, 0.8);
    if (this.iceGain) this.iceGain.gain.setTargetAtTime(this.raining === 'rain' ? 0 : 0.05 + Math.min(0.25, a * 0.06), now, 0.8);
    if (this.raining || this.rainGain) this.rain(this.raining ? this.rainLevel : 0);
  },
  _fadeWind(v) {
    if (this.windGain) this.windGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3);
    if (this.iceGain) this.iceGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3);
    if (this.rainGain) this.rainGain.gain.setTargetAtTime(v, this.ctx.currentTime, 0.3);
  },
  _throttle(key, ms) {
    const n = performance.now();
    if (this.last[key] && n - this.last[key] < ms) return false;
    this.last[key] = n; return true;
  },
  _burst(type, freq, q, dur, gain) {
    const ctx = this.ctx, now = ctx.currentTime;
    const src = ctx.createBufferSource(); src.buffer = this.noise; src.playbackRate.value = rand(0.8, 1.2);
    const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q;
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, now);
    g.gain.linearRampToValueAtTime(gain, now + 0.018); // soft attack, no clicks
    g.gain.exponentialRampToValueAtTime(0.0005, now + dur);
    src.connect(f); f.connect(g); g.connect(this.master);
    src.start(now, Math.random() * 1.5, dur + 0.05);
  },
  crunch(k) {
    if (!this.ready() || !this._throttle('crunch', 55)) return;
    if (this.samples.crunch) { this._grain(this.samples.crunch, rand(0.1, 0.2), Math.min(0.9, 0.3 + k * 0.25), rand(0.9, 1.2)); return; }
    // packed snow squeaks: a short, bright, slightly resonant noise burst
    this._burst('bandpass', rand(500, 1100), rand(0.7, 1.2), rand(0.08, 0.14), Math.min(0.14, 0.04 + k * 0.035));
  },
  thud(size) {
    if (!this.ready() || !this._throttle('thud', 40)) return;
    const ctx = this.ctx, now = ctx.currentTime, s = clamp(size / 13, 0.2, 1);
    if (this.samples.crunch) this._grain(this.samples.crunch, 0.18, 0.4 + s * 0.5, rand(0.6, 0.75)); // the snow squashing
    this._burst('lowpass', 220 + s * 160, 0.5, 0.28, 0.14 + s * 0.12);
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(95 - s * 30, now); o.frequency.exponentialRampToValueAtTime(45, now + 0.18);
    g.gain.setValueAtTime(0.18 * s, now); g.gain.exponentialRampToValueAtTime(0.0005, now + 0.16);
    o.connect(g); g.connect(this.master); o.start(now); o.stop(now + 0.18);
  },
  puff(size) {
    if (!this.ready() || !this._throttle('puff', 70)) return;
    this._burst('lowpass', 300 + rand(0, 200), 0.5, 0.16, Math.min(0.1, 0.025 + size * 0.014));
  },
  tinkle() {
    if (!this.ready() || !this._throttle('tinkle', 60)) return;
    const ctx = this.ctx, now = ctx.currentTime, n = 3 + ((Math.random() * 3) | 0);
    for (let i = 0; i < n; i++) {
      const t = now + i * rand(0.02, 0.06), o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = rand(900, 2200);
      g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(rand(0.02, 0.04), t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0003, t + rand(0.15, 0.45));
      o.connect(g); g.connect(this.master); o.start(t); o.stop(t + 0.5);
    }
    this._burst('bandpass', 1400, 0.8, 0.05, 0.03); // the soft crack
  }
};
// lite-cut:end

function makeFogSprite() {
  const S = 256, c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d');
  // a soft, lumpy cloud made of overlapping blurred blobs
  for (let k = 0; k < 9; k++) {
    const x = S / 2 + rand(-60, 60), y = S / 2 + rand(-30, 30), r = rand(50, 100);
    const gr = g.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, 'rgba(220,232,248,0.16)');
    gr.addColorStop(1, 'rgba(220,232,248,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill();
  }
  return c;
}
let icicleSprite = null;
function ICICLE() {
  if (icicleSprite) return icicleSprite;
  const W = 16, H = 64, c = document.createElement('canvas');
  c.width = W; c.height = H;
  const g = c.getContext('2d'), x = W / 2, w = W / 2;
  const ig = g.createLinearGradient(0, 0, 0, H);
  ig.addColorStop(0, 'rgba(235,245,255,0.85)');
  ig.addColorStop(1, 'rgba(200,225,255,0.25)');
  g.fillStyle = ig;
  g.beginPath(); g.moveTo(0, 0); g.quadraticCurveTo(x - w * 0.3, H * 0.6, x, H); g.quadraticCurveTo(x + w * 0.3, H * 0.6, W, 0); g.closePath(); g.fill();
  // darker edge so it also reads on white pages
  g.strokeStyle = 'rgba(90,120,165,0.35)'; g.lineWidth = 1; g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.8)';
  g.fillRect(x - w * 0.45, 1, 1.4, H * 0.55);
  return (icicleSprite = c);
}
const LUM_CELL = 80;
function lumOf(c) {
  const m = c.match(/[\d.]+/g);
  if (!m || m.length < 3) return 1;
  return (0.2126 * m[0] + 0.7152 * m[1] + 0.0722 * m[2]) / 255;
}
const HOLLOW = ['rgba(120,155,205,0.07)', 'rgba(120,155,205,0.13)', 'rgba(120,155,205,0.2)', 'rgba(120,155,205,0.27)'];

/* ---------- style presets ---------- */
const PRESETS = {
  gentle:   { mist: 0.6, fog: 0.3, glass: 'frost', density: 0.6, wind: 0.1, gustStrength: 0.5, gustFrequency: 0.5, crystalChance: 0.5, crystalTypes: ['stellar', 'fern', 'plate', 'sector'] },
  powder:   { glass: 'frost', density: 1.4, crystalChance: 0.3, sizeScale: 0.75, crystalTypes: ['stellar', 'plate', 'needle'] },
  wet:      { mist: 0.7, fog: 0.6, glass: 'wet', density: 0.9, wind: 0.1, gustStrength: 0.6, crystalChance: 0.6, sizeScale: 1.35, fallSpeed: 1.35, pileRate: 1.6, windowSnow: 3, crystalTypes: ['clump'] },
  drizzle:  { weather: 'rain', glass: 'wet', mist: 0, fog: 0.4, density: 0.9, fallSpeed: 0.65, sizeScale: 0.7, wind: 0.15, gustStrength: 0.4, windowSnow: 3 },
  rain:     { weather: 'rain', glass: 'wet', mist: 0, fog: 0.5, density: 1.6, maxFlakes: 800, wind: 0.6, windowSnow: 2.5 },
  storm:    { weather: 'rain', glass: 'wet', mist: 0, fog: 0.9, density: 2.6, maxFlakes: 1100, wind: 2.4, gustStrength: 1.8, gustFrequency: 2, windowSnow: 3.5, lightning: 3 },
  // not snow: things that fall (and spiders that drop on threads); the snow itself is off
  confetti: { fall: 'confetti', density: 0, mist: 0, fog: 0, glass: 'none', ground: false },
  leaves:   { fall: 'leaves', melt: 0.03, density: 0, mist: 0, fog: 0.3, glass: 'none', ground: false },
  petals:   { fall: 'petals', melt: 0.03, density: 0, mist: 0, fog: 0, glass: 'none', ground: false },
  hearts:   { fall: 'hearts', melt: 0.03, density: 0, mist: 0, fog: 0, glass: 'none', ground: false },
  spiders:  { fall: 'spiders', melt: 0.03, density: 0, mist: 0, fog: 0.5, glass: 'none', ground: false },
  sleet:    { weather: 'sleet', glass: 'wet', mist: 0.5, fog: 0.6, density: 1.5, maxFlakes: 700, wind: 0.8, crystalChance: 0.15, sizeScale: 0.8, crystalTypes: ['clump', 'plate'] },
  blizzard: { mist: 2.5, fog: 1, glass: 'frost', density: 2.8, maxFlakes: 900, wind: 2.2, gustStrength: 1.8, gustFrequency: 2, crystalChance: 0.2, sizeScale: 0.85, windowSnow: 2.5, frostSize: 220, crystalTypes: ['needle', 'plate', 'clump'] }
};

/* ---------- shadow DOM aware helpers ---------- */
// the deepest element at a point, looking inside open shadow roots (web components)
function deepAt(x, y) {
  let el = document.elementFromPoint(x, y);
  for (let d = 0; el && el.shadowRoot && d < 8; d++) {
    const inner = el.shadowRoot.elementFromPoint(x, y);
    if (!inner || inner === el) break;
    el = inner;
  }
  return el;
}
// the parent, stepping out of a shadow root to its host
// how opaque a computed colour is, 0..1
function alphaOf(c) {
  const m = /\/\s*([\d.]+)(%?)/.exec(c) || /^rgba\([^,]+,[^,]+,[^,]+,\s*([\d.]+)()/.exec(c);
  return m ? +m[1] / (m[2] ? 100 : 1) : c === 'transparent' ? 0 : 1;
}
const isControl = (el) => /^(BUTTON|INPUT|SELECT|TEXTAREA|IMG|TABLE)$/.test(el.tagName) || el.classList.contains('btn');
// the ❄ button's two texts, in the page's language: [switch it on, switch it off]
const TOGGLE = {
  en: ['Turn the snow on', 'Turn the snow off'], de: ['Schnee einschalten', 'Schnee ausschalten'], pl: ['Włącz śnieg', 'Wyłącz śnieg'],
  fr: ['Activer la neige', 'Désactiver la neige'], es: ['Activar la nieve', 'Desactivar la nieve'], pt: ['Ligar a neve', 'Desligar a neve'],
  cs: ['Zapnout sníh', 'Vypnout sníh'], sv: ['Slå på snön', 'Stäng av snön'], nb: ['Slå på snøen', 'Slå av snøen'],
  da: ['Slå sneen til', 'Slå sneen fra'], fi: ['Laita lumisade päälle', 'Sammuta lumisade']
};
const toggleText = (off) => {
  const l = (document.documentElement.lang || navigator.language || 'en').slice(0, 2).toLowerCase();
  return (TOGGLE[l === 'no' || l === 'nn' ? 'nb' : l] || TOGGLE.en)[off ? 0 : 1];
};
function up(el) {
  return el.parentElement || (el.parentNode && el.parentNode.host) || null;
}
// does a contain b, counting what is inside shadow roots under a?
function deepContains(a, b) {
  for (let el = b, d = 0; el && d < 64; el = up(el), d++) if (el === a) return true;
  return false;
}

/* ---------- smooth pseudo-noise for turbulence ---------- */
function noise(x, y, t) {
  return (
    Math.sin(x * 0.0071 + t * 0.9 + Math.sin(y * 0.0043 + t * 0.3) * 1.7) * 0.5 +
    Math.sin(y * 0.011 - t * 1.3 + x * 0.002) * 0.3 +
    Math.sin((x + y) * 0.019 + t * 2.1) * 0.2
  );
}

class SnowEngine {
  constructor(opts) {
    const given = {};
    for (const k in (opts || {})) if (opts[k] !== undefined) given[k] = opts[k];
    this.given = given; // what the caller set explicitly (set() builds on it)
    this.o = Object.assign({}, DEFAULTS, PRESETS[given.preset] || {}, given);
    this.reduced = this.o.respectReducedMotion && typeof matchMedia === 'function' &&
      matchMedia('(prefers-reduced-motion: reduce)').matches;
    this._calm();
    this.running = false;
    this.raf = 0;
    this.t = 0;
    this.last = 0;
    this.flakes = [];
    this.free = [];
    this.piles = new Map();   // element -> pile
    this.windNow = this.o.wind;
    this.carry = 0;      // snow gathered into the snowball in hand
    this.balls = [];     // snowballs in flight
    this.rolled = [];    // big snowballs set down (and stacked into snowmen)
    this.props = [];     // a snowman's hat, carrot... falling, lying or held
    this.held = null;    // the prop in hand
    this.snowmen2 = [];  // snowmen stacked by hand
    this.crumbs = [];    // lumps falling off a melting snowball
    this.splats = [];    // splat marks fading on the page
    this.gust = null;
    this.nextGustAt = 2 + rand(2, 6);
    this._loop = this._loop.bind(this);
    this._onResize = this._onResize.bind(this);
    this._onScroll = this._onScroll.bind(this);
    this._onVis = this._onVis.bind(this);
    this._onPtr = this._onPtr.bind(this);
    this._onPtrDown = this._onPtrDown.bind(this);
    this._onTouchStart = this._onTouchStart.bind(this);
    this._onMotion = this._onMotion.bind(this);
    this._onClick = this._onClick.bind(this);
    this.shakeHits = [];
    this._onTouchMove = this._onTouchMove.bind(this);
    this._onPtrUp = this._onPtrUp.bind(this);
    this._onDbl = this._onDbl.bind(this);
    this._onKey = this._onKey.bind(this);
    this.incoming = [];   // snowballs flying at the window
    this.glassSplats = []; // snowball splats stuck on the glass
    this.wetTrails = [];
    this.splashes = [];  // rain: tiny droplets bouncing off surfaces
    this.rings = [];     // rain: rings on the puddle
    this.puddle = 0;     // rain: how full the puddle along the bottom is (0..1)
    this.flash = 0;      // lightning
    this.tiltX = 0;      // phone tilt: -1 left side down .. 1 right side down
    this._coarse = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;
    this.lumCache = new WeakMap();   // wet streaks left by running drops; they outlive the drops
    this.ptr = { x: -9999, y: -9999, vx: 0, vy: 0, down: false, t: 0, active: false };
    this.things = [];    // confetti, leaves, petals, hearts, spiders (fall option)
    this._build();
  }

  _build() {
    const c = this.canvas = document.createElement('canvas');
    c.setAttribute('aria-hidden', 'true');
    c.className = 'snowpile-canvas';
    Object.assign(c.style, {
      position: 'fixed', left: '0', top: '0', width: '100vw', height: '100vh',
      pointerEvents: 'none', zIndex: String(this.o.zIndex), display: 'block'
    });
    (this.o.container || document.body).appendChild(c);
    this.ctx = c.getContext('2d');
    // Piles and icicles get a layer that is part of the page, not pinned to the screen: phones scroll
    // the page ahead of scripts, and a pinned layer would trail the buttons it sits on. This one
    // scrolls along by itself and is re-aligned whenever the elements are measured.
    if (!this.o.container) {
      const pc = this.pileCanvas = document.createElement('canvas');
      pc.setAttribute('aria-hidden', 'true');
      pc.className = 'snowpile-canvas snowpile-page';
      Object.assign(pc.style, {
        position: 'absolute', left: '0', top: '0', width: '0', height: '0',
        pointerEvents: 'none', zIndex: String(this.o.zIndex), display: 'block', transform: 'translate(0px,0px)'
      });
      document.body.insertBefore(pc, c);
      this.pctx = pc.getContext('2d');
      this._pcX = 0; this._pcY = 0;
    }
    this.sprites = [];
    const blurs = [0, 0.4, 0.8];
    for (const col of this.o.colors) for (const b of blurs) this.sprites.push({ img: makeSprite(col, b, false), blur: b });
    // darker twins, drawn just under a flake where the page behind it is light
    this.shadeSprite = makeSprite('rgba(70,95,135,1)', 0.5, false);
    this.crystals = [];
    this.shadeCrystals = [];
    const types = (this.o.crystalTypes || []).filter(t => CRYSTALS.indexOf(t) >= 0);
    for (const t of types) for (const col of this.o.colors.slice(0, 2)) { this.crystals.push(makeCrystal(col, t)); this.shadeCrystals.push(makeCrystal('#5d7aa3', t)); }
    if (typeof ResizeObserver === 'function') {
      this.ro = new ResizeObserver(() => { this._measureDirty = true; });
    }
    // only elements near the viewport are measured and simulated; the observer tells us which
    if (typeof IntersectionObserver === 'function') {
      this.io = new IntersectionObserver((entries) => {
        for (const en of entries) {
          const p = this.piles.get(en.target);
          if (!p) continue;
          p.inView = en.isIntersecting;
          this._measureDirty = true;
        }
      }, { rootMargin: '200px' });
    }
    this._resize();
  }

  _resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.dpr = dpr;
    const w = window.innerWidth, h = window.innerHeight;
    // the page layer always matches the real screen height: taller, it would lengthen the page at
    // the bottom; it's repainted every frame, so resizing it costs nothing
    // (and its width leaves out the scrollbar, or it would add a sideways scrollbar)
    const pc = this.pileCanvas;
    const pw = document.documentElement.clientWidth || w, ph = document.documentElement.clientHeight || h;
    if (pc && (pc.height !== Math.round(ph * dpr) || pc.width !== Math.round(pw * dpr))) {
      pc.width = Math.round(pw * dpr); pc.height = Math.round(ph * dpr);
      pc.style.width = pw + 'px'; pc.style.height = ph + 'px';
    }
    // a phone's address bar sliding in and out changes only the height, by a toolbar's worth:
    // keep the taller size so nothing gets rebuilt or stretched at every scroll
    if (w === this.w && dpr === this._dprWas && this.h && Math.abs(h - this.h) < 200 && h < this.h) return;
    this._dprWas = dpr;
    this.w = w;
    this.h = h;
    this.canvas.width = Math.round(this.w * dpr);
    this.canvas.height = Math.round(this.h * dpr);
    this.canvas.style.width = this.w + 'px'; this.canvas.style.height = this.h + 'px';
    if (this.frostLayer) { this.frostLayer.style.width = this.w + 'px'; this.frostLayer.style.height = this.h + 'px'; }
    this._frostGrid();
    this._mistInit();
    this._targets();
  }

  // how many flakes, and how many live drop lenses (depends on screen size and quality level)
  _targets() {
    // small (phone) screens still get enough snow to look like snowfall and to build piles
    this.target = Math.min(this.o.maxFlakes, Math.round(Math.max(70, (this.w * this.h) / 9000) * this.o.density * [1, 0.7, 0.5, 0.5, 0.4][this.q || 0]));
    if (this.o.fall && !this.o.withSnow) this.target = 0; // confetti, leaves...: no snow unless asked for both
    // live drop lenses are the heaviest thing for the graphics chip: fewer on phones, none at low quality
    this.small = Math.min(this.w, this.h) < 600 || (typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches);
    this.lensMax = (this.q || 0) >= 3 ? 0 : this.small ? 15 : 60;
  }

  /* ---------- lifecycle ---------- */
  start() {
    if (this.running) return this;
    this.running = true;
    window.addEventListener('resize', this._onResize, { passive: true });
    window.addEventListener('scroll', this._onScroll, { passive: true, capture: true });
    document.addEventListener('visibilitychange', this._onVis);
    if (this.o.interactive && !this.reduced) {
      window.addEventListener('pointermove', this._onPtr, { passive: true });
      window.addEventListener('pointerdown', this._onPtrDown, { passive: true });
      // must be non-passive: a touch that lands on snow cancels page scrolling so the finger can dig
      window.addEventListener('touchstart', this._onTouchStart, { passive: true });
      window.addEventListener('touchmove', this._onTouchMove, { passive: false });
      window.addEventListener('pointerup', this._onPtrUp, { passive: true });
      window.addEventListener('pointercancel', this._onPtrUp, { passive: true });
      window.addEventListener('pointerleave', this._onPtrUp, { passive: true });
      if (this.o.dblclickThrow || this.o.snowmen) window.addEventListener('dblclick', this._onDbl, { passive: true });
      if (this.o.windKey) window.addEventListener('keydown', this._onKey);
      window.addEventListener('click', this._onClick, { passive: true, capture: true });
    }
    if ((this.o.shake || this.o.tilt) && !this.reduced && typeof window.DeviceMotionEvent === 'function') window.addEventListener('devicemotion', this._onMotion, { passive: true });
    if ((this.o.shake || this.o.tilt) && !this.reduced && typeof window.DeviceMotionEvent === 'function' && typeof DeviceMotionEvent.requestPermission === 'function') {
      this._tapAsk = () => { this._askMotion(); if (this._motionAsked) { window.removeEventListener('touchend', this._tapAsk, true); window.removeEventListener('click', this._tapAsk, true); } };
      window.addEventListener('touchend', this._tapAsk, true);
      window.addEventListener('click', this._tapAsk, true);
    }
    this._makeToggle();
    if (!this._topWatch) { this._topWatch = true; this._watchTopLayer(); }
    if (this.o.soundUrl != null) Sound.base = this.o.soundUrl;
    Sound.enable(this.o.sound, this.o.volume);
    this._walkCards(40); // the cards near the window, before the first snow is laid
    this._scan();
    this.last = performance.now();
    if (this.o.warmup > 0 && !this._warmed) { this._warmed = true; this._prefill(this.o.warmup); }
    if (this._hidden) this._setHidden(true);
    else this.raf = requestAnimationFrame(this._loop);
    return this;
  }

  stop() {
    this.running = false;
    if (Sound.windGain) Sound._fadeWind(0);
    cancelAnimationFrame(this.raf);
    window.removeEventListener('resize', this._onResize);
    window.removeEventListener('scroll', this._onScroll, { capture: true });
    document.removeEventListener('visibilitychange', this._onVis);
    window.removeEventListener('pointermove', this._onPtr);
    window.removeEventListener('pointerdown', this._onPtrDown);
    window.removeEventListener('touchstart', this._onTouchStart);
    window.removeEventListener('touchmove', this._onTouchMove);
    window.removeEventListener('pointerup', this._onPtrUp);
    window.removeEventListener('pointercancel', this._onPtrUp);
    window.removeEventListener('pointerleave', this._onPtrUp);
    window.removeEventListener('dblclick', this._onDbl);
    window.removeEventListener('keydown', this._onKey);
    window.removeEventListener('devicemotion', this._onMotion);
    if (this._tapAsk) { window.removeEventListener('touchend', this._tapAsk, true); window.removeEventListener('click', this._tapAsk, true); }
    window.removeEventListener('click', this._onClick, { capture: true });
    return this;
  }

  destroy() {
    this.stop();
    if (this.ro) this.ro.disconnect();
    if (this.io) this.io.disconnect();
    this.piles.clear();
    this.flakes.length = 0;
    this.free.length = 0;
    if (this.canvas.parentNode) this.canvas.parentNode.removeChild(this.canvas);
    if (this.pileCanvas && this.pileCanvas.parentNode) this.pileCanvas.parentNode.removeChild(this.pileCanvas);
    if (this.frostLayer && this.frostLayer.parentNode) this.frostLayer.parentNode.removeChild(this.frostLayer);
    if (this.dropLayer && this.dropLayer.parentNode) this.dropLayer.parentNode.removeChild(this.dropLayer);
    if (this.toggleEl && this.toggleEl.parentNode) this.toggleEl.parentNode.removeChild(this.toggleEl);
    if (this.creditEl && this.creditEl.parentNode) this.creditEl.parentNode.removeChild(this.creditEl);
    if (this._topWatch) {
      document.removeEventListener('toggle', this._raise, true);
      document.removeEventListener('fullscreenchange', this._raise);
      if (this.dlgObs) this.dlgObs.disconnect();
      this._topWatch = false;
    }
  }

  /* ---------- finding web components ---------- */
  // Finding open shadow roots means visiting every element. On a big page that is several ms, so it is
  // spread over frames (at most 150 elements each) and repeated every ~4 s; the last full answer is used.
  _walkRoots() {
    if (!this.o.shadowDom || typeof document.createTreeWalker !== 'function') return;
    let W = this._rw;
    if (!W) {
      if (this.last < (this._rootsAt || 0)) return; // wait before walking again
      W = this._rw = { stack: [document], walker: null, found: [] };
    }
    let budget = 150;
    while (budget > 0) {
      if (!W.walker) {
        const root = W.stack.pop();
        if (!root) { // done
          const had = this._roots ? this._roots.length : 0;
          this._roots = W.found; this._rw = null; this._rootsAt = this.last + 4000;
          if (W.found.length !== had) this._lastScan = 0; // new web components: scan for snow targets now
          return;
        }
        W.walker = document.createTreeWalker(root, 1 /* elements */);
      }
      const n = W.walker.nextNode();
      if (!n) { W.walker = null; continue; }
      budget--;
      if (n.shadowRoot) { W.found.push(n.shadowRoot); W.stack.push(n.shadowRoot); }
    }
  }

  /* ---------- finding cards by their looks (autoPile) ---------- */
  // Visits the page's elements a little per frame, reading styles only for boxes of a fitting size near
  // the window. The last full answer (element -> { row, cover }) is used until the next one is ready.
  _walkCards(ms) {
    if (!this.o.autoPile || typeof document.createTreeWalker !== 'function') { if (this._cards) { this._cards = null; this._cw = null; this._lastScan = 0; } return; }
    let W = this._cw;
    if (!W) {
      if (this._cards && this.last < (this._cardsAt || 0)) return;
      W = this._cw = { stack: [...(this._roots || []), document.body], walker: null, found: new Map(), near: 0 };
    }
    const end = performance.now() + ms;
    for (let k = 0; k < 4000 && ((k & 7) || performance.now() < end); k++) {
      if (!W.walker) {
        const root = W.stack.pop();
        if (!root) { this._cardsDone(W); return; }
        W.walker = document.createTreeWalker(root, 1 /* elements */, { acceptNode: n => n.namespaceURI !== 'http://www.w3.org/1999/xhtml' || n.hasAttribute('data-snow-own') ? 2 : 1 });
      }
      const n = W.walker.nextNode();
      if (!n) { W.walker = null; continue; }
      if (W.near >= 80) continue;
      const c = this._cardLook(n, W.found);
      if (c) { W.found.set(n, c); W.near++; }
    }
  }

  _cardsDone(W) {
    const old = this._cards || new Map();
    // cards scrolled far away keep their snow for when they come back
    for (const [el, c] of old) {
      if (W.found.has(el) || !el.isConnected) continue;
      const r = el.getBoundingClientRect();
      if (r.width && (r.bottom < -this.h || r.top > this.h * 2)) W.found.set(el, c);
    }
    let changed = !this._cards || W.found.size !== old.size;
    if (!changed) for (const el of W.found.keys()) if (!old.has(el)) { changed = true; break; }
    this._cards = W.found; this._cw = null; this._cardsAt = this.last + 2500;
    if (changed) this._lastScan = 0;
  }

  // does this element look like a card, a panel or a list row? null, or { row: thin snow only, cover: its controls stay bare }
  _cardLook(el, found) {
    if (/^(TR|TD|TH|THEAD|TBODY|TFOOT|CAPTION|HR|IFRAME|OPTION|BUTTON|INPUT|SELECT|TEXTAREA|IMG|H[1-6])$/.test(el.tagName)) return null;
    const r = el.getBoundingClientRect();
    if (r.width < 120 || r.height < 28 || r.width > this.w * 0.97 || r.bottom < -this.h || r.top > this.h * 2) return null;
    const cs = getComputedStyle(el);
    if (cs.display === 'inline' || cs.visibility === 'hidden' || parseFloat(cs.opacity) < 0.05) return null;
    const line = (s, side) => parseFloat(s['border' + side + 'Width']) > 0 && !/none|hidden/.test(s['border' + side + 'Style']) && alphaOf(s['border' + side + 'Color']) > 0.05;
    let row = false;
    if (line(cs, 'Top')) row = !line(cs, 'Left') && !line(cs, 'Right');
    else if (!(cs.boxShadow !== 'none' && alphaOf(cs.backgroundColor) > 0.5) && !this._ownBack(el, cs)) {
      // a list whose rows draw the line below themselves: it is the top edge of the next row
      const pr = el.previousElementSibling;
      if (!pr) return null;
      const q = pr.getBoundingClientRect();
      if (Math.abs(q.bottom - r.top) > 2 || Math.abs(q.left - r.left) > 2 || Math.abs(q.width - r.width) > 4 || !line(getComputedStyle(pr), 'Bottom')) return null;
      row = true;
    }
    // inside another card: no second layer along the same edge, and no snow on its links and buttons
    for (let n = up(el), d = 0; n && d < 12; n = up(n), d++) {
      const c = found.get(n);
      if (!c) continue;
      if (Math.abs(n.getBoundingClientRect().top - r.top) < 8) return null;
      if (c.cover && (el.tagName === 'A' || el.getAttribute('role') === 'button')) return null;
    }
    return { row, cover: r.height < this.h * 0.8 };
  }

  // a background that stands out from what is behind it
  _ownBack(el, cs) {
    const known = this._cards && this._cards.has(el);
    const a = alphaOf(cs.backgroundColor), img = cs.backgroundImage !== 'none';
    if (!img && a < 0.03) return false;
    if (!known && el.matches(':hover')) return false; // may only be lit up by the pointer: look again later
    if (img) return true;
    let back = 'rgb(255, 255, 255)';
    for (let n = up(el); n && n.nodeType === 1; n = up(n)) {
      const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none') return true;
      if (alphaOf(s.backgroundColor) > 0.5) { back = s.backgroundColor; break; }
    }
    if (!/^rgb/.test(back) || !/^rgb/.test(cs.backgroundColor)) return back !== cs.backgroundColor;
    const p = cs.backgroundColor.match(/[\d.]+/g), q = back.match(/[\d.]+/g);
    return Math.max(Math.abs(p[0] - q[0]), Math.abs(p[1] - q[1]), Math.abs(p[2] - q[2])) * a >= 6;
  }

  // a button, field or picture inside a card that has snow of its own
  _inCard(el) {
    if (!isControl(el) || el.hasAttribute('data-snow-pile')) return false;
    for (let n = up(el), d = 0; n && d < 14; n = up(n), d++) { const c = this._cards.get(n); if (c && (c.cover || el.getBoundingClientRect().top - n.getBoundingClientRect().top < 60)) return true; } // in a very tall card: only those along its top edge
    return false;
  }

  /* ---------- staying on top of dialogs and popovers ---------- */
  // A modal <dialog>, a popover or a fullscreen element sits in the browser's "top layer", above
  // every z-index. Our layers join the top layer too (as manual popovers), and are re-shown after
  // anything else opens, so they end up last, on top. Browsers without popovers keep the z-index.
  _watchTopLayer() {
    if (!this.o.topLayer || typeof HTMLElement === 'undefined' || !HTMLElement.prototype.showPopover) return;
    this._raise = this._raise.bind(this);
    document.addEventListener('toggle', this._raise, true);           // popovers opening and closing
    document.addEventListener('fullscreenchange', this._raise);
    if (typeof MutationObserver === 'function') {                      // <dialog> open / showModal()
      this.dlgObs = new MutationObserver((list) => { for (const m of list) if (m.target.tagName === 'DIALOG') { this._raise(); break; } });
      this.dlgObs.observe(document.documentElement, { attributes: true, attributeFilter: ['open'], subtree: true });
    }
    this._raise();
  }

  _ourLayers() { return [this.pileCanvas, this.canvas, this.frostLayer, this.dropLayer, this.toggleEl, this.creditEl].filter(Boolean); }

  _raise(e) {
    if (e && e.target && this._ourLayers().indexOf(e.target) >= 0) return; // our own toggles
    if (this._raising) return;
    this._raising = true;
    for (const el of this._ourLayers()) {
      if (!el.isConnected) continue;
      if (!el.hasAttribute('popover')) {
        el.setAttribute('popover', 'manual');
        // undo the browser's popover look: no border, padding, background, centring or scrolling
        if (el === this.toggleEl) { el.style.margin = '0'; this._placeToggle(); }
        else if (el === this.creditEl) { /* styled fully when made */ }
        else Object.assign(el.style, { margin: '0', border: '0', padding: '0', background: 'transparent', overflow: 'visible', inset: 'auto', left: '0', top: '0' });
      }
      try { if (el.matches(':popover-open')) el.hidePopover(); el.showPopover(); } catch (err) { /* not allowed here */ }
    }
    this._raising = false;
  }

  /* ---------- the visitor's ❄ switch ---------- */
  _makeToggle() {
    if (!this.o.toggle || this.toggleEl) return;
    const KEY = 'snow-and-icicles:off';
    let off = false;
    try { off = localStorage.getItem(KEY) === '1'; } catch (e) { /* storage blocked */ }
    const b = this.toggleEl = document.createElement('button');
    b.type = 'button';
    b.setAttribute('data-snow-own', '');
    b.textContent = '❄';
    const pos = typeof this.o.toggle === 'string' ? this.o.toggle : 'bottom-right';
    Object.assign(b.style, {
      position: 'fixed', zIndex: String(this.o.zIndex + 1), width: '38px', height: '38px', borderRadius: '50%',
      border: '1px solid rgba(255,255,255,0.35)', background: 'rgba(20,40,70,0.55)', color: '#fff', font: '18px/1 system-ui, sans-serif',
      cursor: 'pointer', padding: '0', backdropFilter: 'blur(4px)', boxShadow: '0 2px 8px rgba(0,0,0,0.25)', transition: 'opacity .2s'
    });
    this._placeToggle = () => {
      b.style.top = b.style.bottom = b.style.left = b.style.right = 'auto';
      b.style[pos.indexOf('top') === 0 ? 'top' : 'bottom'] = '14px';
      b.style[pos.indexOf('left') > 0 ? 'left' : 'right'] = '14px';
    };
    this._placeToggle();
    const show = () => {
      b.setAttribute('aria-pressed', String(!off));
      b.setAttribute('aria-label', toggleText(off));
      b.title = b.getAttribute('aria-label');
      b.style.opacity = off ? '0.55' : '1';
      b.style.textDecoration = off ? 'line-through' : 'none';
    };
    b.addEventListener('click', () => {
      off = !off;
      try { localStorage.setItem(KEY, off ? '1' : '0'); } catch (e) { /* ignore */ }
      this._setHidden(off);
      if (!off) this._askMotion();
      show();
    });
    show();
    document.body.appendChild(b);
    // optional small credit next to the switch (off unless the site owner turns it on)
    if (this.o.credit) {
      const a = this.creditEl = document.createElement('a');
      a.href = 'https://wwylon.com';
      a.target = '_blank';
      a.rel = 'noopener';
      a.setAttribute('data-snow-own', '');
      a.textContent = typeof this.o.credit === 'string' ? this.o.credit : 'snow by wwylon.com';
      Object.assign(a.style, {
        position: 'fixed', zIndex: String(this.o.zIndex + 1), font: '11px/1 system-ui, sans-serif', color: '#fff',
        background: 'rgba(20,40,70,0.55)', padding: '5px 8px', borderRadius: '10px', textDecoration: 'none', opacity: '0.75',
        top: 'auto', bottom: 'auto', left: 'auto', right: 'auto', margin: '0', border: '0', width: 'auto', height: 'auto' // also in the top layer
      });
      a.style[pos.indexOf('top') === 0 ? 'top' : 'bottom'] = '24px';
      a.style[pos.indexOf('left') > 0 ? 'left' : 'right'] = '58px';
      document.body.appendChild(a);
    }
    if (off) this._hidden = true;
  }

  // hide everything the snow draws and pause it (the ❄ switch stays)
  _setHidden(h) {
    this._hidden = h;
    for (const el of [this.pileCanvas, this.canvas, this.frostLayer, this.dropLayer]) if (el) el.style.visibility = h ? 'hidden' : '';
    if (h) { if (Sound.windGain) Sound._fadeWind(0); cancelAnimationFrame(this.raf); }
    else if (this.running) { this.last = performance.now(); this.raf = requestAnimationFrame(this._loop); }
  }

  /* ---------- shake it off ---------- */
  // iPhone Safari asks for motion access, and only from a tap
  _askMotion() {
    if (this._motionAsked || !(this.o.shake || this.o.tilt) || this.reduced) return;
    const D = window.DeviceMotionEvent;
    if (!D || typeof D.requestPermission !== 'function') { this._motionAsked = true; return; }
    // iPhone: allowed only from the release of a tap; if it fails (no tap yet), the next tap tries again
    this._motionAsked = true;
    D.requestPermission().then(r => { this.motionPermission = r; }, () => { this._motionAsked = false; });
  }

  _onMotion(e) {
    const a = e.accelerationIncludingGravity || e.acceleration;
    if (!a || a.x == null) return;
    if (this.o.tilt && e.accelerationIncludingGravity) this._readTilt(a);
    const prev = this._acc;
    this._acc = { x: a.x, y: a.y, z: a.z || 0 };
    if (!prev) return;
    const jerk = Math.hypot(a.x - prev.x, a.y - prev.y, (a.z || 0) - prev.z);
    if (jerk > 15 && this.o.shake) this._shakeHit(jerk / 25, a.x - prev.x);
  }

  /* ---------- tilt ---------- */
  // Gravity, as the phone's motion sensor sees it, turned into "how much is the screen tilted
  // sideways": -1 (left side down) .. 1 (right side down). Smoothed, with a dead zone so a phone
  // held normally in the hand doesn't make anything slide.
  _readTilt(a) {
    const g = 9.81;
    // Android reports the push against gravity (+x when the left side is down); iPhone the other way
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const sign = ios ? 1 : -1;
    const ang = ((screen.orientation && screen.orientation.angle) || window.orientation || 0) * Math.PI / 180;
    // device axes -> screen axes (the screen may be turned to landscape)
    const sx = sign * (a.x * Math.cos(ang) + a.y * Math.sin(ang)) / g;
    const raw = clamp(sx, -1, 1);
    this._tiltRaw = this._tiltRaw == null ? raw : this._tiltRaw + (raw - this._tiltRaw) * 0.12;
    const dead = 0.14; // about 8 degrees
    const t = this._tiltRaw;
    this.tiltX = Math.abs(t) < dead ? 0 : (t - Math.sign(t) * dead) / (1 - dead);
  }

  // one sharp movement; three within 0.7 s make a shake
  _shakeHit(power, dx) {
    const now = performance.now();
    const H = this.shakeHits;
    H.push({ t: now, p: power, dx });
    while (H.length && now - H[0].t > 700) H.shift();
    if (H.length >= 3 && now - (this._shookAt || 0) > 600) {
      this._shookAt = now;
      const p = Math.min(2, H.reduce((s, h) => s + h.p, 0) / H.length);
      this.shakeOff(p, Math.sign(H[H.length - 1].dx) || 1);
      H.length = 0;
    }
  }

  // shaking the browser window back and forth on a desktop
  _windowShake() {
    if (!this.o.shake || this.reduced || typeof window.screenX !== 'number') return;
    const x = window.screenX, y = window.screenY, w = this._win;
    this._win = { x, y, vx: w ? x - w.x : 0, vy: w ? y - w.y : 0 };
    if (!w) return;
    const v = this._win.vx, pv = w.vx;
    // a fast move that reverses direction
    if (Math.abs(v) > 12 && Math.sign(v) !== Math.sign(pv) && Math.abs(pv) > 6) this._shakeHit(Math.min(2, Math.abs(v - pv) / 50), v);
  }

  /* public: shake the snow off everything; power ~0.5 gentle .. 2 hard, dir = -1 left / 1 right */
  shakeOff(power, dir) {
    power = clamp(power == null ? 1 : power, 0.2, 2);
    dir = dir || (Math.random() < 0.5 ? -1 : 1);
    for (const p of this._pileList()) this._shakePile(p, power, dir);
    for (const p of this.piles.values()) if (p.drip) for (const d of p.drip) d.s = Math.max(d.s, 0.99);
    // drops on the glass jolt and run; frozen flakes come loose
    for (const f of this.flakes) {
      if (!f.active) continue;
      if (f.stuck === 2) { f.hold = 0; f.vy += rand(0.3, 1.5) * power; f.vx = (f.vx || 0) + dir * rand(0.2, 1.2) * power; f.wob = 1; }
      else if (f.stuck === 1 && Math.random() < 0.5 * power) { f.stuck = 0; f.vy = rand(0.5, 1.5); f.vx = dir * rand(0, 1); }
    }
    this.triggerGust(2 + power * 2.5, dir);
    if (this.o.sound) Sound.thud(2 + power * 2);
  }

  // knock the snow (and icicles, and drips) off one element
  _shakePile(p, power, dir) {
    {
      if (!p.visible || !p.snow || p.ground || !p.cols) return;
      const cols = p.cols, n = cols.length, r = p.rect;
      const share = Math.min(0.95, 0.35 + power * 0.3);
      // the snow comes off in a few lumps plus a cloud of powder
      const lumps = 1 + Math.round(n / 25 * power);
      for (let k = 0; k < lumps; k++) {
        const i = (Math.random() * n) | 0, w = Math.max(3, (n / lumps) | 0);
        let amt = 0;
        for (let q = Math.max(0, i - w); q < Math.min(n, i + w); q++) { const t = cols[q] * share; cols[q] -= t; amt += t; }
        if (amt > 0.5) this._lump(r.left + (i + 0.5) * p.colW, r.top - 4, Math.min(30, amt * 0.15), dir * rand(0.5, 2.5) * power, rand(-2.5, -0.5) * power);
      }
      for (let k = 0; k < Math.min(25, 4 + n * 0.1 * power); k++) {
        const f = this._alloc();
        if (!f) break;
        f.x = r.left + Math.random() * r.width; f.y = r.top - rand(0, 6);
        f.vx = dir * rand(0.3, 2) * power; f.vy = rand(-2, 0.2) * power;
        f.z = rand(0.55, 0.95); f.size = rand(0.6, 1.8); f.alpha = rand(0.7, 1);
        f.sprite = this.sprites[(Math.random() * 3) | 0];
        f.drift = true; f.shard = 0; f.star = null; f.ignore = null;
        f.phase = rand(0, TAU); f.flutter = rand(0.1, 0.4); f.rot = 0; f.vr = 0;
      }
      if (this.o.icicles && p.ice) for (let i = 0; i < p.ice.length; i++) if (p.ice[i] > 2 && Math.random() < 0.4 + power * 0.3) this._breakIcicle(p, i, dir * power * 2);
      if (p.drip) for (const d of p.drip) d.s = Math.max(d.s, 0.99);
      p.urgent = true;
    }
  }

  // a click on a snowy element (a button press jolts it): its snow jumps off
  _onClick(e) {
    if (!this.o.clickShake || this._hidden) return;
    let el = (e.composedPath && e.composedPath()[0]) || e.target; // the real target, even inside a web component
    while (el && el !== document.body) {
      const p = this.piles.get(el);
      if (p && p.snow && p.visible) {
        const r = p.rect, side = e.clientX < r.left + r.width / 2 ? 1 : -1; // pushed away from where it was pressed
        this._shakePile(p, 0.7, side);
        if (this.o.sound) Sound.thud(2);
        return;
      }
      el = up(el);
    }
  }

  /* ---------- automatic quality ---------- */
  // Watches how long frames really take. Steps down one level when most frames are slow for ~2 s,
  // and back up after ~8 s of smooth frames. Levels: 0 full, 1 fewer flakes and crystals,
  // 2 no fog or distant mist, 3 drops painted instead of live lenses, 4 30 fps.
  _quality(gap) {
    if (this.o.quality !== 'auto' || this.t < 2 || gap > 120) return; // ignore start-up and stalls (tab switch)
    const Q = this._qs || (this._qs = { n: 0, slow: 0, calm: 0 });
    const budget = (this.q || 0) >= 4 || this._idle ? 40 : 21; // ~48 fps (or ~25 when running at 30 fps on purpose) counts as slow
    Q.n++; if (gap > budget) Q.slow++;
    if (Q.n < 120) return;
    const slowShare = Q.slow / Q.n;
    Q.n = 0; Q.slow = 0;
    if (slowShare > 0.5 && (this.q || 0) < 4) { this.q = (this.q || 0) + 1; Q.calm = 0; this._targets(); }
    else if (slowShare < 0.05 && this.q > 0 && ++Q.calm >= 4) { this.q--; Q.calm = 0; this._targets(); }
    else if (slowShare >= 0.05) Q.calm = 0;
  }

  // lite-cut:start rain
  /* ---------- rain ---------- */
  _spawnRain(f, z, initial) {
    f.rain = 1;
    f.sprite = this.sprites[1]; // only used if it lands on the glass
    f.star = null; f.drift = false; f.shard = 0; f.ignore = null; f.stuck = 0;
    f.vy = (7 + z * 9 + Math.random() * 2) * this.o.fallSpeed;
    f.size = (0.6 + z * 1.3) * this.o.sizeScale;
    const wx = this.windNow * (1 + z);
    f.vx = wx;
    const drift = clamp(wx / f.vy * this.h, -this.w, this.w);
    f.x = rand(Math.min(-20, -drift - 20), Math.max(this.w + 20, this.w - drift + 20));
    f.y = initial ? rand(-20, this.h) : rand(-60, -10);
    f.alpha = 0.16 + z * 0.4;
    f.phase = 0; f.flutter = 0; f.rot = 0; f.vr = 0;
    f.active = true;
  }

  _stepRain(f, dt, wind, buckets, H, W) {
    if (f.drift) f.vy = Math.min(14, f.vy + 0.35 * dt); // a drip falling from an element speeds up
    else f.vx += (wind * (1 + f.z) - f.vx) * 0.1 * dt;
    const prevY = f.y;
    f.x += f.vx * dt; f.y += f.vy * dt;
    // the closest drops hit the glass and run down it
    if (!f.drift && f.z > 0.8 && this.o.glass === 'wet' && this._glassN < 40 + 10 * this.o.windowSnow && this.o.windowSnow > 0 && Math.random() < 0.003 * this.o.windowSnow * dt) {
      this._stick(f); f.rain = 0; f.melt = 0.001; f.size = rand(1.5, 3.5); return;
    }
    if (f.x < -100 || f.x > W + 100) { f.active = false; f.rain = 0; this.free.push(f); return; }
    // landing on an element: a splash, and the element gets wet (snow on it melts)
    if (f.z > 0.32 && this.o.pile) {
      const bucket = buckets[clamp((f.x / BUCKET) | 0, 0, buckets.length - 1)];
      for (let k = 0; k < bucket.length; k++) {
        const p = bucket[k];
        if (p === f.ignore || p.ground) continue;
        const r = p.rect;
        if (f.x < r.left || f.x >= r.right) continue;
        const ci = Math.min(p.cols.length - 1, Math.floor((f.x - r.left) / p.colW));
        if (p.open && !p.open[ci]) continue;
        const surf = r.top + p.base[ci] - p.cols[ci];
        if (prevY <= surf && f.y >= surf) {
          this._splash(f.x, surf, f.z, f.vx);
          p.wet = Math.min(1, (p.wet || 0) + 0.02);
          if (p.cols[ci] > 0) { p.cols[ci] = Math.max(0, p.cols[ci] - 0.15); p.snow = true; }
          if (this.o.sound) Sound.patter(f.z);
          f.active = false; f.rain = 0; this.free.push(f);
          return;
        }
      }
    }
    if (f.ignore && f.y > f.ignore.rect.top + 4) f.ignore = null;
    // reaching the bottom: into the puddle
    const py = H - 3 - this.puddle * 9;
    if (f.y >= py + rand(0, 6) * f.z) {
      if (f.z > 0.25 && this.rings.length < 90 && Math.random() < 0.6) this.rings.push({ x: f.x, y: Math.min(H - 1, f.y), r: 0.5, life: 1, s: 0.5 + f.z });
      if (f.z > 0.6 && Math.random() < 0.3) this._splash(f.x, f.y, f.z * 0.6, f.vx);
      f.active = false; f.rain = 0; this.free.push(f);
    }
  }

  _splash(x, y, z, vx) {
    if (this.splashes.length > 260) return;
    const n = 1 + ((Math.random() * (1 + z * 3)) | 0);
    for (let i = 0; i < n; i++) this.splashes.push({ x, y: y - 0.5, vx: vx * 0.2 + rand(-1.3, 1.3) * (0.5 + z), vy: -rand(0.8, 2.4) * (0.5 + z), life: 1, r: 0.5 + z * 0.7 });
  }

  _rainStep(dt, piles) {
    const raining = this.o.weather !== 'snow';
    if (raining) this.puddle = Math.min(1, this.puddle + 0.0004 * dt * this.o.density);
    else this.puddle = Math.max(0, this.puddle - 0.0004 * dt);
    for (let i = this.splashes.length - 1; i >= 0; i--) {
      const s = this.splashes[i];
      s.vy += 0.22 * dt; s.x += s.vx * dt; s.y += s.vy * dt; s.life -= 0.06 * dt;
      if (s.life <= 0) this.splashes.splice(i, 1);
    }
    for (let i = this.rings.length - 1; i >= 0; i--) {
      const r = this.rings[i];
      r.r += 0.5 * r.s * dt; r.life -= 0.035 * dt;
      if (r.life <= 0) this.rings.splice(i, 1);
    }
    for (const p of piles) {
      if (p.ground || !p.wet) continue;
      if (!raining) { p.wet = Math.max(0, p.wet - 0.0008 * dt); continue; }
      // in rain, the snow lying on things melts away and icicles drip shorter
      if (this.o.weather === 'rain' && p.snow) { for (let i = 0; i < p.cols.length; i++) if (p.cols[i] > 0) p.cols[i] = Math.max(0, p.cols[i] - 0.004 * dt); }
      if (p.ice && this.o.weather === 'rain') for (let i = 0; i < p.ice.length; i++) if (p.ice[i] > 0) p.ice[i] = Math.max(0, p.ice[i] - 0.004 * dt);
      this._drips(p, dt);
    }
    if (raining && this.o.ground && this.ground && this.ground.snow && this.o.weather === 'rain') {
      const c = this.ground.cols; for (let i = 0; i < c.length; i++) if (c[i] > 0) c[i] = Math.max(0, c[i] - 0.003 * dt);
    }
    // lightning, and the thunder after it (the flash fades in _step, whatever the weather)
    if (raining && this.o.lightning > 0 && !this.reduced && Math.random() < this.o.lightning / 3600 * dt) this.lightning();
  }

  /* public: a lightning flash, then thunder (closer = louder and sooner) */
  lightning(dist) {
    dist = dist == null ? Math.random() : clamp(dist, 0, 1);
    this.flash = rand(0.7, 1);
    this._flashes = [this.t + rand(0.08, 0.15)];
    if (Math.random() < 0.6) this._flashes.push(this.t + rand(0.25, 0.4));
    if (this.o.sound) setTimeout(() => Sound.thunder(1 - dist * 0.7), 300 + dist * 3500);
  }

  // drops gather under a wet element, swell and fall
  _drips(p, dt) {
    const r = p.rect, inset = (p.rb || 0) + 3, span = r.width - inset * 2;
    if (span < 6 || r.bottom > this.h || r.bottom < 0) return;
    if (!p.drip) {
      p.drip = [];
      const n = Math.max(1, Math.min(8, Math.round(span / 70)));
      for (let k = 0; k < n; k++) p.drip.push({ u: (k + 0.2 + Math.random() * 0.6) / n, s: Math.random() * 0.8, rate: rand(0.5, 1.5) });
    }
    for (const d of p.drip) {
      d.s += 0.0025 * d.rate * p.wet * dt;
      if (d.s >= 1) {
        d.s = 0; d.rate = rand(0.5, 1.5);
        const f = this._alloc();
        if (!f) continue;
        f.rain = 1; f.z = 0.9; f.sprite = this.sprites[1]; f.star = null; f.drift = true; f.shard = 0; f.stuck = 0;
        f.x = r.left + inset + d.u * span; f.y = r.bottom + 3; f.vx = 0; f.vy = 1.5; f.size = 1.6; f.alpha = 0.7;
        f.ignore = p; f.active = true;
      }
    }
  }

  _drawRain(g) {
    // falling drops: short streaks, batched into three depth layers
    const layers = [[0.8, 'rgba(180,200,225,0.42)'], [1.2, 'rgba(190,210,235,0.6)'], [1.7, 'rgba(205,222,245,0.8)']];
    g.lineCap = 'round';
    for (let L = 0; L < 3; L++) {
      const lw = layers[L][0], col = layers[L][1];
      g.beginPath();
      for (const f of this.flakes) {
        if (!f.active || !f.rain || (f.z < 0.35 ? 0 : f.z < 0.7 ? 1 : 2) !== L) continue;
        const k = f.drift ? 2.5 : 2.1; // a drip from an element is a short drop, not a streak
        g.moveTo(f.x, f.y); g.lineTo(f.x - f.vx * k, f.y - f.vy * k);
      }
      g.lineWidth = lw; g.strokeStyle = col; g.stroke();
    }
    // wet sheen on element tops, and drops hanging underneath
    g.fillStyle = 'rgba(210,228,250,0.55)';
    for (const p of this._pileList()) {
      if (p.ground || !p.wet || !p.rect) continue;
      const r = p.rect;
      g.globalAlpha = p.wet * 0.6;
      g.fillRect(r.left + (p.rl || 0) * 0.6, r.top - 0.5, r.width - ((p.rl || 0) + (p.rr || 0)) * 0.6, 1.2);
      if (p.drip) {
        const inset = (p.rb || 0) + 3, span = r.width - inset * 2;
        for (const d of p.drip) {
          if (d.s < 0.15) continue;
          const x = r.left + inset + d.u * span, rr = 0.9 + d.s * 2.6;
          g.globalAlpha = 0.35 + d.s * 0.45;
          g.beginPath(); g.moveTo(x - rr * 0.5, r.bottom); g.quadraticCurveTo(x - rr, r.bottom + rr * 1.6, x, r.bottom + rr * 2.1);
          g.quadraticCurveTo(x + rr, r.bottom + rr * 1.6, x + rr * 0.5, r.bottom); g.fill();
        }
      }
    }
    g.globalAlpha = 1;
    // splashes
    g.fillStyle = 'rgba(215,230,250,0.8)';
    for (const s of this.splashes) { g.globalAlpha = s.life; g.fillRect(s.x - s.r * 0.5, s.y - s.r * 0.5, s.r, s.r); }
    // the puddle along the bottom, with rings where drops land
    if (this.puddle > 0.01) {
      const ph = 3 + this.puddle * 9, y0 = this.h - ph;
      const gr = g.createLinearGradient(0, y0, 0, this.h);
      gr.addColorStop(0, 'rgba(150,175,205,0)'); gr.addColorStop(0.35, 'rgba(150,175,205,' + (0.22 * this.puddle).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(120,145,180,' + (0.4 * this.puddle).toFixed(3) + ')');
      g.globalAlpha = 1; g.fillStyle = gr; g.fillRect(0, y0, this.w, ph);
    }
    g.strokeStyle = 'rgba(220,235,255,0.9)'; g.lineWidth = 0.8;
    for (const r of this.rings) {
      g.globalAlpha = r.life * 0.55;
      g.beginPath(); g.ellipse(r.x, r.y, r.r, r.r * 0.28, 0, 0, TAU); g.stroke();
    }
    g.globalAlpha = 1;
  }

  // lite-cut:end

  _onResize() { this._resize(); this._measureDirty = true; }
  _onScroll() { this._inputAt = this.last; this._measureDirty = true; this._occAt = (this.last || performance.now()) + 250; this._scrollT = this.last; }
  _onPtr(e) {
    const p = this.ptr, now = performance.now();
    if (p.active) {
      const dt = Math.max(8, now - p.t) / 16.667;
      // smoothed velocity in px per 60fps frame
      p.vx += ((e.clientX - p.x) / dt - p.vx) * 0.5;
      p.vy += ((e.clientY - p.y) / dt - p.vy) * 0.5;
    }
    p.px = p.active ? p.x : e.clientX; p.py = p.active ? p.y : e.clientY;
    p.x = e.clientX; p.y = e.clientY; p.t = now; p.active = true;
    if (e.pointerType === 'touch') p.down = true;
  }
  /* Touch: a tap is never blocked (buttons under the snow keep working). A drag that starts on snow
     and first moves sideways digs (and can then be flicked to throw); one that first moves up or down scrolls. */
  // prefers-reduced-motion: sparser, calmer snow without gusts (applied again after every set())
  _calm() {
    if (!this.reduced) return;
    this.o.density *= 0.35;
    this.o.gusts = false;
    this.o.wind *= 0.3;
  }

  _onTouchStart(e) {
    this._inputAt = this.last;
    this._touch = null;
    if (e.touches.length !== 1) return;
    const t = e.touches[0];
    if (this._snowAt(t.clientX, t.clientY)) { this._touch = { x: t.clientX, y: t.clientY, decided: false, dig: false }; this._askMotion(); }
  }

  _onTouchMove(e) {
    if (!this.o.interactive) return;
    const T = this._touch;
    if (!T || e.touches.length !== 1) return;
    const t = e.touches[0];
    if (!T.decided) {
      const dx = t.clientX - T.x, dy = t.clientY - T.y;
      if (!dx && !dy) return;
      // decide on the very first move (browsers ignore cancels once a scroll has begun):
      // sideways claims the gesture for digging (a later flick up still throws), up/down scrolls
      T.decided = true;
      T.dig = Math.abs(dx) >= Math.abs(dy);
    }
    if (T.dig && e.cancelable) e.preventDefault();
  }

  // is there snow (a pile, a splat or frost) under this point?
  _snowAt(x, y) {
    for (const p of this._pileList()) {
      if (!p.snow || p.ground) continue;
      const r = p.rect;
      if (x < r.left - 4 || x > r.right + 4) continue;
      const ci = clamp(Math.floor((x - r.left) / p.colW), 0, p.cols.length - 1);
      if (p.cols[ci] < 1) continue;
      const surf = r.top + p.base[ci] - p.cols[ci];
      if (y > surf - 22 && y < r.top + 12) return true;
    }
    for (const s of this.glassSplats) if (Math.hypot(x - s.x, y - s.y) < s.R) return true;
    return false;
  }

  _onPtrDown(e) {
    this._onPtr(e); this.ptr.down = true; this.ptr.px = e.clientX; this.ptr.py = e.clientY;
    if (this._findGolden(e.clientX, e.clientY)) return;
    if (this.o.fall === 'confetti' && !this.reduced) this.burst(e.clientX, e.clientY);
    if (this.o.rollSnowman) this._grab(e.clientX, e.clientY);
  }
  _onPtrUp(e) { if (this.held) this._dropProp(); else if (this.ptr.down) this._release(); this.ptr.down = false; if (e.type !== 'pointerup' || e.pointerType === 'touch') this.ptr.active = false; }

  /* pointer: local gust on flakes + digging in piles */
  _pointer(dt, piles) {
    const p = this.ptr;
    if (!p.active) return;
    if (performance.now() - p.t > 120) { p.vx *= 0.8; p.vy *= 0.8; } // pointer stopped
    const speed = Math.hypot(p.vx, p.vy);
    if (speed > 0.3) {
      const R = this.o.pointerRadius, R2 = R * R, k = 0.09 * this.o.pointerStrength * dt;
      const cap = 14;
      const pvx = clamp(p.vx, -cap, cap), pvy = clamp(p.vy, -cap, cap);
      for (const f of this.flakes) {
        if (!f.active) continue;
        const dx = f.x - p.x, dy = f.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 > R2) continue;
        const fall = 1 - Math.sqrt(d2) / R;
        const w = fall * fall * k * (0.5 + f.z);
        f.vx += pvx * w;
        f.vy += pvy * w * 0.6;
        if (f.vy < -2.5) f.vy = -2.5;
        if (!f.drift && f.vy < 0.2) f.drift = true; // lifted flakes follow drift physics, then fall again
      }
    }
    // breaking icicles: a fast swipe, a click or a tap snaps any icicle the pointer passes through
    if (this.o.icicles && (speed > 2 || p.down)) {
      for (const pile of piles) {
        if (pile.ground) continue;
        const r = pile.rect;
        if (p.x < r.left - 6 || p.x > r.right + 6 || p.y < r.bottom - 4 || p.y > r.bottom + 26) continue;
        const ci = Math.floor((p.x - r.left) / pile.colW);
        for (let i = Math.max(0, ci - 3); i <= Math.min(pile.cols.length - 1, ci + 3); i++) {
          const L = pile.ice[i];
          if (L < 1) continue;
          const x = r.left + (i + 0.5) * pile.colW, y0 = r.bottom;
          if (Math.abs(p.x - x) < 5 && p.y > y0 - 4 && p.y < y0 + L + 4) this._breakIcicle(pile, i, p.vx);
        }
      }
    }
    // wiping the glass: dragging clears frost and stuck snow along the path
    if (p.down) {
      const st = Math.max(1, Math.ceil(Math.hypot(p.x - p.px, p.y - p.py) / 10));
      for (let s2 = 1; s2 <= st; s2++) this._wipe(p.px + (p.x - p.px) * s2 / st, p.py + (p.y - p.py) * s2 / st, this.o.glass === 'frost' ? 11 : 28); // narrow in frost: you can write in it
    }
    // digging: sweep along the pointer's path since last frame
    if (this.held) { this.held.x = p.x; this.held.y = p.y; p.px = p.x; p.py = p.y; return; }
    if (!piles.length || (!p.down && !(this.o.hoverDig && speed > 0.8))) { p.px = p.x; p.py = p.y; return; }
    const steps = Math.max(1, Math.ceil(Math.hypot(p.x - p.px, p.y - p.py) / 6));
    for (let s = 1; s <= steps; s++) {
      const x = p.px + (p.x - p.px) * s / steps, y = p.py + (p.y - p.py) * s / steps;
      for (const pile of piles) this._dig(pile, x, y, p.down ? 1 : 0.35);
    }
    p.px = p.x; p.py = p.y;
  }

  /* ---------- snowballs ---------- */
  _ballR(amount) { return Math.min(13, 2.5 + Math.sqrt(amount) * 1.5); }

  /* a lump of packed snow breaking off: flies with gravity, sheds powder, bursts on impact */
  _lump(x, y, amt, vx, vy) {
    if (this.balls.length > 50) return;
    this.balls.push({ x, y, r: Math.min(6.5, 1.6 + Math.sqrt(amt) * 1.7), amt, vx, vy, rot: rand(0, TAU), age: 0, lump: true });
  }

  _release() {
    const amt = this.carry;
    this.carry = 0;
    if (amt < 1.5) return;
    const p = this.ptr;
    // a big ball, or one let go gently, is set down instead of thrown
    if (this.o.rollSnowman && amt >= 14 && (amt > 60 || Math.hypot(p.vx, p.vy) < 3)) {   // (big ones are thrown by _rollStep)
      const r = this._heldR(amt);
      if (this.rolled.length >= 20) { const i = this.rolled.findIndex(b => !b.man); if (i >= 0) this.rolled.splice(i, 1); }
      // a heavy ball flies too, just slower and shorter than a small one
      const heavy = clamp(16 / r, 0.3, 0.9), fast = Math.hypot(p.vx, p.vy) >= 3;
      this.rolled.push({ x: p.x, y: p.y - r + 4, r, r0: r, amt, on: null,
        vx: fast ? clamp(p.vx * heavy, -18, 18) : 0, vy: fast ? clamp(p.vy * heavy, -16, 16) : 0 });
      return;
    }
    this.balls.push({
      x: p.x, y: p.y, r: this._ballR(Math.min(60, amt)), amt: Math.min(60, amt),
      vx: clamp(p.vx * 1.15, -40, 40), vy: clamp(p.vy * 1.15, -40, 40), rot: 0, age: 0
    });
  }

  // a snowball coming in from another screen at an edge: y, vx, vy as fractions of the screen
  receiveBall(m) {
    if (this.balls.length > 50 || !m) return;
    const amt = clamp(+m.amt || 6, 1.5, 60), r = this._ballR(amt), left = m.edge === 'left';
    const vx = Math.abs(clamp(+m.vx || 0.01, -0.05, 0.05)) * this.w;
    this.balls.push({ x: left ? -r : this.w + r, y: clamp(+m.y || 0.4, 0, 1) * this.h, r, amt,
      vx: clamp(left ? vx : -vx, -40, 40), vy: clamp((+m.vy || 0) * this.h, -40, 40), rot: 0, age: 6, id: m.id, hops: (m.hops || 0) + 1, from: m.from });
  }

  _updateBalls(dt, piles) {
    for (let k = this.balls.length - 1; k >= 0; k--) {
      const b = this.balls[k];
      const py = b.y;
      b.vy += 0.32 * dt;
      b.vx += (this.windNow * 0.3 - b.vx) * 0.003 * dt;
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.rot += b.vx * 0.02 * dt;
      if (b.lump) {
        // sheds powder as it tumbles; strong wind can crumble it in mid-air
        if (Math.random() < 0.12 * dt) {
          const f = this._alloc();
          if (f) {
            f.x = b.x + rand(-b.r, b.r); f.y = b.y + rand(-b.r, b.r) * 0.5;
            f.vx = b.vx * 0.5 + rand(-0.3, 0.3); f.vy = b.vy * 0.4;
            f.z = rand(0.55, 0.9); f.size = rand(0.6, 1.4); f.alpha = rand(0.7, 1);
            f.sprite = this.sprites[(Math.random() * 3) | 0];
            f.drift = true; f.shard = 0; f.star = null; f.ignore = null;
            f.phase = rand(0, TAU); f.flutter = rand(0.1, 0.3); f.rot = 0; f.vr = 0;
            b.amt *= 0.985; b.r = Math.max(1.4, b.r * 0.996);
          }
        }
        if (Math.abs(this.windNow) > 2.6 && Math.random() < 0.012 * dt) {
          this.balls.splice(k, 1); this._splat(b, b.y, true); continue;
        }
      }
      b.age += dt;
      let hit = null;
      if (b.x < -60 || b.x > this.w + 60 || b.y > this.h + 60) {
        this.balls.splice(k, 1);
        // passed on to whoever listens (so it can arrive on another screen): heights and speeds as fractions
        if (this.o.onBallExit && !b.lump && b.y < this.h && (b.x < 0 ? b.vx < 0 : b.vx > 0)) {
          try { this.o.onBallExit({ edge: b.x < 0 ? 'left' : 'right', y: b.y / this.h, vx: b.vx / this.w, vy: b.vy / this.h, amt: b.amt, id: b.id, hops: b.hops || 0, from: b.from }); } catch (e) {}
        }
        continue;
      }
      for (const pl of piles) {
        const r = pl.rect;
        if (b.x < r.left - b.r * 0.5 || b.x > r.right + b.r * 0.5) continue;
        const ci = clamp(Math.floor((b.x - r.left) / pl.colW), 0, pl.cols.length - 1);
        const surf = r.top + pl.base[ci] - pl.cols[ci];
        if (py + b.r <= surf + 2 && b.y + b.r >= surf) { hit = { pl, top: true, y: surf }; break; }
        // smacks into the face of an element
        if (!pl.ground && b.y > r.top && b.y < r.bottom && b.x > r.left && b.x < r.right) { hit = { pl, top: false, y: b.y }; break; }
      }
      if (!hit && !b.lump && b.age >= 6 && ((b.age | 0) % 2 === 0)) {
        // any visible element counts as a target: a panel, an image, a heading, a sidebar
        const el = this._paintedAt(b.x, b.y);
        if (el) {
          const r = el.getBoundingClientRect();
          if (r.width > 8 && r.height > 8 && r.width * r.height < this.w * this.h * 0.6) hit = { pl: null, el, top: false, y: b.y };
        }
      }
      if (!hit || b.age < 6) continue;
      this.balls.splice(k, 1);
      if (this.o.onBallHit) try { this.o.onBallHit({ x: b.x, y: b.y, el: hit.pl ? hit.pl.el : hit.el, top: hit.top, ball: b }); } catch (e) {}
      if (!hit.pl) { this._splat(b, b.y, false, hit.el); continue; }
      hit.pl.urgent = true;
      if (hit.top) this._deposit(hit.pl, b.x, Math.min(hit.pl.maxH * 0.5, b.amt * (b.lump ? 0.5 : 0.35)));
      this._splat(b, hit.top ? hit.y - b.r * 0.3 : b.y, hit.top, hit.top ? null : hit.pl.el);
    }
    for (let k = this.splats.length - 1; k >= 0; k--) {
      const s = this.splats[k];
      s.life -= dt / 60 / 25; // stays stuck for a while, then melts away
      if (!s.top && s.dy < s.slideMax) s.dy += 0.01 * dt; // wet snow slides down a little
      if (s.life <= 0) this.splats.splice(k, 1);
    }
  }

  // the visible thing at a point: an element that paints a background, a border, media or a control
  // (invisible layout wrappers don't stop a snowball). Gives up at <body>.
  _paintedAt(x, y) {
    let el = deepAt(x, y);
    for (let d = 0; el && d < 8; d++, el = up(el)) {
      if (el === document.body || el === document.documentElement) return null;
      if (this._isOwn(el)) return null;
      if (/^(IMG|VIDEO|CANVAS|SVG|INPUT|BUTTON|SELECT|TEXTAREA|IFRAME)$/i.test(el.tagName)) return el;
      const cs = getComputedStyle(el);
      if (cs.backgroundImage !== 'none') return el;
      const m = cs.backgroundColor.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.3)) return el;
      if (parseFloat(cs.borderTopWidth) > 0 && cs.borderTopStyle !== 'none') return el;
    }
    return null;
  }

  _isOwn(el) { return el === this.canvas || (el.closest && el.closest('[data-snow-own]')); }

  _splat(b, y, onTop, el) {
    if (this.o.sound) { if (b.lump) Sound.puff(b.amt); else Sound.thud(b.r); }
    const speed = Math.hypot(b.vx, b.vy);
    // burst of powder
    const n = b.lump ? Math.min(18, 4 + Math.round(b.amt * 3)) : Math.min(40, 8 + Math.round(b.amt * 1.5));
    for (let q = 0; q < n; q++) {
      const f = this._alloc();
      if (!f) break;
      const a = rand(0, TAU), v = rand(0.5, 1.5) + speed * rand(0.05, 0.2);
      f.x = b.x + Math.cos(a) * b.r * 0.5; f.y = y + Math.sin(a) * b.r * 0.5;
      f.vx = Math.cos(a) * v - b.vx * 0.1; f.vy = Math.sin(a) * v - (onTop ? 1.2 : 0.3);
      f.z = rand(0.55, 0.95); f.size = rand(0.7, 2.2); f.alpha = rand(0.7, 1);
      f.sprite = this.sprites[(Math.random() * 3) | 0];
      f.drift = true; f.shard = 0; f.star = null; f.ignore = null;
      f.phase = rand(0, TAU); f.flutter = rand(0.1, 0.4); f.rot = 0; f.vr = 0;
    }
    // splat mark: an irregular clump of blobs stuck to the page
    if (!onTop && !b.lump) {
      const blobs = [];
      const m = 6 + ((Math.random() * 5) | 0);
      for (let q = 0; q < m; q++) {
        const a = rand(0, TAU), d = rand(0, b.r * 1.1);
        blobs.push([Math.cos(a) * d + b.vx * 0.15 * (d / b.r), Math.sin(a) * d * 0.8, rand(0.3, 0.75) * b.r]);
      }
      // stored relative to the element it hit, so it scrolls and moves with it
      const r = el ? el.getBoundingClientRect() : { left: 0, top: 0, height: 1e9 };
      this.splats.push({ el: el || null, ox: b.x - r.left, oy: y - r.top, dy: 0, slideMax: Math.max(0, Math.min(40, r.bottom - y - b.r)), blobs, life: 1, top: false, x: b.x, y });
    }
  }

  _drawBall(g, x, y, r, rot) {
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
    gr.addColorStop(0, '#ffffff');
    gr.addColorStop(0.65, '#eef3fb');
    gr.addColorStop(1, '#c3d3ea');
    g.fillStyle = gr;
    g.beginPath();
    // slightly lumpy outline
    for (let i = 0; i <= 12; i++) {
      const a = i / 12 * TAU, rr = r * (1 + 0.06 * Math.sin(a * 3 + rot) + 0.04 * Math.sin(a * 5 - rot * 2));
      g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr);
    }
    g.closePath();
    g.fill();
  }

  _drawSnowballs(g) {
    for (const s of this.splats) {
      if (s.el) {
        if (!s.el.isConnected) { s.life = 0; continue; }
        // follow the element (rect is cheap here: a handful of splats at most)
        const r = s.el.getBoundingClientRect();
        if (r.width === 0 && r.height === 0) continue;
        s.x = r.left + s.ox; s.y = r.top + s.oy + s.dy;
        if (s.y < -40 || s.y > this.h + 40) continue;
      }
      g.globalAlpha = Math.min(1, s.life * 2) * 0.95;
      // soft shadow so the splat reads on light surfaces too
      g.fillStyle = 'rgba(70,100,145,0.28)';
      for (const [dx, dy, r] of s.blobs) { g.beginPath(); g.arc(s.x + dx + 0.8, s.y + dy + 1.6, r * 0.92, 0, TAU); g.fill(); }
      for (const [dx, dy, r] of s.blobs) {
        const gr = g.createRadialGradient(s.x + dx, s.y + dy, 0, s.x + dx, s.y + dy, r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.75, '#eef3fb'); gr.addColorStop(1, 'rgba(200,215,238,0.9)');
        g.fillStyle = gr;
        g.beginPath(); g.arc(s.x + dx, s.y + dy, r, 0, TAU); g.fill();
      }
    }
    g.globalAlpha = 1;
    for (const b of this.balls) this._drawBall(g, b.x, b.y, b.r, b.rot);
    if (this.carry >= 1.5 && this.ptr.down) {
      const r = this._heldR(this.carry);
      if (r > 14) this._drawBall(g, this.ptr.x, this.ptr.y - r + 4, r, this.ptr.x * 0.05);
      else this._drawBall(g, this.ptr.x + 4, this.ptr.y - 4, r, 0);
    }
  }

  _breakIcicle(pile, i, pushX) {
    if (this.o.sound) Sound.tinkle();
    const L = pile.ice[i];
    pile.ice[i] = 0;
    // stop it regrowing for a while
    pile.rnd2[i] = 1;
    setTimeout(() => { if (pile.rnd2) pile.rnd2[i] = Math.random() * 0.07; }, 20000 + Math.random() * 20000);
    const x = pile.rect.left + (i + 0.5) * pile.colW, y0 = pile.rect.bottom;
    const pieces = L > 8 ? 3 : L > 4 ? 2 : 1;
    let y = y0;
    for (let k = 0; k < pieces; k++) {
      const f = this._alloc();
      if (!f) return;
      const len = L / pieces;
      f.shard = len; f.drift = false; f.star = null; f.ignore = null;
      f.x = x + rand(-1, 1); f.y = y + len / 2; y += len;
      f.vx = clamp(pushX, -10, 10) * rand(0.2, 0.5) + rand(-0.6, 0.6);
      f.vy = rand(0, 0.6); // snaps off and drops
      f.rot = rand(-0.2, 0.2); f.vr = rand(-0.25, 0.25) * (1 + Math.abs(pushX) * 0.1);
      f.w = 1 + L * 0.06 * (1 - k / pieces);
      f.alpha = 0.9; f.z = 1; f.size = 1; f.phase = 0; f.flutter = 0;
    }
  }

  _dig(p, x, y, power) {
    // a big ball in hand rolls: it picks up the snow under its whole width
    const r = p.rect, big = this.ptr.down && this.o.rollSnowman && this.carry > 20;
    const R = big ? Math.max(this.o.digRadius, this._heldR(this.carry) * 0.8) : this.o.digRadius;
    if (x < r.left - R || x > r.right + R) return;
    const cols = p.cols, n = cols.length;
    const c0 = Math.max(0, Math.floor((x - R - r.left) / p.colW));
    const c1 = Math.min(n - 1, Math.floor((x + R - r.left) / p.colW));
    for (let i = c0; i <= c1; i++) {
      const surf = r.top + p.base[i] - cols[i];
      if (cols[i] < 0.3 || (p.open && !p.open[i]) || y < surf - R * 0.6 || y > r.top + R * 0.5) continue;
      const cx = r.left + (i + 0.5) * p.colW;
      const w = 1 - Math.abs(cx - x) / (R + 1);
      if (w <= 0) continue;
      const take = Math.min(cols[i], (0.6 + cols[i] * 0.25) * w * power);
      cols[i] -= take;
      p.urgent = true;
      if (this.o.sound) Sound.crunch(take * power);
      if (this.ptr.down && this.o.snowballs && this.carry < (this.o.rollSnowman ? 900 : 60)) { this.carry += this.carry > 60 ? take * 0.5 : take; continue; }
      // removed snow spills out as falling clumps, thrown along the pointer motion
      p.digAcc = (p.digAcc || 0) + take;
      if (p.digAcc > 2.2) {
        this._lump(cx, r.top + p.base[i] - cols[i] - 2, p.digAcc * 0.8, this.ptr.vx * 0.35 + rand(-0.6, 0.6), rand(-2.2, -0.6) + this.ptr.vy * 0.2);
        p.digAcc = 0;
      } else if (Math.random() < take * 0.5) {
        const f = this._spawnDrift(p, i, this.ptr.vx * 0.25, true);
        if (f) { f.vx += rand(-0.8, 0.8) + this.ptr.vx * 0.15; f.vy = rand(-1.4, 0.3); f.size = rand(1, 2.6); }
      }
    }
  }
  _onVis() {
    if (document.hidden) { cancelAnimationFrame(this.raf); this.raf = 0; if (Sound.ctx) Sound.ctx.suspend(); }
    else if (Sound.ctx && this.o.sound) Sound.ctx.resume();
    if (document.hidden) return;
    else if (this.running && !this.raf) { this.last = performance.now(); this.raf = requestAnimationFrame(this._loop); }
  }

  /* ---------- piles ---------- */
  _scan() {
    this._scanNo = (this._scanNo || 0) + 1;
    this._lastScan = this.last || performance.now();
    if (!this.o.pile) return;
    let els;
    try { els = [...document.querySelectorAll(this.o.pileSelector)]; } catch (e) { els = []; }
    // web components: look inside their open shadow roots too (found a little at a time, see _walkRoots)
    if (this.o.shadowDom && this._roots) {
      for (const root of this._roots) {
        if (!root.host.isConnected) continue;
        try { for (const el of root.querySelectorAll(this.o.pileSelector)) els.push(el); } catch (e) { /* bad selector */ }
      }
    }
    const cards = this.o.autoPile && this._cards;
    if (cards) els = [...els.filter(el => !this._inCard(el)), ...cards.keys()];
    const seen = new Set();
    for (const el of els) {
      if (el === this.canvas || (el.closest && el.closest('[data-snow-own]'))) continue;
      seen.add(el);
      if (!this.piles.has(el)) {
        this.piles.set(el, { el, cols: null, rect: null, visible: false, idx: (this._pid = (this._pid || 0) + 1) });
        if (this.ro) this.ro.observe(el);
        if (this.io) this.io.observe(el);
      }
    }
    for (const [el] of this.piles) if (!seen.has(el)) { this.piles.delete(el); if (this.ro) this.ro.unobserve(el); if (this.io) this.io.unobserve(el); }
    this._measure();
    // overlaps rarely change while nothing scrolls: re-check them only every third scan (~2 s)
    if (this._scanNo % 3 === 1) this._occQueue = [...this.piles.values()].filter(p => p.visible);
  }

  /* Which parts of each element's top edge are actually visible? Anything drawn over the edge
     (a sticky header, a modal, an overlapping badge, a scroll container's clipping) hides the snow
     there and stops flakes landing on it. */
  /* ---------- how light is the page behind a point? (0 dark .. 1 white) ---------- */
  _bgLum(x, y) {
    let el = deepAt(x, y);
    const first = el;
    // page colours rarely change: remember each element's answer for a few seconds
    const hit = first && this.lumCache.get(first);
    if (hit && this.t - hit.t < 4) return hit.v;
    const v = this._bgLumOf(el);
    if (first) this.lumCache.set(first, { v, t: this.t });
    return v;
  }

  _bgLumOf(el) {
    while (el && el.nodeType === 1) {
      if (el === this.canvas) { el = up(el); continue; }
      const cs = getComputedStyle(el);
      const img = cs.backgroundImage;
      if (img && img !== 'none') {
        // gradients: average their colours; pictures: unknown, call it medium
        const cols = img.match(/rgba?\([^)]+\)/g);
        if (!cols) return 0.5;
        let sum = 0;
        for (const c of cols) sum += lumOf(c);
        return sum / cols.length;
      }
      const c = cs.backgroundColor;
      const m = c.match(/[\d.]+/g);
      if (m && (m.length < 4 || +m[3] > 0.5)) return lumOf(c);
      el = up(el);
    }
    return 1; // nothing painted: the browser's default white
  }

  // a coarse map of the viewport's brightness, refreshed a few cells per frame
  _updateLum() {
    if (this.o.contrast !== 'auto') return;
    const C = LUM_CELL, cw = Math.ceil(this.w / C), ch = Math.ceil(this.h / C);
    if (!this.lum || this.lumW !== cw || this.lumH !== ch) { this.lum = new Float32Array(cw * ch); this.lumW = cw; this.lumH = ch; this.lumIdx = 0; }
    const n = cw * ch;
    if (!n) return; // zero-size window (minimised, hidden iframe)
    // a full sweep takes ~1 s; when the page is still, go 4x slower. While it scrolls, wait:
    // the colours under the snow hardly change, and hit tests are dearest then
    const since = this.last - (this._scrollT || -1e9);
    if (since < 400 && this.anyLight !== undefined) return;
    if (since > 1500 && (this._frameNo & 3)) return;
    for (let q = 0; q < 2 && performance.now() < (this._readEnd || Infinity); q++) {
      const k = this.lumIdx = (this.lumIdx + 1) % n;
      const i = k % cw, j = (k / cw) | 0;
      this.lum[k] = this._bgLum(Math.min(this.w - 1, i * C + C / 2), Math.min(this.h - 1, j * C + C / 2));
    }
    // is any part of the page light enough to need outlines? (lets dark pages skip the per-flake check)
    if (this.lumIdx === 0 || this.lumIdx === 1 || this.anyLight === undefined) { let a = false; for (let q = 0; q < n; q++) if (this.lum[q] > 0.55) { a = true; break; } this.anyLight = a; }
  }

  _lightAt(x, y) {
    if (this.o.contrast === true) return 1;
    if (this.o.contrast !== 'auto' || !this.lum) return 0;
    const i = clamp((x / LUM_CELL) | 0, 0, this.lumW - 1), j = clamp((y / LUM_CELL) | 0, 0, this.lumH - 1);
    // 0 on dark pages, ramping to 1 on white
    return clamp((this.lum[j * this.lumW + i] - 0.55) / 0.3, 0, 1);
  }

  _occlusion(queue) {
    if (typeof document.elementFromPoint !== 'function') { queue.length = 0; return; }
    const tops = new Map(); // cache: avoid re-reading the same child's rect
    // a fixed budget of hit tests per frame, however many elements there are
    let budget = 48;
    while (queue.length && budget > 0 && performance.now() < this._readEnd) {
      const p = queue.shift();
      if (!p.visible || !p.cols) continue;
      const n = p.cols.length, r = p.rect, el = p.el;
      if (!p.open || p.open.length !== n) p.open = new Uint8Array(n).fill(1);
      const step = Math.max(1, Math.round(12 / p.colW));
      budget -= Math.ceil(n / step);
      let last = 1;
      for (let i = 0; i < n; i++) {
        if (i % step === 0 || i === n - 1) {
          const x = r.left + (i + 0.5) * p.colW, y = r.top + p.base[i] + 2;
          if (x < 0 || x >= this.w || y < 0 || y >= this.h) last = 1;
          else {
            const hit = deepAt(x, y);
            // a child that pokes out above the edge (a badge, a tab) covers it too
            if (!hit || hit === el) last = 1;
            else if (!deepContains(el, hit)) last = 0;
            else {
              let t = tops.get(hit);
              if (t === undefined) { t = hit.getBoundingClientRect().top; tops.set(hit, t); }
              last = t >= r.top - 0.5 ? 1 : 0;
            }
          }
        }
        if (p.open[i] !== last) p.urgent = true;
        p.open[i] = last;
      }
    }
  }

  _measure() {
    this._measureDirty = false;
    // line the page layer up with the screen at this very moment (the rects below are read now too)
    const pc = this.pileCanvas;
    if (pc) {
      const r = pc.getBoundingClientRect();
      if (r.left || r.top) { this._pcX -= r.left; this._pcY -= r.top; pc.style.transform = 'translate(' + this._pcX + 'px,' + this._pcY + 'px)'; }
    }
    const sy = window.scrollY || 0, dsy = sy - (this._measSY == null ? sy : this._measSY);
    this._measSY = sy;
    for (const p of this.piles.values()) {
      const el = p.el;
      // off-screen (per IntersectionObserver): don't touch layout for it at all
      if (!el.isConnected || p.inView === false) { p.visible = false; continue; }
      let r = el.getBoundingClientRect();
      // a heading: the snow sits on the letters of its first line, not on the empty block around them
      if (/^H[1-6]$/.test(el.tagName) && !el.hasAttribute('data-snow-pile') && r.bottom > 0 && r.top < this.h) r = this._textTop(el, r, p.cs);
      let ok = r && r.width >= 24 && r.height >= 12 && r.bottom > 0 && r.top < this.h + 50 && r.right > 0 && r.left < this.w;
      const card = this.o.autoPile && this._cards && this._cards.get(el);
      p.row = !!(card && card.row);
      if (ok && this.o.autoPile && r.width < 72 && isControl(el) && !el.hasAttribute('data-snow-pile')) ok = false; // icon buttons, avatars
      // layout tables (a page built from one big table): not a surface anyone sees as a "thing"
      if (ok && el.tagName === 'TABLE' && !el.hasAttribute('data-snow-pile') &&
          (el.querySelector('table') || r.height > this.h * 2)) ok = false; // nested tables = page layout
      let hidden = false, rl = 0, rr = 0;
      if (ok) {
        if (!p.cs || (this._scanNo % 6) === 0) p.cs = getComputedStyle(el);
        const cs = p.cs;
        hidden = cs.visibility === 'hidden' || cs.display === 'none' || parseFloat(cs.opacity) < 0.05;
        rl = parseFloat(cs.borderTopLeftRadius) || 0;
        rr = parseFloat(cs.borderTopRightRadius) || 0;
        p.rb = Math.max(parseFloat(cs.borderBottomLeftRadius) || 0, parseFloat(cs.borderBottomRightRadius) || 0);
        const lim = Math.min(r.width / 2, r.height);
        rl = Math.min(rl, lim); rr = Math.min(rr, lim);
      }
      p.visible = ok && !hidden;
      const n = Math.max(2, Math.ceil(r.width / COL));
      if (!p.cols || p.cols.length !== n) {
        const old = p.cols;
        p.cols = new Float32Array(n);
        if (old) for (let i = 0; i < n; i++) p.cols[i] = old[Math.floor(i / n * old.length)];
        this._tables(p, n);
      }
      p.maxH = p.row ? Math.min(6, this.o.maxPileHeight) : this.o.maxPileHeight; // on list rows a thin layer: the text above stays readable
      if ((p.row || /^H[1-6]$/.test(el.tagName)) && p.iceIdx && p.iceIdx.length) p.iceIdx = []; // no icicles hanging through the letters
      // fixed or sticky (didn't move while the page scrolled): keep its snow on the screen-pinned layer
      if (Math.abs(dsy) > 2 && p.rect) p.pinned = Math.abs(r.top - p.rect.top) < 0.5;
      // moved by itself (not by scrolling): follow it every frame until things are still again
      else if (!dsy && p.rect && (Math.abs(r.top - p.rect.top) > 0.5 || Math.abs(r.left - p.rect.left) > 0.5)) this._movingUntil = (this.last || 0) + 700;
      p.rect = { left: r.left, top: r.top, width: r.width, right: r.right, bottom: r.bottom };
      p.colW = r.width / n;
      // inside a container that cuts off what sticks out sideways (a carousel strip, a scrolling
      // panel): the snow is cut at the container's sides too, every frame, even while sliding
      if (p.clipEl === undefined) p.clipEl = this._clipParent(el);
      if (p.clipEl) { const c = p.clipEl.getBoundingClientRect(); p.clipL = c.left; p.clipR = c.right; }
      // an image with see-through parts (a logo): the snow follows its visible top edge
      const shape = el.tagName === 'IMG' ? this._imgShape(el) : null;
      if (shape) {
        if (p.shape !== shape || !p.base || p.base.length !== n || p.shapeH !== r.height) {
          p.shape = shape; p.shapeH = r.height; p.rl = p.rr = 0;
          this._occAt = this._occAt || (this.last || 0) + 50; // check again what covers the new surface
          p.base = new Float32Array(n); p.shapeCap = new Float32Array(n);
          const m = shape.length;
          for (let i = 0; i < n; i++) p.base[i] = shape[Math.min(m - 1, Math.floor((i + 0.5) / n * m))] * r.height;
          for (let i = 0; i < n; i++) {
            const b = p.base[i], l = p.base[Math.max(0, i - 1)], rt = p.base[Math.min(n - 1, i + 1)];
            const steep = Math.max(Math.abs(b - l), Math.abs(b - rt)) / p.colW;
            // nothing there, or too steep to hold snow
            p.shapeCap[i] = b >= r.height - 0.5 ? 0 : steep > 1.2 ? 0 : steep > 0.5 ? this.o.maxPileHeight * 0.3 : this.o.maxPileHeight;
            p.cols[i] = Math.min(p.cols[i], p.shapeCap[i]);
          }
        }
      } else if (p.shape) { p.shape = null; p.shapeCap = null; p.base = null; }
      // base[i]: how far the element's real top surface sits below rect.top (rounded corners)
      if (!shape && (!p.base || p.base.length !== n || p.rl !== rl || p.rr !== rr)) {
        p.base = new Float32Array(n); p.rl = rl; p.rr = rr;
        for (let i = 0; i < n; i++) {
          const x = (i + 0.5) * p.colW;
          let b = 0;
          if (rl > 0 && x < rl) { const dx = rl - x; b = rl - Math.sqrt(Math.max(0, rl * rl - dx * dx)); }
          else if (rr > 0 && x > r.width - rr) { const dx = x - (r.width - rr); b = rr - Math.sqrt(Math.max(0, rr * rr - dx * dx)); }
          p.base[i] = b;
        }
        // snow can't sit on a steep slope
        for (let i = 0; i < n; i++) {
          const rad = (i * p.colW < r.width / 2) ? rl : rr;
          const slope = rad > 0 ? p.base[i] / rad : 0;
          p.cols[i] = Math.min(p.cols[i], this._cornerCap(slope));
        }
      }
      if (this._warmed && !p.prefilled) this._prefillPile(p, this.o.warmup);
    }
    this._measureGround();
  }

  // the nearest ancestor that clips its content sideways (overflow other than visible), or null
  _clipParent(el) {
    for (let n = el.parentElement; n && n !== document.body && n !== document.documentElement; n = n.parentElement) {
      const ox = getComputedStyle(n).overflowX;
      if (ox !== 'visible') return n;
    }
    return null;
  }

  // where the letters of a heading's first line start: the line's own width, and the top of the
  // capital letters (about 0.72 em above the baseline) instead of the top of the line box
  _textTop(el, r, cs0) {
    const range = document.createRange();
    range.selectNodeContents(el);
    const rects = range.getClientRects();
    if (!rects.length) return r;
    const first = rects[0];
    let left = first.left, right = first.right;
    for (let k = 1; k < rects.length; k++) {
      const q = rects[k];
      if (Math.abs(q.top - first.top) > first.height * 0.5) break; // the next line
      if (q.width > 0) { left = Math.min(left, q.left); right = Math.max(right, q.right); }
    }
    const cs = cs0 || getComputedStyle(el);
    const fs = parseFloat(cs.fontSize) || first.height;
    const top = first.top + Math.max(0, (first.height - fs) / 2) + fs * 0.24;
    const h = fs * 0.76;
    return { left, right, width: right - left, top, bottom: top + h, height: h };
  }

  // the visible top edge of an image with transparency, as a fraction of its height per strip
  // (null for photos, images still loading, or images from other sites we may not read)
  _imgShape(el) {
    if (!el.complete || !el.naturalWidth || this.o.imageShapes === false) return null;
    const cache = this._shapes || (this._shapes = new Map());
    const key = el.currentSrc || el.src;
    if (cache.has(key)) return cache.get(key);
    let shape = null;
    if (/\.(png|svg|webp|gif)(\?|#|$)/i.test(key) || key.indexOf('data:image/png') === 0 || key.indexOf('data:image/svg') === 0) {
      try {
        const W = 64, H = 64, c = document.createElement('canvas');
        c.width = W; c.height = H;
        const g = c.getContext('2d', { willReadFrequently: true });
        g.drawImage(el, 0, 0, W, H);
        const d = g.getImageData(0, 0, W, H).data; // throws for images from other sites
        const prof = new Float32Array(W);
        let any = false;
        for (let x = 0; x < W; x++) {
          let y = 0;
          while (y < H && d[(y * W + x) * 4 + 3] < 60) y++;
          prof[x] = y / H;
          if (y > 1) any = true;
        }
        shape = any ? prof : null; // opaque all along the top: a plain rectangle is fine
      } catch (e) { shape = null; }
    }
    cache.set(key, shape);
    return shape;
  }

  _tables(p, n) {
    p.rnd = new Float32Array(n);
    p.rnd2 = new Float32Array(n);
    for (let i = 0; i < n; i++) { p.rnd[i] = Math.random(); p.rnd2[i] = Math.random(); }
    // the few columns that can ever grow an icicle or twinkle: loop over these, not every column
    p.iceIdx = []; p.glintIdx = [];
    for (let i = 0; i < n; i++) { if (p.rnd2[i] <= 0.07) p.iceIdx.push(i); if (p.rnd2[i] >= 0.9) p.glintIdx.push(i); }
    const oldIce = p.ice;
    p.ice = new Float32Array(n);
    if (oldIce) for (let i = 0; i < n; i++) p.ice[i] = oldIce[Math.floor(i / n * oldIce.length)];
  }

  _measureGround() {
    if (!this.o.ground || !this.o.pile) { this.ground = null; return; }
    let p = this.ground;
    if (!p) p = this.ground = { ground: true, el: null, cols: null, visible: true, rl: 0, rr: 0, idx: 0 };
    const n = Math.max(2, Math.ceil(this.w / COL));
    if (!p.cols || p.cols.length !== n) {
      const old = p.cols;
      p.cols = new Float32Array(n);
      if (old) for (let i = 0; i < n; i++) p.cols[i] = old[Math.floor(i / n * old.length)];
      p.base = new Float32Array(n);
      this._tables(p, n);
    }
    p.rect = { left: 0, top: this.h, width: this.w, right: this.w, bottom: this.h + 200 };
    p.colW = this.w / n;
    p.maxH = this.o.groundMaxHeight;
    p.visible = true;
  }

  _pileList() {
    const out = [];
    if (!this.o.pile) return out;
    for (const p of this.piles.values()) if (p.visible) out.push(p);
    if (this.ground) out.push(this.ground);
    return out;
  }

  _cornerCap(slope) {
    // slope 0 = flat top, 1 = vertical side of a rounded corner
    return slope > 0.55 ? 0 : this.o.maxPileHeight * Math.pow(1 - slope / 0.55, 1.5);
  }

  /* Snow slides off near an element's ends, so the pile rounds down towards each edge
     instead of ending in a square step: a smooth rise over the first ~W px. */
  _edgeCap(p, i, maxH) {
    if (p.ground) return maxH;
    if (p.shapeCap) maxH = Math.min(maxH, p.shapeCap[i]);
    const n = p.cols.length;
    // px from the nearer end of the flat top (rounded corners shed their snow anyway)
    const x = (i + 0.5) * p.colW;
    const d = Math.max(0, Math.min(x - (p.rl || 0) * 0.75, p.rect.width - x - (p.rr || 0) * 0.75));
    const W = Math.min(28, p.rect.width * 0.25);
    if (d >= W) return maxH;
    return Math.min(maxH, 0.6 + maxH * Math.pow(d / W, 0.85));
  }

  _deposit(p, x, amount) {
    p.snow = true;
    const cols = p.cols, n = cols.length;
    const ci = Math.floor((x - p.rect.left) / p.colW);
    const spread = 3;
    const maxH = p.maxH || this.o.maxPileHeight;
    for (let k = -spread; k <= spread; k++) {
      const i = ci + k;
      if (i < 0 || i >= n) continue;
      const w = Math.exp(-(k * k) / 4);
      let edgeCap = this._edgeCap(p, i, maxH);
      const b = p.base[i];
      if (p.shapeCap) { edgeCap = Math.min(edgeCap, p.shapeCap[i]); if (edgeCap <= 0.05) continue; }
      else if (b > 0) {
        const rad = (i * p.colW < p.rect.width / 2) ? p.rl : p.rr;
        edgeCap = Math.min(edgeCap, this._cornerCap(b / rad));
        if (edgeCap <= 0.05) continue;
      }
      cols[i] = Math.min(cols[i] + amount * w, edgeCap, maxH);
    }
  }

  _updatePile(p, dt, wind) {
    if (!p.snow) return; // nothing on it: nothing to simulate
    const cols = p.cols, n = cols.length;
    // angle of repose relaxation
    const slope = 1.6 * (p.colW / COL);
    for (let pass = 0; pass < 2; pass++) {
      for (let i = 0; i < n - 1; i++) {
        const d = cols[i] - cols[i + 1];
        if (d > slope) { const m = (d - slope) * 0.5; cols[i] -= m; cols[i + 1] += m; }
        else if (d < -slope) { const m = (-d - slope) * 0.5; cols[i + 1] -= m; cols[i] += m; }
      }
    }
    if (this.tiltX) this._slide(p, dt);
    // relaxation can push snow up against the ends: keep them rounded
    if (!p.ground) {
      const maxH = p.maxH || this.o.maxPileHeight, k = Math.ceil((Math.min(28, p.rect.width * 0.25) + Math.max(p.rl || 0, p.rr || 0)) / p.colW);
      for (let q = 0; q < k && q < n; q++) {
        const capL = this._edgeCap(p, q, maxH);
        if (cols[q] > capL) cols[q] = capL;
        const j = n - 1 - q;
        if (cols[j] > capL) cols[j] = capL;
      }
    }
    // melting / settling
    const melt = this.o.melt * dt;
    if (melt > 0) for (let i = 0; i < n; i++) if (cols[i] > 0) cols[i] = Math.max(0, cols[i] - melt);

    // icicles: a few columns under deep snow slowly grow one; they shrink when the snow is gone
    if (this.o.icicles && !p.ground) {
      const ice = p.ice;
      for (const i of p.iceIdx) {
        const xi = (i + 0.5) * p.colW;
        if (xi < (p.rb || 0) + 2 || xi > p.rect.width - (p.rb || 0) - 2) { ice[i] = 0; continue; }
        const maxLen = 6 + p.rnd[i] * 20;
        // meltwater from a few px of snow is enough; deeper snow feeds it faster
        // meltwater runs along the surface, so what matters is the snow around this spot
        let m = 0, c = 0;
        for (let q = Math.max(0, i - 5); q <= Math.min(n - 1, i + 5); q++) { m += cols[q]; c++; }
        m /= c;
        if (m > 1.4) ice[i] = Math.min(maxLen, ice[i] + 0.012 * dt * (0.5 + p.rnd[i]) * Math.min(3, m / 2));
        else if (m < 0.5) ice[i] = Math.max(0, ice[i] - 0.02 * dt);
      }
    }

    // a heavy overhang sometimes breaks off under its own weight
    if (this.o.overhang && !p.ground && n > 6) {
      // edge = where the flat top starts (on rounded elements the snow slides off over the curve)
      let eL = 0, eR = n - 1;
      while (eL < n - 1 && p.base[eL] >= 0.5) eL++;
      while (eR > 0 && p.base[eR] >= 0.5) eR--;
      for (const e of [eL, eR]) {
        if (eR - eL < 6) break;
        if (cols[e] > Math.min(4.5, p.maxH * 0.5) && Math.random() < 0.0012 * dt) {
          let amt = 0;
          const inward = e === eL ? 1 : -1;
          for (let q = 0; q < 4; q++) { const ii = e + q * inward, t = cols[ii] * (0.65 - q * 0.12); cols[ii] -= t; amt += t; }
          const out = e === eL ? -1 : 1;
          this._lump(e === eL ? p.rect.left - 2 : p.rect.right + 2, p.rect.top - cols[e], amt, out * rand(0.2, 0.7), rand(-0.3, 0.3));
          p.urgent = true;
        }
      }
    }

    // wind erosion: strong wind scours the surface and pushes snow downwind
    const aw = Math.abs(wind);
    if (aw > 1.6) {
      const dir = wind > 0 ? 1 : -1;
      const strength = (aw - 1.6) * 0.06 * dt;
      const tries = Math.ceil(n * 0.15);
      for (let k = 0; k < tries; k++) {
        const i = (Math.random() * n) | 0;
        const h = cols[i];
        if (h < 0.4) continue;
        const take = Math.min(h, strength * rand(0.4, 1.6) * (0.4 + h / p.maxH));
        cols[i] -= take;
        const j = i + dir;
        if (j >= 0 && j < n) {
          // most is shifted downwind, some lifted into the air
          cols[j] += take * 0.7;
          if (Math.random() < take * 0.9) this._spawnDrift(p, i, wind, false);
        } else {
          // blown off the edge -> falls down below
          this._spawnDrift(p, i, wind, true);
          // packed snow breaks off the edge in lumps
          p.edgeAcc = (p.edgeAcc || 0) + take;
          if (p.edgeAcc > 1.6) {
            const x = dir > 0 ? p.rect.right + 1 : p.rect.left - 1;
            this._lump(x, p.rect.top + p.base[i] - h * 0.5, p.edgeAcc, wind * rand(0.25, 0.5), rand(-0.6, 0.2));
            p.edgeAcc = 0;
          }
        }
      }
      // excess at the downwind edge slides off
      const e = dir > 0 ? n - 1 : 0;
      if (cols[e] > 1.2 && Math.random() < 0.25 * dt) { cols[e] -= 0.6; this._spawnDrift(p, e, wind, true); }
    }
      // went bare (melted, blown or dug away)? then stop simulating and drawing it until snow lands again
    if ((this._frameNo & 15) === 0) {
      let m = 0;
      for (let i = 0; i < n; i++) m += cols[i] + (p.ice ? p.ice[i] : 0);
      if (m < 0.05) { p.snow = false; p.urgent = true; }
    }
  }

  // the phone is tilted: snow creeps downhill along the element and spills off the low end
  _slide(p, dt) {
    const t = this.tiltX, cols = p.cols, n = cols.length, dir = t > 0 ? 1 : -1;
    const rate = Math.min(0.12, Math.abs(t) * 0.06) * dt;
    let moved = 0;
    // walk from the low end uphill so snow moves one column per step, not across the whole pile at once
    for (let k = n - 2; k >= 0; k--) {
      const i = dir > 0 ? k : n - 1 - k, j = i + dir;
      const h = cols[i];
      if (h < 0.05) continue;
      const m = h * rate;
      cols[i] -= m; cols[j] += m; moved += m;
    }
    // the low end: what's over the edge cap falls off, in lumps when it's a lot
    const e = dir > 0 ? n - 1 : 0;
    const cap = p.ground ? Infinity : Math.max(0.6, this._edgeCap(p, e, p.maxH || this.o.maxPileHeight));
    if (cols[e] > cap) {
      const over = cols[e] - cap;
      cols[e] = cap;
      p.spill = (p.spill || 0) + over;
      if (Math.random() < over * 1.5) this._spawnDrift(p, e, t * 3, true);
      if (p.spill > 6) {
        const x = dir > 0 ? p.rect.right + 1 : p.rect.left - 1;
        this._lump(x, p.rect.top + p.base[e] - cap - 1, p.spill * 0.8, dir * rand(0.3, 0.9) * (0.5 + Math.abs(t)), rand(-0.4, 0.2));
        if (this.o.sound) Sound.puff(p.spill);
        p.spill = 0;
      }
    }
    if (moved > 0.02) p.dirty = true;
  }

  _spawnDrift(p, i, wind, edge) {
    const f = this._alloc();
    if (!f) return;
    const h = p.cols[i];
    f.x = p.rect.left + (i + 0.5) * p.colW;
    f.y = p.rect.top - h * rand(0.3, 1);
    f.z = rand(0.55, 0.85);
    f.size = rand(0.8, 2.2);
    f.vy = edge ? rand(0.2, 0.8) : rand(-1.2, -0.2);
    f.vx = wind * rand(0.6, 1.1);
    f.alpha = rand(0.7, 1);
    f.sprite = this.sprites[(Math.random() * 3) | 0];
    f.drift = true;
    f.shard = 0;
    f.landed = false;
    f.ignore = p; // don't immediately re-land on the same pile
    f.phase = rand(0, TAU);
    f.rot = 0; f.vr = 0;
    f.flutter = rand(0.2, 0.6);
    f.star = null;
    return f;
  }

  /* ---------- flakes ---------- */
  _alloc() {
    if (this.flakes.length - this.free.length >= this.o.maxFlakes + 60) return null;
    let f = this.free.pop();
    if (!f) { f = {}; this.flakes.push(f); }
    f.active = true;
    f.stuck = 0;
    return f;
  }

  _spawn(f, initial) {
    const z = Math.pow(Math.random(), 1.6); // more far flakes than near ones
    f.z = z;
    f.rain = 0;
    const wt = this.o.weather;
    if (wt === 'rain' || (wt === 'sleet' && Math.random() < 0.55)) { this._spawnRain(f, z, initial); return; }
    f.size = 0.9 + z * z * 5.5 + Math.random() * 0.8;
    f.size *= this.o.sizeScale;
    f.star = null;
    if (this.crystals.length && z > 0.72 && Math.random() < this.o.crystalChance * ((this.q || 0) >= 1 ? 0.35 : 1)) {
      f.starIdx = (Math.random() * this.crystals.length) | 0;
      f.star = this.crystals[f.starIdx];
      f.size *= 1.6;
    }
    f.vy = (0.35 + z * 1.4 + Math.random() * 0.35) * this.o.fallSpeed;
    f.vx = 0;
    // in wind, snow arrives slanted: some flakes come in through the upwind side, and the
    // top band is shifted upwind, so that side of the screen is not left empty
    const wx = this.windNow * (0.5 + z * 0.7);
    const side = Math.min(0.9, 1.7 * Math.abs(wx) / (Math.abs(wx) + f.vy));
    if (!initial && Math.abs(wx) > 0.3 && Math.random() < side) {
      f.x = wx > 0 ? -rand(4, 30) : this.w + rand(4, 30);
      f.y = rand(-20, this.h * 0.9);
      f.vx = wx * 0.8;
    } else {
      const drift = clamp(wx / Math.max(0.2, f.vy) * this.h * 0.9, -this.w * 1.5, this.w * 1.5); // how far it blows while falling
      const lo = Math.min(-40, -drift - 40), hi = Math.max(this.w + 40, this.w - drift + 40);
      f.x = rand(lo, hi);
      f.y = initial ? rand(-20, this.h) : rand(-40, -10);
    }
    f.phase = rand(0, TAU);
    f.flutter = rand(0.3, 1.2) * (0.4 + z);
    f.freq = rand(0.6, 1.8);
    f.rot = rand(0, TAU);
    f.vr = rand(-0.03, 0.03);
    f.alpha = 0.35 + z * 0.6;
    const blur = z > 0.85 ? 2 : z < 0.2 ? 1 : 0;
    const ci = (Math.random() * this.o.colors.length) | 0;
    f.sprite = this.sprites[ci * 3 + blur];
    f.drift = false;
    f.shard = 0;
    f.ignore = null;
    f.active = true;
  }

  _windAt(x, y) {
    const tur = noise(x, y, this.t) * (0.35 + Math.abs(this.windNow) * 0.35);
    return this.windNow + tur + this.tiltX * 2.2; // a tilted phone: snow falls toward the low side
  }

  _updateWind(dt) {
    const sec = this.t;
    let gustV = 0;
    if (this.o.gusts) {
      if (!this.gust && sec >= this.nextGustAt) {
        const dir = Math.random() < 0.65 ? Math.sign(this.o.wind || 1) : -Math.sign(this.o.wind || 1);
        this.gust = {
          start: sec,
          dur: rand(1.8, 6),
          peak: dir * rand(2.2, 6.5) * this.o.gustStrength,
          wobble: rand(1.5, 4)
        };
      }
      if (this.gust) {
        const g = this.gust;
        const u = (sec - g.start) / g.dur;
        if (u >= 1) {
          this.gust = null;
          this.nextGustAt = sec + rand(4, 14) / Math.max(0.1, this.o.gustFrequency);
        } else {
          // fast attack, slower decay, with irregular pulses inside the gust
          const env = u < 0.25 ? Math.sin((u / 0.25) * Math.PI / 2) : Math.pow(1 - (u - 0.25) / 0.75, 1.4);
          const pulse = 0.75 + 0.25 * Math.sin(sec * g.wobble * TAU * 0.5) + 0.15 * Math.sin(sec * 7.3);
          gustV = g.peak * env * pulse;
        }
      }
    }
    const base = this.o.wind + Math.sin(sec * 0.13) * 0.25 + Math.sin(sec * 0.051) * 0.2;
    const target = base + gustV;
    this.windNow += (target - this.windNow) * Math.min(1, 0.08 * dt);
  }

  _drawPile(g, p) {
    if (!p.ground && p.rect) {
      // how light is the page just above this element (where the snow sits)?
      const lt = this._lightAt(p.rect.left + p.rect.width / 2, p.rect.top - 6);
      if (Math.abs(lt - (p.light || 0)) > 0.15) { p.light = lt; p.urgent = true; }
    }
    let cols = p.cols;
    const n = cols.length;
    if (p.open) {
      // hide the snow wherever something is drawn over the element's edge
      if (!p.vis || p.vis.length !== n) p.vis = new Float32Array(n);
      for (let i = 0; i < n; i++) p.vis[i] = p.open[i] ? cols[i] : 0;
      cols = p.vis;
    }
    if (!p.snow) return;
    // one pass: is there any snow, and has its shape changed since the cached drawing?
    let any = false, sig = 0;
    for (let i = 0; i < n; i++) { const c = cols[i]; if (c > 0.25) any = true; sig += c * ((i % 7) + 1); }
    if (!any) return;
    if (Math.abs(sig - (p.sig || 0)) > 0.6) p.dirty = true;
    const r = p.rect, cw = p.colW, base = p.base, top = r.top;
    const X = i => r.left + (i + 0.5) * cw;
    const Y = i => top + base[i] - cols[i];
    const maxH = p.maxH;

    const clipped = p.clipEl && (p.clipL > r.left || p.clipR < r.right);
    if (clipped) {
      if (p.clipR <= r.left || p.clipL >= r.right) return; // slid out of sight entirely
      g.save(); g.beginPath(); g.rect(p.clipL, -1e4, p.clipR - p.clipL, 2e4); g.clip();
    }
    // icicles hang from the element's bottom edge, fed by meltwater from the snow on top
    if (this.o.icicles && !p.ground) {
      // a tilted phone: icicles hang along gravity, so they lean toward the low side
      const t = this.tiltX, d = this.dpr, ca = Math.sqrt(1 - t * t) * d, sa = t * d; // tip goes to the low side
      for (const i of p.iceIdx) {
        const L = p.ice[i];
        if (L < 1) continue;
        // one pre-drawn icicle, stretched to size: no per-icicle gradient or path each frame
        const x = X(i), w = 1.2 + L * 0.09, y0 = r.bottom - 0.5;
        if (!t) { g.drawImage(ICICLE(), x - w, y0, w * 2, L); continue; }
        g.setTransform(ca, -sa, sa, ca, x * d, y0 * d); // rotate about where it hangs from
        g.drawImage(ICICLE(), -w, 0, w * 2, L);
      }
      if (t) g.setTransform(d, 0, 0, d, 0, 0);
    }

    // the pile body changes slowly: render it into a per-pile cache and blit it.
    // Re-rendered right away after digging, otherwise at most every 6 frames (staggered per pile).
    const pad = 10, Wc = Math.ceil(r.width + pad * 2), Hc = Math.ceil(maxH + 12 + (p.shape ? p.shapeH : 0)), d = this.dpr; // a shaped image: down to its lowest edge
    let c = p.cache;
    const sizeOk = c && c.width === Math.ceil(Wc * d) && c.height === Math.ceil(Hc * d);
    if (!sizeOk || p.urgent || (p.dirty && (this._frameNo + p.idx) % 6 === 0)) {
      if (!sizeOk) {
        c = p.cache = c || document.createElement('canvas');
        c.width = Math.ceil(Wc * d); c.height = Math.ceil(Hc * d);
      }
      const cg = c.getContext('2d');
      cg.setTransform(1, 0, 0, 1, 0, 0);
      cg.clearRect(0, 0, c.width, c.height);
      cg.setTransform(d, 0, 0, d, -(r.left - pad) * d, -(top - maxH - 6) * d);
      this._pileBody(cg, p, cols);
      p.urgent = false; p.dirty = false; p.sig = sig;
    }
    g.drawImage(c, r.left - pad, top - maxH - 6, Wc, Hc);

    // glints: tiny ice crystals catching the light, twinkling
    const t = this.t;
    for (const i of p.glintIdx) {
      if (cols[i] < 1) continue;
      const tw = Math.pow(Math.max(0, Math.sin(t * (1.5 + p.rnd[i] * 2) + p.rnd[i] * 60)), 12);
      if (tw < 0.05) continue;
      const x = X(i), y = Y(i) + 0.8 + p.rnd[i] * Math.min(3, cols[i] * 0.5), a = 1.6 + tw * 1.6;
      g.globalAlpha = tw;
      g.fillStyle = '#fff';
      g.fillRect(x - a, y - 0.35, a * 2, 0.7);
      g.fillRect(x - 0.35, y - a, 0.7, a * 2);
      g.globalAlpha = 1;
    }
    if (clipped) g.restore();
  }

  _pileBody(g, p, cols) {
    const n = cols.length;
    const r = p.rect, cw = p.colW, base = p.base, top = r.top;
    const X = i => r.left + (i + 0.5) * cw;
    const Y = i => top + base[i] - cols[i];
    const maxH = p.maxH;
    // contact shadow the snow casts on the element just below it
    if (!p.ground) {
      g.beginPath();
      for (let i = 0; i < n; i++) g.lineTo(X(i), top + base[i] + 0.5);
      for (let i = n - 1; i >= 0; i--) {
        const len = cols[i] > 0.25 ? Math.min(3.5, 0.8 + cols[i] * 0.15) : 0;
        g.lineTo(X(i) + len * 0.25, top + base[i] + 0.5 + len);
      }
      g.closePath();
      const sg = g.createLinearGradient(0, top, 0, top + 3.5);
      sg.addColorStop(0, this.o.pileCastShadow);
      sg.addColorStop(1, 'rgba(20,40,70,0)');
      g.fillStyle = sg;
      g.fill();
    }

    // overhang: lips of snow that curl over the side edges and droop a little
    const lipL = !p.ground && this.o.overhang && base[0] < 0.5 && cols[0] > 1.5 ? Math.min(7, cols[0] * 0.5) : 0;
    const lipR = !p.ground && this.o.overhang && base[n - 1] < 0.5 && cols[n - 1] > 1.5 ? Math.min(7, cols[n - 1] * 0.5) : 0;

    g.beginPath();
    if (lipL) {
      g.moveTo(r.left - lipL * 0.55, top + lipL * 0.55);
      g.quadraticCurveTo(r.left - lipL * 1.05, Y(0) + cols[0] * 0.15, X(0), Y(0));
    } else g.moveTo(X(0), top + base[0] + 0.5);
    for (let i = 0; i < n; i++) g.lineTo(X(i), Y(i));
    if (lipR) {
      g.quadraticCurveTo(r.right + lipR * 1.05, Y(n - 1) + cols[n - 1] * 0.15, r.right + lipR * 0.55, top + lipR * 0.55);
      g.quadraticCurveTo(r.right + lipR * 0.1, top + lipR * 0.2, r.right, top + 0.5);
    }
    for (let i = n - 1; i >= 0; i--) g.lineTo(X(i), top + base[i] + 0.5);
    if (lipL) g.quadraticCurveTo(r.left - lipL * 0.1, top + lipL * 0.2, r.left - lipL * 0.55, top + lipL * 0.55);
    g.closePath();

    // white crust on top, cool blue in the shaded depths (gradient cached per pile position)
    const grad = g.createLinearGradient(0, top - maxH, 0, top + 1);
    grad.addColorStop(0, this.o.pileColor);
    grad.addColorStop(0.55, '#eef4fc');
    grad.addColorStop(1, '#cddcf0');
    g.fillStyle = grad;
    g.fill();

    // texture: hollows (lower than neighbours) get a blue tint, grain speckles inside the snow
    for (let i = 2; i < n - 2; i++) {
      const h = cols[i];
      if (h < 1.5) continue;
      const hollow = (cols[i - 2] + cols[i + 2]) * 0.5 - h;
      if (hollow > 0.6) {
        g.fillStyle = HOLLOW[Math.min(3, (hollow * 0.6) | 0)];
        g.fillRect(X(i) - cw * 0.5, Y(i) + 0.5, cw, Math.min(h - 0.5, 6));
      }
      if (p.rnd[i] < 0.5) {
        g.fillStyle = 'rgba(140,165,200,0.22)';
        g.fillRect(X(i) - cw * 0.3 + p.rnd2[i] * cw * 0.6, Y(i) + 1 + p.rnd[i] * 2 * (h - 1.5), 0.9, 0.9);
      }
    }

    // crisp lit crest
    g.beginPath();
    for (let i = 0; i < n; i++) if (cols[i] > 0.25) g.lineTo(X(i), Y(i)); else g.moveTo(X(i), top + base[i]);
    g.strokeStyle = 'rgba(255,255,255,0.95)';
    g.lineWidth = 1;
    g.stroke();
    // on a light page, a cool grey rim just outside the crest so the pile reads against white
    const lt = p.light || 0;
    if (lt > 0) {
      g.beginPath();
      for (let i = 0; i < n; i++) if (cols[i] > 0.25) g.lineTo(X(i), Y(i) - 0.8); else g.moveTo(X(i), top + base[i]);
      g.strokeStyle = 'rgba(85,110,150,' + (0.55 * lt).toFixed(2) + ')';
      g.lineWidth = 1.2;
      g.stroke();
    }

  }

  /* public: trigger a gust manually */
  triggerGust(strength, dir) {
    this.gust = {
      start: this.t, dur: rand(2.5, 5),
      peak: (dir || (Math.random() < 0.5 ? -1 : 1)) * (strength || rand(3.5, 6.5)),
      wobble: rand(1.5, 4)
    };
  }

  _loop(now) {
    if (this._hidden) return; // switched off by the visitor
    this.raf = requestAnimationFrame(this._loop);
    this._windowShake();
    const gap = now - this.last;
    // lowest quality, or a phone nobody has touched for 30 s: 30 frames a second (skip every other
    // frame, then step twice as far). Slow snowfall still looks smooth; the battery lasts longer.
    const calm = this._idle = this._coarse && now - (this._inputAt || 0) > 30000 && !this.balls.length && !this.tiltX;
    if (((this.q || 0) >= 4 || calm) && (this._odd = !this._odd)) return;
    let dt = gap / 16.667;
    this.last = now;
    this._quality(gap);
    if (dt > 4) dt = 4; // after a stall, don't teleport
    if (dt <= 0) return;
    this.t += dt / 60;

    this._walkRoots();
    this._walkCards(0.7);
    if (this.o.pile && now - this._lastScan > this.o.remeasureInterval) this._scan();
    // elements also move on their own (carousels, opening panels, animations, a header shrinking):
    // look again every few frames so the snow rides along instead of floating where they were
    else if (this._measureDirty || now < (this._movingUntil || 0) || ((this._mvTick = (this._mvTick || 0) + 1) % 10 === 0 && this.piles.size)) this._measure();
    if (this._occAt && now >= this._occAt) { this._occAt = 0; this._occQueue = [...this.piles.values()].filter(p => p.visible); }
    // spread the occlusion checks over frames (a few elements each) so they never cause a hitch
    // ---- read phase: everything that asks the page about itself (hit tests, styles), together,
    // before anything is written, and within a shared time budget (~1 ms) so big pages never hitch
    this._readEnd = performance.now() + 1;
    if (this._occQueue && this._occQueue.length) this._occlusion(this._occQueue);
    this._updateLum();

    this._updateWind(dt);
    if (this.o.sound && (this._frameNo & 7) === 0) {
      Sound.raining = this.o.weather === 'snow' ? null : this.o.weather;
      Sound.rainLevel = this.o.density * (this.o.weather === 'sleet' ? 0.6 : 1) * (1 + Math.abs(this.windNow) * 0.15);
      Sound.wind(this.windNow, this.t);
    }
    this._step(dt);
    this._draw();
  }

  _step(dt) {
    let active = 0, glassN = 0;
    for (const f of this.flakes) { if (f.active && !f.drift) active++; else if (f.active && f.stuck) glassN++; }
    this._glassN = glassN;
    // gradually fill up to the target count
    let need = this.target - active;
    const initial = this.t < 0.05;
    // rain falls fast, so it needs many new drops every frame; snow ramps up gently
    let made = 0;
    const perFrame = this.o.weather === 'snow' ? 1 : 2 + (this.target / 25 | 0);
    while (need-- > 0) {
      const f = this._alloc();
      if (!f) break;
      this._spawn(f, initial);
      if (!initial && need > 3 && ++made >= perFrame) break;
    }

    const piles = this._pileList();
    // spatial index: piles grouped by horizontal strips, so each flake only checks the piles under it
    const nb = Math.max(1, Math.ceil(this.w / BUCKET));
    if (!this._buckets || this._buckets.length !== nb) this._buckets = Array.from({ length: nb }, () => []);
    const buckets = this._buckets;
    for (const b of buckets) b.length = 0;
    for (const p of piles) {
      const b0 = clamp((p.rect.left / BUCKET) | 0, 0, nb - 1), b1 = clamp((p.rect.right / BUCKET) | 0, 0, nb - 1);
      for (let b = b0; b <= b1; b++) buckets[b].push(p);
    }
    const landChance = 0.55 * this.o.pileRate;
    const H = this.h, W = this.w;

    for (const f of this.flakes) {
      if (!f.active) continue;
      const wind = this._windAt(f.x, f.y);
      const depth = 0.35 + f.z * 0.9; // parallax: near flakes feel wind & gravity more
      f.phase += 0.03 * (f.freq || 1) * dt;
      if (f.stuck) { this._updateStuck(f, dt, H); continue; }
      if (f.rain) { this._stepRain(f, dt, wind, buckets, H, W); continue; }
      // a close flake hits the glass and sticks
      if (!f.drift && !f.shard && f.z > 0.82 && this.o.windowSnow > 0 && this.o.glass !== 'none' &&
          Math.random() < 0.002 * this.o.windowSnow * dt) { this._stick(f); continue; }
      if (f.shard) {
        // broken icicle piece: heavy, falls with gravity and spins
        f.vy += 0.16 * dt; f.vx *= 0.99;
        f.x += f.vx * dt; f.y += f.vy * dt; f.rot += f.vr * dt;
        if (f.y > H + 30) { f.active = false; f.shard = 0; this.free.push(f); }
        continue;
      } else if (f.drift) {
        f.vx += (wind * 1.2 - f.vx) * 0.08 * dt;
        f.vy += 0.035 * dt;
        if (f.vy > 1.6) f.vy = 1.6;
      } else {
        f.vx += (wind * depth - f.vx) * 0.04 * dt;
      }
      const sway = Math.sin(f.phase) * f.flutter;
      const prevY = f.y;
      f.x += (f.vx + sway) * dt;
      f.y += f.vy * dt * (f.drift ? 1 : (1 + Math.abs(sway) * 0.15));
      f.rot += f.vr * dt + f.vx * 0.004 * dt;

      if (f.y > H + 20 || f.x < -200 || f.x > W + 200) { f.active = false; this.free.push(f); continue; }

      // landing on piles: only the mid/near layer, so depth reads correctly
      if (piles.length && f.z > 0.32) {
        const bucket = buckets[clamp((f.x / BUCKET) | 0, 0, buckets.length - 1)];
        for (let k = 0; k < bucket.length; k++) {
          const p = bucket[k];
          if (p === f.ignore) continue;
          const r = p.rect;
          if (f.x < r.left || f.x >= r.right) continue;
          const ci = Math.min(p.cols.length - 1, Math.floor((f.x - r.left) / p.colW));
          if (p.open && !p.open[ci]) continue; // something covers this part of the edge
          const surf = r.top + p.base[ci] - p.cols[ci];
          if (prevY <= surf && f.y >= surf) {
            if (f.drift || Math.random() < landChance) {
              this._deposit(p, f.x, f.size * 0.3 * (f.drift ? 0.6 : 1) + 0.04);
              f.active = false; this.free.push(f);
              break;
            }
          }
        }
        if (!f.active) continue;
      }
      if (f.ignore && f.y > f.ignore.rect.top + 4) f.ignore = null;
    }

    if (this.o.interactive && !this.reduced) this._pointer(dt, piles);
    if (this.balls.length || this.splats.length) this._updateBalls(dt, piles);
    if (this.o.rollSnowman && (this.rolled.length || this.props.length || this.crumbs.length)) this._rollStep(dt, piles);
    this._updateFrost(dt);
    this._mistStep(dt);
    if (this.o.windowHits > 0 && Math.random() < this.o.windowHits / 3600 * dt)
      this.hitWindow(rand(0.15, 0.85) * this.w, rand(0.15, 0.75) * this.h);
    if (this.incoming.length || this.glassSplats.length) this._updateWindowHits(dt);
    for (const p of piles) this._updatePile(p, dt, this._windAt(p.rect.left + p.rect.width / 2, p.rect.top));
    if (this.o.weather !== 'snow' || this.splashes.length || this.rings.length) this._rainStep(dt, piles);
    // a lightning flash fades, then sometimes flickers once or twice more
    if (this.flash > 0) { this.flash *= Math.pow(0.86, dt); if (this.flash < 0.01) this.flash = 0; }
    if (this._flashes && this._flashes.length && this.t >= this._flashes[0]) { this._flashes.shift(); this.flash = rand(0.6, 1); }
    this._goldenStep(dt);
    if (this.o.fall || this.things.length || (this.webs && this.webs.length)) this._thingsStep(dt, piles);
    if (this.o.interactive && !this.reduced) this._footprints();
  }

  /* ---------- other things that fall: confetti, leaves, petals, hearts; spiders on threads ---------- */
  // They land on the same element tops as the snow and then ride along with the element (scrolling,
  // carousels, animations), lie there for a while, and fade. Spiders hang from elements' bottom edges.
  _thingsStep(dt, piles) {
    const kind = this.o.fall, T = this.things, W = this.w, H = this.h;
    // spiders (and their webs) also need steps after the weather changed: they walk off and the webs fade
    if ((kind === 'spiders' && !this.reduced) || (this.webs && this.webs.length) || T.some(t => t.kind === 'spider')) this._spidersStep(dt, piles, kind === 'spiders' && !this.reduced);
    if (kind && kind !== 'spiders' && !this.reduced) {
      {
        const want = Math.round((kind === 'confetti' ? 90 : kind === 'leaves' ? 45 : 40) * Math.max(0.3, this.o.thingDensity || 1));
        let falling = 0;
        for (const t of T) if (!t.rest && !t.burst && t.kind !== 'spider') falling++;
        if (falling < want && Math.random() < 0.35 * dt) T.push(this._newThing(kind, rand(-20, W + 20), this.t < 0.1 ? rand(-20, H) : -20));
      }
    }
    if (!T.length) return;
    const P = this.ptr, wind = this.windNow;
    for (let k = T.length - 1; k >= 0; k--) {
      const t = T[k];
      if (t.kind === 'spider') continue;
      if (t.rest) {
        // lying on an element: stays with it; a fast pointer kicks it off
        const p = t.rest.p;
        if (!p.visible || !p.rect) { t.rest = null; continue; }
        const r = p.rect, ci = Math.min(p.cols.length - 1, Math.max(0, Math.floor(t.rest.dx / p.colW)));
        t.x = r.left + t.rest.dx; t.y = r.top + p.base[ci] - t.h * 0.35;
        t.life -= dt / 60;
        if (P.active && Math.hypot(P.x - t.x, P.y - t.y) < 26 && Math.hypot(P.vx, P.vy) > 3) {
          t.rest = null; t.vx = P.vx * 0.25 + rand(-1, 1); t.vy = -rand(2, 4) + P.vy * 0.1; t.vr = rand(-0.3, 0.3); t.ignore = p;
        } else if (t.life < 0) T.splice(k, 1);
        continue;
      }
      // in the air
      t.phase += t.freq * dt;
      t.vy += (t.burst ? 0.12 : 0.03) * dt;
      if (t.vy > t.term) t.vy += (t.term - t.vy) * 0.08 * dt;
      t.vx += ((wind + this.tiltX * 2.2) * t.catchWind - t.vx) * (t.burst ? 0.01 : 0.03) * dt;
      if (t.burst && t.vy > 0 && t.vy <= t.term + 0.2) t.burst = false;
      const sway = t.burst ? 0 : Math.sin(t.phase) * t.sway;
      const py = t.y;
      t.x += (t.vx + sway) * dt; t.y += t.vy * dt; t.rot += t.vr * dt;
      if (t.y > H + 30 || t.x < -80 || t.x > W + 80 || t.y < -600) { T.splice(k, 1); continue; }
      if (t.ignore && t.y > t.ignore.rect.top + 6) t.ignore = null;
      // landing on an element's top
      if (t.vy > 0) for (const p of piles) {
        if (p.ground || p === t.ignore || !p.rect) continue;
        const r = p.rect;
        if (t.x < r.left + 2 || t.x > r.right - 2) continue;
        if (p.clipEl && (t.x < p.clipL || t.x > p.clipR)) continue;
        const ci = Math.min(p.cols.length - 1, Math.floor((t.x - r.left) / p.colW));
        if (p.open && !p.open[ci]) continue;
        if (p.shapeCap && p.shapeCap[ci] <= 0.05) continue;
        const surf = r.top + p.base[ci];
        if (py <= surf && t.y >= surf && Math.random() < 0.7) {
          t.rest = { p, dx: t.x - r.left }; t.life = rand(6, 14); t.vx = t.vy = 0; t.burst = false;
          let n = 0, oldest = -1;
          for (let i = 0; i < T.length; i++) if (T[i].rest && T[i].rest.p === p) { n++; if (oldest < 0 && i !== k) oldest = i; }
          if (n > Math.max(6, r.width / 9) && oldest >= 0) { T.splice(oldest, 1); if (oldest < k) k--; } // full: the oldest one goes
          break;
        }
      }
    }
    if (T.length > 600) T.splice(0, T.length - 600);
  }

  _newThing(kind, x, y) {
    const t = { kind, x, y, vx: 0, vy: rand(0.3, 0.9), rot: rand(0, TAU), vr: rand(-0.05, 0.05), phase: rand(0, TAU), freq: rand(0.03, 0.07),
      sway: 0, term: 1, catchWind: 1, w: 8, h: 4, color: '#fff', life: 0, rest: null, burst: false, ignore: null };
    if (kind === 'confetti') {
      const C = ['#ff4d6d', '#ffd23f', '#3ec1d3', '#7b61ff', '#5ee07a', '#ff8c42', '#ffffff'];
      t.color = C[(Math.random() * C.length) | 0]; t.w = rand(6, 10); t.h = rand(3, 5);
      t.term = rand(0.9, 1.5); t.sway = rand(0.3, 0.9); t.vr = rand(-0.12, 0.12); t.freq = rand(0.08, 0.16);
    } else if (kind === 'leaves') {
      const C = ['#d9622b', '#e8a33d', '#b5432c', '#c9b037', '#8f5a2b'];
      t.color = C[(Math.random() * C.length) | 0]; t.w = rand(12, 20); t.h = t.w * 0.55;
      t.term = rand(0.8, 1.3); t.sway = rand(0.8, 1.8); t.freq = rand(0.025, 0.045); t.catchWind = 1.6; t.vr = rand(-0.03, 0.03);
    } else if (kind === 'petals') {
      t.color = Math.random() < 0.5 ? '#ffc4d6' : '#ffe0ea'; t.w = rand(6, 9); t.h = t.w * 0.7;
      t.term = rand(0.4, 0.7); t.sway = rand(0.5, 1.1); t.freq = rand(0.02, 0.04); t.catchWind = 1.8;
    } else if (kind === 'hearts') {
      t.color = Math.random() < 0.6 ? '#ff4d6d' : '#ff8fab'; t.w = rand(9, 15); t.h = t.w;
      t.term = rand(0.5, 0.9); t.sway = rand(0.3, 0.7); t.vr = rand(-0.01, 0.01); t.rot = rand(-0.3, 0.3);
    }
    return t;
  }

  /** A burst of confetti from a point (a click with fall: 'confetti', or Snow.burst(x, y) any time). */
  burst(x, y, n) {
    if (this.reduced) return;
    n = n || 60;
    for (let i = 0; i < n; i++) {
      const t = this._newThing('confetti', x, y), a = rand(-Math.PI * 0.92, -Math.PI * 0.08), v = rand(3, 9);
      t.vx = Math.cos(a) * v; t.vy = Math.sin(a) * v; t.burst = true;
      this.things.push(t);
    }
    if (this.o.sound && Sound.puff) Sound.puff(2);
  }

  // spiders: small ones crawl over the page in short dashes, stop, and run from the pointer.
  // Some spin an orb web the way orb weavers do: a bridge thread carried across on the wind, a drop
  // from its middle that makes a Y and the hub, the frame, the radii, a temporary spiral out from the
  // hub, then the sticky spiral from the outside in, taking the temporary one down as it goes. Webs go
  // in a gap between two elements or in a top corner of the window; the spider then sits in the hub,
  // head down. A fast pointer breaks the threads it passes through; the spider runs, comes back and
  // mends the holes. Others drop from an element's bottom edge on a thread. The wind moves threads
  // and webs. When the weather changes the spiders walk off and the webs fade.
  _spidersStep(dt, piles, on) {
    const T = this.things, P = this.ptr, W = this.w, H = this.h, s60 = dt / 60;
    const webs = this.webs || (this.webs = []);
    const pv = Math.hypot(P.vx, P.vy);
    this._webWind = (this._webWind || 0) + ((this.windNow || 0) - (this._webWind || 0)) * Math.min(1, 0.04 * dt); // threads follow the wind with a lag
    const nsx = window.scrollX || 0, nsy = window.scrollY || 0, dsx = this._sx == null ? 0 : nsx - this._sx, dsy = this._sy == null ? 0 : nsy - this._sy;
    this._sx = nsx; this._sy = nsy;
    let n = 0;
    for (const t of T) if (t.kind === 'spider') n++;
    const maxSpiders = Math.min(6, 2 + (W * H / 300000 | 0)), maxWebs = Math.min(4, 1 + (W * H / 400000 | 0));
    if (on && n < maxSpiders && Math.random() < (n < 2 ? 0.03 : 0.006) * dt) {
      const size = rand(1.5, 2.6);
      const cands = piles.filter(p => !p.ground && p.rect && p.visible && p.rect.width > 60 && p.rect.bottom > 0 && p.rect.bottom < H - 40);
      if (cands.length && Math.random() < 0.3) {
        const p = cands[(Math.random() * cands.length) | 0];
        T.push({ kind: 'spider', mode: 'hang', p, dx: rand(12, p.rect.width - 12), len: 0, target: rand(30, 140), speed: rand(0.5, 1), phase: rand(0, TAU),
          size, wait: 0, ang: -Math.PI / 2, gait: 0 });
      } else {
        const e = (Math.random() * 4) | 0, x = e === 0 ? -15 : e === 1 ? W + 15 : rand(30, W - 30), y = e === 2 ? -15 : e === 3 ? H + 15 : rand(30, H - 30);
        const s = { kind: 'spider', mode: 'walk', x, y, ang: Math.atan2(H / 2 - y, W / 2 - x) + rand(-0.6, 0.6), size, gait: 0, phase: rand(0, TAU),
          go: rand(0.6, 1.6), stop: 0, turn: 0, life: rand(25, 50), web: null };
        if (webs.length < maxWebs && Math.random() < 0.65) { s.web = this._newWeb(piles, webs); if (s.web) { s.web.builder = s; s.life = 200; } }
        T.push(s);
      }
    }
    // the webs: move with the page, break where the pointer goes through, fade
    for (let k = webs.length - 1; k >= 0; k--) {
      const w = webs[k];
      const gone = !this._webFrame(w);
      w.age += s60;
      if (!on || w.abandoned || (w.prog >= 1 && !w.builder && w.age > w.keep)) w.fade -= s60 / 3;
      if (!gone && !w.torn && w.prog > 0.12 && P.active && pv > 5) this._webCut(w, pv);
      if (w.torn) w.fade -= s60 * 2.5;
      if (gone || w.fade <= 0) {
        webs.splice(k, 1);
        if (w.builder) { w.builder.web = null; w.builder.mode = 'walk'; w.builder.life = rand(4, 12); }
        continue;
      }
      if (w.torn && w.builder) { const b = w.builder; b.web = null; b.mode = 'walk'; b.flee = 1; b.life = rand(4, 12); w.builder = null; }
    }
    for (let k = T.length - 1; k >= 0; k--) {
      const s = T[k];
      if (s.kind !== 'spider') continue;
      s.phase += 0.03 * dt;
      if (s.mode === 'hang') {
        if (s.p && (!s.p.visible || !s.p.rect)) { T.splice(k, 1); continue; }
        const ax = s.p ? s.p.rect.left + s.dx : s.dx, ay = s.p ? s.p.rect.bottom : 0;
        s.ax = ax; s.ay = ay;
        // the thread swings in the wind: a longer thread swings further
        s.x = ax + (Math.sin(s.phase) * 0.06 + this._webWind * 0.05) * Math.min(160, s.len); s.y = ay + s.len * (1 - Math.min(0.15, Math.abs(this._webWind) * 0.02));
        const near = P.active && Math.hypot(P.x - s.x, P.y - s.y) < 70;
        if (near || !on) s.state = 'up';
        if (!s.state) { s.len += s.speed * dt; s.gait += 0.05 * dt; if (s.len >= s.target) { s.state = 'hang'; s.wait = rand(4, 12); } }
        else if (s.state === 'hang') { s.len = s.target + Math.sin(s.phase * 0.7) * 3; s.wait -= s60; if (s.wait < 0) s.state = 'up'; }
        else { s.len -= (near ? 4 : 1.2) * dt; s.gait += 0.25 * dt; if (s.len <= 0) T.splice(k, 1); }
        continue;
      }
      const w = s.web;
      if (s.away > 0) s.away -= s60;
      // it is on the page: when the page scrolls, it goes with it
      if (s.mode === 'walk' && (dsx || dsy)) { s.x -= dsx; s.y -= dsy; }
      if (s.mode === 'walk' && !w && (s.x < -200 || s.x > W + 200 || s.y < -200 || s.y > H + 200)) { T.splice(k, 1); continue; } // scrolled far away
      if (w && s.mode === 'walk' && !(s.away > 0)) {
        // back to the web: to start it, to a hole to mend, to where the build stopped, or to the hub
        let tgt, next;
        if (w.prog <= 0) { tgt = w.Asc[w.i0][0]; next = 'build'; }
        else if (w.cuts.length) { const c = w.cuts[0]; tgt = [w.H[0] + c.x, w.H[1] + c.y]; next = 'repair'; }
        else if (w.prog < 1) { tgt = this._webSpider(w); next = 'build'; }
        else { tgt = this._webAt(w, 0, 0); next = 'sit'; }
        if (Math.hypot(tgt[0] - s.x, tgt[1] - s.y) < 5) { s.mode = next; s.rp = rand(0, TAU); if (next === 'sit' && !(s.wait > 0)) s.wait = rand(15, 35); }
        else s.want = Math.atan2(tgt[1] - s.y, tgt[0] - s.x);
      }
      if (s.mode === 'build' || s.mode === 'sit' || s.mode === 'repair') {
        if (!w || !on) { s.mode = 'walk'; if (w) { w.abandoned = w.prog < 1; w.builder = null; } s.web = null; s.life = rand(4, 10); continue; }
        if (P.active && Math.hypot(P.x - s.x, P.y - s.y) < 45) { s.mode = 'walk'; s.flee = 1; s.away = rand(3, 7); continue; } // runs, comes back later
        const ox = s.x, oy = s.y;
        if (s.mode === 'build') {
          // to the next point of the build at a walking pace; the build goes on only as it gets there
          const pt = this._webSpider(w), dx = pt[0] - s.x, dy = pt[1] - s.y, d = Math.hypot(dx, dy), v = (0.9 + s.size * 0.25) * dt;
          if (d <= v) { s.x = pt[0]; s.y = pt[1]; w.prog = Math.min(1, w.prog + s60 / w.time); }
          else { s.x += dx / d * v; s.y += dy / d * v; }
          if (w.prog >= 1) { s.mode = 'sit'; s.wait = rand(15, 35); }
        } else if (s.mode === 'repair') {
          const c = w.cuts[0];
          if (!c) { s.mode = 'walk'; continue; }
          // back and forth across the hole, laying new thread; the hole closes
          s.rp += 0.05 * dt;
          const rr = c.r * 0.55, tx = w.H[0] + c.x + Math.cos(s.rp) * rr, ty = w.H[1] + c.y + Math.sin(s.rp * 1.3) * rr;
          const dx = tx - s.x, dy = ty - s.y, d = Math.hypot(dx, dy), v = Math.min(d, 0.9 * dt);
          if (d > 0.01) { s.x += dx / d * v; s.y += dy / d * v; }
          c.r -= 0.07 * dt;
          if (c.r < 3) w.cuts.shift();
        } else {
          const h = this._webAt(w, 0, 0);
          s.x = h[0]; s.y = h[1]; s.ang = Math.PI / 2; // orb weavers wait in the hub head down
          if (Math.random() < 0.008 * dt) s.gait += 1.5;
          s.wait -= s60;
          if (s.wait < 0) { s.mode = 'walk'; s.web = null; w.builder = null; s.life = rand(6, 15); }
        }
        if (Math.hypot(s.x - ox, s.y - oy) > 0.2) { s.ang = Math.atan2(s.y - oy, s.x - ox); s.gait += Math.hypot(s.x - ox, s.y - oy) * 0.55 / s.size; }
        continue;
      }
      // walking: short dashes and pauses, a wandering heading, away from the pointer and the edges
      s.life -= s60;
      const leaving = !on || s.life < 0;
      if (leaving && w) { w.builder = null; w.abandoned = w.prog < 1; s.web = null; }
      const dp = Math.hypot(P.x - s.x, P.y - s.y), scared = P.active && dp < 90;
      if (scared) { s.flee = 1; s.want = Math.atan2(s.y - P.y, s.x - P.x); if (s.web) s.away = Math.max(s.away || 0, 2); }
      if (s.flee) { s.flee -= s60 * 0.8; if (s.flee < 0) s.flee = 0; }
      if (leaving && !scared) {
        const dl = s.x, dr = W - s.x, du = s.y, dd = H - s.y, m = Math.min(dl, dr, du, dd);
        s.want = m === dl ? Math.PI : m === dr ? 0 : m === du ? -Math.PI / 2 : Math.PI / 2;
        if (s.x < -20 || s.x > W + 20 || s.y < -20 || s.y > H + 20) { T.splice(k, 1); continue; }
      }
      if (s.stop > 0) { s.stop -= s60; if (s.flee) s.stop = 0; continue; }
      s.go -= s60;
      if (s.go < 0) { s.stop = s.flee || leaving ? 0 : rand(0.2, s.web ? 0.6 : 1.6); s.go = rand(0.4, 1.8); s.turn = rand(-0.06, 0.06); if (!s.web && Math.random() < 0.3) s.ang += rand(-1.2, 1.2); }
      const inside = s.x > 15 && s.x < W - 15 && s.y > 15 && s.y < H - 15;
      // a spider whose web scrolled away waits for it at the edge rather than walking off the screen
      if (!leaving && !inside && s.want === undefined) s.want = Math.atan2(H / 2 - s.y, W / 2 - s.x);
      if (s.want !== undefined) {
        let diff = s.want - s.ang; diff -= TAU * Math.round(diff / TAU);
        s.ang += Math.max(-0.15, Math.min(0.15, diff)) * dt;
        if (s.web || (!scared && Math.abs(diff) < 0.2 && inside)) s.want = undefined; // a web walker aims again next frame
      } else s.ang += (s.turn + Math.sin(s.phase * 1.7) * 0.015) * dt;
      const v = (s.flee ? 4.2 : leaving ? 2.4 : 1.6) * (0.6 + s.size * 0.2) * dt;
      s.x += Math.cos(s.ang) * v; s.y += Math.sin(s.ang) * v;
      s.gait += v * 0.55 / s.size;
    }
  }

  // the pointer went fast through a web: break the threads around where it passed (only there)
  _webCut(w, pv) {
    const P = this.ptr;
    let added = false;
    for (const q of [0, 0.5, 1]) {
      const px = P.x - P.vx * q, py = P.y - P.vy * q;
      if (!inPoly(px, py, w.F)) continue;
      const rx = px - w.H[0], ry = py - w.H[1];
      const near = w.cuts.find(c => Math.hypot(c.x - rx, c.y - ry) < c.r * 0.7);
      if (near) near.r = Math.min(24, near.r + 0.3);
      else { w.cuts.push({ x: rx, y: ry, r: Math.min(18, 6 + pv * 0.5) }); added = true; }
    }
    if (!added) return;
    let a = 0; for (const c of w.cuts) a += c.r * c.r * Math.PI;
    if (w.cuts.length > 16 || a > 0.45 * polyArea(w.F)) { w.torn = true; return; } // too much of it is gone
    const s = w.builder;
    if (s && (s.mode === 'sit' || s.mode === 'build')) { s.mode = 'walk'; s.stop = rand(0.8, 2.5); } // startled, then goes to mend it
  }

  // Where a web can go: across a gap between two elements (side by side, or one above the other),
  // else in a top corner of the window. Like a real orb: an uneven frame of 4-7 threads around a hub
  // that sits above the middle (the lower part is the bigger one), held by anchor threads to the
  // surfaces around it, some of them split in a Y. Gap webs keep page positions, so they scroll with
  // the page; one goes when one of its elements is removed or moves away.
  _newWeb(piles, webs) {
    const W = this.w, H = this.h, sx = window.scrollX || 0, sy = window.scrollY || 0;
    const els = piles.filter(p => !p.ground && p.rect && p.visible && p.el && p.rect.top > 0 && p.rect.bottom < H && p.rect.left >= 0 && p.rect.right <= W);
    const used = (a, b) => webs.some(w => w.pa === a || w.pb === b || w.pa === b || w.pb === a);
    const sites = [];
    // nothing else may stand in the gap (a web is never spun over another element)
    const shown = piles.filter(p => !p.ground && p.rect && p.visible);
    const clear = (a, b, x0, y0, x1, y1) => !shown.some(p => p !== a && p !== b && p.rect.left < x1 - 2 && p.rect.right > x0 + 2 && p.rect.top < y1 - 2 && p.rect.bottom > y0 + 2);
    for (const a of els) for (const b of els) {
      if (a === b || used(a, b) || !!a.pinned !== !!b.pinned) continue;
      const A = a.rect, B = b.rect;
      const gx = B.left - A.right, ovy = Math.min(A.bottom, B.bottom) - Math.max(A.top, B.top);
      if (gx > 24 && gx < 240 && ovy > 50 && clear(a, b, A.right, Math.max(A.top, B.top), B.left, Math.min(A.bottom, B.bottom))) sites.push({ a, b, dir: 'x', gap: gx, ov: ovy });
      const gy = B.top - A.bottom, ovx = Math.min(A.right, B.right) - Math.max(A.left, B.left);
      if (gy > 24 && gy < 220 && ovx > 60 && clear(a, b, Math.max(A.left, B.left), A.bottom, Math.min(A.right, B.right), B.top)) sites.push({ a, b, dir: 'y', gap: gy, ov: ovx });
    }
    let kind, right = false, pa = null, pb = null, reg, walls;
    if (sites.length && Math.random() < 0.75) {
      const st = sites[(Math.random() * sites.length) | 0], A = st.a.rect, B = st.b.rect;
      kind = st.a.pinned ? 'fixed' : 'page';
      const ox = kind === 'page' ? sx : 0, oy = kind === 'page' ? sy : 0;
      pa = st.a; pb = st.b;
      const span = Math.min(st.ov * 0.95, Math.max(st.gap * rand(1.2, 2.2), 90), 230);
      if (st.dir === 'x') {
        const top = Math.max(A.top, B.top) + rand(0.05, 0.95) * (st.ov - span) + oy;
        reg = [A.right + ox, top, B.left + ox, top + span];
        walls = [[A.right + ox, Math.max(A.top + oy, top - 40), A.right + ox, Math.min(A.bottom + oy, top + span + 40)],
                 [B.left + ox, Math.max(B.top + oy, top - 40), B.left + ox, Math.min(B.bottom + oy, top + span + 40)]];
      } else {
        const left = Math.max(A.left, B.left) + rand(0.05, 0.95) * (st.ov - span) + ox;
        reg = [left, A.bottom + oy, left + span, B.top + oy];
        walls = [[Math.max(A.left + ox, left - 40), A.bottom + oy, Math.min(A.right + ox, left + span + 40), A.bottom + oy],
                 [Math.max(B.left + ox, left - 40), B.top + oy, Math.min(B.right + ox, left + span + 40), B.top + oy]];
      }
      for (const p of [pa, pb]) p._webPos = [p.rect.left + sx, p.rect.top + (p.pinned ? 0 : sy)];
    } else {
      right = Math.random() < 0.5; kind = 'corner';
      const key = right ? 'wr' : 'wl';
      if (webs.some(w => w.pa === key)) return null;
      pa = key;
      const a = rand(110, Math.min(250, W * 0.3)), b = a * rand(0.7, 1.4);
      reg = [0, 0, a, b];
      walls = [[0, 0, a * 1.4, 0], [0, 0, 0, b * 1.4]]; // the top edge and the side of the window (x from that side)
    }
    // the hub: above the middle; the frame: 4-7 corners at uneven angles and distances around it
    const rw = reg[2] - reg[0], rh = reg[3] - reg[1];
    const hub = [reg[0] + rw * rand(0.38, 0.62), reg[1] + rh * rand(kind === 'corner' ? 0.3 : 0.33, 0.46)];
    const nv = 4 + ((Math.random() * 4) | 0), a0 = rand(0, TAU), V = [];
    for (let i = 0; i < nv; i++) {
      const a = a0 + (i + rand(-0.32, 0.32)) * TAU / nv, dx = Math.cos(a), dy = Math.sin(a);
      // how far to the edge of the region that way
      let d = 1e9;
      if (dx > 1e-6) d = Math.min(d, (reg[2] - hub[0]) / dx); if (dx < -1e-6) d = Math.min(d, (reg[0] - hub[0]) / dx);
      if (dy > 1e-6) d = Math.min(d, (reg[3] - hub[1]) / dy); if (dy < -1e-6) d = Math.min(d, (reg[1] - hub[1]) / dy);
      d *= rand(0.62, 0.97);
      V.push([hub[0] + dx * d, hub[1] + dy * d]);
    }
    // anchor threads: each corner to the nearest point of a surface, some split in two (a Y)
    const near = (p, skip) => {
      let best = null, bd = 1e9;
      for (const [x0, y0, x1, y1] of walls) {
        const ex = x1 - x0, ey = y1 - y0, t = clamp(((p[0] - x0) * ex + (p[1] - y0) * ey) / (ex * ex + ey * ey || 1), 0, 1);
        const q = [x0 + ex * t, y0 + ey * t], d = Math.hypot(q[0] - p[0], q[1] - p[1]);
        if (d < bd && (!skip || Math.hypot(q[0] - skip[0], q[1] - skip[1]) > 12)) { bd = d; const l = Math.hypot(ex, ey) || 1; best = q; best.d = [ex / l, ey / l]; }
      }
      return best;
    };
    const A = V.map(v => {
      const q = near(v), out = [q];
      if (Math.random() < 0.4) {
        // a second foot: along the same surface a little way off, or on the other surface
        const o = (Math.random() < 0.5 ? -1 : 1) * rand(10, 26), along = [q[0] + q.d[0] * o, q[1] + q.d[1] * o];
        out.push(Math.random() < 0.5 ? along : (near(v, q) || along));
      }
      return out;
    });
    // the bridge: the top corner and its higher neighbour
    let i0 = 0; for (let i = 1; i < nv; i++) if (V[i][1] < V[i0][1]) i0 = i;
    const nA = (i0 + 1) % nv, nB = (i0 + nv - 1) % nv, i1 = V[nA][1] < V[nB][1] ? nA : nB;
    let low = 0; for (let i = 1; i < nv; i++) if (V[i][1] > V[low][1]) low = i;
    if (low === i0 || low === i1) low = (i1 + (i1 === nA ? 1 : nv - 1)) % nv;
    const w = { kind, right, V, A, hubL: hub, i0, i1, low, dir: i1 === nA ? 1 : -1, pa, pb, F: [], Asc: [], cuts: [], prog: 0, time: rand(30, 50), age: 0, fade: 1,
      torn: false, abandoned: false, ph: rand(0, TAU), builder: null };
    w.keep = w.time * 2.5 + rand(60, 140);
    if (!this._webFrame(w)) return null;
    // radii: toward every frame corner, then more until no gap is wider than this web's own limit,
    // each a little off, as a spider would lay them
    const H0 = w.H, th = w.F.map(p => Math.atan2(p[1] - H0[1], p[0] - H0[0]));
    const first = [th[i0], th[i1], th[low]], gapMax = rand(0.3, 0.55);
    const all = th.slice().sort((x, y) => x - y);
    for (let guard = 0; guard < 50; guard++) {
      let gi = -1, gw = 0;
      for (let i = 0; i < all.length; i++) { const a = all[i], b = i + 1 < all.length ? all[i + 1] : all[0] + TAU, g = b - a; if (g > gw) { gw = g; gi = i; } }
      if (gw < gapMax) break;
      all.splice(gi + 1, 0, all[gi] + gw * rand(0.4, 0.6));
      all.sort((x, y) => x - y);
    }
    const isFirst = (a) => first.some(f => Math.abs(Math.atan2(Math.sin(a - f), Math.cos(a - f))) < 1e-6);
    w.th = all.map(a => { const b = th.some(t => Math.abs(t - a) < 1e-6) ? a : a + rand(-0.08, 0.08); return Math.atan2(Math.sin(b), Math.cos(b)); }).sort((x, y) => x - y);
    // build order: the Y's three radii first, then the rest, always into the widest open sector (spiders balance the web)
    const left = w.th.map((a, i) => i).filter(i => !isFirst(w.th[i])), done = w.th.map((a, i) => i).filter(i => isFirst(w.th[i]));
    w.order = [];
    while (left.length) {
      let best = 0, bd = -1;
      left.forEach((i, q) => { let d = 9; for (const j of done) d = Math.min(d, Math.abs(Math.atan2(Math.sin(w.th[i] - w.th[j]), Math.cos(w.th[i] - w.th[j])))); if (d > bd) { bd = d; best = q; } });
      const i = left.splice(best, 1)[0]; w.order.push(i); done.push(i);
    }
    w.firstIdx = w.th.map((a, i) => i).filter(i => isFirst(w.th[i]));
    this._webFrame(w);
    // the sticky spiral: 5-9 px apart; each crossing a little off, and a few gaps where it turned back
    const L = Array.from(w.L).sort((a, b) => a - b), Lmid = L[L.length >> 1] || 60;
    w.turnsCap = Math.max(5, Math.min(18, Math.round(Lmid * 0.7 / rand(5, 9))));
    w.turnsAux = Math.random() < 0.5 ? 3 : 4; w.c0 = rand(0.88, 0.96);
    // below the hub the frame is farther away, so real orbs get extra part-loops there: the spider swings
    // back and forth across the lower radii a few times before it goes round (switchbacks)
    const nr = w.th.length, step = 0.7 / w.turnsCap;
    const under = w.th.map((a, i) => i).filter(i => Math.sin(w.th[i]) > 0.35).sort((a, b) => b - a);
    w.pre = [];
    if (under.length >= 3) for (let j = 0, m = 2 + (Math.random() * 3 | 0); j < m; j++) {
      const cut = Math.min(j >> 1, (under.length - 3) >> 1), row = under.slice(cut, under.length - cut);
      if (j & 1) row.reverse();
      for (const i of row) w.pre.push([i, w.c0 - (j + 0.5) * step]);
    }
    w.capN = w.pre.length + w.turnsCap * nr;
    const N = w.capN + 2;
    w.cj = new Float32Array(N); w.cs = new Uint8Array(N);
    let drift = 0;
    for (let k = 0; k < N; k++) { drift = drift * 0.7 + rand(-0.35, 0.35); w.cj[k] = drift; w.cs[k] = Math.random() < 0.04 ? 1 : 0; }
    if (w.pre.length) w.cs[w.pre.length] = 1;                                   // a jump from the last swing to the spiral
    webs.push(w);
    return w;
  }

  // on the screen now: the frame F, the anchor feet Asc, the hub H and each radius' length L
  _webFrame(w) {
    for (const p of [w.pa, w.pb]) {
      if (!p || typeof p === 'string') continue;
      if (!p.el.isConnected) return false;
      // moved on the page (not just scrolled): the web breaks. Headings are left out: their box
      // switches between the text line and the block as they cross the screen's edge
      if (p.visible && p._webPos && !/^H[1-6]$/.test(p.el.tagName)) {
        const msy = p.pinned ? 0 : (this._measSY == null ? this._sy : this._measSY);
        if (Math.abs(p.rect.left + this._sx - p._webPos[0]) > 40 || Math.abs(p.rect.top + msy - p._webPos[1]) > 40) w.torn = true;
      }
    }
    const sx = this._sx || 0, sy = this._sy || 0, W = this.w;
    const S = w.kind === 'page' ? (p) => [p[0] - sx, p[1] - sy] : w.kind === 'fixed' ? (p) => [p[0], p[1]] : (p) => [w.right ? W - p[0] : p[0], p[1]];
    w.F = w.V.map(S); w.Asc = w.A.map(a => a.map(S)); w.H = S(w.hubL);
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, per = 0;
    const F = w.F;
    for (let i = 0; i < F.length; i++) { const p = F[i], q = F[(i + 1) % F.length]; per += Math.hypot(q[0] - p[0], q[1] - p[1]); x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); }
    w.per = per;
    w.off = y1 < -60 || y0 > this.h + 60 || x1 < -60 || x0 > this.w + 60; // scrolled out of sight
    if (w.th) {
      // the shape is fixed in its own frame; only a mirrored corner web changes when the window does
      if (!w.L || w.kind === 'corner' && w._W !== W) {
        w.L = w.L || new Float32Array(w.th.length); w._W = W;
        for (let i = 0; i < w.th.length; i++) w.L[i] = rayToPoly(w.H, Math.cos(w.th[i]), Math.sin(w.th[i]), F);
        w.Lmid = 0;
      }
    }
    return true;
  }

  // a point of the web: radius i at fraction r of its length (r 0 = the hub), moved by the wind.
  // The frame is tied down, so the middle moves most; it sways and flutters a little all the time.
  _webAt(w, i, r) {
    const L = w.L ? w.L[i] : 0, a = w.th ? w.th[i] : 0;
    const give = Math.min(1, w.per / 500), free = 1 - r * r;
    const wind = Math.max(-4, Math.min(4, this._webWind || 0));
    const flutter = (Math.sin(this.t * 2.1 + w.ph) * 0.7 + Math.sin(this.t * 3.7 + w.ph * 2) * 0.35) * (0.35 + Math.abs(wind) * 0.5);
    return [w.H[0] + Math.cos(a) * L * r + (wind * 3.2 + flutter) * give * free, w.H[1] + Math.sin(a) * L * r + Math.abs(wind) * 0.5 * give * free];
  }

  // the build, as stages of w.prog: [bridge, Y, frame, radii, temporary spiral, sticky spiral]
  _webStage(w) {
    const S = [0.1, 0.08, 0.1, 0.22, 0.08, 0.42];
    let p = w.prog;
    for (let i = 0; i < S.length; i++) { if (p < S[i] || i === S.length - 1) return [i, Math.min(1, p / S[i])]; p -= S[i]; }
  }

  _webSpider(w) {
    const [st, u] = this._webStage(w), F = w.F, lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
    const hub = this._webAt(w, 0, 0), A0 = w.Asc[w.i0][0], A1 = w.Asc[w.i1][0], mid = lerp(A0, A1, 0.5);
    if (st === 0) return A0;                                                    // letting the bridge thread fly
    if (st === 1) return u < 0.4 ? lerp(A0, mid, u / 0.4) : u < 0.7 ? lerp(mid, hub, (u - 0.4) / 0.3) : lerp(hub, F[w.low], (u - 0.7) / 0.3); // along it, then the drop
    if (st === 2) {                                                             // around the frame, from the bottom of the Y
      const n = F.length, q = u * n, e = Math.min(n - 1, q | 0), a = F[(w.low + e) % n], b2 = F[(w.low + e + 1) % n];
      return lerp(a, b2, q - e);
    }
    if (st === 3) {                                                             // out along each new radius and back
      const q = u * w.order.length, i = w.order[Math.min(w.order.length - 1, q | 0)], f = q % 1;
      return this._webAt(w, i, f < 0.5 ? f * 2 : 2 - f * 2);
    }
    const sp = st === 4 ? this._auxK(w, Math.floor(u * w.turnsAux * w.th.length)) : this._capK(w, Math.floor(u * w.capN));
    return this._webRing(w, sp[0], sp[1]);
  }
  // a point of a spiral: round near the hub, following the frame's shape further out (as in real orbs)
  _webRing(w, i, r) {
    if (!w.Lmid) { const L = Array.from(w.L).sort((a, b) => a - b); w.Lmid = L[L.length >> 1]; }
    const L = w.L[i], d = Math.min(L * 0.97, r * (r * L + (1 - r) * w.Lmid));
    return this._webAt(w, i, L ? d / L : 0);
  }
  // the spirals cross the radii one after another: crossing k is [radius index, fraction]
  _auxK(w, k) { const n = w.th.length; return [k % n, 0.1 + 0.5 * k / (w.turnsAux * n)]; }
  _capK(w, k) {
    const n = w.th.length, P = w.pre ? w.pre.length : 0, jit = w.cj[k] * 0.35 / w.turnsCap;
    if (k < P) return [w.pre[k][0], Math.max(0.2, w.pre[k][1] + jit)];
    k -= P;
    return [(n - 1) - k % n, Math.max(0.2, w.c0 - 0.7 * k / (w.turnsCap * n) + jit * 2)];
  }

  _drawWebs(g) {
    const webs = this.webs;
    if (!webs || !webs.length) return;
    for (const w of webs) {
      if (!w.L || w.off) continue;
      const [st, u] = this._webStage(w), F = w.F, n = w.th.length, at = (i, r) => this._webAt(w, i, r);
      const hub = at(0, 0), main = new Path2D(), thin = new Path2D();
      const cuts = w.cuts, H0 = w.H;
      const cutAt = (x, y) => { for (const c of cuts) { const dx = x - H0[0] - c.x, dy = y - H0[1] - c.y; if (dx * dx + dy * dy < c.r * c.r) return c; } return null; };
      const wind0 = Math.max(-4, Math.min(4, this._webWind || 0));
      // a broken thread: its loose end curls down and swings in the wind
      const dangle = (P2, x, y, ux, uy, c) => {
        const l = Math.min(16, 4 + c.r * 0.6), sw = (wind0 * 2.2 + Math.sin(this.t * 2.3 + c.x * 0.13 + x * 0.05) * 1.6) * l / 10;
        P2.moveTo(x, y); P2.quadraticCurveTo(x + ux * l * 0.55, y + uy * l * 0.55 + l * 0.15, x + ux * l * 0.3 + sw, y + Math.abs(uy) * l * 0.2 + l * 0.85);
      };
      // a thread from a to b; where the pointer broke it, a gap
      const line = (P2, a, b) => {
        if (!cuts.length) { P2.moveTo(a[0], a[1]); P2.lineTo(b[0], b[1]); return; }
        const m = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 7));
        const L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, ux = (b[0] - a[0]) / L, uy = (b[1] - a[1]) / L;
        let pen = false, was = null;
        for (let q = 0; q < m; q++) {
          const x0 = a[0] + (b[0] - a[0]) * q / m, y0 = a[1] + (b[1] - a[1]) * q / m, x1 = a[0] + (b[0] - a[0]) * (q + 1) / m, y1 = a[1] + (b[1] - a[1]) * (q + 1) / m;
          const c = cutAt((x0 + x1) / 2, (y0 + y1) / 2);
          if (c) { if (pen) dangle(P2, x0, y0, ux, uy, c); pen = false; was = c; continue; }
          if (!pen) { if (was) dangle(P2, x0, y0, -ux, -uy, was); P2.moveTo(x0, y0); }
          P2.lineTo(x1, y1); pen = true; was = null;
        }
      };
      const wind = Math.max(-4, Math.min(4, this._webWind || 0));
      // frame threads hang in a slight curve, and give a little to the wind
      const frame = (a, b, t) => {
        const e = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t], len = Math.hypot(e[0] - a[0], e[1] - a[1]);
        const c = [(a[0] + e[0]) / 2 + wind * len * 0.012, (a[1] + e[1]) / 2 + len * 0.025];
        let prev = a;
        for (let q = 1; q <= 6; q++) { const s = q / 6, z = 1 - s, p = [z * z * a[0] + 2 * z * s * c[0] + s * s * e[0], z * z * a[1] + 2 * z * s * c[1] + s * s * e[1]]; line(main, prev, p); prev = p; }
      };
      // a radius: from the hub out to fraction r, bending with the web in the wind
      const radius = (i, r) => { let prev = hub; for (let q = 1; q <= 4; q++) { const p = at(i, r * q / 4); line(main, prev, p); prev = p; } };
      const A0 = w.Asc[w.i0][0], A1 = w.Asc[w.i1][0], nF = F.length;
      const anchors = (i) => { for (const p of w.Asc[i]) frame(p, F[i], 1); };
      if (st <= 1) {
        // the bridge thread drifts across, sagging and blown downwind, until it catches
        const t = st === 0 ? u : 1, e = [A0[0] + (A1[0] - A0[0]) * t + wind * 6 * (1 - t), A0[1] + (A1[1] - A0[1]) * t + 18 * Math.sin(t * Math.PI) * (st === 0 ? 1 : 0)];
        main.moveTo(A0[0], A0[1]); main.quadraticCurveTo((A0[0] + e[0]) / 2 + wind * 4 * (1 - t * 0.6), (A0[1] + e[1]) / 2 + 14 * (1 - t * 0.7), e[0], e[1]);
      }
      if (st === 1) {
        const mid = [(A0[0] + A1[0]) / 2, (A0[1] + A1[1]) / 2 + 4], lo = F[w.low];
        if (u > 0.4) { const t = Math.min(1, (u - 0.4) / 0.3); line(main, mid, [mid[0] + (hub[0] - mid[0]) * t, mid[1] + (hub[1] - mid[1]) * t]); }
        if (u > 0.7) { const t = (u - 0.7) / 0.3; line(main, hub, [hub[0] + (lo[0] - hub[0]) * t, hub[1] + (lo[1] - hub[1]) * t]); }
      }
      if (st >= 2) {
        // the bridge is now the top of the frame and its two anchor threads; the Y, the first radii
        anchors(w.i0); anchors(w.i1); frame(F[w.i0], F[w.i1], 1); anchors(w.low);
        for (const i of w.firstIdx) radius(i, 1);
        // the frame, around from the bottom of the Y, tied to the surfaces at each corner
        const q = st === 2 ? u * nF : nF;
        for (let k = 0; k < nF && k < q; k++) {
          const i = (w.low + k) % nF, j = (i + 1) % nF;
          frame(F[i], F[j], Math.min(1, q - k));
          if (q - k >= 1) anchors(j);
        }
      }
      if (st >= 3) {
        const q = st === 3 ? u * w.order.length : w.order.length;
        for (let s = 0; s < w.order.length && s < q; s++) {
          const f = Math.min(1, q - s);
          radius(w.order[s], f >= 1 ? 1 : f < 0.5 ? f * 2 : 1);
        }
      }
      if (st >= 4) {
        // the hub: a small tight mesh
        for (const r of [0.04, 0.07, 0.1]) for (let i = 0; i < n; i++) line(thin, this._webRing(w, i, r), this._webRing(w, (i + 1) % n, r));
        // the temporary spiral, out from the hub; the sticky spiral takes it down as it comes in
        const capNow = st === 5 ? this._capK(w, Math.max(w.pre ? w.pre.length : 0, Math.floor(u * w.capN)))[1] : 2;
        const ka = (st === 4 ? u : 1) * w.turnsAux * n;
        for (let k = 1; k < ka; k++) {
          const p0 = this._auxK(w, k - 1), p1 = this._auxK(w, k);
          if (p1[1] < capNow - 0.04) line(thin, this._webRing(w, p0[0], p0[1]), this._webRing(w, p1[0], p1[1]));
        }
      }
      if (st === 5) {
        const kc = u * w.capN;
        let prev = null;
        for (let k = 0; k <= kc; k++) {
          const c = this._capK(w, k), pt = this._webRing(w, c[0], c[1]);
          if (prev && !w.cs[k]) line(main, prev, pt);
          prev = pt;
        }
      }
      // drawn twice: a faint dark line for light pages, a silvery one for dark pages
      const al = Math.max(0, Math.min(1, w.fade));
      g.lineCap = 'round';
      g.strokeStyle = `rgba(40,50,70,${0.15 * al})`; g.lineWidth = 1.3; g.stroke(main);
      g.strokeStyle = `rgba(232,238,248,${0.55 * al})`; g.lineWidth = 0.6; g.stroke(main);
      g.strokeStyle = `rgba(232,238,248,${0.3 * al})`; g.lineWidth = 0.5; g.stroke(thin);
    }
  }

  _drawThings(g) {
    const T = this.things;
    this._drawWebs(g);
    if (!T.length) return;
    const d = this.dpr;
    for (const t of T) {
      if (t.kind === 'spider') { this._drawSpider(g, t); continue; }
      if (t.kind === 'golden') { this._drawGolden(g, t); continue; }
      if (t.rest && t.rest.p.clipEl && (t.x < t.rest.p.clipL || t.x > t.rest.p.clipR)) continue; // slid out of a carousel
      g.globalAlpha = t.rest && t.life < 2 ? Math.max(0, t.life / 2) : 1;
      g.fillStyle = t.color;
      const flip = t.kind === 'confetti' && !t.rest ? Math.cos(t.phase * 2) : 1; // tumbling: seen edge-on now and then
      const c = Math.cos(t.rot), s = Math.sin(t.rot), w = t.w, h = t.h;
      g.setTransform(c * d, s * d, -s * flip * d, c * flip * d, t.x * d, t.y * d);
      if (t.kind === 'confetti') g.fillRect(-w / 2, -h / 2, w, h);
      else if (t.kind === 'leaves') {
        g.beginPath(); g.moveTo(-w / 2, 0); g.quadraticCurveTo(0, -h, w / 2, 0); g.quadraticCurveTo(0, h, -w / 2, 0); g.fill();
        g.strokeStyle = 'rgba(80,40,10,0.5)'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(-w / 2 - 3, 0); g.lineTo(w / 2, 0); g.stroke();
      } else if (t.kind === 'petals') {
        g.beginPath(); g.moveTo(0, -h / 2); g.quadraticCurveTo(w / 2, 0, 0, h / 2); g.quadraticCurveTo(-w / 2, 0, 0, -h / 2); g.fill();
      } else if (t.kind === 'hearts') {
        g.beginPath(); g.moveTo(0, h * 0.35);
        g.bezierCurveTo(-w * 0.6, -h * 0.1, -w * 0.25, -h * 0.55, 0, -h * 0.2);
        g.bezierCurveTo(w * 0.25, -h * 0.55, w * 0.6, -h * 0.1, 0, h * 0.35); g.fill();
      }
    }
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalAlpha = 1;
  }

  // a small spider seen from above: abdomen, head part, eight jointed legs moving in the
  // alternating four-and-four gait real spiders use. Over a dark page it is a pale, sandy spider with
  // a dark outline; over a light page a dark brown one with a faint light rim (from the brightness map)
  _drawSpider(g, s) {
    if (s.x === undefined) return;
    const d = this.dpr, r = s.size;
    // what is under it, read a few times a second
    if (s.bgT == null || this.t - s.bgT > 0.25 || this.t < s.bgT) {
      s.bgT = this.t;
      const x = clamp(s.x, 0, this.w - 1), y = clamp(s.y, 0, this.h - 1);
      s.bg = x === s.x && y === s.y ? this._bgLum(x, y) : (s.bg == null ? 0.2 : s.bg);
    }
    const dark = clamp((0.55 - s.bg) / 0.3, 0, 1);
    s.dk = s.dk == null ? dark : s.dk + (dark - s.dk) * 0.1; // fade, don't flip, when it walks onto another colour
    const k = s.dk, mix = (a, b, al) => `rgba(${a.map((v, q) => Math.round(v + (b[q] - v) * k)).join(',')},${al})`;
    const legC = mix([36, 24, 15], [196, 178, 150], 1), bodyC = mix([43, 29, 18], [214, 196, 168], 1), headC = mix([30, 20, 12], [186, 166, 138], 1);
    const rimC = mix([210, 210, 222], [12, 9, 6], 0.28 + k * 0.32), markC = mix([150, 110, 70], [120, 88, 56], 0.55 + k * 0.2);
    if (s.mode === 'hang') {
      g.strokeStyle = 'rgba(225,230,240,0.5)'; g.lineWidth = 0.6;
      g.beginPath(); g.moveTo(s.ax, s.ay); g.lineTo(s.x, s.y); g.stroke();
    }
    const c = Math.cos(s.ang), sn = Math.sin(s.ang);
    g.setTransform(c * d, sn * d, -sn * d, c * d, s.x * d, s.y * d); // +x is forward
    const leg = (side, i, swing) => {
      // from the hip out to a knee bent away from the body, then down to the foot.
      // angles from straight ahead (0) to straight back (PI); front legs reach forward, back legs back
      const phi = [0.5, 1.15, 1.95, 2.55][i] + swing, len = r * [3, 2.5, 2.4, 3][i];
      const kn = phi + (Math.PI / 2 - phi) * 0.4, hx = r * (0.75 - i * 0.22);
      g.moveTo(hx, side * r * 0.25);
      g.lineTo(hx + Math.cos(kn) * len * 0.5, side * (r * 0.25 + Math.sin(kn) * len * 0.5));
      g.lineTo(hx + Math.cos(phi) * len, side * (r * 0.25 + Math.sin(phi) * len));
    };
    const step = Math.sin(s.gait) * 0.22;
    g.beginPath();
    for (const side of [-1, 1]) for (let i = 0; i < 4; i++) {
      const group = (i + (side > 0 ? 1 : 0)) % 2; // L1 R2 L3 R4 move together, then the others
      leg(side, i, group ? step : -step);
    }
    g.lineCap = 'round'; g.lineJoin = 'round';
    g.strokeStyle = rimC; g.lineWidth = Math.max(1, r * 0.6); g.stroke();
    g.strokeStyle = legC; g.lineWidth = Math.max(0.6, r * 0.3); g.stroke();
    // abdomen behind, head part in front
    g.fillStyle = bodyC;
    g.beginPath(); g.ellipse(-r * 1.05, 0, r * 1.15, r * 0.85, 0, 0, TAU); g.fill();
    g.strokeStyle = rimC; g.lineWidth = 0.7; g.stroke();
    g.fillStyle = markC; // the chevrons on the back
    for (let k = 0; k < 3; k++) { g.beginPath(); g.ellipse(-r * (0.55 + k * 0.42), 0, r * 0.12, r * (0.42 - k * 0.1), 0, 0, TAU); g.fill(); }
    g.fillStyle = headC;
    g.beginPath(); g.ellipse(r * 0.45, 0, r * 0.7, r * 0.58, 0, 0, TAU); g.fill(); g.stroke();
    g.beginPath(); g.ellipse(r * 1.12, -r * 0.18, r * 0.22, r * 0.13, 0.3, 0, TAU); g.ellipse(r * 1.12, r * 0.18, r * 0.22, r * 0.13, -0.3, 0, TAU); g.fill(); // palps
    g.setTransform(d, 0, 0, d, 0, 0);
  }

  /* ---------- small fun: footprints, a golden snowflake, the W key, snowmen ---------- */
  // footprints: the pointer walking low over the drift at the bottom presses dents into it
  _footprints() {
    const g = this.ground, p = this.ptr;
    if (!g || !g.snow || !p.active || !this.o.footprints) return;
    const n = g.cols.length, ci = clamp(Math.floor(p.x / g.colW), 0, n - 1);
    if (g.cols[ci] < 3 || p.y < this.h - g.cols[ci] - 6 || p.y > this.h) { this._stepFrom = null; return; }
    const last = this._stepFrom;
    if (last && Math.abs(p.x - last.x) < 22) return;
    const side = this._stepSide = -(this._stepSide || 1); // left foot, right foot
    this._stepFrom = { x: p.x };
    const c0 = clamp(Math.round((p.x + side * 3) / g.colW), 1, n - 3);
    for (let i = c0 - 1; i <= c0 + 2; i++) g.cols[i] *= i === c0 - 1 || i === c0 + 2 ? 0.8 : 0.5;
    g.dirty = true;
  }

  // the golden snowflake: now and then one falls; whoever clicks it gets a small celebration, and
  // the page gets a 'snow:found' event (a site can do something with it)
  _goldenStep(dt) {
    if (!this.o.goldenFlake || this.reduced) return;
    const T = this.things;
    if (T.some(t => t.kind === 'golden')) return;
    const every = typeof this.o.goldenFlake === 'number' ? this.o.goldenFlake : 90; // seconds, on average
    if (Math.random() < dt / (60 * every)) {
      const t = this._newThing('petals', rand(40, this.w - 40), -20);
      Object.assign(t, { kind: 'golden', color: '#ffd23f', w: 16, h: 16, term: 0.55, sway: 0.6, vr: 0.01 });
      T.push(t);
    }
  }

  _findGolden(x, y) {
    const T = this.things;
    for (let k = 0; k < T.length; k++) {
      const t = T[k];
      if (t.kind !== 'golden' || Math.hypot(t.x - x, t.y - y) > 22) continue;
      T.splice(k, 1);
      this.burst(t.x, t.y, 50);
      for (let i = 0; i < 24; i++) { // a ring of sparkles
        const s = this._newThing('confetti', t.x, t.y), a = i / 24 * TAU;
        Object.assign(s, { color: '#ffd23f', w: 4, h: 4, vx: Math.cos(a) * 4, vy: Math.sin(a) * 4, burst: true });
        T.push(s);
      }
      try { window.dispatchEvent(new CustomEvent('snow:found', { detail: { x: t.x, y: t.y } })); } catch (e) { /* old browser */ }
      return true;
    }
    return false;
  }

  _drawGolden(g, t) {
    const d = this.dpr, c = Math.cos(t.rot), s = Math.sin(t.rot), R = t.w / 2;
    g.setTransform(c * d, s * d, -s * d, c * d, t.x * d, t.y * d);
    g.globalAlpha = t.rest && t.life < 2 ? Math.max(0, t.life / 2) : 1;
    g.shadowColor = 'rgba(255,210,63,0.9)'; g.shadowBlur = 10 * d;
    g.strokeStyle = '#ffd23f'; g.lineWidth = 2; g.lineCap = 'round';
    g.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = i / 6 * TAU, x = Math.cos(a) * R, y = Math.sin(a) * R;
      g.moveTo(0, 0); g.lineTo(x, y);
      const bx = Math.cos(a) * R * 0.6, by = Math.sin(a) * R * 0.6;
      g.moveTo(bx, by); g.lineTo(bx + Math.cos(a + 0.7) * R * 0.3, by + Math.sin(a + 0.7) * R * 0.3);
      g.moveTo(bx, by); g.lineTo(bx + Math.cos(a - 0.7) * R * 0.3, by + Math.sin(a - 0.7) * R * 0.3);
    }
    g.stroke();
    g.shadowBlur = 0; g.lineCap = 'butt';
    g.setTransform(d, 0, 0, d, 0, 0);
    g.globalAlpha = 1;
  }

  // the W key: a gust across the page (only when not typing somewhere)
  _onKey(e) {
    if (e.repeat || e.ctrlKey || e.metaKey || e.altKey || (e.key !== 'w' && e.key !== 'W')) return;
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName))) return;
    this.triggerGust(1.6, this.ptr.active && this.ptr.x > this.w / 2 ? -1 : 1);
  }

  // a snowman: double-click the drift at the bottom where there's enough snow
  _buildSnowman(x) {
    const g = this.ground;
    if (!g || !g.snow) return false;
    const n = g.cols.length, ci = clamp(Math.floor(x / g.colW), 0, n - 1), span = 14;
    let sum = 0, cnt = 0;
    for (let i = Math.max(0, ci - span); i <= Math.min(n - 1, ci + span); i++) { sum += g.cols[i]; cnt++; }
    const avg = sum / cnt;
    if (avg < 4) return false; // not enough snow here
    const s = clamp(avg / 10, 0.6, 1.4);
    for (let i = Math.max(0, ci - span); i <= Math.min(n - 1, ci + span); i++) g.cols[i] *= 0.45; // the snow went into it
    g.dirty = true;
    this.snowmen = (this.snowmen || []).filter(m => Math.abs(m.x - x) > 40);
    if (this.snowmen.length >= 3) this.snowmen.shift();
    this.snowmen.push({ x, s, born: this.t, tilt: rand(-0.06, 0.06), ci });
    if (this.o.sound) Sound.crunch(1.5);
    return true;
  }

  /* ---------- rolling snowmen: big balls set down, stacked by hand, dressed with props that fall ---------- */
  _heldR(a) { return a <= 60 ? this._ballR(a) : Math.min(48, 13 + Math.sqrt(a - 60) * 1.2); }

  // the highest snow surface under x, at or below y (a pile's top or the drift), or null
  _surfaceAt(piles, x, y) {
    let best = null;
    for (const pl of piles) {
      if (!pl.visible || !pl.cols) continue;
      const r = pl.rect;
      if (x < r.left || x > r.right) continue;
      const ci = clamp(Math.floor((x - r.left) / pl.colW), 0, pl.cols.length - 1);
      const sy = r.top + pl.base[ci] - pl.cols[ci];
      if (sy < y - 6) continue;
      if (!best || sy < best.y) best = { y: sy, pl, ci };
    }
    return best;
  }

  _grab(x, y) {
    // a prop first (they are small and lie on top), then the top ball of a stack
    for (let k = this.props.length - 1; k >= 0; k--) {
      const q = this.props[k];
      if (Math.hypot(x - q.x, y - q.y) < 34) { this.held = q; q.on = null; q.vy = 0; q.vx = 0; return; }   // a generous reach: they are small
    }
    for (let k = this.rolled.length - 1; k >= 0; k--) {
      const b = this.rolled[k];
      if (Math.hypot(x - b.x, y - b.y) > Math.max(b.r, 12) || this.rolled.some(o => o.on && o.on.ball === b)) continue;
      if (b.man) this._unbuild(b.man);
      this.rolled.splice(k, 1);
      this.carry = b.amt * (1 - (b.m || 0) * 0.8);   // a melted ball has less snow in it
      return;
    }
  }

  _unbuild(m) {
    for (const b of m.balls) b.man = null;
    // its things drop off
    const head = m.balls[2];
    for (const kind of Object.keys(m.props)) this.props.push({ kind, x: head.x + rand(-20, 20), y: head.y, vy: -1, on: null, age: 0, ph: rand(0, TAU) });
    this.snowmen2 = this.snowmen2.filter(o => o !== m);
  }

  _dropProp() {
    const q = this.held;
    this.held = null;
    for (const m of this.snowmen2) {
      const b1 = m.balls[1], b2 = m.balls[2];
      const nearHead = Math.hypot(q.x - b2.x, q.y - b2.y) < b2.r * 1.6 + 16, nearBody = Math.hypot(q.x - b1.x, q.y - b1.y) < b1.r * 1.5 + 16;
      const fits = (q.kind === 'buttons' || q.kind === 'arms') ? nearBody || nearHead : nearHead || (q.kind === 'scarf' && nearBody);
      if (fits && !m.props[q.kind]) {
        const jig = { hat: 0.35, carrot: 0.3, arms: 0.2, scarf: 0.25, eyes: 0.15, buttons: 0.2 }[q.kind];
        m.props[q.kind] = { dx: rand(-0.12, 0.12), dy: rand(-0.06, 0.06), rot: rand(-jig, jig) };   // put on by hand: never quite straight
        this.props = this.props.filter(o => o !== q);
        if (this.o.sound) Sound.crunch(0.6);
        if (Object.keys(m.props).length === 6) document.dispatchEvent(new CustomEvent('snow:snowman', { detail: { x: b2.x, y: b2.y, dressed: true } }));
        return;
      }
    }
    q.vy = 0; q.on = null; q.age = 0;   // not on a snowman: it falls again
  }

  _rollStep(dt, piles) {
    const R = this.rolled;
    // set-down balls melt slowly; a snowman loses its things when a ball melts away
    const melt = this.o.snowmanMelt;
    const wx = this.o.weather, wet = wx === 'rain' ? 3 + Math.min(3, this.o.density) : wx === 'sleet' ? 1.8 : 1;   // rain washes them away
    if (melt > 0) for (const b of R) {
      if (!b.on) continue;
      const dm = dt / 60 / melt * (b.on.ball ? 1.15 : 1) * wet;   // upper balls get more sun
      b.m = (b.m || 0) + dm;
      if (Math.random() < dm * 50) this._crumb(b, 1);           // a lump breaks off
      // the head goes soft: the carrot droops, then drops out
      if (b.man && b === b.man.balls[2] && b.man.props.carrot && b.m > 0.45 + b.man.props.carrot.dx) {
        delete b.man.props.carrot;
        this.props.push({ kind: 'carrot', x: b.x + b.r * 0.4, y: b.y + this._hgt(b) * 0.1, vy: 0.3, vx: 0.8, spin: 0.06, rot: 0.6, on: null, age: 0, ph: 0 });
        if (this.o.sound) Sound.crunch(0.3);
      }
      if (b.m >= 1) {                                            // it gives way and slumps into a heap
        b.dead = true; this._crumb(b, 9);
        if (b.man) this._unbuild(b.man);
      }
    }
    // strong wind takes the hats
    if (Math.abs(this.windNow) > 2.6) for (const m of this.snowmen2) {
      if (!m.props.hat || Math.random() > 0.003 * dt * Math.min(3, Math.abs(this.windNow) - 2.2)) continue;
      const b2 = m.balls[2];
      delete m.props.hat;
      this.props.push({ kind: 'hat', x: b2.x, y: b2.y - this._hgt(b2), vy: -2.2, vx: this.windNow * 1.4, spin: this.windNow * 0.04, rot: 0, on: null, age: 0, ph: 0 });
    }
    if (this.crumbs.length) this._crumbStep(dt, piles);
    const topOf = (o) => R.some(t => t.on && t.on.ball === o);
    for (const b of R) {
      if (b.on && b.on.ball) {                      // sitting on another ball: follows it
        const o = b.on.ball;
        if (!R.includes(o)) { b.on = null; continue; }
        b.x = o.x + b.on.dx; b.y = o.y - this._hgt(o) * 0.78 - this._hgt(b) * 0.78;
        continue;
      }
      if (b.on) {                                   // lying in the snow on a pile: moves with it
        const pl = b.on.pl;
        if (!pl.visible || !pl.cols) { b.on = null; continue; }
        if (b.roll) {
          b.on.dx += b.roll * dt; b.roll *= Math.pow(0.95, dt);
          if (Math.abs(b.roll) < 0.15) b.roll = 0;
          if (b.on.dx < 0 || b.on.dx > pl.rect.width) { b.vx = b.roll; b.roll = 0; b.on = null; b.vy = 0; continue; }   // rolled off the edge
        }
        const ci = clamp(Math.floor(b.on.dx / pl.colW), 0, pl.cols.length - 1);
        b.x = pl.rect.left + b.on.dx; b.y = pl.rect.top + pl.base[ci] - pl.cols[ci] - this._hgt(b) * 0.85;
        continue;
      }
      // falling: onto a ball below it, or into the snow
      const py = b.y;
      if (b.fy === undefined) b.fy = b.y;                     // where the fall began
      if (b.vx) {
        b.x += b.vx * dt; b.vx *= Math.pow(0.996, dt);
        if (b.x < b.r && b.vx < 0 || b.x > this.w - b.r && b.vx > 0) { b.vx *= -0.35; if (this.o.sound) Sound.crunch(0.4); }   // off the side of the window
      }
      b.vy = Math.min(14, b.vy + 0.45 * dt); b.y += b.vy * dt;
      let under = null;
      for (const o of R) {
        if (o === b || !o.on || topOf(o)) continue;
        const rest = o.y - o.r * 0.78 - b.r * 0.78;
        if (Math.abs(b.x - o.x) < o.r * 0.8 && py <= rest + o.r * 0.7 && b.y >= rest) { under = o; break; }
      }
      if (under) {
        if (b.r > under.r * 1.08) { b.x = under.x + (b.x < under.x ? -1 : 1) * (under.r + b.r) * 0.9; continue; } // too big: rolls off
        b.on = { ball: under, dx: (b.x - under.x) * 0.3 }; b.vy = 0; b.vx = 0;
        if (this.o.sound) Sound.crunch(0.8);
        this._checkSnowman(b);
        continue;
      }
      const s = this._surfaceAt(piles, b.x, py + b.r * 0.85);
      if (s && b.y + b.r * 0.85 >= s.y) {
        if (b.y - b.fy > 140 && b.r > 9) { this._shatter(b); continue; }   // a long drop breaks it into pieces
        b.on = { pl: s.pl, dx: b.x - s.pl.rect.left }; b.vy = 0; b.roll = Math.abs(b.vx || 0) > 1 ? b.vx * 0.6 : 0; b.vx = 0; b.fy = undefined;   // it keeps rolling a little
        if (this.o.sound) Sound.crunch(0.5);
      }
      else if (b.y > this.h + 80) b.dead = true;
    }
    if (R.some(b => b.dead)) this.rolled = R.filter(b => !b.dead);
    // props fall while a snowman still misses something; they sway down, lie in the snow, and melt away
    const M = this.snowmen2;
    if (M.some(m => Object.keys(m.props).length < 6) && this.props.filter(q => !q.on).length < 2) {
      this._propT = (this._propT || 0) - dt / 60;
      if (this._propT <= 0) {
        this._propT = rand(3, 7);
        const kinds = ['hat', 'carrot', 'eyes', 'buttons', 'arms', 'scarf'];
        const want = kinds.filter(k => M.some(m => !m.props[k]) && !this.props.some(q => q.kind === k));
        if (want.length) this.props.push({ kind: want[(Math.random() * want.length) | 0], x: rand(0.1, 0.9) * this.w, y: -20, vy: 0.6, on: null, age: 0, ph: rand(0, TAU) });
      }
    }
    for (const q of this.props) {
      if (q === this.held) continue;
      q.age += dt / 60;
      if (q.on) {
        const pl = q.on.pl;
        if (!pl.visible || !pl.cols) { q.on = null; continue; }
        const ci = clamp(Math.floor(q.on.dx / pl.colW), 0, pl.cols.length - 1);
        q.x = pl.rect.left + q.on.dx; q.y = pl.rect.top + pl.base[ci] - pl.cols[ci] - 4;
        if (q.age > 90) q.dead = true;
        continue;
      }
      const py = q.y;
      q.ph = (q.ph || 0) + 0.04 * dt;
      q.vy = Math.min(2.2, q.vy + 0.05 * dt); q.y += q.vy * dt;
      if (q.vx) { q.x += q.vx * dt; q.vx *= Math.pow(0.985, dt); q.rot += q.spin * dt; if (Math.abs(q.vx) < 0.3) { q.vx = 0; q.spin = 0; } }
      else q.rot = Math.sin(q.ph * 0.7) * 0.6;
      if (q.x < -40 || q.x > this.w + 40) q.dead = true; q.x += (Math.sin(q.ph) * 0.6 + this.windNow * 0.15) * dt;
      const s = this._surfaceAt(piles, q.x, py);
      if (s && q.y >= s.y - 4) { q.on = { pl: s.pl, dx: q.x - s.pl.rect.left }; q.age = 0; q.rot = 0; }
      else if (q.y > this.h + 40) q.dead = true;
    }
    if (this.props.some(q => q.dead)) this.props = this.props.filter(q => !q.dead);
  }

  // a ball that hits the snow from high up breaks into a few smaller balls; each can be rolled into a new one
  _shatter(b) {
    b.dead = true;
    this._crumb(b, 6);
    if (this.o.sound) Sound.crunch(1);
    const n = b.r > 28 ? 4 : 3, w = Array.from({ length: n }, () => rand(0.5, 1.5)), sum = w.reduce((a, c) => a + c, 0);
    const amt = b.amt * (1 - (b.m || 0) * 0.8) * 0.85;           // some of it is powder now
    for (let i = 0; i < n && this.rolled.length < 24; i++) {
      const a = amt * w[i] / sum, r = this._heldR(a);
      if (r < 4) continue;
      this.rolled.push({ x: b.x + (i - (n - 1) / 2) * b.r * 0.4, y: b.y, r, r0: r, amt: a, vy: -rand(1.5, 3.5), vx: (i - (n - 1) / 2) * rand(1, 2.2), on: null, seed: rand(1, 50) });
    }
  }

  _hgt(b) { return b.r * (1 - 0.32 * (b.m || 0)); }   // a melting ball sags

  _crumb(b, n) {
    for (let i = 0; i < n && this.crumbs.length < 160; i++) {
      const a = rand(-Math.PI * 0.9, Math.PI * 0.1) + (Math.random() < 0.5 ? 0 : Math.PI * 0.8);
      this.crumbs.push({ x: b.x + Math.cos(a) * b.r * 0.85, y: b.y + Math.sin(a) * this._hgt(b) * 0.85,
        vx: Math.cos(a) * rand(0.2, 0.9), vy: rand(-0.6, 0.2), r: n > 1 ? rand(2, b.r * 0.22) : rand(1.5, 3.5) });
    }
  }

  // lumps fall, roll a bit and settle into the snow below
  _crumbStep(dt, piles) {
    for (const c of this.crumbs) {
      const py = c.y;
      c.vy = Math.min(9, c.vy + 0.35 * dt); c.y += c.vy * dt; c.x += c.vx * dt;
      const s = this._surfaceAt(piles, c.x, py);
      if (s && c.y >= s.y - c.r * 0.5) {
        const pl = s.pl, add = c.r * 0.9;
        let ci = s.ci;
        // not under a ball lying here: the heap would lift the ball off the ground, so it slides to the ball's side
        for (const b of this.rolled) if (b.on && b.on.pl === pl && Math.abs(c.x - b.x) < b.r) {
          ci = clamp(Math.floor((b.x + (c.x < b.x ? -1 : 1) * (b.r + 3) - pl.rect.left) / pl.colW), 0, pl.cols.length - 1);
        }
        for (let k = -1; k <= 1; k++) { const j = ci + k; if (j >= 0 && j < pl.cols.length) pl.cols[j] += add * (k ? 0.3 : 0.6); }
        c.dead = true;
      } else if (c.y > this.h + 20) c.dead = true;
    }
    this.crumbs = this.crumbs.filter(c => !c.dead);
  }

  // three balls stacked, each no bigger than the one below: a snowman
  _checkSnowman(top) {
    const mid = top.on && top.on.ball, bot = mid && mid.on && mid.on.ball;
    if (!bot || bot.on.ball || top.man || mid.man || bot.man) return;
    if (!(top.r < mid.r * 1.08 && mid.r < bot.r * 1.08)) return;
    const m = { balls: [bot, mid, top], props: {}, born: this.t };
    bot.man = mid.man = top.man = m;
    this.snowmen2.push(m);
    this._propT = 1;
    document.dispatchEvent(new CustomEvent('snow:snowman', { detail: { x: top.x, y: top.y, built: true } }));
  }

  // a prop at (x, y), size s (1 = for a head of radius 12), turned by rot
  _drawProp(g, kind, x, y, s, rot) {
    g.save(); g.translate(x, y); g.scale(s, s); if (rot) g.rotate(rot);
    const coal = (cx, cy, r) => {
      const gr = g.createRadialGradient(cx - r * 0.35, cy - r * 0.35, r * 0.1, cx, cy, r);
      gr.addColorStop(0, '#5a5a63'); gr.addColorStop(1, '#141417');
      g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r, 0, TAU); g.fill();
    };
    if (kind === 'hat') {
      // top hat: a curved brim, a slightly tapered crown with a sheen, a red band
      g.fillStyle = '#1b1d24';
      g.beginPath(); g.ellipse(0, 0, 12.5, 2.6, 0, 0, TAU); g.fill();
      const gr = g.createLinearGradient(-7, 0, 7, 0);
      gr.addColorStop(0, '#2c303b'); gr.addColorStop(0.35, '#4a5060'); gr.addColorStop(1, '#16181e');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(-7, -0.5); g.lineTo(-6.3, -15); g.quadraticCurveTo(0, -16.5, 6.3, -15); g.lineTo(7, -0.5); g.closePath(); g.fill();
      g.fillStyle = '#2f3440'; g.beginPath(); g.ellipse(0, -15.2, 6.3, 1.4, 0, 0, TAU); g.fill();
      g.fillStyle = '#c1272d'; g.fillRect(-7, -5, 14, 3);
      g.fillStyle = 'rgba(255,255,255,.25)'; g.fillRect(-7, -5, 14, 0.8);
      g.fillStyle = '#7fb85a'; g.beginPath(); g.ellipse(4.8, -5.5, 2.4, 1.2, -0.6, 0, TAU); g.fill();   // a sprig of holly
      g.fillStyle = '#d8232a'; g.beginPath(); g.arc(3.6, -4.2, 1, 0, TAU); g.arc(5.2, -3.9, 1, 0, TAU); g.fill();
    } else if (kind === 'carrot') {
      const gr = g.createLinearGradient(0, -3, 0, 3);
      gr.addColorStop(0, '#ffab4a'); gr.addColorStop(1, '#e46a12');
      g.fillStyle = gr;
      g.beginPath(); g.moveTo(-1.5, -3); g.quadraticCurveTo(7, -2.2, 14, 0.6); g.quadraticCurveTo(7, 2.4, -1.5, 3); g.quadraticCurveTo(-2.6, 0, -1.5, -3); g.fill();
      g.strokeStyle = 'rgba(150,60,0,.55)'; g.lineWidth = 0.5; g.beginPath();
      for (const [a, w] of [[2, 2.2], [5.5, 1.8], [9, 1.2]]) { g.moveTo(a, -w * 0.6); g.lineTo(a + 0.8, w * 0.2); }
      g.stroke();
    } else if (kind === 'eyes') {
      coal(-4, 0, 2); coal(4, 0, 2);
      g.fillStyle = 'rgba(255,255,255,.7)'; g.beginPath(); g.arc(-4.6, -0.7, 0.5, 0, TAU); g.arc(3.4, -0.7, 0.5, 0, TAU); g.fill();
    } else if (kind === 'buttons') {
      for (let i = -1; i <= 1; i++) coal(0, i * 6, 1.9);
    } else if (kind === 'arms') {
      // two forked twigs, thick at the body and thin at the tips
      g.lineCap = 'round'; g.strokeStyle = '#6b4a2b';
      const twig = (d) => {
        g.lineWidth = 2.2; g.beginPath(); g.moveTo(6 * d, 0); g.quadraticCurveTo(13 * d, -3, 21 * d, -9); g.stroke();
        g.lineWidth = 1.3; g.beginPath(); g.moveTo(15 * d, -4.5); g.lineTo(18 * d, -11); g.moveTo(19.5 * d, -7.8); g.lineTo(24 * d, -8.5); g.stroke();
        g.lineWidth = 0.9; g.beginPath(); g.moveTo(21 * d, -9); g.lineTo(23 * d, -13); g.moveTo(11 * d, -2.2); g.lineTo(12 * d, 1.5); g.stroke();
        g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 0.8;      // a little snow on top
        g.beginPath(); g.moveTo(12 * d, -3.2); g.quadraticCurveTo(15 * d, -5.2, 18 * d, -7.3); g.stroke(); g.strokeStyle = '#6b4a2b';
      };
      twig(-1); twig(1);
    } else if (kind === 'scarf') {
      // knitted band with stripes, a hanging end with fringe
      const band = (x0, y0, w, h) => {
        g.fillStyle = '#d23b3b'; g.fillRect(x0, y0, w, h);
        g.fillStyle = '#f4f1ea';
        if (w > h) for (let i = x0 + 3; i < x0 + w - 1; i += 6) g.fillRect(i, y0, 1.6, h);
        else for (let i = y0 + 3; i < y0 + h - 1; i += 5) g.fillRect(x0, i, w, 1.6);
      };
      g.beginPath(); g.ellipse(0, 0, 13, 3.2, 0, 0, TAU); g.save(); g.clip(); band(-13, -3.2, 26, 6.4); g.restore();
      g.save(); g.translate(5, 1); g.rotate(0.12); band(0, 0, 5.4, 12);
      g.strokeStyle = '#d23b3b'; g.lineWidth = 0.8; g.beginPath();
      for (let i = 0.6; i < 5.4; i += 1.2) { g.moveTo(i, 12); g.lineTo(i, 14.5); }
      g.stroke(); g.restore();
      g.fillStyle = 'rgba(0,0,0,.15)'; g.fillRect(-13, 1.6, 26, 1);
    }
    g.restore();
  }

  // a packed snowball for a snowman: shaded, a little lumpy, with sparkles; seed keeps its shape steady
  _drawSnowBall(g, x, y, r, seed, m) {
    m = m || 0;
    g.save();
    g.fillStyle = 'rgba(40,60,90,.18)';                       // soft shadow under it
    g.beginPath(); g.ellipse(x + r * 0.08, y + r * 0.86, r * 0.9, r * 0.2, 0, 0, TAU); g.fill();
    g.beginPath();
    const n = 18;
    for (let i = 0; i <= n; i++) {
      const a = i / n * TAU, bite = Math.max(0, Math.sin(a * 5 + seed * 1.3)) * Math.max(0, Math.sin(a * 2 - seed));
      const k = 1 + 0.045 * Math.sin(a * 3 + seed) + 0.03 * Math.sin(a * 7 + seed * 2.3) - m * (0.08 + 0.35 * bite) * Math.cos(a) * Math.cos(a);   // it wears away at the sides, never where it rests
      const px = x + Math.cos(a) * r * k * (1 + 0.14 * m), py = y + Math.sin(a) * r * k * 0.96 * (1 - 0.32 * m);
      i ? g.lineTo(px, py) : g.moveTo(px, py);
    }
    const gr = g.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r * 1.05);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.55, m > 0.4 ? '#e4ecf4' : '#eef4fb'); gr.addColorStop(1, m > 0.6 ? '#a4b6ca' : '#b9cadd');
    g.fillStyle = gr; g.fill();
    g.strokeStyle = 'rgba(120,145,175,.35)'; g.lineWidth = 1; g.stroke();
    g.clip();
    g.strokeStyle = 'rgba(150,175,200,.3)'; g.lineWidth = 0.8;   // packing marks from the roll
    for (let i = 0; i < 4; i++) {
      const a = seed * 1.7 + i * 1.9;
      g.beginPath(); g.arc(x + Math.cos(a) * r * 0.5, y + Math.sin(a) * r * 0.45, r * 0.35, a, a + 1.2); g.stroke();
    }
    g.fillStyle = 'rgba(255,255,255,.95)';
    for (let i = 0; i < 5; i++) {
      const a = seed * 3.1 + i * 2.4, d = r * (0.3 + 0.12 * i);
      g.fillRect(x + Math.cos(a) * d * 0.8 - r * 0.25, y + Math.sin(a) * d * 0.6 - r * 0.3, 1.2, 1.2);
    }
    g.restore();
  }

  _drawRolled(g) {
    const at = (m, kind, x, y, s, droop) => {                          // each prop sits a little crooked, a little off
      const o = m.props[kind];
      this._drawProp(g, kind, x + o.dx * s * 12, y + o.dy * s * 12, s, o.rot + (droop || 0));
    };
    for (const m of this.snowmen2) if (m.props.arms) { const b1 = m.balls[1]; at(m, 'arms', b1.x, b1.y - b1.r * 0.2, b1.r / 9); }
    const order = this.rolled.slice().sort((a, b) => b.y - a.y);
    for (const b of order) if (b.on && !b.on.ball && b.m > 0.05) {   // a puddle of meltwater
      g.fillStyle = 'rgba(150,190,230,' + (0.15 + b.m * 0.3).toFixed(2) + ')';
      g.beginPath(); g.ellipse(b.x, b.y + this._hgt(b) * 0.85, b.r * (0.9 + b.m * 0.9), 2 + b.m * 3, 0, 0, TAU); g.fill();
    }
    for (const b of order) this._drawSnowBall(g, b.x, b.y, b.r, b.seed || (b.seed = rand(1, 50)), b.m);
    if (this.crumbs.length) {
      g.fillStyle = '#eef3f9'; g.beginPath();
      for (const c of this.crumbs) { g.moveTo(c.x + c.r, c.y); g.arc(c.x, c.y, c.r, 0, TAU); }
      g.fill();
    }
    for (const m of this.snowmen2) {
      const b1 = m.balls[1], b2 = m.balls[2], k = b2.r / 12, P = m.props;
      if (P.buttons) at(m, 'buttons', b1.x, b1.y, b1.r / 16);
      if (P.scarf) at(m, 'scarf', b2.x, b2.y + this._hgt(b2) * 0.85, k);
      if (P.eyes) at(m, 'eyes', b2.x, b2.y - this._hgt(b2) * 0.2, k);
      if (P.carrot) at(m, 'carrot', b2.x, b2.y + this._hgt(b2) * 0.08, k, (b2.m || 0) * 1.1);
      if (P.hat) at(m, 'hat', b2.x, b2.y - this._hgt(b2) * 0.8, k);
    }
    for (const q of this.props) this._drawProp(g, q.kind, q.x, q.y, q === this.held ? 1.7 : 1.5, q === this.held ? 0 : q.rot || 0);
  }

  _drawSnowmen(g) {
    const M = this.snowmen;
    if (!M || !M.length || !this.ground) return;
    const G = this.ground;
    for (let k = M.length - 1; k >= 0; k--) {
      const m = M[k];
      const base = this.h - (G.cols[clamp(m.ci, 0, G.cols.length - 1)] || 0) + 4;
      const grow = Math.min(1, (this.t - m.born) * 3); // rolls up quickly
      const s = m.s * grow, r1 = 15 * s, r2 = 11 * s, r3 = 8 * s;
      g.save();
      g.translate(m.x, base); g.rotate(m.tilt);
      const ball = (y, r) => {
        const gr = g.createRadialGradient(-r * 0.35, y - r * 0.35, r * 0.1, 0, y, r);
        gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#c9d6e8');
        g.fillStyle = gr; g.beginPath(); g.arc(0, y, r, 0, TAU); g.fill();
      };
      const y1 = -r1, y2 = y1 - r1 - r2 * 0.75, y3 = y2 - r2 - r3 * 0.75;
      ball(y1, r1); ball(y2, r2); ball(y3, r3);
      if (grow >= 1) {
        g.fillStyle = '#222';
        g.beginPath(); g.arc(-r3 * 0.35, y3 - r3 * 0.2, 1.4 * s + 0.4, 0, TAU); g.arc(r3 * 0.35, y3 - r3 * 0.2, 1.4 * s + 0.4, 0, TAU); g.fill();
        for (let i = -1; i <= 1; i++) { g.beginPath(); g.arc(0, y2 + i * r2 * 0.4, 1.3 * s + 0.3, 0, TAU); g.fill(); }
        g.fillStyle = '#ff8c2a'; // carrot
        g.beginPath(); g.moveTo(0, y3); g.lineTo(r3 * 1.1, y3 + r3 * 0.12); g.lineTo(0, y3 + r3 * 0.22); g.fill();
        g.strokeStyle = '#6b4a2b'; g.lineWidth = 1.6 * s + 0.4; // stick arms
        g.beginPath(); g.moveTo(-r2 * 0.8, y2); g.lineTo(-r2 * 2.1, y2 - r2 * 0.9); g.moveTo(r2 * 0.8, y2); g.lineTo(r2 * 2.1, y2 - r2 * 0.7); g.stroke();
      }
      g.restore();
    }
  }

  /* ---------- distant mist: tiny far flakes + drifting fog banks ---------- */
  _mistInit() {
    const m = this.reduced ? 0 : this.o.mist;
    const n = Math.min(900, Math.round(this.w * this.h / 5000 * m));
    if (n <= 0) { this.mist = null; } else {
      const M = this.mist = { n, x: new Float32Array(n), y: new Float32Array(n), vy: new Float32Array(n), ph: new Float32Array(n), a: new Uint8Array(n) };
      for (let i = 0; i < n; i++) {
        M.x[i] = Math.random() * this.w; M.y[i] = Math.random() * this.h;
        M.vy[i] = rand(0.12, 0.38); M.ph[i] = rand(0, TAU); M.a[i] = (Math.random() * 3) | 0;
      }
    }
    const f = this.reduced ? 0 : this.o.fog;
    if (f > 0) {
      if (!this.fogSprite) this.fogSprite = makeFogSprite();
      if (!this.fogBanks) {
        this.fogBanks = [];
        for (let k = 0; k < 6; k++) this.fogBanks.push({ x: Math.random(), y: rand(0.15, 0.95), s: rand(1.5, 3.2), sp: rand(0.5, 1.2) });
      }
    } else this.fogBanks = null;
  }

  _mistStep(dt) {
    if ((this.q || 0) >= 2) return;
    const M = this.mist, w = this.w, h = this.h;
    if (M) {
      // far away: the wind moves them less, and they drift almost straight down
      const wind = this.windNow * 0.3;
      for (let i = 0; i < M.n; i++) {
        M.ph[i] += 0.02 * dt;
        M.x[i] += (wind + Math.sin(M.ph[i]) * 0.12) * dt;
        M.y[i] += M.vy[i] * dt;
        if (M.y[i] > h + 2) { M.y[i] = -2; M.x[i] = Math.random() * w; }
        if (M.x[i] < -4) M.x[i] += w + 8; else if (M.x[i] > w + 4) M.x[i] -= w + 8;
      }
    }
    if (this.fogBanks) for (const b of this.fogBanks) {
      b.x += (this.windNow * 0.15 + 0.05) * b.sp * dt / w;
      const span = 1 + (256 * b.s) / w;
      if (b.x > span) b.x -= span + 0.2; else if (b.x < -0.2 - (256 * b.s) / w) b.x += span + 0.2;
    }
  }

  _drawMist(g) {
    if ((this.q || 0) >= 2) return;
    if (this.fogBanks) {
      // thicker fog when a gust drives the snow
      const f = this.o.fog * (0.6 + Math.min(0.6, Math.abs(this.windNow) * 0.12));
      g.globalAlpha = Math.min(1, f * 0.45);
      for (const b of this.fogBanks) {
        const S = 256 * b.s;
        g.drawImage(this.fogSprite, b.x * this.w - S / 2, b.y * this.h - S / 2, S, S * 0.55);
      }
    }
    const M = this.mist;
    if (M) {
      g.fillStyle = '#dfe9f7';
      const alphas = [0.18, 0.3, 0.45];
      for (let k = 0; k < 3; k++) {
        g.globalAlpha = alphas[k];
        g.beginPath();
        for (let i = 0; i < M.n; i++) if (M.a[i] === k) g.rect(M.x[i], M.y[i], 1.1, 1.1);
        g.fill();
      }
    }
    g.globalAlpha = 1;
  }

  /* Start with snow already lying around: drop the snow `sec` seconds of snowfall would bring,
     let it settle, and grow icicles to match. Instant, unlike simulating it frame by frame. */
  _prefill(sec) {
    if (this.o.weather !== 'snow') this.puddle = Math.min(1, sec / 40);
    for (const p of this._pileList()) if (p.cols && p.rect) this._prefillPile(p, sec);
    if (this.frostCells) for (const k of this.frostCells) this.frost[k] = this.frostTarget[k] * Math.min(1, sec / 60);
  }

  // one element's share of the pre-fill; also used for elements first measured later (scrolled into view)
  _prefillPile(p, sec) {
    if (p.prefilled) return;
    p.prefilled = true;
    const depth = Math.min(1, sec / 90); // ~90 s of snowfall to reach full piles
    if (this.o.weather !== 'snow') p.wet = Math.min(1, sec / 20);
    if (this.o.weather !== 'rain') {
      const n = p.cols.length, drops = Math.ceil(n * depth * 3 * this.o.pileRate);
      for (let k = 0; k < drops; k++) this._deposit(p, p.rect.left + Math.random() * p.rect.width, rand(0.6, 1.8));
      for (let k = 0; k < 12; k++) this._updatePile(p, 1, 0);
      if (this.o.icicles && !p.ground && p.ice) {
        for (let i = 0; i < n; i++) {
          const xi = (i + 0.5) * p.colW;
          if (p.rnd2[i] > 0.07 || xi < (p.rb || 0) + 2 || xi > p.rect.width - (p.rb || 0) - 2) continue;
          let m = 0, c = 0;
          for (let q = Math.max(0, i - 5); q <= Math.min(n - 1, i + 5); q++) { m += p.cols[q]; c++; }
          if (m / c > 1.4) p.ice[i] = Math.min(6 + p.rnd[i] * 20, sec * 0.35 * (0.5 + p.rnd[i]));
        }
      }
      p.urgent = true;
    }
  }

  _frostGrid() {
    if (this.o.glass !== 'frost' || !this.o.frost || this.reduced) { this.frostCells = null; return; }
    const cw = Math.ceil(this.w / FROST_CELL), ch = Math.ceil(this.h / FROST_CELL);
    const old = this.frost, oldW = this.frostW;
    this.frostW = cw; this.frostH = ch;
    this.frost = new Float32Array(cw * ch);
    this.frostTarget = new Float32Array(cw * ch);
    const band = [];
    const S = this.o.frostSize;
    for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) {
      const x = (i + 0.5) * FROST_CELL, y = (j + 0.5) * FROST_CELL;
      // distance to the nearest edge; corners get more (two edges add up)
      const dx = Math.min(x, this.w - x), dy = Math.min(y, this.h - y);
      const reach = Math.max(1 - dx / S, 0) + Math.max(1 - dy / S, 0) * 0.9;
      const wobble = noise(x * 1.7, y * 1.7, 3.1) * 0.35;
      const t = clamp(reach * 0.85 + wobble - 0.15, 0, 1);
      if (t <= 0.02) continue;
      const k = j * cw + i;
      this.frostTarget[k] = Math.pow(t, 1.4);
      band.push(k);
      if (old && i < oldW) this.frost[k] = old[j * oldW + i] || 0;
    }
    this.frostCells = Int32Array.from(band);
  }

  _updateFrost(dt) {
    if (!this.frostCells) return;
    const f = this.frost, t = this.frostTarget, rate = 0.00035 * dt;
    let grew = false;
    for (const k of this.frostCells) if (f[k] < t[k]) { f[k] = Math.min(t[k], f[k] + rate * (0.4 + t[k])); grew = true; }
    if (grew) this._frostGrew = true;
  }

  /* ---------- snowballs thrown at the window ---------- */
  _onDbl(e) {
    // only on empty space, not on text or controls the user is double-clicking on purpose
    const t = e.target;
    if (t && t.closest && t.closest('a,button,input,textarea,select,label,[contenteditable],p,h1,h2,h3,h4,li,td,th,span')) return;
    const G = this.ground;
    if (this.o.snowmen && G && e.clientY > this.h - 60 && this._buildSnowman(e.clientX)) return;
    if (this.o.dblclickThrow) this.hitWindow(e.clientX, e.clientY);
  }

  hitWindow(x, y) {
    if (this.reduced) return;
    // thrown from somewhere out in the scene: starts small and low, grows as it nears the glass
    this.incoming.push({
      x0: x + rand(-0.25, 0.25) * this.w, y0: this.h * rand(0.75, 1.05), x1: x, y1: y,
      t: 0, dur: rand(0.45, 0.7), rMax: rand(26, 40), rot: rand(0, TAU), spin: rand(-6, 6), arc: rand(0.15, 0.35) * this.h
    });
  }

  _updateWindowHits(dt) {
    const sec = dt / 60;
    for (let k = this.incoming.length - 1; k >= 0; k--) {
      const b = this.incoming[k];
      b.t += sec / b.dur;
      b.rot += b.spin * sec;
      if (b.t >= 1) { this.incoming.splice(k, 1); this._glassSplat(b.x1, b.y1, b.rMax); }
    }
    const wet = this.o.glass === 'wet';
    for (let k = this.glassSplats.length - 1; k >= 0; k--) {
      const s = this.glassSplats[k];
      s.age += sec;
      if (wet) {
        // wet snow slowly slumps down the glass and melts, shedding drops
        s.vy = Math.min(0.25, s.vy + 0.0004 * dt);
        if (s.age > 1.5) s.y += s.vy * dt;
        s.life -= 0.0011 * dt;
        if (s.age > 1 && Math.random() < 0.025 * dt) {
          const f = this._alloc();
          if (f) {
            const a = rand(0, TAU), d = rand(0.3, 0.9) * s.R;
            Object.assign(f, { stuck: 2, drift: true, shard: 0, star: null, ignore: null, x: s.x + Math.cos(a) * d, y: s.y + Math.abs(Math.sin(a)) * d,
              dr: rand(2.5, 5.5), vy: 0, life: 1, hold: rand(10, 80), phase: rand(0, TAU), trail: null, wob: 0, z: 1, size: 1, alpha: 1 });
          }
        }
      } else s.life -= 0.0003 * dt; // frozen on: it lasts until wiped or it slowly sublimates
      if (s.life <= 0 || s.y - s.R > this.h) this.glassSplats.splice(k, 1);
    }
  }

  _glassSplat(x, y, R) {
    if (this.o.sound) { Sound.thud(13); Sound.crunch(1.5); }
    // pre-render the splat once: a packed core, smeared lobes thrown outward, and spatter
    const S = Math.ceil(R * 4.4), c = document.createElement('canvas');
    c.width = c.height = S;
    const g = c.getContext('2d'), m = S / 2;
    const blob = (bx, by, r, a) => {
      const gr = g.createRadialGradient(bx - r * 0.2, by - r * 0.25, r * 0.1, bx, by, r);
      gr.addColorStop(0, 'rgba(255,255,255,' + a + ')');
      gr.addColorStop(0.7, 'rgba(236,243,252,' + a + ')');
      gr.addColorStop(1, 'rgba(200,216,238,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(bx, by, r, 0, TAU); g.fill();
    };
    // shadow under the snow (it sits on the glass, in front of the page)
    g.fillStyle = 'rgba(10,25,50,0.22)';
    g.beginPath(); g.ellipse(m + 2, m + 4, R * 0.85, R * 0.8, 0, 0, TAU); g.fill();
    const lobes = 9 + ((Math.random() * 6) | 0);
    for (let i = 0; i < lobes; i++) {
      const a = (i / lobes) * TAU + rand(-0.2, 0.2), len = R * rand(0.7, 1.55);
      for (let q = 0; q < 4; q++) {
        const t = q / 4, rr = R * rand(0.18, 0.32) * (1 - t * 0.6);
        blob(m + Math.cos(a) * len * t, m + Math.sin(a) * len * t, rr, 0.92);
      }
    }
    blob(m, m, R * 0.72, 1);
    blob(m + rand(-3, 3), m + rand(-3, 3), R * 0.5, 1);
    // packed texture: subtle grain and shading
    for (let i = 0; i < R * 6; i++) {
      const a = rand(0, TAU), d = Math.sqrt(Math.random()) * R * 0.75;
      g.fillStyle = Math.random() < 0.5 ? 'rgba(160,185,215,0.35)' : 'rgba(255,255,255,0.9)';
      g.fillRect(m + Math.cos(a) * d, m + Math.sin(a) * d, rand(0.8, 2), rand(0.8, 2));
    }
    // spatter thrown wide
    for (let i = 0; i < 30; i++) {
      const a = rand(0, TAU), d = R * rand(1.1, 2.05);
      blob(m + Math.cos(a) * d, m + Math.sin(a) * d, rand(1.2, 4.5), 0.95);
    }
    this.glassSplats.push({ x, y, R, c, S, life: 1, age: 0, vy: 0 });
    // a burst of powder flying off the impact
    for (let q = 0; q < 26; q++) {
      const f = this._alloc();
      if (!f) break;
      const a = rand(0, TAU), v = rand(2, 6);
      f.x = x + Math.cos(a) * R * 0.5; f.y = y + Math.sin(a) * R * 0.5;
      f.vx = Math.cos(a) * v; f.vy = Math.sin(a) * v - 1;
      f.z = rand(0.85, 1); f.size = rand(1.5, 3.5); f.alpha = 1;
      f.sprite = this.sprites[(Math.random() * 3) | 0];
      f.drift = true; f.shard = 0; f.star = null; f.ignore = null;
      f.phase = rand(0, TAU); f.flutter = rand(0.1, 0.4); f.rot = 0; f.vr = 0;
    }
  }

  _drawWindowHits(g) {
    for (const s of this.glassSplats) {
      // pops in with a quick squash on impact
      const pop = s.age < 0.12 ? 0.7 + (s.age / 0.12) * 0.35 : s.age < 0.25 ? 1.05 - (s.age - 0.12) / 0.13 * 0.05 : 1;
      const melt = this.o.glass === 'wet' ? 0.6 + 0.4 * s.life : 1;
      const W = s.S * pop * melt, H = s.S * pop * (melt + (1 - melt) * 0.4);
      g.globalAlpha = Math.min(1, s.life * 3);
      g.drawImage(s.c, s.x - W / 2, s.y - H / 2, W, H);
    }
    g.globalAlpha = 1;
    for (const b of this.incoming) {
      const t = b.t, e = t * t * t; // perspective: it seems to speed up as it comes closer
      const x = b.x0 + (b.x1 - b.x0) * t, y = b.y0 + (b.y1 - b.y0) * t - Math.sin(t * Math.PI) * b.arc * (1 - t * 0.5);
      const r = 2 + (b.rMax * 0.8 - 2) * e;
      this._drawBall(g, x, y, r, b.rot);
    }
  }

  _wipe(x, y, R) {
    // wiping scrapes snowball splats off the glass
    for (const s of this.glassSplats) {
      const lx = (x - s.x) + s.S / 2, ly = (y - s.y) + s.S / 2;
      if (lx < -R || ly < -R || lx > s.S + R || ly > s.S + R) continue;
      const g = s.c.getContext('2d');
      g.globalCompositeOperation = 'destination-out';
      const gr = g.createRadialGradient(lx, ly, 0, lx, ly, R);
      gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.7, 'rgba(0,0,0,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      g.fillStyle = gr; g.beginPath(); g.arc(lx, ly, R, 0, TAU); g.fill();
      g.globalCompositeOperation = 'source-over';
    }
    if (this.frostCells) {
      const cw = this.frostW;
      const i0 = Math.max(0, Math.floor((x - R) / FROST_CELL)), i1 = Math.min(cw - 1, Math.floor((x + R) / FROST_CELL));
      const j0 = Math.max(0, Math.floor((y - R) / FROST_CELL)), j1 = Math.min(this.frostH - 1, Math.floor((y + R) / FROST_CELL));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) {
        const dx = (i + 0.5) * FROST_CELL - x, dy = (j + 0.5) * FROST_CELL - y;
        const d = Math.sqrt(dx * dx + dy * dy) / R;
        if (d < 1) { this.frost[j * cw + i] *= d * d; this._frostDirty = true; } // clean in the middle, feathered rim
      }
    }
    // wipes away snow and droplets stuck on the glass too
    for (const f of this.flakes) {
      if (!f.active || !f.stuck) continue;
      if (Math.abs(f.x - x) < R * 0.8 && Math.abs(f.y - y) < R * 0.8) { f.active = false; f.stuck = 0; this.free.push(f); }
    }
  }

  _drawFrost(g) {
    if (!this.frostCells) return;
    const cw = this.frostW, ch = this.frostH;
    // the frost lives on its own canvas and is only re-rendered when it changed:
    // right after a wipe, or every ~10 frames while it is still growing
    const L0 = this.frostLayer;
    if (!L0 || L0.width !== this.w || L0.height !== this.h || this._frostDirty || (this._frostGrew && this._frameNo % 10 === 0)) {
      this._frostDirty = false; this._frostGrew = false;
      if (!this.frostMask || this.frostMask.width !== cw || this.frostMask.height !== ch) {
        this.frostMask = document.createElement('canvas');
        this.frostMask.width = cw; this.frostMask.height = ch;
        this.frostImg = this.frostMask.getContext('2d').createImageData(cw, ch);
      }
      const data = this.frostImg.data, f = this.frost;
      for (let k = 0, n = cw * ch; k < n; k++) { const o = k * 4; data[o] = data[o + 1] = data[o + 2] = 255; data[o + 3] = f[k] * 255; }
      this.frostMask.getContext('2d').putImageData(this.frostImg, 0, 0);
      if (!this.frostLayer) {
        const fc = this.frostLayer = document.createElement('canvas');
        fc.setAttribute('aria-hidden', 'true');
        fc.className = 'snowpile-frost';
        Object.assign(fc.style, { position: 'fixed', left: '0', top: '0', width: this.w + 'px', height: this.h + 'px',
          pointerEvents: 'none', zIndex: String(this.o.zIndex), display: 'block' });
        this.canvas.parentNode.insertBefore(fc, this.canvas.nextSibling);
        if (this._topWatch) this._raise(); // join the top layer like the canvas
      }
      const L = this.frostLayer;
      if (L.width !== this.w || L.height !== this.h) { L.width = this.w; L.height = this.h; }
      const lg = L.getContext('2d');
      lg.globalCompositeOperation = 'copy';
      lg.imageSmoothingEnabled = true;
      lg.imageSmoothingQuality = 'high';
      // the coarse grid, scaled up with smoothing, becomes a soft-edged mask
      lg.drawImage(this.frostMask, 0, 0, cw * FROST_CELL, ch * FROST_CELL);
      lg.globalCompositeOperation = 'source-in';
      lg.fillStyle = this.frostPattern || (this.frostPattern = lg.createPattern(makeFrostTile(160), 'repeat'));
      lg.fillRect(0, 0, this.w, this.h);
      lg.globalCompositeOperation = 'source-over';
    }
  }

  /* ---------- snow on the window glass ---------- */
  _stick(f) {
    f.stuck = 1; f.drift = true; // drift flag keeps it out of the falling-flake count
    f.melt = 1;
    f.frozen = this.o.glass === 'frost' ? 1 : 0; // frozen flakes don't melt, they slowly sublimate
    f.meltRate = rand(0.0025, 0.006) * (1 + Math.max(0, this.o.wind) * 0.1);
    f.size *= rand(1.05, 1.3); // flattened against the glass
    f.vx = 0; f.vy = 0;
  }

  _updateStuck(f, dt, H) {
    if (f.stuck === 1) {
      if (f.frozen) {
        f.frozen -= 0.0005 * dt;
        if (f.frozen <= 0) { f.active = false; f.stuck = 0; this.free.push(f); }
        return;
      }
      f.melt -= f.meltRate * dt;
      if (f.melt <= 0) {
        // melted into a water droplet
        f.stuck = 2;
        // every drop is a little different: size, shape, how clear it is
        f.dr = clamp(f.size * rand(0.6, 1.5), 1.6, 8.5);
        f.aspect = rand(0.82, 1.22);
        f.clear = rand(0.65, 1);
        f.life = 1;
        f.vy = 0; f.vx = 0;
        f.trail = null;
        f.hold = rand(20, 160); // clings a moment before it starts to run
        f.grip = rand(0.5, 1.6); // some patches of glass are stickier than others
        // melting often leaves a sprinkle of tiny satellite drops around it
        const sat = (Math.random() * 4) | 0;
        for (let q = 0; q < sat; q++) {
          const d = this._alloc();
          if (!d) break;
          const a = rand(0, TAU), dd = f.dr + rand(1, 6);
          Object.assign(d, { stuck: 2, drift: true, shard: 0, star: null, ignore: null, x: f.x + Math.cos(a) * dd, y: f.y + Math.sin(a) * dd,
            dr: rand(0.6, 1.6), aspect: rand(0.85, 1.15), clear: rand(0.5, 1), vy: 0, vx: 0, life: rand(0.5, 1), hold: 1e9, phase: rand(0, TAU), trail: null, wob: 0, z: 1, size: 1, alpha: 1 });
        }
        this._mergeInto(f);
      }
      return;
    }
    // droplet. Big ones run down the glass in stick-slip jerks; small ones cling and evaporate.
    const heavy = f.dr > 4.2;
    // neighbouring drops touch and coalesce (checked every few frames)
    if ((this._frameNo + (f.phase * 10 | 0)) % 6 === 0) this._mergeInto(f);
    if (!f.active) return;
    if (heavy) {
      if (f.hold > 0) f.hold -= dt;
      else {
        const g = 0.012 * (f.dr - 3.5) / (f.grip || 1);
        // speed surges and stalls as the drop meets dry or wet patches
        f.vy = Math.min(f.vy + g * dt * rand(0.3, 1.7), 0.3 + f.dr * 0.35);
        // surface friction: occasionally the drop snags and stops for a moment
        if (Math.random() < 0.012 * dt * (f.grip || 1)) { f.vy *= 0.15; f.hold = rand(5, 60) * (f.grip || 1); }
        // the path wanders: a random walk sideways, nudged by the wind, with the odd sudden jink
        f.vx = (f.vx || 0) + (rand(-0.05, 0.05) + this.windNow * 0.004 + this.tiltX * 0.09) * dt;
        if (Math.random() < 0.008 * dt) f.vx += rand(-0.7, 0.7);
        f.vx *= 0.94;
        const py = f.y;
        f.y += f.vy * dt;
        f.x += f.vx * dt * Math.min(1, f.vy * 2);
        // wet trail: owned by the glass, not the drop, so it outlives the drop and fades on its own
        if (!f.trail) { f.trail = { pts: [] }; this.wetTrails.push(f.trail); }
        const tp = f.trail.pts;
        if (!tp.length || Math.hypot(f.x - tp[tp.length - 1][0], f.y - tp[tp.length - 1][1]) > 3) {
          tp.push([f.x, f.y, this.t, f.dr * rand(0.5, 0.8)]);
          if (tp.length > 120) tp.shift();
          // the trail leaves tiny beads behind, and the drop loses water to them
          if (Math.random() < 0.05 && f.dr > 3.5) {
            const d = this._alloc();
            if (d) {
              d.stuck = 2; d.drift = true; d.shard = 0; d.star = null; d.x = f.x + rand(-0.6, 0.6); d.y = py;
              d.dr = rand(0.7, 1.4); d.life = rand(0.5, 0.9); d.vy = 0; d.trail = null; d.hold = 1e9; d.phase = 0;
              f.dr = Math.sqrt(Math.max(1, f.dr * f.dr - d.dr * d.dr));
            }
          }
        }
        // merging: a running drop swallows the drops in its way
        for (const o of this.flakes) {
          if (o === f || !o.active || o.stuck !== 2) continue;
          const dx = o.x - f.x, dy = o.y - f.y;
          if (dy > -1 && dy < f.dr + o.dr && Math.abs(dx) < f.dr + o.dr * 0.7) {
            f.dr = Math.min(12, Math.sqrt(f.dr * f.dr + o.dr * o.dr));
            f.x += dx * (o.dr / (f.dr + o.dr)) * 0.5;
            o.active = false; o.stuck = 0; this.free.push(o);
          }
        }
      }
    }
    f.life -= (heavy ? 0.0007 : 0.0016) * dt;
    if (f.life <= 0 || f.y > H + 10) { f.active = false; f.stuck = 0; this.free.push(f); }
  }

  /* two drops that touch become one bigger drop (area is conserved, it moves to the bigger one) */
  _mergeInto(f) {
    for (const o of this.flakes) {
      if (o === f || !o.active || o.stuck !== 2) continue;
      const dx = o.x - f.x, dy = o.y - f.y, R = (f.dr + o.dr) * 0.85;
      if (dx * dx + dy * dy > R * R) continue;
      const big = f.dr >= o.dr ? f : o, small = big === f ? o : f;
      const a = big.dr * big.dr, b = small.dr * small.dr;
      big.x = (big.x * a + small.x * b) / (a + b);
      big.y = (big.y * a + small.y * b) / (a + b);
      big.dr = Math.min(12, Math.sqrt(a + b));
      big.life = Math.max(big.life, small.life);
      big.hold = Math.min(big.hold || 0, 10); // the jolt of merging often sets it running
      big.wob = 1;                             // and makes it wobble
      small.active = false; small.stuck = 0; this.free.push(small);
      if (small === f) return;
    }
  }

  /* Real refraction needs the page behind the drop, which a canvas can't see.
     So bigger drops are tiny DOM lenses: backdrop-filter distorts the real page behind them. */
  _dropLayer() {
    if (this.dropLayer !== undefined) return this.dropLayer;
    const ok = typeof CSS !== 'undefined' && CSS.supports &&
      (CSS.supports('backdrop-filter', 'blur(1px)') || CSS.supports('-webkit-backdrop-filter', 'blur(1px)'));
    if (!ok) return (this.dropLayer = null);
    const L = this.dropLayer = document.createElement('div');
    L.setAttribute('aria-hidden', 'true');
    L.className = 'snowpile-drops';
    Object.assign(L.style, { position: 'fixed', left: '0', top: '0', width: '0', height: '0',
      pointerEvents: 'none', zIndex: String(this.o.zIndex), overflow: 'visible',
      contain: 'layout style' }); // moving drops never re-lay-out the page
    this.canvas.parentNode.insertBefore(L, this.canvas.nextSibling);
    this.dropEls = [];
    // refraction: an SVG displacement-map lens used as a backdrop filter. Inside the drop the
    // view is pulled from the opposite side, so the page behind appears bent and flipped,
    // like through a real water drop. Strength depends on drop size, so one filter per size step.
    this.lensOk = CSS.supports('backdrop-filter', 'url(#x)') || CSS.supports('-webkit-backdrop-filter', 'url(#x)');
    if (this.lensOk) {
      const S = 64, c = document.createElement('canvas');
      c.width = c.height = S;
      const g = c.getContext('2d'), im = g.createImageData(S, S);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const nx = (x + 0.5) / S * 2 - 1, ny = (y + 0.5) / S * 2 - 1, d = Math.hypot(nx, ny), o = (y * S + x) * 4;
        let dx = 0, dy = 0;
        if (d < 1) { const k = Math.sqrt(1 - d * d), f = -(1 - k * 0.25); dx = nx * f; dy = ny * f; }
        im.data[o] = 128 + dx * 127; im.data[o + 1] = 128 + dy * 127; im.data[o + 2] = 128; im.data[o + 3] = 255;
      }
      g.putImageData(im, 0, 0);
      const url = c.toDataURL();
      const id = this.lensId = 'snowpile-lens-' + Math.random().toString(36).slice(2, 8);
      let defs = '';
      for (let k = 2; k <= 12; k++) {
        defs += '<filter id="' + id + '-' + k + '" x="0" y="0" width="1" height="1" color-interpolation-filters="sRGB">' +
          '<feImage href="' + url + '" result="m" preserveAspectRatio="none" x="0" y="0" width="100%" height="100%"/>' +
          '<feDisplacementMap in="SourceGraphic" in2="m" scale="' + (k * 2.6).toFixed(1) + '" xChannelSelector="R" yChannelSelector="G"/></filter>';
      }
      const svg = this.lensSvg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      svg.setAttribute('width', '0'); svg.setAttribute('height', '0'); svg.setAttribute('aria-hidden', 'true');
      svg.style.position = 'absolute';
      svg.innerHTML = defs;
      L.appendChild(svg);
    }
    if (this._topWatch) setTimeout(() => this._raise(), 0);
    return L;
  }

  _syncDrops() {
    const L = this._dropLayer();
    if (!L) return;
    let k = 0;
    for (const f of this.flakes) {
      if (!f.active || f.stuck !== 2 || f.dr < 2) continue;
      if (k >= this.lensMax) { f.lensed = false; continue; } // over the cap: painted on the canvas instead
      f.lensed = true;
      let el = this.dropEls[k];
      if (!el) {
        el = this.dropEls[k] = document.createElement('div');
        Object.assign(el.style, { position: 'absolute', left: '0', top: '0', willChange: 'transform', transformOrigin: '0 0' });
        L.appendChild(el);
      }
      const lk = clamp(Math.round(f.dr), 2, 12);
      if (el._lk !== lk) {
        el._lk = lk;
        const filter = (this.lensOk ? 'url(#' + this.lensId + '-' + lk + ') ' : 'blur(1.1px) ') +
          'brightness(1.15) contrast(1.12) saturate(1.4)';
        el.style.backdropFilter = filter; el.style.webkitBackdropFilter = filter;
      }
      const r = f.dr, run = f.vy > 0.15 ? Math.min(0.6, f.vy * 0.3) : 0;
      const wob = f.wob ? Math.sin(this.t * 40) * f.wob * 0.12 : 0;
      const asp = f.aspect || 1;
      const rx = r * asp * (1 - run * 0.25 + wob), ry = r / asp * (1 + run - wob);
      const w = rx * 2, h = ry * 2, a = Math.min(1, f.life * 2.5) * (f.clear || 1);
      // the element is sized once per size class; wobble and stretching are a transform scale,
      // so running drops only touch transform and opacity (no page layout every frame)
      const B = lk * 2;
      if (el._B !== B) {
        el._B = B;
        el.style.width = B + 'px'; el.style.height = B + 'px';
        // flatter on top, heavier at the bottom, like a drop on glass
        el.style.borderRadius = '50% 50% 50% 50% / 46% 46% 54% 54%';
        const s1 = Math.max(1, lk * 0.35), s2 = Math.max(1, lk * 0.5);
        el.style.boxShadow =
          'inset 0 ' + (-s1).toFixed(1) + 'px ' + s2.toFixed(1) + 'px rgba(255,255,255,0.45),' + // light gathered at the bottom
          'inset 0 ' + s1.toFixed(1) + 'px ' + s2.toFixed(1) + 'px rgba(15,30,55,0.5),' +       // dark rim on top
          '0 ' + (lk * 0.25).toFixed(1) + 'px ' + (lk * 0.35).toFixed(1) + 'px rgba(0,10,30,0.28)';  // shadow on the glass
        el.style.background =
          'radial-gradient(ellipse at 34% 28%, rgba(255,255,255,0.95) 0, rgba(255,255,255,0.95) 9%, rgba(255,255,255,0) 17%),' +
          'radial-gradient(ellipse at 50% 80%, rgba(255,255,255,0.22) 0, rgba(255,255,255,0) 55%)';
      }
      const op = a.toFixed(2);
      if (el._op !== op) { el._op = op; el.style.opacity = op; }
      el.style.transform = 'translate(' + (f.x - rx).toFixed(1) + 'px,' + (f.y - ry - run * r * 0.4).toFixed(1) + 'px) scale(' +
        (w / B).toFixed(3) + ',' + (h / B).toFixed(3) + ')';
      if (el.style.display === 'none') el.style.display = '';
      if (f.wob) { f.wob *= 0.9; if (f.wob < 0.02) f.wob = 0; }
      k++;
    }
    for (let i = k; i < this.dropEls.length; i++) if (this.dropEls[i].style.display !== 'none') this.dropEls[i].style.display = 'none';
  }

  _drawTrails(g) {
    const T = this.wetTrails;
    if (!T.length) return;
    g.lineCap = 'round';
    g.strokeStyle = 'rgba(205,222,245,1)';
    for (let k = T.length - 1; k >= 0; k--) {
      const pts = T[k].pts;
      // each part of the trail dries on its own clock, so the oldest part goes first
      while (pts.length && this.t - pts[0][2] > 5) pts.shift();
      if (pts.length < 2) { if (!pts.length) T.splice(k, 1); continue; }
      for (let i = 1; i < pts.length; i++) {
        const al = Math.max(0, 1 - (this.t - pts[i][2]) / 5) * 0.2;
        if (al < 0.01) continue;
        g.globalAlpha = al;
        g.lineWidth = pts[i][3];
        g.beginPath(); g.moveTo(pts[i - 1][0], pts[i - 1][1]); g.lineTo(pts[i][0], pts[i][1]); g.stroke();
      }
    }
    g.globalAlpha = 1;
  }

  _drawStuck(g, f) {
    if (f.stuck === 1) {
      // fading, shrinking crystal with a wet halo
      const m = f.melt, s = f.size * 2 * (0.45 + m * 0.55);
      g.globalAlpha = f.frozen ? 0 : 0.25 * (1 - m);
      g.fillStyle = 'rgba(210,228,250,1)';
      g.beginPath(); g.arc(f.x, f.y, s * 0.7, 0, TAU); g.fill();
      g.globalAlpha = f.alpha * (0.3 + m * 0.7) * (f.frozen ? Math.min(1, f.frozen * 3) : 1);
      if (f.star) {
        g.save(); g.translate(f.x, f.y); g.rotate(f.rot);
        g.drawImage(f.star, -s, -s, s * 2, s * 2);
        g.restore();
      } else g.drawImage(f.sprite.img, f.x - s, f.y - s, s * 2, s * 2);
      return;
    }
    const a = Math.min(1, f.life * 2.5);
    if (this.dropLayer && f.dr >= 2 && f.lensed) return; // drawn as a DOM lens
    const r = f.dr;
    const run = f.vy > 0.15 ? Math.min(0.7, f.vy * 0.35) : 0;
    const rx = r * (1 - run * 0.25), ry = r * (1 + run);   // stretches while running
    const cy = f.y - run * r * 0.4;
    g.globalAlpha = a;
    // soft shadow on the "glass" below-right
    g.fillStyle = 'rgba(10,20,40,0.18)';
    g.beginPath(); g.ellipse(f.x + r * 0.25, cy + r * 0.45, rx, ry, 0, 0, TAU); g.fill();
    // body: works like a lens - dark rim on top, light gathered at the bottom
    const gr = g.createRadialGradient(f.x, cy + ry * 0.35, r * 0.1, f.x, cy, Math.max(rx, ry));
    gr.addColorStop(0, 'rgba(255,255,255,0.42)');
    gr.addColorStop(0.45, 'rgba(210,228,250,0.12)');
    gr.addColorStop(0.85, 'rgba(90,115,150,0.35)');
    gr.addColorStop(1, 'rgba(40,60,90,0.6)');
    g.fillStyle = gr;
    g.beginPath(); g.ellipse(f.x, cy, rx, ry, 0, 0, TAU); g.fill();
    // specular highlight, top-left
    g.fillStyle = 'rgba(255,255,255,0.9)';
    g.beginPath(); g.ellipse(f.x - rx * 0.38, cy - ry * 0.42, Math.max(0.45, rx * 0.24), Math.max(0.45, ry * 0.18), -0.5, 0, TAU); g.fill();
    // caustic: bright crescent along the bottom rim
    if (r > 1.4) {
      g.strokeStyle = 'rgba(255,255,255,0.55)';
      g.lineWidth = Math.max(0.6, r * 0.18);
      g.beginPath(); g.ellipse(f.x, cy, rx * 0.72, ry * 0.72, 0, 0.35 * Math.PI, 0.65 * Math.PI); g.stroke();
    }
  }

  // place, spin and tumble a crystal in one call (cheaper than save/translate/rotate/scale/restore)
  _xf(g, x, y, f) {
    const d = this.dpr, c = Math.cos(f.rot) * d, sn = Math.sin(f.rot) * d;
    const sy = 0.55 + 0.45 * Math.abs(Math.cos(f.phase * 0.7)); // 3D tumble: squash one axis
    g.setTransform(c, sn, -sn * sy, c * sy, x * d, y * d);
  }

  _draw() {
    if (!this.w || !this.h) return; // zero-size window: nothing to draw (and canvas APIs would throw)
    const g = this.ctx, d = this.dpr;
    g.setTransform(d, 0, 0, d, 0, 0);
    g.clearRect(0, 0, this.w, this.h);
    this._frameNo = (this._frameNo || 0) + 1;

    // the far distance first: fog and mist sit behind everything
    this._drawMist(g);

    // piles first so falling flakes pass in front of them
    const pg = this.pctx;
    if (pg) { pg.setTransform(d, 0, 0, d, 0, 0); pg.clearRect(0, 0, this.w, this.h); }
    for (const p of this._pileList()) this._drawPile(pg && !p.pinned && !p.ground ? pg : g, p);
    this._drawSnowballs(g);
    this._drawSnowmen(g);
    if (this.rolled.length || this.props.length || this.crumbs.length) this._drawRolled(g);
    this._drawThings(g);

    if (this.o.weather !== 'snow' || this.rings.length) this._drawRain(g);
    for (const f of this.flakes) {
      if (!f.active || f.rain) continue;
      const s = f.size * 2;
      if (f.stuck) { this._drawStuck(g, f); continue; }
      g.globalAlpha = f.alpha;
      if (f.shard) {
        g.save();
        g.translate(f.x, f.y);
        g.rotate(f.rot);
        const hl = f.shard / 2;
        g.fillStyle = 'rgba(215,235,255,0.85)';
        g.beginPath(); g.moveTo(-f.w, -hl); g.lineTo(f.w, -hl); g.lineTo(0, hl); g.closePath(); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.9)';
        g.fillRect(-f.w * 0.4, -hl + 0.5, 0.7, hl);
        g.restore();
        continue;
      }
      const lt = (this.anyLight || this.o.contrast === true) ? this._lightAt(f.x, f.y) : 0;
      if (lt > 0) {
        // a soft darker outline under the flake, so white snow shows on a white page
        g.globalAlpha = f.alpha * lt * 0.55;
        if (f.star) {
          const sc = this.shadeCrystals[f.starIdx];
          if (sc) { this._xf(g, f.x + 0.6, f.y + 0.8, f); g.drawImage(sc, -s, -s, s * 2, s * 2); g.setTransform(d, 0, 0, d, 0, 0); }
        } else {
          const ss = s * 1.25;
          g.drawImage(this.shadeSprite, f.x - ss, f.y - ss + 0.6, ss * 2, ss * 2);
        }
        g.globalAlpha = f.alpha;
      }
      if (f.star) {
        this._xf(g, f.x, f.y, f);
        g.drawImage(f.star, -s, -s, s * 2, s * 2);
        g.setTransform(d, 0, 0, d, 0, 0);
      } else {
        g.drawImage(f.sprite.img, f.x - s, f.y - s, s * 2, s * 2);
      }
    }
    g.globalAlpha = 1;
    this._drawTrails(g); // on the glass, in front of the scene
    this._drawWindowHits(g);
    // frost is on the glass, in front of everything
    this._drawFrost(g);
    if (this.flash > 0.01) { g.fillStyle = 'rgba(225,235,255,' + (this.flash * 0.33).toFixed(3) + ')'; g.fillRect(0, 0, this.w, this.h); }
    if (this.o.glass === 'wet') this._syncDrops();
  }
}

/* ---------- public singleton API ---------- */
let instance = null;

const Snow = {
  version: '0.6.8',
  presets: PRESETS,
  defaults: DEFAULTS,
  start(options) {
    if (typeof window === 'undefined' || typeof document === 'undefined') return null;
    if (options && !inSeason(options.from, options.to)) return null; // outside the chosen dates: no snow
    if (options && options.mobile === false && typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches) return null; // not on phones
    // season: 'auto': what falls depends on today's date (confetti at New Year, spiders at Halloween...)
    if (options && options.preset === 'auto') options = Object.assign({}, options, { preset: null, season: 'auto' });
    if (options && options.season === 'auto') {
      const preset = seasonPreset();
      if (!preset) return null; // nothing this time of year
      options = Object.assign({}, options, { preset });
    }
    if (instance) instance.destroy();
    const go = () => { instance = new SnowEngine(options); instance.start(); };
    if (document.body) go(); else document.addEventListener('DOMContentLoaded', go, { once: true });
    return Snow;
  },
  stop() { if (instance) instance.stop(); return Snow; },
  resume() { if (instance) instance.start(); return Snow; },
  destroy() { if (instance) { instance.destroy(); instance = null; } return Snow; },
  /* change options on the fly, keeping the snow that is already lying around */
  set(options) {
    if (!instance) return Snow;
    const prevGlass = instance.o.glass, prevWeather = instance.o.weather;
    // rebuild from defaults + preset + everything the caller has set so far, so presets never mix
    const given = instance.given;
    for (const k in (options || {})) if (options[k] !== undefined) given[k] = options[k];
    const o = instance.o;
    const prevFrost = [o.frostSize, o.frost];
    Object.assign(o, DEFAULTS, PRESETS[given.preset] || {}, given);
    instance._calm();
    instance._resize();
    // the frost grid only depends on these; keep the frost already grown otherwise
    if (o.glass !== prevGlass || o.frostSize !== prevFrost[0] || o.frost !== prevFrost[1]) instance._frostGrid();
    instance._mistInit();
    if (o.glass !== prevGlass) {
      for (const f of instance.flakes) if (f.active && f.stuck) { f.active = false; f.stuck = 0; instance.free.push(f); }
      instance.wetTrails.length = 0;
      if (instance.dropEls) for (const el of instance.dropEls) el.style.display = 'none';
      if (instance.frostLayer && o.glass !== 'frost') instance.frostLayer.getContext('2d').clearRect(0, 0, instance.frostLayer.width, instance.frostLayer.height);
      instance._frostDirty = true;
    }
    // new weather: what is falling turns into it at once
    if (o.weather !== prevWeather) for (const f of instance.flakes) if (f.active && !f.stuck && !f.drift && !f.shard) instance._spawn(f, true);
    // switching a feature off takes away what it left on the page
    for (const p of instance._pileList()) {
      if (!o.icicles && p.ice) p.ice.fill(0);
      if (!o.pile && p.cols) { p.cols.fill(0); p.snow = false; }
      p.urgent = true;
    }
    if (!o.pile || !o.ground) instance._measureGround();
    if (!o.interactive) instance.carry = 0;
    if ('sound' in options || 'volume' in options) Sound.enable(o.sound, o.volume);
    return Snow;
  },
  /* a lightning flash with thunder; dist 0 = overhead .. 1 = far away */
  lightning(dist) { if (instance) instance.lightning(dist); return Snow; },
  /** A burst of confetti from a point (page coordinates in the viewport). */
  burst(x, y, n) { if (instance) instance.burst(x, y, n); return Snow; },
  /* shake all the snow off, as if the phone was shaken: power ~0.5..2, dir -1 left / 1 right */
  shake(power, dir) { if (instance) instance.shakeOff(power, dir); return Snow; },
  /* sound on/off and volume, without restarting the snow */
  sound(on, volume) { if (instance) instance.o.sound = !!on; if (volume != null && instance) instance.o.volume = volume; Sound.enable(on, volume); return Snow; },
  volume(v) { if (instance) instance.o.volume = v; Sound.setVolume(v); return Snow; },
  /* throw a snowball at the window, hitting at (x, y) in viewport pixels (default: somewhere random) */
  hitWindow(x, y) { if (instance) instance.hitWindow(x == null ? rand(0.2, 0.8) * instance.w : x, y == null ? rand(0.2, 0.7) * instance.h : y); return Snow; },
  gust(strength, direction) { if (instance) instance.triggerGust(strength, direction); return Snow; },
  /* a snowball arriving from another screen (see the onBallExit option): { edge: 'left'|'right', y, vx, vy, amt } */
  receiveBall(m) { if (instance) instance.receiveBall(m); return Snow; },
  get running() { return !!(instance && instance.running); },
  get engine() { return instance; }
};

/* is (x, y) inside the polygon P ([[x, y], ...])? */
function inPoly(x, y, P) {
  let inside = false;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
    const a = P[i], b = P[j];
    if ((a[1] > y) !== (b[1] > y) && x < (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]) + a[0]) inside = !inside;
  }
  return inside;
}
/* the area of the polygon P */
function polyArea(P) {
  let a = 0;
  for (let i = 0, j = P.length - 1; i < P.length; j = i++) a += (P[j][0] + P[i][0]) * (P[j][1] - P[i][1]);
  return Math.abs(a / 2);
}
/* how far a ray from o in direction (dx, dy) runs before it meets the edge of the polygon P */
function rayToPoly(o, dx, dy, P) {
  let best = 0;
  for (let i = 0; i < P.length; i++) {
    const a = P[i], b = P[(i + 1) % P.length], ex = b[0] - a[0], ey = b[1] - a[1];
    const den = dx * ey - dy * ex;
    if (Math.abs(den) < 1e-9) continue;
    const t = ((a[0] - o[0]) * ey - (a[1] - o[1]) * ex) / den, u = ((a[0] - o[0]) * dy - (a[1] - o[1]) * dx) / den;
    if (t > 0 && u >= -1e-6 && u <= 1 + 1e-6 && (!best || t < best)) best = t;
  }
  return best;
}

/* Is today between 'MM-DD' dates (the range may wrap over New Year, e.g. 12-01 .. 01-06)? */
function inSeason(from, to, now) {
  if (!from && !to) return true;
  const d = now || new Date(), md = (d.getMonth() + 1) * 100 + d.getDate();
  const parse = (s, dflt) => { const m = /^(\d{1,2})-?(\d{2})$/.exec(String(s || '')); return m ? +m[1] * 100 + +m[2] : dflt; }; // '12-01' or '1201'
  const a = parse(from, 101), b = parse(to, 1231);
  return a <= b ? md >= a && md <= b : md >= a || md <= b;
}

/* season: 'auto': which preset fits a date (or null: nothing falls then). The first match wins. */
const SEASONS = [
  ['12-31', '01-01', 'confetti'], // New Year's Eve and Day
  ['12-01', '01-06', 'gentle'],   // Christmas time
  ['02-12', '02-14', 'hearts'],   // Valentine's
  ['01-07', '02-28', 'powder'],   // the rest of winter
  ['10-25', '11-01', 'spiders'],  // Halloween week
  ['09-20', '11-20', 'leaves'],   // autumn
  ['04-01', '05-10', 'petals']    // spring blossom
];
function seasonPreset(now) {
  for (const [a, b, preset] of SEASONS) if (inSeason(a, b, now)) return preset;
  return null;
}

/* Parse options from a <script data-snow ...> tag. */
function optionsFromScript(el) {
  const raw = el.getAttribute('data-snow');
  let opts = {};
  if (raw && raw.trim().charAt(0) === '{') { try { opts = JSON.parse(raw); } catch (e) { /* ignore */ } }
  for (const a of el.attributes) {
    if (a.name.indexOf('data-snow-') !== 0) continue;
    const key = a.name.slice(10).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
    let v = a.value;
    if (v === 'true') v = true; else if (v === 'false') v = false;
    else if (v !== '' && !isNaN(+v)) v = +v;
    else if (key === 'colors') v = v.split(',').map(s => s.trim());
    opts[key] = v;
  }
  return opts;
}

function autostart(scriptEl) {
  if (typeof document === 'undefined') return;
  const el = scriptEl || document.querySelector('script[data-snow]');
  if (!el || !el.hasAttribute('data-snow') || el.getAttribute('data-snow') === 'false') return;
  Snow.start(optionsFromScript(el));
}

Snow.autostart = autostart;
Snow.inSeason = inSeason;
Snow.seasonPreset = seasonPreset;
Snow._sound = Sound; // internal, for debugging



Snow.SnowEngine = SnowEngine;
return Snow;
});
