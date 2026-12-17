// Smoke test for the built files: every build loads and exposes the same API. Run after `npm run build`.
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
const require = createRequire(import.meta.url);
const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url)));
const api = ['start', 'set', 'stop', 'resume', 'destroy', 'gust', 'hitWindow', 'shake', 'lightning', 'sound', 'volume', 'autostart'];
const builds = {
  'snow.umd.js': require('../dist/snow.umd.js'),
  'snow.min.js': require('../dist/snow.min.js'),
  'snow.lite.min.js': require('../dist/snow.lite.min.js'),
  'snow.mjs': (await import('../dist/snow.mjs')).default,
  'snow.min.mjs': (await import('../dist/snow.min.mjs')).default,
};
let bad = 0;
for (const [name, S] of Object.entries(builds)) {
  const missing = api.filter((k) => typeof S[k] !== 'function');
  if (missing.length || S.version !== pkg.version) { bad++; console.error(`${name}: missing ${missing.join(', ') || '-'}, version ${S.version}`); }
  else console.log(`${name}: ok`);
}
// starting without a DOM must be a harmless no-op
if (builds['snow.mjs'].start() !== null) { bad++; console.error('start() without a DOM should return null'); }
process.exit(bad ? 1 : 0);
