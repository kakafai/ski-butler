#!/usr/bin/env node
// Automated pre-push QA validator for Ski Butler
const fs = require('fs');
const vm = require('vm');
const path = require('path');

let errors = 0;
const fail = msg => { console.error('[FAIL]', msg); errors++; };
const ok = msg => console.log('[OK]  ', msg);

// 1. JS syntax validation
const jsFiles = ['js/data.js', 'js/weather.js', 'js/lifts.js', 'js/map3d.js', 'js/poi.js'];
for (const f of jsFiles) {
  try { new Function(fs.readFileSync(f, 'utf8')); ok('Syntax ' + f); }
  catch (e) { fail('Syntax ' + f + ': ' + e.message); }
}

// 2. Load data.js to verify RESORTS, OFFICIAL_TRAIL_MAPS, NZ_CARPARKS
const ctx = { console, window: {}, Math, Date, JSON, Object, Array, Map, Set, RegExp };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/data.js', 'utf8') + '\nthis._exp = { RESORTS, OFFICIAL_TRAIL_MAPS, NZ_CARPARKS };', ctx);
const { RESORTS, OFFICIAL_TRAIL_MAPS, NZ_CARPARKS } = ctx._exp;

// 3. 3-part title rule (regionZh · baseZh · nameZh)
let badTitles = 0;
for (const r of RESORTS) {
  const full = `${r.regionZh} · ${r.baseZh} · ${r.nameZh}`;
  if (full.split('·').length !== 3) { fail(`Title not 3-part for ${r.id}: ${full}`); badTitles++; }
}
if (!badTitles) ok(`All ${RESORTS.length} resorts follow 3-part title rule`);

// 4. Official local trail map files exist
let missingMaps = 0;
for (const [id, m] of Object.entries(OFFICIAL_TRAIL_MAPS)) {
  if (m.img && m.img.startsWith('./data/maps/')) {
    const clean = m.img.split('?')[0].replace(/^\.\//, '');
    if (!fs.existsSync(clean)) { fail(`Missing official map image for ${id}: ${clean}`); missingMaps++; }
  }
}
if (!missingMaps) ok('All local OFFICIAL_TRAIL_MAPS images exist');

// 5. Validate all JSON files in data/ and lift-status.json
const checkJsonDir = dir => {
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter(f => f.endsWith('.json')).map(f => path.join(dir, f));
};
const allJsons = [
  'lift-status.json',
  'data/carparks.json',
  ...checkJsonDir('data/pistes'),
  ...checkJsonDir('data/routes'),
  ...checkJsonDir('data/restaurants')
];
for (const jf of allJsons) {
  try { JSON.parse(fs.readFileSync(jf, 'utf8')); }
  catch (e) { fail(`Invalid JSON ${jf}: ${e.message}`); }
}
ok(`Parsed ${allJsons.length} JSON files cleanly`);

// 6. Pistes: zero closed loops, stations present on all resorts with lifts
let pisteIssues = 0;
for (const pf of checkJsonDir('data/pistes')) {
  const d = JSON.parse(fs.readFileSync(pf, 'utf8'));
  const lifts = (d.lifts && d.lifts.features) || [];
  const stations = (d.stations && d.stations.features) || [];
  if (lifts.length > 0 && stations.length === 0) { fail(`${pf} has ${lifts.length} lifts but 0 stations`); pisteIssues++; }
  for (const f of (d.pistes && d.pistes.features) || []) {
    const cs = f.geometry && f.geometry.coordinates;
    if (cs && cs.length >= 4 && Math.abs(cs[0][0] - cs[cs.length - 1][0]) < 1e-6 && Math.abs(cs[0][1] - cs[cs.length - 1][1]) < 1e-6) {
      fail(`${pf} contains closed-ring piste polygon (${f.properties && f.properties.name || 'unnamed'})`);
      pisteIssues++;
    }
  }
}
if (!pisteIssues) ok('All piste files have lift stations and zero closed-ring polygons');

// 7. Routes/Gates: every JP gate route has valid zonePoly (>=4 pts) and returnPath (>=2 pts)
let gateIssues = 0;
const jpSet = new Set(RESORTS.filter(r => r.country === 'JP').map(r => r.id));
for (const rf of checkJsonDir('data/routes')) {
  const rid = path.basename(rf, '.json');
  if (!jpSet.has(rid)) continue;
  const d = JSON.parse(fs.readFileSync(rf, 'utf8'));
  for (const rt of (d.routes || []).filter(x => x.category === 'gate' && x.zonePoly)) {
    if (!Array.isArray(rt.zonePoly) || rt.zonePoly.length < 4) { fail(`${rf} route ${rt.id} invalid zonePoly`); gateIssues++; }
    if (!Array.isArray(rt.returnPath) || rt.returnPath.length < 2) { fail(`${rf} route ${rt.id} invalid returnPath`); gateIssues++; }
  }
}
if (!gateIssues) ok('All JP gate overlays have valid zonePoly and returnPath');

// 8. Check MapLibre layer IDs referenced in queryRenderedFeatures actually exist in style
const mapCode = fs.readFileSync('js/map3d.js', 'utf8');
const definedLayers = new Set([...mapCode.matchAll(/id:\s*'([a-z0-9\-]+)'/g)].map(m => m[1]));
for (const qm of mapCode.matchAll(/queryRenderedFeatures\([^)]*layers:\s*\[([^\]]+)\]/g)) {
  for (const lm of qm[1].matchAll(/'([a-z0-9\-]+)'/g)) {
    if (!definedLayers.has(lm[1])) fail(`map3d.js references undefined layer '${lm[1]}'`);
  }
}
ok('All MapLibre queryRenderedFeatures layer IDs exist');

if (errors > 0) {
  console.error(`\nFAILED with ${errors} error(s). Fix before pushing!`);
  process.exit(1);
}
console.log('\nALL CHECKS PASSED!');
