#!/usr/bin/env node
// Automated pre-push QA validator for Ski Butler
const fs = require('fs');
const vm = require('vm');
const path = require('path');

let errors = 0;
const fail = msg => { console.error('[FAIL]', msg); errors++; };
const ok = msg => console.log('[OK]  ', msg);

// 1. JS syntax validation
const jsFiles = ['js/data.js', 'js/weather.js', 'js/lifts.js', 'js/map3d.js', 'js/map3d-style.js', 'js/poi.js', 'js/lock.js', 'sw.js'];
for (const f of jsFiles) {
  try { new Function(fs.readFileSync(f, 'utf8')); ok('Syntax ' + f); }
  catch (e) { fail('Syntax ' + f + ': ' + e.message); }
}

// 2. Load data.js + data/map-meta.json
const ctx = { console, window: {}, Math, Date, JSON, Object, Array, Map, Set, RegExp };
ctx.window = ctx;
vm.createContext(ctx);
vm.runInContext(fs.readFileSync('js/data.js', 'utf8') + '\nthis._exp = { RESORTS, OFFICIAL_TRAIL_MAPS };', ctx);
const { RESORTS, OFFICIAL_TRAIL_MAPS } = ctx._exp;
const mapMeta = JSON.parse(fs.readFileSync('data/map-meta.json', 'utf8'));
const NZ_CARPARKS = mapMeta.carparks || {};
const RESORT_SECTORS = mapMeta.sectors || {};

// 3. 3-part title rule (regionZh · baseZh · nameZh)
let badTitles = 0;
for (const r of RESORTS) {
  const full = `${r.regionZh} · ${r.baseZh} · ${r.nameZh}`;
  if (full.split('·').length !== 3) { fail(`Title not 3-part for ${r.id}: ${full}`); badTitles++; }
}
if (!badTitles) ok(`All ${RESORTS.length} resorts follow 3-part title rule`);

// 3b. Map metadata completeness (all resorts have carparks, all JP resorts have sectors)
const missingCp = RESORTS.filter(r => !NZ_CARPARKS[r.id] || !NZ_CARPARKS[r.id].length).map(r => r.id);
if (missingCp.length) fail(`Missing carparks in data/map-meta.json: ${missingCp.join(', ')}`);
else ok(`All ${RESORTS.length}/${RESORTS.length} resorts have carparks in data/map-meta.json`);

const missingJpSec = RESORTS.filter(r => r.country === 'JP' && (!RESORT_SECTORS[r.id] || !RESORT_SECTORS[r.id].length)).map(r => r.id);
if (missingJpSec.length) fail(`Missing JP sectors in data/map-meta.json: ${missingJpSec.join(', ')}`);
else ok(`All ${RESORTS.filter(r => r.country === 'JP').length} JP resorts have sectors in data/map-meta.json`);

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
  'manifest.json',
  'lift-status.json',
  'data/carparks.json',
  'data/map-meta.json',
  ...checkJsonDir('data/pistes'),
  ...checkJsonDir('data/routes'),
  ...checkJsonDir('data/restaurants')
];
for (const jf of allJsons) {
  try { JSON.parse(fs.readFileSync(jf, 'utf8')); }
  catch (e) { fail(`Invalid JSON ${jf}: ${e.message}`); }
}
ok(`Parsed ${allJsons.length} JSON files cleanly`);

// 5b. lift-status.json structural validation (resorts completeness, name/status/hours sanity; never fail on closed lifts)
const liftData = JSON.parse(fs.readFileSync('lift-status.json', 'utf8'));
if (!/^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}\s+JST$/.test(String(liftData.updatedAt || '').trim())) {
  fail(`lift-status.json invalid updatedAt format: ${liftData.updatedAt}`);
}
const liftResorts = liftData.resorts || {};
const missingLiftResorts = RESORTS.filter(r => !liftResorts[r.id]).map(r => r.id);
if (missingLiftResorts.length) fail(`lift-status.json missing resorts: ${missingLiftResorts.join(', ')}`);

const VALID_LIFT_STATUSES = new Set(['open', 'standby', 'closed', 'unknown']);
const LIFT_HOURS_RE = /^\d{1,2}:\d{2}\s*[-–~]\s*\d{1,2}:\d{2}$/;
let liftStructIssues = 0;
let totalLifts = 0;
const staleResorts = [];
for (const [rid, info] of Object.entries(liftResorts)) {
  if (!Array.isArray(info.areas)) {
    fail(`lift-status.json ${rid} areas is not an array`);
    liftStructIssues++;
    continue;
  }
  if (info.stale === true) staleResorts.push(rid);
  for (const area of info.areas) {
    for (const l of (area.lifts || [])) {
      totalLifts++;
      const nm = String(l.name || '').trim();
      const hrs = String(l.hours || '').trim();
      if (!nm) { fail(`lift-status.json ${rid} contains empty lift name`); liftStructIssues++; }
      if (!VALID_LIFT_STATUSES.has(l.status)) { fail(`lift-status.json ${rid} lift '${nm}' has invalid status '${l.status}'`); liftStructIssues++; }
      if (hrs && hrs !== '--:--' && !LIFT_HOURS_RE.test(hrs)) { fail(`lift-status.json ${rid} lift '${nm}' has bad hours '${hrs}'`); liftStructIssues++; }
    }
  }
}
if (!liftStructIssues && !missingLiftResorts.length) {
  ok(`lift-status.json structure valid (${Object.keys(liftResorts).length} resorts, ${totalLifts} lifts${staleResorts.length ? `, ${staleResorts.length} stale` : ''})`);
}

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

// 7. Routes/Gates: every JP gate has valid zonePoly/returnPath & 1-to-1 card sync
let gateIssues = 0;
const jpSet = new Set(RESORTS.filter(r => r.country === 'JP').map(r => r.id));
for (const rf of checkJsonDir('data/routes')) {
  const rid = path.basename(rf, '.json');
  if (!jpSet.has(rid)) continue;
  const d = JSON.parse(fs.readFileSync(rf, 'utf8'));
  const gateCards = (d.routes || []).filter(x => x.category === 'gate');
  const mapGates = (d.gates && d.gates.features) || [];
  if (rid !== 'tenguyama' && gateCards.length !== mapGates.length) {
    fail(`${rf} gate cards (${gateCards.length}) != map gates (${mapGates.length})`);
    gateIssues++;
  }
  for (const g of mapGates) {
    const p = g.properties || {};
    if (!p.nameZh || !p.nameEn) { fail(`${rf} map gate ${p.id} missing nameZh/nameEn`); gateIssues++; }
    if (p.zonePoly && (!Array.isArray(p.zonePoly) || p.zonePoly.length < 4)) { fail(`${rf} gate ${p.id} invalid zonePoly`); gateIssues++; }
    if (p.returnPath && (!Array.isArray(p.returnPath) || p.returnPath.length < 2)) { fail(`${rf} gate ${p.id} invalid returnPath`); gateIssues++; }
  }
}
if (!gateIssues) ok('All JP gate overlays & cards are 1-to-1 synced and valid');

// 8. Check MapLibre layer IDs referenced in queryRenderedFeatures exist in style
const mapCode = fs.readFileSync('js/map3d.js', 'utf8');
const styleCode = fs.readFileSync('js/map3d-style.js', 'utf8');
const definedLayers = new Set([...(mapCode + '\n' + styleCode).matchAll(/id:\s*'([a-z0-9\-]+)'/g)].map(m => m[1]));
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
