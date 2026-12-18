// Build: an ES module, a UMD/IIFE bundle, minified versions of both, and type definitions.
// The library has no dependencies; esbuild is only a build-time tool for minifying.
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, existsSync, cpSync, rmSync } from 'node:fs';

const at = (p) => new URL(p, import.meta.url);
const src = readFileSync(at('./src/snow.js'), 'utf8');
const pkg = JSON.parse(readFileSync(at('./package.json'), 'utf8'));
const banner = `/*! ${pkg.name} v${pkg.version} | MIT | https://snow-and-icicles.com */`;
mkdirSync(at('./dist/'), { recursive: true });
// the extension, plugin, integrations and site are private: the public copy has only the library, so skip what's missing
const has = (dir) => existsSync(new URL(dir, import.meta.url));
writeFileSync(at('./VERSION'), pkg.version + '\n'); // read by the house publish tool
// the public repo's package.json (an overlay in publish.manifest.yaml): same dependencies, only the library's scripts
if (has('./extension/')) writeFileSync(at('./package.public.json'), JSON.stringify({ ...pkg, scripts: { build: pkg.scripts.build, test: pkg.scripts.test, prepublishOnly: pkg.scripts.prepublishOnly } }, null, 2) + '\n');

const esm = src.replace(/version: '[^']*'/, `version: '${pkg.version}'`).replace('snow-and-icicles@latest/', `snow-and-icicles@${pkg.version}/`);
// the recorded sounds go next to every copy of the script
for (const dir of ['./dist/sounds/', './extension/sounds/', './site/sounds/', './wordpress/snow-and-icicles/assets/sounds/', './integrations/shopify/extensions/snow-and-icicles/assets/']) {
  if (dir !== './dist/sounds/' && !has(dir.split('/').slice(0, 2).join('/') + '/')) continue;
  mkdirSync(at(dir), { recursive: true });
  for (const f of ['crunch.mp3', 'ice.mp3']) copyFileSync(at('./sounds/' + f), at(dir + f));
}
writeFileSync(at('./dist/snow.mjs'), esm);

const body = esm
  .replace(/^export \{[^}]*\};?\s*$/m, '')
  .replace(/^export default Snow;?\s*$/m, '');

const umd = `(function (root, factory) {
  var currentScript = typeof document !== 'undefined' ? document.currentScript : null;
  var Snow = factory();
  if (typeof define === 'function' && define.amd) define([], function () { return Snow; });
  else if (typeof module === 'object' && module.exports) { module.exports = Snow; module.exports.default = Snow; }
  else root.Snow = Snow;
  if (currentScript && currentScript.hasAttribute('data-snow')) Snow.autostart(currentScript);
})(typeof self !== 'undefined' ? self : this, function () {
'use strict';
${body}
Snow.SnowEngine = SnowEngine;
return Snow;
});
`;
writeFileSync(at('./dist/snow.umd.js'), umd);
copyFileSync(at('./src/snow.d.ts'), at('./dist/snow.d.ts'));
// small helpers for React, Vue and Svelte (they import ./snow.mjs next to them)
for (const f of ['react', 'vue', 'svelte']) copyFileSync(at(`./src/frameworks/${f}.mjs`), at(`./dist/${f}.mjs`));
writeFileSync(at('./dist/react.d.ts'), `import type { SnowOptions, SnowAPI } from './snow';\nexport declare function useSnow(options?: SnowOptions): void;\nexport declare function SnowEffect(props: SnowOptions): null;\nexport declare const Snow: SnowAPI;\nexport default SnowEffect;\n`);
writeFileSync(at('./dist/vue.d.ts'), `import type { SnowOptions, SnowAPI } from './snow';\nexport declare function useSnow(options?: SnowOptions | { value: SnowOptions }): void;\nexport declare const Snow: SnowAPI;\nexport default useSnow;\n`);
writeFileSync(at('./dist/svelte.d.ts'), `import type { SnowOptions, SnowAPI } from './snow';\nexport declare function snow(node: Element, options?: SnowOptions): { update(next?: SnowOptions): void; destroy(): void };\nexport declare const Snow: SnowAPI;\nexport default snow;\n`);
// Chrome extension copy: guarded, so injecting it into a tab twice keeps the one running instance
if (has('./extension/')) writeFileSync(at('./extension/snow.js'), `/* ${pkg.name} v${pkg.version}, bundled for the extension */\nif (!self.Snow) {\n${umd}}\n`);

let esbuild = null;
try { esbuild = await import('esbuild'); } catch { /* not installed: skip minified files */ }
if (esbuild) {
  const min = (code, format) => esbuild.transform(code, { minify: true, format, target: 'es2018', legalComments: 'none' })
    .then((r) => banner + '\n' + r.code);
  writeFileSync(at('./dist/snow.min.js'), await min(umd, undefined));
  if (has('./wordpress/')) copyFileSync(at('./dist/snow.min.js'), at('./wordpress/snow-and-icicles/assets/snow.min.js'));
  if (has('./integrations/')) copyFileSync(at('./dist/snow.min.js'), at('./integrations/shopify/extensions/snow-and-icicles/assets/snow.min.js'));
  // lite: the same snow without rain and without sound (smaller download); the cut parts become no-ops
  const LITE = {
    sound: "const Sound = { on: false, ctx: null, windGain: null, base: null, enable() {}, setVolume() {}, wind() {}, _fadeWind() {}, crunch() {}, thud() {}, puff() {}, tinkle() {}, patter() {}, thunder() {}, rain() {} };\n",
    rain: "  _spawnRain(f) { f.active = false; }\n  _stepRain() {}\n  _rainStep() {}\n  _drawRain() {}\n  lightning() {}\n"
  };
  let liteSrc = umd.replace(/[ \t]*\/\/ lite-cut:start (\w+)\r?\n[\s\S]*?\/\/ lite-cut:end\r?\n/g, (_, name) => LITE[name]);
  if (/lite-cut/.test(liteSrc)) throw new Error('lite build: unmatched lite-cut marker');
  // without rain, every weather falls as snow
  if (!liteSrc.includes("const wt = this.o.weather;")) throw new Error('lite build: weather line not found');
  liteSrc = liteSrc.replace("const wt = this.o.weather;", "const wt = 'snow';");
  writeFileSync(at('./dist/snow.lite.min.js'), (await min(liteSrc, undefined)).replace(' | MIT |', ' lite (no rain, no sound) | MIT |'));
  writeFileSync(at('./dist/snow.min.mjs'), await min(esm, 'esm'));
  // the website (snow-and-icicles.com): the demo page using the minified build (private: skipped in the public copy)
  if (has('./demo/')) {
  mkdirSync(at('./site/'), { recursive: true });
  copyFileSync(at('./dist/snow.min.js'), at('./site/snow.min.js'));
  const page = readFileSync(at('./demo/index.html'), 'utf8')
    .replace('src="../dist/snow.umd.js"', 'src="snow.min.js"')
    .replace('href="../examples/stress.html"', 'href="stress.html"')
    // snippets load the library from the public GitHub repo via jsDelivr, pinned to this major.minor
    .replace(/(cdn\.jsdelivr\.net\/gh\/wwylon\/snow-and-icicles@)\d+\.\d+/g, `$1${pkg.version.split('.').slice(0, 2).join('.')}`);
  writeFileSync(at('./site/index.html'), page);
  writeFileSync(at('./site/stress.html'), readFileSync(at('./examples/stress.html'), 'utf8').replace('src="../dist/snow.umd.js"', 'src="snow.min.js"'));
  if (existsSync(at('./demo/img/'))) cpSync(at('./demo/img/'), at('./site/img/'), { recursive: true });
  if (existsSync(at('./snow-and-icicles-extension.zip'))) copyFileSync(at('./snow-and-icicles-extension.zip'), at('./site/snow-and-icicles-extension.zip'));
  rmSync(at('./site/CNAME'), { force: true });
  writeFileSync(at('./site/robots.txt'), 'User-agent: *\nAllow: /\nSitemap: https://snow-and-icicles.com/sitemap.xml\n');
  writeFileSync(at('./site/sitemap.xml'), '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>https://snow-and-icicles.com/</loc></url></urlset>\n');
  }
  // the README and docs snippets: same jsDelivr pin, rewritten in place only when the version moved
  for (const f of ['./README.md', './docs/OPTIONS.md', './docs/PLATFORMS.md']) {
    if (!has(f)) continue;
    const was = readFileSync(at(f), 'utf8'), now = was.replace(/(cdn\.jsdelivr\.net\/gh\/wwylon\/snow-and-icicles@)\d+\.\d+/g, `$1${pkg.version.split('.').slice(0, 2).join('.')}`);
    if (now !== was) writeFileSync(at(f), now);
  }
  console.log('built dist/snow.mjs, snow.umd.js, snow.min.js, snow.min.mjs, snow.d.ts');
} else {
  console.log('built dist/snow.mjs, snow.umd.js, snow.d.ts (install esbuild for minified files)');
}
