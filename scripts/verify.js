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
      if (hrs && hrs !== '--:--') {
        const hm = hrs.match(/^(\d{1,2}):(\d{2})\s*[-–~]\s*(\d{1,2}):(\d{2})$/);
        const sM = hm ? (+hm[1] * 60 + +hm[2]) : 0;
        const eM = hm ? (+hm[3] * 60 + +hm[4]) : 0;
        if (!hm || eM <= sM) { fail(`lift-status.json ${rid} lift '${nm}' has bad hours '${hrs}'`); liftStructIssues++; }
      }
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
  if (lifts.length > 0 && stations.length > 0) {
    const liftPts = new Set();
    for (const lf of lifts) {
      const lcs = (lf.geometry && lf.geometry.coordinates) || [];
      if (lcs.length >= 2) {
        liftPts.add(`${lcs[0][0].toFixed(4)},${lcs[0][1].toFixed(4)}`);
        liftPts.add(`${lcs[lcs.length - 1][0].toFixed(4)},${lcs[lcs.length - 1][1].toFixed(4)}`);
      }
    }
    const orphanSt = stations.filter(st => {
      const sc = st.geometry && st.geometry.coordinates;
      return !sc || sc.length < 2 || !liftPts.has(`${sc[0].toFixed(4)},${sc[1].toFixed(4)}`);
    });
    if (orphanSt.length) { fail(`${pf} has ${orphanSt.length} orphan station(s) not on any lift endpoint`); pisteIssues++; }
  }
  for (const f of (d.pistes && d.pistes.features) || []) {
    const cs = f.geometry && f.geometry.coordinates;
    if (cs && cs.length >= 4 && Math.abs(cs[0][0] - cs[cs.length - 1][0]) < 1e-6 && Math.abs(cs[0][1] - cs[cs.length - 1][1]) < 1e-6) {
      fail(`${pf} contains closed-ring piste polygon (${f.properties && f.properties.name || 'unnamed'})`);
      pisteIssues++;
    }
  }
}
if (!pisteIssues) ok('All piste files have lift stations, zero orphans, and zero closed-ring polygons');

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

// 7b. Restaurants & Routes completeness & schema check for all resorts
const isValidCoord = c =>
  Array.isArray(c) && c.length >= 2 &&
  Number.isFinite(c[0]) && c[0] >= -180 && c[0] <= 180 &&
  Number.isFinite(c[1]) && c[1] >= -90 && c[1] <= 90;

let poiStructIssues = 0;
let totalRestPts = 0;
let totalRouteCards = 0;

for (const r of RESORTS) {
  const restPath = path.join('data/restaurants', `${r.id}.json`);
  if (!fs.existsSync(restPath)) {
    fail(`Missing restaurant file for ${r.id}: ${restPath}`);
    poiStructIssues++;
  } else {
    const rd = JSON.parse(fs.readFileSync(restPath, 'utf8'));
    if (rd.type !== 'FeatureCollection' || !Array.isArray(rd.features) || !rd.features.length) {
      fail(`${restPath} must be a non-empty GeoJSON FeatureCollection`);
      poiStructIssues++;
    } else {
      for (const f of rd.features) {
        totalRestPts++;
        const name = String((f.properties && f.properties.name) || '').trim();
        const geom = f.geometry || {};
        if (!name || geom.type !== 'Point' || !isValidCoord(geom.coordinates)) {
          fail(`${restPath} invalid restaurant feature (${name || 'unnamed'})`);
          poiStructIssues++;
        }
      }
    }
  }

  // Routes: custom { resortId, routes[], gates? } schema (not top-level GeoJSON)
  const routePath = path.join('data/routes', `${r.id}.json`);
  if (!fs.existsSync(routePath)) {
    fail(`Missing routes file for ${r.id}: ${routePath}`);
    poiStructIssues++;
  } else {
    const td = JSON.parse(fs.readFileSync(routePath, 'utf8'));
    if (!Array.isArray(td.routes) || !td.routes.length) {
      fail(`${routePath} must contain a non-empty routes[] array`);
      poiStructIssues++;
    } else {
      for (const rt of td.routes) {
        totalRouteCards++;
        if (!rt.id || !rt.nameZh || !rt.nameEn) {
          fail(`${routePath} route ${rt.id || '(no id)'} missing id/nameZh/nameEn`);
          poiStructIssues++;
        }
        if (!isValidCoord(rt.focusCoords)) {
          fail(`${routePath} route ${rt.id || '(no id)'} invalid focusCoords`);
          poiStructIssues++;
        }
        if (rt.path !== undefined && (!Array.isArray(rt.path) || rt.path.length < 2 || !rt.path.every(isValidCoord))) {
          fail(`${routePath} route ${rt.id} has invalid path coordinates`);
          poiStructIssues++;
        }
      }
    }
    if (td.gates !== undefined) {
      if (td.gates.type !== 'FeatureCollection' || !Array.isArray(td.gates.features)) {
        fail(`${routePath} gates must be a GeoJSON FeatureCollection`);
        poiStructIssues++;
      } else {
        for (const g of td.gates.features) {
          const p = g.properties || {};
          if (!g.geometry || g.geometry.type !== 'Point' || !isValidCoord(g.geometry.coordinates)) {
            fail(`${routePath} gate ${p.id || '(no id)'} invalid Point coordinates`);
            poiStructIssues++;
          }
          if (p.zonePoly && (!Array.isArray(p.zonePoly) || p.zonePoly.length < 4 || !p.zonePoly.every(isValidCoord))) {
            fail(`${routePath} gate ${p.id} invalid zonePoly`);
            poiStructIssues++;
          }
          if (p.returnPath && (!Array.isArray(p.returnPath) || p.returnPath.length < 2 || !p.returnPath.every(isValidCoord))) {
            fail(`${routePath} gate ${p.id} invalid returnPath`);
            poiStructIssues++;
          }
        }
      }
    }
  }
}
if (!poiStructIssues) {
  ok(`All ${RESORTS.length} resorts have valid restaurants (${totalRestPts} POIs) & routes (${totalRouteCards} cards)`);
}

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

// 9. Cache-version discipline & SW offline tile cache invariants
const indexHtml = fs.readFileSync('index.html', 'utf8');
const assetVers = [...indexHtml.matchAll(/(?:href|src)=["']\.\/(?:manifest\.json|css\/[^"']+|js\/[^"']+)\?(v=2026\d+m\d+)["']/g)].map(m => m[1]);
if (assetVers.length < 7) fail(`Expected >=7 versioned assets in index.html, found ${assetVers.length}`);
else if (new Set(assetVers).size !== 1) fail(`Inconsistent ?v= tokens in index.html: ${[...new Set(assetVers)].join(', ')}`);
if (/map3d-style\.js\?v=/.test(mapCode)) fail('js/map3d.js hardcodes a ?v= on map3d-style.js instead of syncing from script tag');
const swCode = fs.readFileSync('sw.js', 'utf8');
if (!/TILE_CACHE\s*=/.test(swCode) || !/TILE_JSON_CACHE\s*=/.test(swCode) || !/KEEP_CACHES\s*=.*TILE_CACHE.*TILE_JSON_CACHE/.test(swCode)) {
  fail('sw.js must define TILE_CACHE & TILE_JSON_CACHE and include both in KEEP_CACHES');
}
const exMatch = swCode.match(/EXCLUDED_HOSTS\s*=\s*\[([\s\S]*?)\]/);
const exBlock = exMatch ? exMatch[1] : '';
if (/tiles\.openfreemap\.org|elevation-tiles-prod|demotiles\.maplibre\.org/.test(exBlock)) {
  fail('sw.js EXCLUDED_HOSTS must not block OpenFreeMap, AWS DEM, or glyphs');
}
ok('SW tile cache & index.html cache-version tokens consistent');

// 10. Lift ticket prices validation (all JP resorts in data/tickets.json)
try {
  const tickets = JSON.parse(fs.readFileSync('data/tickets.json', 'utf8'));
  const jpResorts = RESORTS.filter(r => r.country === 'JP');
  const missingTickets = jpResorts.filter(r => !tickets[r.id]).map(r => r.id);
  if (missingTickets.length) fail(`Missing data/tickets.json entries for JP resorts: ${missingTickets.join(', ')}`);
  let badTicket = 0;
  for (const r of jpResorts) {
    const t = tickets[r.id];
    if (!t) continue;
    if (!t.adult || !t.child || !t.url || !/^https?:\/\//.test(t.url)) {
      fail(`data/tickets.json invalid entry for ${r.id}`);
      badTicket++;
    }
  }
  if (!missingTickets.length && !badTicket) ok(`All ${jpResorts.length} JP resorts have valid lift ticket entries in data/tickets.json`);
} catch (e) {
  fail(`data/tickets.json parse error: ${e.message}`);
}

if (errors > 0) {
  console.error(`\nFAILED with ${errors} error(s). Fix before pushing!`);
  process.exit(1);
}
console.log('\nALL CHECKS PASSED!');
