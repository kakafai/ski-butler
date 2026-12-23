    let pisteMode = '3d';
    let pisteMapReady = false;
    const pisteGeoCache = {};
    const restaurantGeoCache = {};
    let activeMapPopup = null;

    function setTapHighlight(feat) {
      if (!pisteMapInstance || !pisteMapReady) return;
      const src = pisteMapInstance.getSource('ski-tap-highlight');
      if (!src) return;
      const list = !feat ? [] : (Array.isArray(feat) ? feat : [feat]).filter(Boolean);
      src.setData({ type: 'FeatureCollection', features: list });
    }

    function closeMapPopup() {
      if (activeMapPopup) { activeMapPopup.remove(); activeMapPopup = null; }
      const card = document.getElementById('mapInfoCard');
      if (card) { card.style.display = 'none'; card.innerHTML = ''; }
      setSteepPin(null);
      setTapHighlight(null);
    }

    function openMapPopup(lngLat, html) {
      if (activeMapPopup) { activeMapPopup.remove(); activeMapPopup = null; }
      const card = document.getElementById('mapInfoCard');
      if (!card) return;
      card.innerHTML = html;
      card.style.display = 'block';
    }

    function focusSteepPoint(lon, lat) {
      if (!pisteMapInstance || !pisteMapReady) return;
      pisteMapInstance.easeTo({ center: [lon, lat], zoom: Math.max(14.8, pisteMapInstance.getZoom()), duration: 520 });
    }

    function setPisteMode(mode) {
      const r = getResort();
      if (mode === 'official' && !OFFICIAL_TRAIL_MAPS[r.id]) mode = '3d';
      pisteMode = mode;
      document.getElementById('pmBtn3d').classList.toggle('active', mode === '3d');
      document.getElementById('pmBtn2d').classList.toggle('active', mode === '2d');
      document.getElementById('pmBtnOfficial').classList.toggle('active', mode === 'official');

      const mapEl = document.getElementById('pisteMap');
      const offEl = document.getElementById('officialMapWrap');
      const resetBtn = document.getElementById('pmResetBtn');

      if (mode === 'official') {
        mapEl.style.display = 'none';
        offEl.style.display = 'block';
        resetBtn.style.display = 'none';
        syncClearBtn();
        const info = OFFICIAL_TRAIL_MAPS[r.id];
        const imgEl = document.getElementById('officialMapImg');
        const linkEl = document.getElementById('officialMapLink');
        const openEl = document.getElementById('officialMapOpen');
        let pdfBox = document.getElementById('officialMapBox');
        const targetUrl = info.img || info.url;
        const localMapUrl = `./data/maps/${r.id}.jpg`;
        const showFallbackBtn = () => {
          imgEl.style.display = 'none';
          if (!pdfBox) { pdfBox = document.createElement('div'); pdfBox.id = 'officialMapBox'; pdfBox.style.cssText = 'padding:28px 16px;text-align:center;background:#141d1b;'; linkEl.parentNode.insertBefore(pdfBox, linkEl.nextSibling); }
          pdfBox.style.display = 'block';
          pdfBox.innerHTML = `<a href="${targetUrl}" target="_blank" rel="noopener" style="display:inline-block;background:var(--emerald);color:#08201b;font-weight:800;font-size:13.5px;padding:11px 20px;border-radius:999px;text-decoration:none;">${state.lang === 'en' ? 'Open Official Map ↗' : '開啟官方全山雪道圖 ↗'}</a>`;
        };
        if (pdfBox) pdfBox.style.display = 'none';
        imgEl.style.display = 'block';
        imgEl.onload = () => {
          if (imgEl.dataset.fb === '0') {
            linkEl.href = localMapUrl;
            openEl.href = localMapUrl;
          }
        };
        imgEl.onerror = () => {
          if (info.img && imgEl.dataset.fb !== '1') { imgEl.dataset.fb = '1'; imgEl.src = info.img; }
          else showFallbackBtn();
        };
        imgEl.dataset.fb = '0';
        imgEl.src = localMapUrl;
        linkEl.href = targetUrl;
        openEl.href = targetUrl;
        document.getElementById('officialMapCap').textContent = state.lang === 'en' ? info.capEn : info.capZh;
      } else {
        const wasMapVisible = mapEl.style.display !== 'none';
        mapEl.style.display = 'block';
        offEl.style.display = 'none';
        resetBtn.style.display = 'inline-block';
        syncClearBtn();
        if (pisteMapInstance && pisteMapReady) {
          pisteMapInstance.resize();
          if (wasMapVisible) {
            pisteMapInstance.easeTo({ pitch: mode === '3d' ? 44 : 0, duration: 420 });
          } else {
            fitResortBounds(pisteGeoCache[r.id], true);
          }
        }
      }
    }

    function calcUphillBearing(r, bundle) {
      if (r && r.id in OFFICIAL_MAP_BEARINGS) return OFFICIAL_MAP_BEARINGS[r.id];
      // Compute true uphill camera bearing from actual lift vectors (bottom station -> top station)
      const lifts = bundle && bundle.lifts && bundle.lifts.features;
      if (lifts && lifts.length) {
        let sx = 0, sy = 0;
        const cosLat = Math.cos(r.lat * Math.PI / 180);
        lifts.forEach(f => {
          const c = f.geometry && f.geometry.coordinates;
          if (!c || c.length < 2) return;
          if (Math.abs(c[0][0] - r.lon) > 0.045 || Math.abs(c[0][1] - r.lat) > 0.035) return;
          const dx = (c[c.length - 1][0] - c[0][0]) * cosLat;
          const dy = c[c.length - 1][1] - c[0][1];
          if (Math.hypot(dx, dy) > 1e-5) { sx += dx; sy += dy; }
        });
        if (Math.hypot(sx, sy) > 1e-5) {
          return ((Math.atan2(sx, sy) * 180 / Math.PI) + 360) % 360;
        }
      }
      if (r.baseLat == null || r.baseLon == null) return 0;
      const dLon = (r.lon - r.baseLon) * Math.PI / 180;
      const lat1 = r.baseLat * Math.PI / 180;
      const lat2 = r.lat * Math.PI / 180;
      if (Math.abs(r.lon - r.baseLon) < 0.002 && Math.abs(r.lat - r.baseLat) < 0.002) return 0;
      const y = Math.sin(dLon) * Math.cos(lat2);
      const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
      return ((Math.atan2(y, x) * 180 / Math.PI) + 360) % 360;
    }

    function getResortBoundsRect(r, bundle) {
      if (r.id === 'yokoteyama') return [[138.488, 36.663], [138.537, 36.688]];
      if (r.id === 'shiga') return [[138.481, 36.711], [138.537, 36.782]];
      if (r.id === 'goryu') return [[137.810, 36.658], [137.840, 36.670]];
      if (r.id === 'hakuba47') return [[137.812, 36.668], [137.830, 36.686]];
      if (r.id === 'cortina') return [[137.870, 36.773], [137.889, 36.787]];
      if (r.id === 'norikura') return [[137.857, 36.761], [137.883, 36.777]];
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      const collect = fc => {
        if (!fc || !fc.features) return;
        fc.features.forEach(f => {
          const coords = f.geometry && f.geometry.coordinates;
          if (!coords) return;
          const pts = f.geometry.type === 'Point' ? [coords] : coords;
          pts.forEach(pt => {
            if (!Array.isArray(pt) || pt.length < 2) return;
            const maxDLon = r.country === 'EU' ? 0.30 : 0.09;
            const maxDLat = r.country === 'EU' ? 0.25 : ((r.id === 'shiga' || r.id === 'yokoteyama') ? 0.13 : 0.07);
            if (Math.abs(pt[0] - r.lon) > maxDLon || Math.abs(pt[1] - r.lat) > maxDLat) return;
            if (pt[0] < minLon) minLon = pt[0];
            if (pt[0] > maxLon) maxLon = pt[0];
            if (pt[1] < minLat) minLat = pt[1];
            if (pt[1] > maxLat) maxLat = pt[1];
          });
        });
      };
      if (bundle) {
        collect(bundle.pistes);
        collect(bundle.lifts);
      }
      if (isFinite(minLon) && (maxLon - minLon > 0.002 || maxLat - minLat > 0.002)) {
        return [[minLon, minLat], [maxLon, maxLat]];
      }
      return null;
    }

    function fitResortBounds(bundle, animate = true) {
      if (!pisteMapInstance || !pisteMapReady) return;
      const r = getResort();
      const bearing = calcUphillBearing(r, bundle);
      const pitch = pisteMode === '3d' ? 44 : 0;
      pisteMapInstance.setMaxBounds(null);
      pisteMapInstance.setMinZoom(r.country === 'EU' ? 10.2 : ((r.id === 'shiga' || r.id === 'yokoteyama') ? 11.0 : 11.4));
      pisteMapInstance.setMaxZoom(16.2);

      const rect = getResortBoundsRect(r, bundle);
      if (rect) {
        const [[minLon, minLat], [maxLon, maxLat]] = rect;
        const padLon = r.country === 'EU' ? 0.09 : 0.035;
        const padLat = r.country === 'EU' ? 0.07 : 0.028;
        pisteMapInstance.setMaxBounds([[minLon - padLon, minLat - padLat], [maxLon + padLon, maxLat + padLat]]);
        const isPreset = ['yokoteyama', 'shiga', 'goryu', 'hakuba47', 'cortina', 'norikura'].includes(r.id);
        pisteMapInstance.fitBounds(rect, {
          padding: isPreset ? 36 : { top: 44, bottom: 40, left: 38, right: 38 },
          pitch,
          bearing,
          maxZoom: isPreset ? 16 : 14.3,
          duration: animate ? 550 : 0
        });
      } else {
        pisteMapInstance.easeTo({
          center: [r.lon, r.lat],
          zoom: 12.8,
          pitch,
          bearing,
          duration: animate ? 500 : 0
        });
      }
    }

    function resetPisteCamera() {
      clearRouteHighlight();
      const r = getResort();
      fitResortBounds(pisteGeoCache[r.id], true);
    }

    function syncOfficialMapBtn() {
      const r = getResort(), isEn = state.lang === 'en';
      const isSparseOsm = false;
      const hasOff = !!OFFICIAL_TRAIL_MAPS[r.id];
      const btn = document.getElementById('pmBtnOfficial');
      const b3d = document.getElementById('pmBtn3d');
      const b2d = document.getElementById('pmBtn2d');
      const rst = document.getElementById('pmResetBtn');
      const leg = document.getElementById('pisteLegend');
      const note = document.getElementById('pisteNote');
      const badge = document.getElementById('pisteBadge');
      const title = document.getElementById('pisteCardTitle');
      const liftCard = document.getElementById('liftStatusCard');
      if (btn) btn.style.display = hasOff ? 'inline-block' : 'none';
      if (b3d) b3d.style.display = 'inline-block';
      if (b2d) b2d.style.display = 'inline-block';
      if (leg) leg.style.display = 'flex';
      if (note) note.style.display = 'block';
      if (badge) badge.style.display = 'inline-block';
      if (liftCard) liftCard.style.display = 'block';
      if (title) title.textContent = I18N[state.lang].pisteCardTitle;
      if (isSparseOsm && hasOff && pisteMode === '3d') { setPisteMode('official'); return; }
      if (rst && pisteMode !== 'official') rst.style.display = 'inline-block';
      if (!hasOff && pisteMode === 'official') setPisteMode('3d');
      else if (hasOff && pisteMode === 'official') setPisteMode('official');
    }

    const sharedMapId = id => id === 'yokoteyama' ? 'shiga' : id === 'hakuba47' ? 'goryu' : id === 'norikura' ? 'cortina' : id;
    const pisteGeoInFlight = {};
    async function fetchResortSkiVectors(r) {
      if (pisteGeoCache[r.id]) return pisteGeoCache[r.id];
      if (pisteGeoInFlight[r.id]) return pisteGeoInFlight[r.id];
      const vecId = sharedMapId(r.id);
      const p = (async () => {
        try {
          const staticRes = await fetch(`./data/pistes/${vecId}.json?v=20261205z32`);
          if (staticRes.ok) {
            const bundle = await staticRes.json();
            if (bundle && bundle.pistes && bundle.lifts) {
              pisteGeoCache[r.id] = bundle;
              if (getResort().id === r.id && typeof renderLiftStatus === 'function' && liftDataCache) renderLiftStatus();
              return bundle;
            }
          }
        } catch {}
        return null;
      })();
      pisteGeoInFlight[r.id] = p;
      const staticBundle = await p;
      delete pisteGeoInFlight[r.id];
      if (staticBundle) return staticBundle;
      const dLat = 0.042, dLon = 0.056;
      const bbox = `${(r.lat - dLat).toFixed(4)},${(r.lon - dLon).toFixed(4)},${(r.lat + dLat).toFixed(4)},${(r.lon + dLon).toFixed(4)}`;
      const query = `[out:json][timeout:18];(way["piste:type"="downhill"](${bbox});way["aerialway"~"^(gondola|cable_car|chair_lift|mixed_lift|drag_lift|t-bar|j-bar|platter)$"](${bbox}););out body;>;out skel qt;`;
      const endpoints = [
        'https://overpass-api.de/api/interpreter',
        'https://overpass.kumi.systems/api/interpreter'
      ];
      let data = null;
      for (const ep of endpoints) {
        try {
          const res = await fetch(ep, {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: 'data=' + encodeURIComponent(query)
          });
          if (res.ok) { data = await res.json(); break; }
        } catch {}
      }
      if (!data || !data.elements) return null;

      const nodes = {};
      data.elements.forEach(el => {
        if (el.type === 'node') nodes[el.id] = [el.lon, el.lat];
      });

      const pistes = [];
      const lifts = [];
      const stations = [];

      data.elements.forEach(el => {
        if (el.type !== 'way' || !el.nodes || el.nodes.length < 2) return;
        const tags = el.tags || {};
        if (tags.area === 'yes') return;
        const coords = el.nodes.map(nid => nodes[nid]).filter(Boolean);
        if (coords.length < 2) return;

        if (tags.aerialway) {
          const name = tags['name:en'] || tags.name || tags.ref || tags.aerialway;
          const isGondola = ['gondola', 'cable_car', 'mixed_lift'].includes(tags.aerialway);
          const liveSt = matchLiveLiftStatus(name);
          lifts.push({
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: coords },
            properties: {
              name,
              kind: isGondola ? 'gondola' : 'chair',
              aerialway: tags.aerialway,
              liveStatus: liveSt
            }
          });
          stations.push(
            { type: 'Feature', geometry: { type: 'Point', coordinates: coords[0] }, properties: { name, kind: isGondola ? 'gondola' : 'chair', liveStatus: liveSt } },
            { type: 'Feature', geometry: { type: 'Point', coordinates: coords[coords.length - 1] }, properties: { name, kind: isGondola ? 'gondola' : 'chair', liveStatus: liveSt } }
          );
        } else if (tags['piste:type'] === 'downhill') {
          if (el.nodes[0] === el.nodes[el.nodes.length - 1] && coords.length > 4) return;
          const rawDiff = (tags['piste:difficulty'] || 'easy').toLowerCase();
          let level = 'green';
          if (rawDiff === 'intermediate') level = 'red';
          else if (['expert', 'extreme'].includes(rawDiff)) level = 'double_black';
          else if (rawDiff === 'advanced') level = 'black';
          else if (rawDiff === 'freeride') level = 'orange';
          pistes.push({
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: coords },
            properties: {
              name: tags['name:en'] || tags.name || tags['piste:name'] || '',
              level,
              rawDiff
            }
          });
        }
      });

      const bundle = {
        pistes: { type: 'FeatureCollection', features: pistes },
        lifts: { type: 'FeatureCollection', features: lifts },
        stations: { type: 'FeatureCollection', features: stations }
      };
      pisteGeoCache[r.id] = bundle;
      return bundle;
    }

    function buildResortTreesAndBounds(r, bundle) {
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      const segs = [];
      const collectLines = (fc, padM) => {
        if (!fc || !fc.features) return;
        fc.features.forEach(f => {
          const cs = f.geometry && f.geometry.coordinates;
          if (!cs || cs.length < 2) return;
          for (let i = 0; i < cs.length; i++) {
            const pt = cs[i];
            const maxDLat = (r.country === 'EU') ? 0.25 : ((r.id === 'shiga' || r.id === 'yokoteyama') ? 0.13 : 0.06);
            const maxDLon = (r.country === 'EU') ? 0.30 : 0.08;
            if (Math.abs(pt[0] - r.lon) > maxDLon || Math.abs(pt[1] - r.lat) > maxDLat) continue;
            if (pt[0] < minLon) minLon = pt[0]; if (pt[0] > maxLon) maxLon = pt[0];
            if (pt[1] < minLat) minLat = pt[1]; if (pt[1] > maxLat) maxLat = pt[1];
            if (i > 0) segs.push([cs[i - 1][0], cs[i - 1][1], pt[0], pt[1], padM]);
          }
        });
      };
      collectLines(bundle.pistes, 0.00026);
      collectLines(bundle.lifts, 0.00020);
      if (!isFinite(minLon)) return { areaPoly: null, maskPoly: null, trees: { type: 'FeatureCollection', features: [] } };

      const hullPts = [];
      for (let s = 0; s < segs.length; s++) {
        hullPts.push([segs[s][0], segs[s][1]], [segs[s][2], segs[s][3]]);
      }
      const computeConvexHull = pts => {
        if (pts.length < 3) return null;
        const p = pts.slice().sort((a, b) => a[0] !== b[0] ? a[0] - b[0] : a[1] - b[1]);
        const cross = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
        const lower = [];
        for (let i = 0; i < p.length; i++) {
          while (lower.length >= 2 && cross(lower[lower.length - 2], lower[lower.length - 1], p[i]) <= 0) lower.pop();
          lower.push(p[i]);
        }
        const upper = [];
        for (let i = p.length - 1; i >= 0; i--) {
          while (upper.length >= 2 && cross(upper[upper.length - 2], upper[upper.length - 1], p[i]) <= 0) upper.pop();
          upper.push(p[i]);
        }
        upper.pop(); lower.pop();
        return lower.concat(upper);
      };
      const makePaddedRing = (pts, padDeg) => {
        const rh = computeConvexHull(pts);
        if (!rh || rh.length < 3) return null;
        const cx = rh.reduce((a, b) => a + b[0], 0) / rh.length;
        const cy = rh.reduce((a, b) => a + b[1], 0) / rh.length;
        const cosL = Math.cos(r.lat * Math.PI / 180);
        const ring = rh.map(pt => {
          const dx = (pt[0] - cx) * cosL, dy = pt[1] - cy;
          const len = Math.max(1e-5, Math.hypot(dx, dy));
          return [pt[0] + (dx / len) * (padDeg / cosL), pt[1] + (dy / len) * padDeg];
        });
        ring.push(ring[0]);
        return ring;
      };
      let hullRings = [], buildingHulls = [];
      if (r.id === 'shiga' || r.id === 'yokoteyama') {
        const northPts = hullPts.filter(p => p[1] >= 36.700);
        const southPts = hullPts.filter(p => p[1] < 36.700);
        const nRing = makePaddedRing(northPts, 0.0022), sRing = makePaddedRing(southPts, 0.0022);
        const nBld = makePaddedRing(northPts, 0.0014), sBld = makePaddedRing(southPts, 0.0014);
        if (nRing) hullRings.push(nRing);
        if (sRing) hullRings.push(sRing);
        if (nBld) buildingHulls.push(nBld);
        if (sBld) buildingHulls.push(sBld);
      } else if (r.id === 'goryu' || r.id === 'hakuba47') {
        const is47 = p => p[1] >= 36.6698 || (p[0] < 137.818 && p[1] >= 36.6648);
        const groups = [hullPts.filter(p => !is47(p)), hullPts.filter(is47)];
        groups.forEach(gp => {
          const r1 = makePaddedRing(gp, 0.0014), b1 = makePaddedRing(gp, 0.0012);
          if (r1) hullRings.push(r1);
          if (b1) buildingHulls.push(b1);
        });
      } else if (r.id === 'cortina' || r.id === 'norikura') {
        const isCortina = p => p[1] >= 36.7795 - (p[0] - 137.870) * 0.52;
        const groups = [hullPts.filter(isCortina), hullPts.filter(p => !isCortina(p))];
        groups.forEach(gp => {
          const r1 = makePaddedRing(gp, 0.0014), b1 = makePaddedRing(gp, 0.0012);
          if (r1) hullRings.push(r1);
          if (b1) buildingHulls.push(b1);
        });
      } else if (r.id === 'chamonix') {
        const groups = [
          hullPts.filter(p => p[0] < 6.820),
          hullPts.filter(p => p[0] >= 6.820 && p[0] < 6.910),
          hullPts.filter(p => p[0] >= 6.910 && p[1] < 45.986),
          hullPts.filter(p => p[0] >= 6.910 && p[1] >= 45.986)
        ];
        groups.forEach(gp => {
          const r1 = makePaddedRing(gp, 0.0022), b1 = makePaddedRing(gp, 0.0014);
          if (r1) hullRings.push(r1);
          if (b1) buildingHulls.push(b1);
        });
      } else if (r.id === 'megeve') {
        const isJaillet = p => p[0] < 6.632 && (p[1] - 45.856) > (p[0] - 6.614) * 1.15;
        const groups = [hullPts.filter(isJaillet), hullPts.filter(p => !isJaillet(p))];
        groups.forEach(gp => {
          const r1 = makePaddedRing(gp, 0.0022), b1 = makePaddedRing(gp, 0.0014);
          if (r1) hullRings.push(r1);
          if (b1) buildingHulls.push(b1);
        });
      } else if (r.id === 'kitzbuehel') {
        const isHorn = p => p[0] > 12.392 && p[1] > 47.446;
        const groups = [hullPts.filter(isHorn), hullPts.filter(p => !isHorn(p))];
        groups.forEach(gp => {
          const r1 = makePaddedRing(gp, 0.0022), b1 = makePaddedRing(gp, 0.0014);
          if (r1) hullRings.push(r1);
          if (b1) buildingHulls.push(b1);
        });
      } else {
        const h1 = makePaddedRing(hullPts, 0.0022), b1 = makePaddedRing(hullPts, 0.0014);
        if (h1) hullRings.push(h1);
        if (b1) buildingHulls.push(b1);
      }
      if (!hullRings.length) {
        const bPadLon = 0.0032, bPadLat = 0.0026;
        const fb = [
          [minLon - bPadLon, minLat - bPadLat],
          [maxLon + bPadLon, minLat - bPadLat],
          [maxLon + bPadLon, maxLat + bPadLat],
          [minLon - bPadLon, maxLat + bPadLat],
          [minLon - bPadLon, minLat - bPadLat]
        ];
        hullRings = [fb];
        buildingHulls = [fb];
      }
      const hullRing = hullRings[0];
      const buildingHull = buildingHulls;
      const areaPoly = hullRings.length > 1
        ? { type: 'MultiPolygon', coordinates: hullRings.map(rg => [rg]) }
        : { type: 'Polygon', coordinates: [hullRings[0]] };
      const outerWorld = [[-180, -85], [180, -85], [180, 85], [-180, 85], [-180, -85]];
      const maskPoly = { type: 'Polygon', coordinates: [outerWorld, ...hullRings.map(rg => rg.slice().reverse())] };
      return { areaPoly, maskPoly, hullRing, buildingHull };
    }

    let currentResortHull = null;
    let bldSyncTimer = null;
    let lastBuildingSig = '';
    function ptInRing(lon, lat, ring) {
      let inside = false;
      for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
        const xi = ring[i][0], yi = ring[i][1];
        const xj = ring[j][0], yj = ring[j][1];
        if (((yi > lat) !== (yj > lat)) && (lon < (xj - xi) * (lat - yi) / (yj - yi + 1e-12) + xi)) inside = !inside;
      }
      return inside;
    }
    function syncResortBuildings() {
      if (!pisteMapInstance || !pisteMapReady || !currentResortHull) return;
      if (pisteMapInstance.getZoom() < 12.8) return;
      const src = pisteMapInstance.getSource('ski-buildings');
      if (!src) return;
      const bRings = Array.isArray(currentResortHull[0]) && Array.isArray(currentResortHull[0][0]) ? currentResortHull : [currentResortHull];
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      for (let rIdx = 0; rIdx < bRings.length; rIdx++) {
        const rg = bRings[rIdx];
        for (let i = 0; i < rg.length; i++) {
          const c = rg[i];
          if (c[0] < minLon) minLon = c[0]; if (c[0] > maxLon) maxLon = c[0];
          if (c[1] < minLat) minLat = c[1]; if (c[1] > maxLat) maxLat = c[1];
        }
      }
      let raw = [];
      try { raw = pisteMapInstance.querySourceFeatures('openfreemap', { sourceLayer: 'building' }) || []; } catch (e) { return; }

      // Keep ONLY lift stations, restaurants, ticket lodges & ski-in/ski-out hotels — exclude residential houses
      const r = getResort();
      const bundle = pisteGeoCache[r.id];
      const cosL = Math.cos(((r && r.lat) || 40) * Math.PI / 180);
      const tightAnchors = []; // lift stations, restaurants, ticket offices
      if (bundle) {
        ((bundle.stations && bundle.stations.features) || []).forEach(st => {
          const c = st.geometry && st.geometry.coordinates;
          if (c && c.length >= 2) tightAnchors.push(c);
        });
        ((bundle.lifts && bundle.lifts.features) || []).forEach(lf => {
          const cs = lf.geometry && lf.geometry.coordinates;
          if (cs && cs.length >= 2) { tightAnchors.push(cs[0], cs[cs.length - 1]); }
        });
      }
      const restFc = restaurantGeoCache[r.id];
      if (restFc && restFc.features) {
        restFc.features.forEach(rf => {
          const c = rf.geometry && rf.geometry.coordinates;
          if (c && c.length >= 2) tightAnchors.push(c);
        });
      }
      ((r && NZ_CARPARKS[r.id]) || []).forEach(cp => {
        if (cp.kind === 'info' && cp.coords) tightAnchors.push(cp.coords);
      });

      const directD2 = 0.00032 * 0.00032; // ~35m: exact lift station / mountain hut / restaurant
      const lodgeD2 = 0.00080 * 0.00080;  // ~90m: base lodge / mid hotel (>=400m2 or >=14m tall)
      const hotelD2 = 0.00320 * 0.00320;  // ~350m: flagship ski resort hotel / tower (e.g. Westin Rusutsu, Tomamu Tower)
      const ringAreaM2 = rg => {
        let a = 0;
        const mLon = 111320 * cosL, mLat = 111320;
        for (let k = 0; k < rg.length - 1; k++) {
          a += (rg[k][0] * mLon) * (rg[k + 1][1] * mLat) - (rg[k + 1][0] * mLon) * (rg[k][1] * mLat);
        }
        return Math.abs(a) * 0.5;
      };

      const seen = new Set();
      const kept = [];
      for (let i = 0; i < raw.length; i++) {
        const f = raw[i];
        if (!f || !f.geometry || (f.properties && f.properties.hide_3d === true)) continue;
        const g = f.geometry;
        const polys = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
        const rHeight = (f.properties && f.properties.render_height) || 8;
        const rMinHeight = (f.properties && f.properties.render_min_height) || 0;
        for (let pIdx = 0; pIdx < polys.length; pIdx++) {
          const polyCoords = polys[pIdx];
          const ring = polyCoords && polyCoords[0];
          if (!ring || ring.length < 3) continue;
          let sx = 0, sy = 0;
          const n = ring.length - 1 || 1;
          for (let k = 0; k < n; k++) { sx += ring[k][0]; sy += ring[k][1]; }
          const cx = sx / n, cy = sy / n;
          if (cx < minLon || cx > maxLon || cy < minLat || cy > maxLat) continue;
          if (!bRings.some(rg => ptInRing(cx, cy, rg))) continue;
          if (tightAnchors.length) {
            let bestD2 = Infinity;
            for (let a = 0; a < tightAnchors.length; a++) {
              const dx = (cx - tightAnchors[a][0]) * cosL, dy = cy - tightAnchors[a][1];
              const d2 = dx * dx + dy * dy;
              if (d2 < bestD2) bestD2 = d2;
            }
            if (bestD2 > hotelD2) continue;
            const area = ringAreaM2(ring);
            if (bestD2 > lodgeD2) {
              if (area < 1200 && rHeight < 18) continue; // 90-350m: flagship ski resort hotels/towers only
            } else if (bestD2 > directD2) {
              if (area < 400 && rHeight < 14) continue; // 35-90m: base lodges & ski-in hotels only
            }
          }
          const key = cx.toFixed(5) + ',' + cy.toFixed(5);
          if (seen.has(key)) continue;
          seen.add(key);
          kept.push({
            type: 'Feature',
            geometry: { type: 'Polygon', coordinates: polyCoords },
            properties: {
              render_height: rHeight,
              render_min_height: rMinHeight
            }
          });
        }
      }
      const sig = `${r.id}:${kept.length}:${kept.slice(0, 6).map(f => { const p = f.geometry.coordinates[0][0]; return p[0].toFixed(4) + ',' + p[1].toFixed(4); }).join('|')}`;
      if (sig === lastBuildingSig) return;
      lastBuildingSig = sig;
      src.setData({ type: 'FeatureCollection', features: kept });
    }
    function scheduleBuildingSync(delayMs = 100) {
      clearTimeout(bldSyncTimer);
      bldSyncTimer = setTimeout(syncResortBuildings, delayMs);
    }

    function applyPisteGeoData(bundle) {
      if (!pisteMapInstance || !pisteMapReady || !bundle) return;
      const r = getResort();
      const hasArrows = 1;
      bundle.pistes.features.forEach(f => {
        const lbl = formatMapLabel(f.properties.name, r.country).replace(/\/.*$/, '').trim();
        f.properties.label = lbl;
        const cm = r.country === 'CN' && lbl.match(/^([A-Z]\d+|\d+[A-Z])\s+/i);
        f.properties.shortLabel = cm ? cm[1].toUpperCase() : lbl;
        f.properties.showArrow = hasArrows;
      });
      bundle.lifts.features.forEach(f => {
        f.properties.liveStatus = matchLiveLiftStatus(f.properties.name, f.properties.kind);
        f.properties.label = formatMapLabel(f.properties.name, r.country);
        f.properties.showArrow = (hasArrows && f.properties.kind !== 'carpet') ? 1 : 0;
      });
      bundle.stations.features.forEach(f => { f.properties.liveStatus = matchLiveLiftStatus(f.properties.name); });

      pisteMapInstance.getSource('ski-pistes').setData(bundle.pistes);
      pisteMapInstance.getSource('ski-lifts').setData(bundle.lifts);
      pisteMapInstance.getSource('ski-stations').setData(bundle.stations);
      if (pisteMapInstance.getSource('ski-sectors')) {
        const secs = RESORT_SECTORS[sharedMapId(r.id)] || [];
        const isEn = state.lang === 'en';
        pisteMapInstance.getSource('ski-sectors').setData({
          type: 'FeatureCollection',
          features: secs.map(s => ({
            type: 'Feature',
            geometry: { type: 'Point', coordinates: s.coords },
            properties: { label: isEn ? s.en : s.zh }
          }))
        });
      }
      if (pisteMapInstance.getSource('ski-shuttles')) {
        const shs = RESORT_SHUTTLES[sharedMapId(r.id)] || [];
        const isEn = state.lang === 'en';
        pisteMapInstance.getSource('ski-shuttles').setData({
          type: 'FeatureCollection',
          features: shs.map(sh => ({
            type: 'Feature',
            geometry: { type: 'LineString', coordinates: sh.coords },
            properties: { label: isEn ? sh.en : sh.zh }
          }))
        });
      }
      if (pisteMapInstance.getSource('ski-borders')) {
        pisteMapInstance.getSource('ski-borders').setData(bundle.borders || { type: 'FeatureCollection', features: [] });
      }

      const { areaPoly, maskPoly, hullRing, buildingHull } = buildResortTreesAndBounds(r, bundle);
      currentResortHull = buildingHull || hullRing || null;
      if (pisteMapInstance.getSource('ski-resort-area')) {
        pisteMapInstance.getSource('ski-resort-area').setData(areaPoly ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: areaPoly, properties: {} }] } : { type: 'FeatureCollection', features: [] });
      }
      if (pisteMapInstance.getSource('ski-resort-mask')) {
        pisteMapInstance.getSource('ski-resort-mask').setData(maskPoly ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: maskPoly, properties: {} }] } : { type: 'FeatureCollection', features: [] });
      }
      lastBuildingSig = '';
      if (pisteMapInstance.getSource('ski-buildings')) {
        pisteMapInstance.getSource('ski-buildings').setData({ type: 'FeatureCollection', features: [] });
      }
      if (pisteMapInstance.getZoom() >= 12.8) scheduleBuildingSync(120);
      updateResortCarparks(r);

      const isEn = state.lang === 'en';
      const namedFeats = bundle.pistes.features.filter(f => f.properties.label);
      const uniqNamed = new Set(namedFeats.map(f => f.properties.label.toLowerCase())).size;
      const pCnt = (namedFeats.length >= bundle.pistes.features.length * 0.45 && uniqNamed >= 5) ? uniqNamed : bundle.pistes.features.length;
      const lCnt = (typeof getCountableGeoLifts === 'function') ? getCountableGeoLifts(r, bundle).length : bundle.lifts.features.length;
      document.getElementById('pisteBadge').textContent = isEn ? `${pCnt} Runs · ${lCnt} Lifts` : `${pCnt} 雪道 · ${lCnt} 纜車`;
    }

    let mapMetaPromise = null;
    function ensureMapMeta() {
      if (mapMetaPromise) return mapMetaPromise;
      mapMetaPromise = fetch('./data/map-meta.json?v=20261205m74')
        .then(res => res.ok ? res.json() : {})
        .catch(() => ({}))
        .then(d => {
          if (d.bearings) OFFICIAL_MAP_BEARINGS = d.bearings;
          if (d.sectors) RESORT_SECTORS = d.sectors;
          if (d.shuttles) RESORT_SHUTTLES = d.shuttles;
          if (d.carparks) NZ_CARPARKS = d.carparks;
          return d;
        });
      return mapMetaPromise;
    }

    let carparkPolyCache = null;
    let carparkPolyLoading = null;
    function ensureCarparkPolys() {
      if (carparkPolyCache) return Promise.resolve(carparkPolyCache);
      if (carparkPolyLoading) return carparkPolyLoading;
      carparkPolyLoading = fetch('./data/carparks.json?v=20261205z29')
        .then(res => res.ok ? res.json() : {})
        .catch(() => ({}))
        .then(d => { carparkPolyCache = d || {}; return carparkPolyCache; });
      return carparkPolyLoading;
    }

    window._activeCarparkFeatures = [];
    window._activeRestFeatures = [];

    function _findClearCoord(orig, occupied, minSepM, rLat) {
      const mLon = 111320 * Math.cos((rLat || 40) * Math.PI / 180);
      const mLat = 111320;
      const isClear = cand => occupied.every(o => Math.hypot((cand[0] - o[0]) * mLon, (cand[1] - o[1]) * mLat) >= minSepM);
      if (isClear(orig)) return orig;
      const angles = [0.785, -0.785, 2.356, -2.356, 0, 1.571, 3.142, -1.571];
      for (const rad of [46, 68, 92]) {
        for (const a of angles) {
          const cand = [orig[0] + Math.cos(a) * rad / mLon, orig[1] + Math.sin(a) * rad / mLat];
          if (isClear(cand)) return cand;
        }
      }
      return orig;
    }

    function _syncDeconflictedPois() {
      if (!pisteMapInstance || !pisteMapReady) return;
      const r = getResort();
      const bundle = pisteGeoCache[r.id];
      const occupied = [];
      if (bundle && bundle.stations && bundle.stations.features) {
        bundle.stations.features.forEach(sf => {
          if (sf.geometry && sf.geometry.coordinates) occupied.push(sf.geometry.coordinates);
        });
      }
      const cpFeats = (window._activeCarparkFeatures || []).map(cf => {
        const orig = cf._origCoords || cf.geometry.coordinates;
        cf._origCoords = orig;
        const kind = (cf.properties && cf.properties.kind) || 'parking';
        // Keep carparks (P) & summit ridge peaks at exact coords; only nudge crowded Ticket/Info (i) away from stations
        const placed = (kind === 'info') ? _findClearCoord(orig, occupied, 44, r.lat) : orig;
        occupied.push(placed);
        return { type: 'Feature', geometry: { type: 'Point', coordinates: placed }, properties: cf.properties };
      });
      if (pisteMapInstance.getSource('ski-carparks')) {
        pisteMapInstance.getSource('ski-carparks').setData({ type: 'FeatureCollection', features: cpFeats });
      }
      const restFeats = (window._activeRestFeatures || []).map(rf => {
        const orig = rf._origCoords || rf.geometry.coordinates;
        rf._origCoords = orig;
        const placed = _findClearCoord(orig, occupied, 46, r.lat);
        rf._displayCoords = placed;
        occupied.push(placed);
        return { type: 'Feature', geometry: { type: 'Point', coordinates: placed }, properties: rf.properties };
      });
      if (pisteMapInstance.getSource('ski-restaurants')) {
        pisteMapInstance.getSource('ski-restaurants').setData({ type: 'FeatureCollection', features: restFeats });
      }
    }

    function updateResortCarparks(r) {
      if (!pisteMapInstance || !pisteMapReady || !pisteMapInstance.getSource('ski-carparks')) return;
      let list = (r && NZ_CARPARKS[r.id]) || [];
      if (r && (r.id === 'goryu' || r.id === 'hakuba47')) list = [...(NZ_CARPARKS.goryu || []), ...(NZ_CARPARKS.hakuba47 || [])];
      else if (r && (r.id === 'cortina' || r.id === 'norikura')) list = [...(NZ_CARPARKS.cortina || []), ...(NZ_CARPARKS.norikura || [])];
      window._activeCarparkFeatures = list.map(cp => ({
        type: 'Feature',
        _origCoords: cp.coords,
        geometry: { type: 'Point', coordinates: cp.coords },
        properties: { kind: cp.kind || 'parking', nameZh: cp.nameZh, nameEn: cp.nameEn, noteZh: cp.noteZh, noteEn: cp.noteEn }
      }));
      _syncDeconflictedPois();
      if (pisteMapInstance.getSource('ski-carpark-pads')) {
        const applyPads = polyMap => {
          if (!pisteMapInstance || !pisteMapReady || getResort().id !== (r && r.id)) return;
          let realRings = (r && polyMap && polyMap[r.id]) || [];
          if (r && (r.id === 'goryu' || r.id === 'hakuba47')) realRings = [...((polyMap && polyMap.goryu) || []), ...((polyMap && polyMap.hakuba47) || [])];
          else if (r && (r.id === 'cortina' || r.id === 'norikura')) realRings = [...((polyMap && polyMap.cortina) || []), ...((polyMap && polyMap.norikura) || [])];
          const cosL = Math.cos(((r && r.lat) || -44.8) * Math.PI / 180);
          let pads;
          if (realRings.length) {
            pads = realRings.map(ring => ({ type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] }, properties: {} }));
            const centroids = realRings.map(rg => {
              const n = Math.max(1, rg.length - 1);
              let sx = 0, sy = 0;
              for (let k = 0; k < n; k++) { sx += rg[k][0]; sy += rg[k][1]; }
              return [sx / n, sy / n];
            });
            window._activeCarparkFeatures = list.map(cp => {
              let coords = cp.coords;
              if (cp.kind !== 'info' && cp.kind !== 'peak') {
                let bestC = null, bestD = 320;
                for (let cIdx = 0; cIdx < centroids.length; cIdx++) {
                  const d = Math.hypot((centroids[cIdx][0] - coords[0]) * 111320 * cosL, (centroids[cIdx][1] - coords[1]) * 111320);
                  if (d < bestD) { bestD = d; bestC = centroids[cIdx]; }
                }
                if (bestC) coords = bestC;
              }
              return {
                type: 'Feature',
                _origCoords: coords,
                geometry: { type: 'Point', coordinates: coords },
                properties: { kind: cp.kind || 'parking', nameZh: cp.nameZh, nameEn: cp.nameEn, noteZh: cp.noteZh, noteEn: cp.noteEn }
              };
            });
            _syncDeconflictedPois();
          } else {
            const hw = 0.00052 / cosL, hh = 0.00024;
            pads = list.filter(cp => cp.kind !== 'info' && cp.kind !== 'peak').map(cp => {
              const [cx, cy] = cp.coords;
              const ring = [[cx - hw, cy - hh], [cx + hw, cy - hh], [cx + hw, cy + hh], [cx - hw, cy + hh], [cx - hw, cy - hh]];
              return { type: 'Feature', geometry: { type: 'Polygon', coordinates: [ring] }, properties: { nameZh: cp.nameZh } };
            });
          }
          pisteMapInstance.getSource('ski-carpark-pads').setData({ type: 'FeatureCollection', features: pads });
        };
        if (carparkPolyCache) applyPads(carparkPolyCache);
        else ensureCarparkPolys().then(applyPads);
      }
    }

    const _vendorPromises = {};
    function loadVendorLib(key, cssUrl, jsUrl) {
      if (_vendorPromises[key]) return _vendorPromises[key];
      _vendorPromises[key] = new Promise((resolve, reject) => {
        if (cssUrl && !document.querySelector(`link[href="${cssUrl}"]`)) {
          const lk = document.createElement('link');
          lk.rel = 'stylesheet'; lk.href = cssUrl;
          document.head.appendChild(lk);
        }
        const sc = document.createElement('script');
        sc.src = jsUrl; sc.async = true;
        sc.onload = () => resolve();
        sc.onerror = err => { delete _vendorPromises[key]; reject(err); };
        document.head.appendChild(sc);
      });
      return _vendorPromises[key];
    }

    function initPisteMap(retryCount = 0) {
      syncOfficialMapBtn();
      const r = getResort();
      const errCard = document.getElementById('mapErrorCard');
      const styleVer = (() => {
        const s = document.querySelector('script[src*="js/map3d.js"]');
        const m = s && s.src && s.src.match(/\?(v=[^&]+)/);
        return m ? `?${m[1]}` : '';
      })();
      if (typeof maplibregl === 'undefined' || typeof buildPisteMapStyle === 'undefined' || (!pisteMapInstance && !pisteGeoCache[r.id] && !initPisteMap._vecTried)) {
        const showErr = () => {
          const isEn = state.lang === 'en';
          const badge = document.getElementById('pisteBadge');
          if (badge) badge.textContent = isEn ? 'Offline · 3D unavailable' : '離線未能載入 3D';
          if (errCard) {
            const hasOff = typeof OFFICIAL_TRAIL_MAPS !== 'undefined' && OFFICIAL_TRAIL_MAPS[r.id];
            const hint = !navigator.onLine
              ? (isEn
                ? `No signal & 3D engine wasn't cached yet.${hasOff ? ' Switch to "Official Map" above or check the Routes / Lifts tabs.' : ' Connect briefly once to cache 3D assets.'}`
                : `目前離線，手機未預先暫存 3D 引擎。${hasOff ? '可先切去上方「官方地圖」，或查閱路線／餐廳清單。' : '恢復連線後打開一次即可自動暫存。'}`)
              : (isEn ? 'Failed to load 3D map engine. Tap retry to reload.' : '暫時未能載入 3D 地圖引擎，請按重試。');
            errCard.style.display = 'block';
            errCard.innerHTML = `<div class="mic-head"><div class="mic-title"><span>⚠️ ${isEn ? '3D Map Unavailable' : '3D 地圖暫時未能開啟'}</span></div><button class="mic-close" onclick="this.closest('.map-info-card').style.display='none'">✕</button></div><div style="font-size:12px;color:var(--muted);margin-top:5px;line-height:1.45;">${hint}</div><button class="map-zoom-btn" style="margin-top:8px;" onclick="initPisteMap()">↻ ${isEn ? 'Retry' : '重試'}</button>`;
          }
        };
        if (retryCount >= 2) { showErr(); return; }
        Promise.all([
          typeof maplibregl === 'undefined'
            ? loadVendorLib('maplibre', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js')
            : Promise.resolve(),
          typeof buildPisteMapStyle === 'undefined'
            ? loadVendorLib('map3d-style', null, `./js/map3d-style.js${styleVer}`)
            : Promise.resolve(),
          ensureMapMeta(),
          (!pisteMapInstance && !pisteGeoCache[r.id])
            ? fetchResortSkiVectors(r).finally(() => { initPisteMap._vecTried = r.id; })
            : Promise.resolve()
        ]).then(() => {
          if (typeof maplibregl === 'undefined' || typeof buildPisteMapStyle === 'undefined') {
            showErr();
            return;
          }
          initPisteMap(retryCount + 1);
        }).catch(showErr);
        return;
      }
      if (errCard) { errCard.style.display = 'none'; errCard.innerHTML = ''; }
      initPisteMap._vecTried = null;
      if (!pisteMapInstance) {
        const demSource = {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          tileSize: 256,
          encoding: 'terrarium',
          maxzoom: 12
        };
        const preBundle = pisteGeoCache[r.id] || null;
        const initRect = getResortBoundsRect(r, preBundle);
        const isPreset = ['yokoteyama', 'shiga', 'goryu', 'hakuba47', 'cortina', 'norikura'].includes(r.id);
        const mapOpts = {
          container: 'pisteMap',
          center: [r.lon, r.lat],
          zoom: r.country === 'EU' ? 11.4 : 12.8,
          minZoom: r.country === 'EU' ? 10.2 : ((r.id === 'shiga' || r.id === 'yokoteyama') ? 11.0 : 11.4),
          maxZoom: 16.2,
          pitch: pisteMode === '3d' ? 44 : 0,
          bearing: pisteMode === '3d' ? calcUphillBearing(r, preBundle) : 0,
          maxPitch: 62,
          fadeDuration: 120,
          maxTileCacheSize: 96,
          attributionControl: false,
          style: buildPisteMapStyle(demSource)
        };
        if (initRect) {
          mapOpts.bounds = initRect;
          mapOpts.fitBoundsOptions = {
            padding: isPreset ? 36 : { top: 44, bottom: 40, left: 38, right: 38 },
            maxZoom: isPreset ? 16 : 14.3
          };
        }
        pisteMapInstance = new maplibregl.Map(mapOpts);

        pisteMapInstance.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

        pisteMapInstance.on('load', () => {
          registerPisteMapIcons(pisteMapInstance);
          pisteMapReady = true;
          pisteMapInstance.on('sourcedata', e => {
            if (e.sourceId === 'openfreemap' && e.isSourceLoaded && pisteMapInstance.getZoom() >= 12.8) scheduleBuildingSync(280);
          });
          pisteMapInstance.on('moveend', () => scheduleBuildingSync(140));
          pisteMapInstance.on('click', 'carpark-pins', e => {
            const f = e.features && e.features[0];
            if (!f) return;
            const p = f.properties || {}, isEn = state.lang === 'en';
            const nm = isEn ? (p.nameEn || p.nameZh) : (p.nameZh || p.nameEn);
            const note = isEn ? (p.noteEn || p.noteZh) : (p.noteZh || p.noteEn);
            setSteepPin(null); setTapHighlight(null);
            const ico = p.kind === 'info' ? 'ℹ️' : (p.kind === 'peak' ? '🏔️' : '🅿️');
            openMapPopup(f.geometry.coordinates, `<div class="mic-head"><div class="mic-title"><span>${ico} ${nm}</span></div><button class="mic-close" onclick="closeMapPopup()">✕</button></div><div class="ml-pop-sub" style="margin-top:5px;line-height:1.45;">${note}</div>${typeof gmapsLinkHtml === "function" ? gmapsLinkHtml(f.geometry.coordinates, p.nameEn || p.nameZh) : ""}`);
          });
          pisteMapInstance.on('mouseenter', 'carpark-pins', () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
          pisteMapInstance.on('mouseleave', 'carpark-pins', () => { pisteMapInstance.getCanvas().style.cursor = ''; });
          updatePisteMap();
        });

        const findClosestFeature = (features, targetName, lngLat) => {
          if (!features || !features.length) return null;
          const cands = targetName ? features.filter(ft => (ft.properties.name || '') === targetName) : features;
          const pool = cands.length ? cands : features;
          let best = pool[0], bestD = Infinity;
          pool.forEach(ft => {
            const cs = ft.geometry && ft.geometry.coordinates;
            if (!cs || !cs.length) return;
            for (let i = 0; i < cs.length; i += Math.max(1, Math.floor(cs.length / 12))) {
              const d = Math.hypot(cs[i][0] - lngLat.lng, cs[i][1] - lngLat.lat);
              if (d < bestD) { bestD = d; best = ft; }
            }
          });
          return best;
        };

        const sampleCoordsAlongLine = (coords, n = 22) => {
          if (!coords || coords.length < 2) return coords || [];
          const cum = [0];
          for (let i = 1; i < coords.length; i++) {
            cum.push(cum[i - 1] + calcLineKm([coords[i - 1], coords[i]]) * 1000);
          }
          const totalM = cum[cum.length - 1];
          if (totalM < 10) return [coords[0], coords[coords.length - 1]];
          const out = [];
          for (let k = 0; k <= n; k++) {
            const target = (totalM * k) / n;
            let idx = 0;
            while (idx < cum.length - 2 && cum[idx + 1] < target) idx++;
            const seg = Math.max(1e-6, cum[idx + 1] - cum[idx]);
            const t = Math.min(1, Math.max(0, (target - cum[idx]) / seg));
            out.push([
              coords[idx][0] + (coords[idx + 1][0] - coords[idx][0]) * t,
              coords[idx][1] + (coords[idx + 1][1] - coords[idx][1]) * t
            ]);
          }
          return out;
        };

        const analyzeRunTelemetry = (coords, levelColor) => {
          const distKm = calcLineKm(coords);
          const distM = distKm * 1000;
          const pts = sampleCoordsAlongLine(coords, 22);
          const elevs = pts.map(pt => {
            try { return pisteMapInstance.queryTerrainElevation(pt, { exaggerated: false }); } catch { return null; }
          });
          const valid = elevs.every(v => v != null && isFinite(v));
          if (!valid || distM < 25) return { distKm, valid: false };
          const orderedPts = elevs[0] >= elevs[elevs.length - 1] ? pts : [...pts].reverse();
          const orderedElevs = elevs[0] >= elevs[elevs.length - 1] ? elevs : [...elevs].reverse();
          const topM = Math.max(...orderedElevs);
          const botM = Math.min(...orderedElevs);
          const dropM = Math.max(0, topM - botM);
          const avgDeg = distM > 0 ? Math.atan(dropM / distM) * 180 / Math.PI : 0;
          let maxDeg = 0, steepIdx = 1, steepPt = orderedPts[Math.floor(orderedPts.length / 2)];
          const stepM = distM / (orderedElevs.length - 1);
          for (let i = 0; i < orderedElevs.length - 2; i++) {
            const dH = Math.abs(orderedElevs[i] - orderedElevs[i + 2]);
            const horiz = stepM * 2;
            if (horiz < 20) continue;
            const deg = Math.atan(dH / horiz) * 180 / Math.PI;
            if (deg > maxDeg && deg <= 55) {
              maxDeg = deg;
              steepIdx = i + 1;
              steepPt = orderedPts[i + 1];
            }
          }
          const W = 340, H = 56, pX = 8, pT = 10, pB = 14;
          const spanE = Math.max(10, topM - botM);
          const xy = orderedElevs.map((e, i) => {
            const x = pX + (i / (orderedElevs.length - 1)) * (W - pX * 2);
            const y = pT + ((topM - e) / spanE) * (H - pT - pB);
            return [x, y];
          });
          const lineStr = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
          const areaStr = `${xy[0][0].toFixed(1)},${H - pB} ${lineStr} ${xy[xy.length - 1][0].toFixed(1)},${H - pB}`;
          const [sx, sy] = xy[steepIdx] || xy[0];
          const svg = `<svg width="100%" viewBox="0 0 ${W} ${H}" style="display:block;margin-top:8px;background:rgba(255,255,255,0.03);border-radius:8px;"><polygon points="${areaStr}" fill="${levelColor}" fill-opacity="0.22"/><polyline points="${lineStr}" fill="none" stroke="${levelColor}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/><line x1="${sx.toFixed(1)}" y1="${pT}" x2="${sx.toFixed(1)}" y2="${H - pB}" stroke="rgba(248,113,113,0.45)" stroke-dasharray="2,2" stroke-width="1"/><circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="3.8" fill="#ef4444" stroke="#ffffff" stroke-width="1.4"/><text x="8" y="12" fill="#cbd5e1" font-size="9.5" font-weight="700">${Math.round(topM)}m</text><text x="${W - 8}" y="${H - 3}" text-anchor="end" fill="#94a3b8" font-size="9.5">${Math.round(botM)}m</text></svg>`;
          return { distKm, valid: true, topM, botM, dropM, avgDeg, maxDeg, steepPt, svg };
        };

        const showLiftTelemetryPopup = (f, lngLat) => {
          const isEn = state.lang === 'en';
          const r = getResort();
          const bundle = pisteGeoCache[r.id];
          const full = findClosestFeature(bundle && bundle.lifts && bundle.lifts.features, f.properties.name, lngLat) || f;
          const coords = full.geometry && full.geometry.coordinates;
          const lnm = full.properties.label || full.properties.name || f.properties.label || f.properties.name;
          const lKind = full.properties.kind || f.properties.kind;
          const isGond = lKind === 'gondola';
          const isCarpet = lKind === 'carpet';
          const distKm = coords && coords.length >= 2 ? calcLineKm(coords) : 0;
          let riseM = null;
          if (coords && coords.length >= 2) {
            try {
              const e1 = pisteMapInstance.queryTerrainElevation(coords[0], { exaggerated: false });
              const e2 = pisteMapInstance.queryTerrainElevation(coords[coords.length - 1], { exaggerated: false });
              if (e1 != null && e2 != null && isFinite(e1) && isFinite(e2)) riseM = Math.round(Math.abs(e2 - e1));
            } catch {}
          }
          const nmLow = (lnm || '').toLowerCase();
          const speed = isCarpet ? 0.8 : isGond ? 5.0 : /(express|quad|six|6|high|hood|swift|detach)/.test(nmLow) ? 4.5 : /(pair|triple|t-bar|drag|platter|single|romance)/.test(nmLow) ? 2.3 : 3.5;
          const rideMin = distKm > 0.05 ? Math.max(1, Math.round((distKm * 1000) / speed / 60)) : null;
          const st = full.properties.liveStatus || f.properties.liveStatus || 'unknown';
          const stMap = {
            open: { zh: '運行中', en: 'Open', bg: 'rgba(234,88,12,0.22)', col: '#fb923c' },
            standby: { zh: '待機/慢行', en: 'Standby', bg: 'rgba(21,128,61,0.25)', col: '#bef264' },
            closed: { zh: '停運', en: 'Closed', bg: 'rgba(148,163,184,0.2)', col: '#94a3b8' }
          };
          const stInfo = stMap[st];
          const pill = stInfo ? `<span style="font-size:10px;font-weight:700;padding:1px 6px;border-radius:999px;background:${stInfo.bg};color:${stInfo.col};">${isEn ? stInfo.en : stInfo.zh}</span>` : '';
          setSteepPin(null);
          setTapHighlight(full.geometry && full.geometry.type === 'LineString' ? full : null);
          openMapPopup(lngLat, `<div class="mic-head"><div class="mic-title">${liftTypeSvg(isCarpet ? 'carpet' : isGond)}<span>${lnm}</span>${pill}</div><button class="mic-close" onclick="closeMapPopup()">✕</button></div><div class="mic-stats cols-3"><div class="mic-stat"><div class="mic-stat-val">${distKm >= 0.05 ? distKm.toFixed(2) + ' km' : '--'}</div><div class="mic-stat-lbl">${isEn ? 'Length' : '長度'}</div></div><div class="mic-stat"><div class="mic-stat-val">${riseM != null && riseM >= 10 ? '+' + riseM + ' m' : '--'}</div><div class="mic-stat-lbl">${isEn ? 'Vertical' : '爬升'}</div></div><div class="mic-stat"><div class="mic-stat-val">${rideMin != null ? '~' + rideMin + (isEn ? ' min' : ' 分鐘') : '--'}</div><div class="mic-stat-lbl">${isEn ? 'Ride Time' : '估算車程'}</div></div></div>`);
        };

        pisteMapInstance.on('click', 'sector-labels', e => {
          const f = e.features && e.features[0];
          if (!f || !f.geometry || !f.geometry.coordinates) return;
          pisteMapInstance.easeTo({ center: f.geometry.coordinates, zoom: Math.max(pisteMapInstance.getZoom(), 14.0), duration: 550 });
        });
        pisteMapInstance.on('mouseenter', 'sector-labels', () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
        pisteMapInstance.on('mouseleave', 'sector-labels', () => { pisteMapInstance.getCanvas().style.cursor = ''; });

        pisteMapInstance.on('click', 'gate-pins', e => {
          const f = e.features && e.features[0];
          if (!f) return;
          showGatePopup(f.properties, f.geometry.coordinates);
        });
        pisteMapInstance.on('mouseenter', 'gate-pins', () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
        pisteMapInstance.on('mouseleave', 'gate-pins', () => { pisteMapInstance.getCanvas().style.cursor = ''; });

        ['restaurant-pins'].forEach(layerId => {
          pisteMapInstance.on('click', layerId, e => {
            const f = e.features && e.features[0];
            if (!f) return;
            showRestaurantPopup(f.properties, f.geometry.coordinates);
          });
          pisteMapInstance.on('mouseenter', layerId, () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
          pisteMapInstance.on('mouseleave', layerId, () => { pisteMapInstance.getCanvas().style.cursor = ''; });
        });

        ['lift-lines', 'lift-hit', 'lift-station-icons'].forEach(layerId => {
          pisteMapInstance.on('click', layerId, e => {
            if (pisteMapInstance.queryRenderedFeatures(e.point, { layers: ['gate-pins', 'restaurant-pins'] }).length) return;
            const f = e.features && e.features[0];
            if (!f) return;
            showLiftTelemetryPopup(f, e.lngLat);
          });
          pisteMapInstance.on('mouseenter', layerId, () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
          pisteMapInstance.on('mouseleave', layerId, () => { pisteMapInstance.getCanvas().style.cursor = ''; });
        });

        ['piste-lines', 'piste-hit'].forEach(pLayerId => {
        pisteMapInstance.on('click', pLayerId, e => {
          if (pisteMapInstance.queryRenderedFeatures(e.point, { layers: ['gate-pins', 'restaurant-pins', 'lift-lines', 'lift-hit', 'lift-station-icons'] }).length) return;
          const f = e.features && e.features[0];
          if (!f) return;
          const isEn = state.lang === 'en';
          const r = getResort();
          const bundle = pisteGeoCache[r.id];
          const allPistes = (bundle && bundle.pistes && bundle.pistes.features) || [];
          const full = findClosestFeature(allPistes, f.properties.name, e.lngLat) || f;
          const normCourseKey = s => {
            const raw = (s || '').replace(/^◆◆\s*/, '').trim();
            if (!raw) return '';
            const parts = raw.split(',').map(x => x.trim()).filter(Boolean);
            const enPart = parts.filter(x => /[A-Za-z]/.test(x) && !/[\u3040-\u30ff\u4e00-\u9fff]/.test(x)).pop();
            const base = (enPart || parts[parts.length - 1] || raw).toLowerCase()
              .replace(/\b(course|trail|run|slope|gelende|line)\b/g, '')
              .replace(/(コース|ゲレンデ)/g, '')
              .replace(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/g, '');
            if (!base || /^(renraku|ukairo|link|access|bypass|connection|skirun|連絡|連絡路|迂回|迂回路|雪道)$/.test(base)) return '';
            return base;
          };
          const targetKey = normCourseKey(full.properties && (full.properties.name || full.properties.label));
          // Collect all physically connected branches/segments of the same named course (<= 65m vertex proximity)
          const courseFeats = [full];
          if (targetKey && allPistes.length) {
            const sameName = allPistes.filter(pf => pf !== full && pf.geometry && pf.geometry.type === 'LineString' && normCourseKey(pf.properties && (pf.properties.name || pf.properties.label)) === targetKey);
            const segDistM = (a, b) => {
              const c1 = a.geometry.coordinates, c2 = b.geometry.coordinates;
              const latM = 111320, lonM = 111320 * Math.cos((c1[0][1] || r.lat) * Math.PI / 180);
              const step1 = Math.max(1, Math.floor(c1.length / 8));
              const step2 = Math.max(1, Math.floor(c2.length / 8));
              let best = Infinity;
              for (let i = 0; i < c1.length; i += step1) {
                for (let j = 0; j < c2.length; j += step2) {
                  const d = Math.hypot((c1[i][0] - c2[j][0]) * lonM, (c1[i][1] - c2[j][1]) * latM);
                  if (d < best) best = d;
                }
              }
              const dEnd = Math.hypot((c1[c1.length - 1][0] - c2[c2.length - 1][0]) * lonM, (c1[c1.length - 1][1] - c2[c2.length - 1][1]) * latM);
              return Math.min(best, dEnd);
            };
            const visited = new Set([full]);
            const queue = [full];
            while (queue.length) {
              const cur = queue.shift();
              for (const cand of sameName) {
                if (visited.has(cand)) continue;
                if (segDistM(cur, cand) <= 65) {
                  visited.add(cand);
                  courseFeats.push(cand);
                  queue.push(cand);
                }
              }
            }
          }
          // Chain connected segments strictly in forward flow direction (never reversing back up a sibling Y-fork!)
          const chainCoords = feats => {
            if (feats.length <= 1) return feats[0] && feats[0].geometry && feats[0].geometry.coordinates || [];
            const cosL = Math.cos((r.lat || 43) * Math.PI / 180);
            const dPt = (p1, p2) => Math.hypot((p1[0] - p2[0]) * 111320 * cosL, (p1[1] - p2[1]) * 111320);
            const joinDot = (a0, a1, b0, b1) => {
              const vx1 = (a1[0] - a0[0]) * cosL, vy1 = a1[1] - a0[1];
              const vx2 = (b1[0] - b0[0]) * cosL, vy2 = b1[1] - b0[1];
              const n1 = Math.hypot(vx1, vy1), n2 = Math.hypot(vx2, vy2);
              return (n1 > 1e-7 && n2 > 1e-7) ? (vx1 * vx2 + vy1 * vy2) / (n1 * n2) : 1;
            };
            let cur = feats[0].geometry.coordinates.slice();
            const rest = feats.slice(1).map(x => x.geometry.coordinates.slice()).filter(s => s.length >= 2);
            let changed = true;
            while (changed && rest.length && cur.length >= 2) {
              changed = false;
              let bestIdx = -1, bestMode = 0, bestD = 65;
              for (let i = 0; i < rest.length; i++) {
                const seg = rest[i];
                const d1 = dPt(cur[cur.length - 1], seg[0]);
                if (d1 < bestD && joinDot(cur[cur.length - 2], cur[cur.length - 1], seg[0], seg[1]) > -0.15) {
                  bestD = d1; bestIdx = i; bestMode = 1;
                }
                const d2 = dPt(cur[cur.length - 1], seg[seg.length - 1]);
                if (d2 < bestD && joinDot(cur[cur.length - 2], cur[cur.length - 1], seg[seg.length - 1], seg[seg.length - 2]) > -0.15) {
                  bestD = d2; bestIdx = i; bestMode = 2;
                }
                const d3 = dPt(cur[0], seg[seg.length - 1]);
                if (d3 < bestD && joinDot(seg[seg.length - 2], seg[seg.length - 1], cur[0], cur[1]) > -0.15) {
                  bestD = d3; bestIdx = i; bestMode = 3;
                }
                const d4 = dPt(cur[0], seg[0]);
                if (d4 < bestD && joinDot(seg[1], seg[0], cur[0], cur[1]) > -0.15) {
                  bestD = d4; bestIdx = i; bestMode = 4;
                }
              }
              if (bestIdx >= 0) {
                const seg = rest.splice(bestIdx, 1)[0];
                if (bestMode === 1) cur = cur.concat(seg.slice(1));
                else if (bestMode === 2) cur = cur.concat(seg.slice().reverse().slice(1));
                else if (bestMode === 3) cur = seg.concat(cur.slice(1));
                else cur = seg.slice().reverse().concat(cur.slice(1));
                changed = true;
              }
            }
            return cur;
          };
          const coords = chainCoords(courseFeats);
          const nm = (full.properties.label || full.properties.name || f.properties.label || f.properties.name || (isEn ? 'Ski Run' : '雪道')).replace(/^◆◆\s*/, '');
          const lv = full.properties.level || f.properties.level || 'green';
          const lvMap = {
            green: { dot: '🟢', zh: '初級', en: 'Beginner', col: '#22c55e' },
            red: { dot: '🔴', zh: '中級', en: 'Intermediate', col: '#ef4444' },
            black: { dot: '◆', zh: '高級（黑鑽）', en: 'Black Diamond', col: '#94a3b8' },
            double_black: { dot: '◆◆', zh: '專家（雙黑鑽）', en: 'Double Black', col: '#f43f5e' },
            orange: { dot: '🟠', zh: '野雪', en: 'Freeride', col: '#f97316' }
          };
          const li = lvMap[lv] || lvMap.green;
          const tel = coords && coords.length >= 2 ? analyzeRunTelemetry(coords, li.col) : { distKm: 0, valid: false };
          setTapHighlight(courseFeats.filter(cf => cf.geometry && cf.geometry.type === 'LineString'));
          const statsGrid = tel.valid
            ? `<div class="mic-stats"><div class="mic-stat"><div class="mic-stat-val">${tel.distKm.toFixed(2)} km</div><div class="mic-stat-lbl">${isEn ? 'Distance' : '長度'}</div></div><div class="mic-stat"><div class="mic-stat-val">${Math.round(tel.dropM)} m</div><div class="mic-stat-lbl">${isEn ? 'Vertical' : '落差'}</div></div><div class="mic-stat"><div class="mic-stat-val">${Math.round(tel.avgDeg)}°</div><div class="mic-stat-lbl">${isEn ? 'Avg Slope' : '平均坡度'}</div></div><div class="mic-stat"><div class="mic-stat-val" style="color:#f87171;">${Math.round(tel.maxDeg)}°</div><div class="mic-stat-lbl">${isEn ? 'Steepest' : '最陡坡度'}</div></div></div>${tel.svg}`
            : (tel.distKm >= 0.05 ? `<div class="ml-pop-sub" style="margin-top:6px;color:#cbd5e1;">📏 ${tel.distKm.toFixed(2)} km</div>` : '');
          const steepBtn = (tel.valid && tel.maxDeg >= 8 && tel.steepPt)
            ? `<button class="mic-steep-btn" onclick="focusSteepPoint(${tel.steepPt[0].toFixed(5)}, ${tel.steepPt[1].toFixed(5)})">📍 ${isEn ? 'Locate Steepest' : '定位最陡位'}</button>`
            : '';
          openMapPopup(e.lngLat, `<div class="mic-head"><div class="mic-title"><span>${li.dot} ${nm}</span><span style="font-size:10.5px;color:#94a3b8;font-weight:600;">${isEn ? li.en : li.zh}</span>${steepBtn}</div><button class="mic-close" onclick="closeMapPopup()">✕</button></div>${statsGrid}`);
          if (tel.valid && tel.maxDeg >= 8 && tel.steepPt) setSteepPin(tel.steepPt, tel.maxDeg);
          else setSteepPin(null);
        });
        pisteMapInstance.on('mouseenter', pLayerId, () => { pisteMapInstance.getCanvas().style.cursor = 'pointer'; });
        pisteMapInstance.on('mouseleave', pLayerId, () => { pisteMapInstance.getCanvas().style.cursor = ''; });
        });
      } else {
        updatePisteMap();
      }
    }

    async function updatePisteMap() {
      stopUserGps(true);
      syncOfficialMapBtn();
      if (!pisteMapInstance || !pisteMapReady) return;
      const r = getResort(), isEn = state.lang === 'en';
      if (!pisteGeoCache[r.id]) {
        document.getElementById('pisteBadge').textContent = isEn ? 'Loading…' : '載入雪道中…';
      }
      const [bundle] = await Promise.all([fetchResortSkiVectors(r), ensureMapMeta(), loadResortRestaurants(), loadResortRoutes()]);
      if (getResort().id !== r.id || !pisteMapInstance || !pisteMapReady) return;
      if (bundle) {
        applyPisteGeoData(bundle);
        fitResortBounds(bundle, false);
      } else {
        document.getElementById('pisteBadge').textContent = isEn ? '3D Terrain' : '3D 地形';
      }
    }

    let userGpsWatchId = null;
    let userDemoTimer = null;
    let userGpsCentered = false;
    let userGpsLastCoords = null;
    let userGpsHeading = null;
    let userCompassHandler = null;
    let userCompassEventName = null;
    let userCompassLastAt = 0;

    function _gpsBearingDeg(a, b) {
      const toRad = 0.017453292519943295;
      const lat1 = a[1] * toRad, lat2 = b[1] * toRad;
      const dLon = (b[0] - a[0]) * toRad;
      const y = Math.sin(dLon) * Math.cos(lat2);
      const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLon);
      return ((Math.atan2(y, x) * 57.29577951308232) + 360) % 360;
    }

    function _smoothHeading(prev, next, alpha = 0.28) {
      if (typeof next !== 'number' || !Number.isFinite(next)) return prev;
      const norm = ((next % 360) + 360) % 360;
      if (typeof prev !== 'number' || !Number.isFinite(prev)) return norm;
      const diff = ((norm - prev + 540) % 360) - 180;
      return ((prev + diff * alpha) + 360) % 360;
    }

    function _gpsHavM(a, b) {
      const dLat = (b[1] - a[1]) * 0.0174533, dLon = (b[0] - a[0]) * 0.0174533;
      const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * 0.0174533) * Math.cos(b[1] * 0.0174533) * Math.sin(dLon / 2) ** 2;
      return 12742000 * Math.asin(Math.sqrt(s));
    }

    function _syncGpsBtn(mode) {
      const btn = document.getElementById('pmLocBtn');
      if (!btn) return;
      const isEn = state.lang === 'en';
      if (mode === 'active') {
        btn.textContent = isEn ? '📍 Live ON' : '📍 定位中';
        btn.style.borderColor = '#38bdf8';
        btn.style.color = '#38bdf8';
      } else if (mode === 'demo') {
        btn.textContent = isEn ? '🎿 Demo ON' : '🎿 模擬中';
        btn.style.borderColor = '#5eead4';
        btn.style.color = '#5eead4';
      } else {
        btn.textContent = isEn ? '📍 Locate' : '📍 定位';
        btn.style.borderColor = '';
        btn.style.color = '';
      }
    }

    function _setUserLocPoint(coords, heading) {
      userGpsLastCoords = coords ? coords.slice() : null;
      if (!pisteMapInstance || !pisteMapReady) return;
      const src = pisteMapInstance.getSource('ski-user-loc');
      if (!src) return;
      const h = (typeof heading === 'number' && Number.isFinite(heading)) ? ((heading % 360) + 360) % 360 : null;
      const props = h !== null ? { heading: h } : {};
      src.setData(coords
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: coords }, properties: props }] }
        : { type: 'FeatureCollection', features: [] });
    }

    function _stopCompass() {
      if (userCompassHandler && userCompassEventName) {
        window.removeEventListener(userCompassEventName, userCompassHandler, true);
      }
      userCompassHandler = null;
      userCompassEventName = null;
      userCompassLastAt = 0;
      userGpsHeading = null;
    }

    function _startCompass() {
      _stopCompass();
      if (typeof window.DeviceOrientationEvent === 'undefined') return;
      const attach = () => {
        if (userGpsWatchId === null) return;
        const evName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
        let lastEmit = 0;
        const handler = e => {
          let raw = null;
          if (typeof e.webkitCompassHeading === 'number' && Number.isFinite(e.webkitCompassHeading)) {
            raw = e.webkitCompassHeading;
          } else if ((evName === 'deviceorientationabsolute' || e.absolute === true) && typeof e.alpha === 'number' && Number.isFinite(e.alpha)) {
            raw = (360 - e.alpha) % 360;
            const ang = (window.screen && window.screen.orientation && window.screen.orientation.angle) || window.orientation || 0;
            raw = (raw + ang + 360) % 360;
          }
          if (raw === null) return;
          userCompassLastAt = Date.now();
          const next = _smoothHeading(userGpsHeading, raw, 0.25);
          if (userGpsHeading !== null) {
            const diff = Math.abs(((next - userGpsHeading + 540) % 360) - 180);
            if (diff < 1.5) return;
          }
          userGpsHeading = next;
          const now = Date.now();
          if (userGpsLastCoords && now - lastEmit >= 90) {
            lastEmit = now;
            _setUserLocPoint(userGpsLastCoords, userGpsHeading);
          }
        };
        userCompassEventName = evName;
        userCompassHandler = handler;
        window.addEventListener(evName, handler, true);
      };
      if (typeof DeviceOrientationEvent.requestPermission === 'function') {
        try {
          DeviceOrientationEvent.requestPermission()
            .then(res => { if (res === 'granted') attach(); })
            .catch(() => {});
        } catch {}
      } else {
        attach();
      }
    }

    function _nearestResortContext(coords) {
      const r = getResort(), bundle = pisteGeoCache[r.id];
      if (!bundle || !bundle.pistes) return { nearPiste: null, reachableLift: '' };
      const pistes = bundle.pistes.features || [];
      const lifts = (bundle.lifts && bundle.lifts.features) || [];

      // 1. Locate nearest piste & closest vertex index on that piste
      let bestPisteIdx = -1, bestPtIdx = 0, nearPiste = null, nearPisteM = Infinity;
      const pistePts = pistes.map(f => f.geometry.type === 'MultiLineString' ? f.geometry.coordinates.flat() : (f.geometry.coordinates || []));
      for (let pi = 0; pi < pistes.length; pi++) {
        const pts = pistePts[pi];
        for (let k = 0; k < pts.length; k++) {
          const d = _gpsHavM(coords, pts[k]);
          if (d < nearPisteM) {
            nearPisteM = d;
            bestPisteIdx = pi;
            bestPtIdx = k;
            const nm = (pistes[pi].properties && (pistes[pi].properties.label || pistes[pi].properties.name)) || '';
            if (nm) nearPiste = nm;
          }
        }
      }
      // If closest segment was unnamed, find nearest named piste within 180m
      if (!nearPiste) {
        let bestNamedM = 180;
        for (let pi = 0; pi < pistes.length; pi++) {
          const nm = (pistes[pi].properties && (pistes[pi].properties.label || pistes[pi].properties.name)) || '';
          if (!nm) continue;
          const pts = pistePts[pi];
          for (let k = 0; k < pts.length; k += Math.max(1, Math.floor(pts.length / 10))) {
            const d = _gpsHavM(coords, pts[k]);
            if (d < bestNamedM) { bestNamedM = d; nearPiste = nm; }
          }
        }
      }

      // 2. Directed downhill BFS (pistes are DEM-oriented uphill->downhill) to find boarding (bottom) lift stations actually skiable from here
      const boardStations = lifts
        .filter(lf => lf.geometry && lf.geometry.coordinates && lf.geometry.coordinates.length >= 2)
        .map(lf => ({
          name: formatMapLabel((lf.properties && lf.properties.name) || '', r.country),
          coord: lf.geometry.coordinates[0] // bottom boarding station
        }))
        .filter(s => s.name);

      let reachableLift = '';
      if (bestPisteIdx >= 0 && boardStations.length) {
        const visited = new Set([bestPisteIdx]);
        // Queue entries: { pi, startIdx, hop }
        const queue = [{ pi: bestPisteIdx, startIdx: bestPtIdx, hop: 0 }];
        let bestHop = 99, bestDist = Infinity;

        while (queue.length) {
          const { pi, startIdx, hop } = queue.shift();
          const tail = pistePts[pi].slice(startIdx);
          if (!tail.length) continue;

          // Check boarding stations reachable along this downhill tail
          const step = Math.max(1, Math.floor(tail.length / 12));
          for (const st of boardStations) {
            for (let k = 0; k < tail.length; k += step) {
              const d = _gpsHavM(tail[k], st.coord);
              if (d <= 140 && (hop < bestHop || (hop === bestHop && d < bestDist))) {
                bestHop = hop; bestDist = d; reachableLift = st.name;
              }
            }
            const dEnd = _gpsHavM(tail[tail.length - 1], st.coord);
            if (dEnd <= 140 && (hop < bestHop || (hop === bestHop && dEnd < bestDist))) {
              bestHop = hop; bestDist = dEnd; reachableLift = st.name;
            }
          }

          if (hop >= 3 || (reachableLift && bestHop === 0)) continue;

          // Expand downhill to connecting pistes whose start/upper part touches this tail
          const tailEnd = tail[tail.length - 1];
          const tailMid = tail[Math.floor(tail.length / 2)];
          for (let ni = 0; ni < pistes.length; ni++) {
            if (visited.has(ni)) continue;
            const nPts = pistePts[ni];
            if (!nPts.length) continue;
            const nHead = nPts[0];
            // Connect if next piste starts near our downhill tail end/mid, OR our tail end lands on next piste
            let matchIdx = -1;
            if (_gpsHavM(tailEnd, nHead) <= 95 || _gpsHavM(tailMid, nHead) <= 85) {
              matchIdx = 0;
            } else {
              const nStep = Math.max(1, Math.floor(nPts.length / 10));
              for (let k = 0; k < nPts.length - 1; k += nStep) {
                if (_gpsHavM(tailEnd, nPts[k]) <= 75) { matchIdx = k; break; }
              }
            }
            if (matchIdx >= 0) {
              visited.add(ni);
              queue.push({ pi: ni, startIdx: matchIdx, hop: hop + 1 });
            }
          }
        }
      }
      return { nearPiste, reachableLift };
    }

    function _getGpsBar() {
      let bar = document.getElementById('gpsStatusBar');
      if (!bar) {
        const mic = document.getElementById('mapInfoCard');
        if (!mic || !mic.parentNode) return null;
        bar = document.createElement('div');
        bar.id = 'gpsStatusBar';
        bar.className = 'map-info-card';
        bar.style.marginBottom = '8px';
        bar.style.borderColor = 'rgba(56, 189, 248, 0.38)';
        mic.parentNode.insertBefore(bar, mic);
      }
      return bar;
    }

    function _renderGpsCard(coords, accM, altM, isDemo) {
      const bar = _getGpsBar();
      if (!bar) return;
      const isEn = state.lang === 'en';
      const ctx = _nearestResortContext(coords);
      const tag = isDemo
        ? `<span style="font-size:10px;padding:1px 7px;border-radius:999px;background:rgba(94,234,212,0.18);color:#5eead4;font-weight:700;">${isEn ? 'DEMO' : '模擬滑行'}</span>`
        : `<span style="font-size:10px;padding:1px 7px;border-radius:999px;background:rgba(56,189,248,0.2);color:#38bdf8;font-weight:700;">LIVE GPS</span>`;
      const altPill = altM != null ? `<span style="font-size:11px;color:#cbd5e1;font-weight:600;">⛰ ${Math.round(altM)}m</span>` : '';
      const pTxt = ctx.nearPiste ? `<div class="ml-pop-sub" style="margin-top:5px;color:#e2e8f0;">🎿 <strong>${isEn ? 'Run:' : '身處雪道：'}</strong>${ctx.nearPiste}</div>` : '';
      const lTxt = ctx.reachableLift ? `<div class="ml-pop-sub" style="margin-top:3px;color:#93c5fd;">🚡 <strong>${isEn ? 'Ski down to:' : '可滑落纜車：'}</strong>${ctx.reachableLift}</div>` : '';
      const blueDot = `<span style="display:inline-block;width:11px;height:11px;border-radius:50%;background:#0ea5e9;border:2px solid #fff;box-shadow:0 0 0 4px rgba(56,189,248,0.28),0 0 0 5px rgba(56,189,248,0.65);margin:0 4px 0 3px;vertical-align:middle;flex-shrink:0;"></span>`;
      bar.innerHTML = `<div class="mic-head"><div class="mic-title"><span style="display:inline-flex;align-items:center;gap:5px;">${blueDot}${isEn ? 'Live Location' : '即時定位'}</span>${tag}${altPill}</div><button class="mic-close" onclick="stopUserGps()">✕</button></div>${pTxt}${lTxt}`;
      bar.style.display = 'block';
    }

    function stopUserGps(silent) {
      if (userGpsWatchId !== null && navigator.geolocation) {
        navigator.geolocation.clearWatch(userGpsWatchId);
        userGpsWatchId = null;
      }
      if (userDemoTimer !== null) {
        clearInterval(userDemoTimer);
        userDemoTimer = null;
      }
      _stopCompass();
      userGpsCentered = false;
      _setUserLocPoint(null);
      _syncGpsBtn('off');
      const bar = document.getElementById('gpsStatusBar');
      if (bar) { bar.style.display = 'none'; bar.innerHTML = ''; }
      if (!silent) closeMapPopup();
    }

    function startDemoGps() {
      stopUserGps(true);
      closeMapPopup();
      const r = getResort(), bundle = pisteGeoCache[r.id];
      if (!pisteMapInstance || !pisteMapReady || !bundle) return;
      if (pisteMode === 'official') setPisteMode('3d');
      const pistes = (bundle.pistes && bundle.pistes.features) || [];
      let bestPts = null;
      for (const f of pistes) {
        const nm = (f.properties && f.properties.name) || '';
        const pts = f.geometry.type === 'LineString' ? f.geometry.coordinates : null;
        if (nm && pts && pts.length >= 6 && (!bestPts || pts.length > bestPts.length)) bestPts = pts;
      }
      if (!bestPts) bestPts = [[r.lon, r.lat], [r.lon + 0.003, r.lat + 0.002]];
      // Sample smooth frames along the chosen piste
      const frames = [];
      for (let i = 0; i < bestPts.length - 1; i++) {
        const a = bestPts[i], b = bestPts[i + 1];
        for (let k = 0; k < 3; k++) frames.push([a[0] + (b[0] - a[0]) * (k / 3), a[1] + (b[1] - a[1]) * (k / 3)]);
      }
      frames.push(bestPts[bestPts.length - 1]);
      let idx = 0;
      let demoHeading = null;
      _syncGpsBtn('demo');
      const step = () => {
        const pt = frames[idx];
        const nextPt = frames[(idx + 1) % frames.length];
        if (idx < frames.length - 1 && _gpsHavM(pt, nextPt) >= 0.5) {
          demoHeading = _smoothHeading(demoHeading, _gpsBearingDeg(pt, nextPt), 0.35);
        }
        const frac = idx / Math.max(1, frames.length - 1);
        const simAlt = r.summitElev && r.baseElev ? r.summitElev - (r.summitElev - r.baseElev) * (0.2 + frac * 0.65) : null;
        _setUserLocPoint(pt, demoHeading);
        _renderGpsCard(pt, 6, simAlt, true);
        if (idx === 0) {
          demoHeading = null;
          pisteMapInstance.easeTo({
            center: pt,
            zoom: 13.9,
            pitch: pisteMode === '3d' ? 46 : 0,
            padding: pisteMode === '3d' ? { top: 120, bottom: 24, left: 24, right: 24 } : { top: 24, bottom: 24, left: 24, right: 24 },
            duration: 700
          });
        }
        idx = (idx + 1) % frames.length;
      };
      step();
      userDemoTimer = setInterval(step, 450);
    }

    function toggleUserGps() {
      if (userGpsWatchId !== null || userDemoTimer !== null) {
        stopUserGps();
        return;
      }
      if (pisteMode === 'official') setPisteMode('3d');
      const r = getResort(), isEn = state.lang === 'en';
      if (!navigator.geolocation) {
        startDemoGps();
        return;
      }
      _syncGpsBtn('active');
      userGpsCentered = false;
      userGpsWatchId = navigator.geolocation.watchPosition(pos => {
        const coords = [pos.coords.longitude, pos.coords.latitude];
        const distKm = _gpsHavM(coords, [r.lon, r.lat]) / 1000;
        const isDebug = /(?:^|[?&])debug=1(?:&|$)/.test(window.location.search);
        const demoBtn = isDebug ? `<button class="mic-steep-btn" style="margin-top:8px;background:rgba(45,212,191,0.18);border-color:rgba(94,234,212,0.5);color:#5eead4;" onclick="startDemoGps()">🎿 ${isEn ? 'Simulate On-Mountain GPS Here' : '模擬定位喺本雪場試玩'}</button>` : '';
        if (distKm > 30) {
          // Far from resort: keep resort camera cleanly
          if (userGpsWatchId !== null) { navigator.geolocation.clearWatch(userGpsWatchId); userGpsWatchId = null; }
          _stopCompass();
          _syncGpsBtn('off');
          openMapPopup([r.lon, r.lat], `<div class="mic-head"><div class="mic-title"><span>📍 ${isEn ? 'GPS Active (Off-Resort)' : '已取得即時 GPS（未在雪場內）'}</span></div><button class="mic-close" onclick="closeMapPopup()">✕</button></div><div class="ml-pop-sub" style="margin-top:4px;line-height:1.45;">${isEn ? `You are ~${Math.round(distKm).toLocaleString()} km from ${r.nameEn}. Resort view kept; your live blue dot appears automatically once on the mountain.` : `你目前距離「${r.nameZh}」約 ${Math.round(distKm).toLocaleString()} km，已保留雪場視角。到達雪場後會自動顯示即時藍點！`}</div>${demoBtn}`);
          return;
        }
        // Prefer live compass; fall back to GPS heading / track bearing when compass is silent
        const compassFresh = (Date.now() - userCompassLastAt) < 3000;
        if (!compassFresh) {
          const gpsH = pos.coords.heading;
          if (typeof gpsH === 'number' && Number.isFinite(gpsH) && (pos.coords.speed == null || pos.coords.speed > 0.5)) {
            userGpsHeading = _smoothHeading(userGpsHeading, gpsH, 0.35);
          } else if (userGpsLastCoords && _gpsHavM(userGpsLastCoords, coords) >= 4) {
            userGpsHeading = _smoothHeading(userGpsHeading, _gpsBearingDeg(userGpsLastCoords, coords), 0.35);
          }
        }
        _setUserLocPoint(coords, userGpsHeading);
        _renderGpsCard(coords, pos.coords.accuracy, pos.coords.altitude, false);
        if (!userGpsCentered) {
          userGpsCentered = true;
          pisteMapInstance.easeTo({
            center: coords,
            zoom: 14.0,
            pitch: pisteMode === '3d' ? 46 : 0,
            padding: pisteMode === '3d' ? { top: 120, bottom: 24, left: 24, right: 24 } : { top: 24, bottom: 24, left: 24, right: 24 },
            duration: 700
          });
        }
      }, () => {
        stopUserGps(true);
        const isDebug = /(?:^|[?&])debug=1(?:&|$)/.test(window.location.search);
        const demoBtn = isDebug ? `<button class="mic-steep-btn" style="margin-top:8px;background:rgba(45,212,191,0.18);border-color:rgba(94,234,212,0.5);color:#5eead4;" onclick="startDemoGps()">🎿 ${isEn ? 'Simulate On-Mountain GPS Here' : '模擬定位喺本雪場試玩'}</button>` : '';
        openMapPopup([r.lon, r.lat], `<div class="mic-head"><div class="mic-title"><span>📍 ${isEn ? 'Location Unavailable' : '暫未能取得定位權限'}</span></div><button class="mic-close" onclick="closeMapPopup()">✕</button></div><div class="ml-pop-sub" style="margin-top:4px;line-height:1.45;">${isEn ? 'Allow Location in browser settings to track live on the mountain.' : '請喺手機或瀏覽器設定允許位置權限，即可於雪場現場顯示即時藍點。'}</div>${demoBtn}`);
      }, { enableHighAccuracy: true, maximumAge: 5000, timeout: 12000 });
      // Must be called synchronously inside user tap handler for iOS Safari compass permission
      _startCompass();
    }

