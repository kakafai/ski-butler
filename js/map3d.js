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

    function fitResortBounds(bundle, animate = true) {
      if (!pisteMapInstance || !pisteMapReady) return;
      const r = getResort();
      const bearing = calcUphillBearing(r, bundle);
      const pitch = pisteMode === '3d' ? 44 : 0;
      pisteMapInstance.setMaxBounds(null);
      pisteMapInstance.setMinZoom(r.country === 'EU' ? 10.2 : ((r.id === 'shiga' || r.id === 'yokoteyama') ? 11.0 : 11.4));
      pisteMapInstance.setMaxZoom(16.2);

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
        const padLon = r.country === 'EU' ? 0.09 : 0.035;
        const padLat = r.country === 'EU' ? 0.07 : 0.028;
        pisteMapInstance.setMaxBounds([[minLon - padLon, minLat - padLat], [maxLon + padLon, maxLat + padLat]]);
      }

      if (r.id === 'yokoteyama') { pisteMapInstance.fitBounds([[138.488, 36.663], [138.537, 36.688]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }
      if (r.id === 'shiga') { pisteMapInstance.fitBounds([[138.481, 36.711], [138.537, 36.782]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }
      if (r.id === 'goryu') { pisteMapInstance.fitBounds([[137.810, 36.658], [137.840, 36.670]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }
      if (r.id === 'hakuba47') { pisteMapInstance.fitBounds([[137.812, 36.668], [137.830, 36.686]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }
      if (r.id === 'cortina') { pisteMapInstance.fitBounds([[137.870, 36.773], [137.889, 36.787]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }
      if (r.id === 'norikura') { pisteMapInstance.fitBounds([[137.857, 36.761], [137.883, 36.777]], { padding: 36, pitch, bearing, duration: animate ? 650 : 0 }); return; }

      if (isFinite(minLon) && (maxLon - minLon > 0.002 || maxLat - minLat > 0.002)) {
        pisteMapInstance.fitBounds([[minLon, minLat], [maxLon, maxLat]], {
          padding: { top: 44, bottom: 40, left: 38, right: 38 },
          pitch,
          bearing,
          maxZoom: 14.3,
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
          const staticRes = await fetch(`./data/pistes/${vecId}.json?v=20261205z31`);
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

    function ptSegDistSq(px, py, ax, ay, bx, by, cosLat) {
      const dx = (bx - ax) * cosLat, dy = by - ay;
      const px0 = (px - ax) * cosLat, py0 = py - ay;
      const l2 = dx * dx + dy * dy;
      if (l2 < 1e-12) return px0 * px0 + py0 * py0;
      const t = Math.max(0, Math.min(1, (px0 * dx + py0 * dy) / l2));
      const ex = px0 - t * dx, ey = py0 - t * dy;
      return ex * ex + ey * ey;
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
      if (pisteMapInstance.getSource('ski-buildings')) {
        pisteMapInstance.getSource('ski-buildings').setData({ type: 'FeatureCollection', features: [] });
      }
      scheduleBuildingSync(80);
      updateResortCarparks(r);

      const isEn = state.lang === 'en';
      const namedFeats = bundle.pistes.features.filter(f => f.properties.label);
      const uniqNamed = new Set(namedFeats.map(f => f.properties.label.toLowerCase())).size;
      const pCnt = (namedFeats.length >= bundle.pistes.features.length * 0.45 && uniqNamed >= 5) ? uniqNamed : bundle.pistes.features.length;
      const lCnt = (typeof getCountableGeoLifts === 'function') ? getCountableGeoLifts(r, bundle).length : bundle.lifts.features.length;
      document.getElementById('pisteBadge').textContent = isEn ? `${pCnt} Runs · ${lCnt} Lifts` : `${pCnt} 雪道 · ${lCnt} 纜車`;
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

    function updateResortCarparks(r) {
      if (!pisteMapInstance || !pisteMapReady || !pisteMapInstance.getSource('ski-carparks')) return;
      let list = (r && NZ_CARPARKS[r.id]) || [];
      if (r && (r.id === 'goryu' || r.id === 'hakuba47')) list = [...(NZ_CARPARKS.goryu || []), ...(NZ_CARPARKS.hakuba47 || [])];
      else if (r && (r.id === 'cortina' || r.id === 'norikura')) list = [...(NZ_CARPARKS.cortina || []), ...(NZ_CARPARKS.norikura || [])];
      pisteMapInstance.getSource('ski-carparks').setData({
        type: 'FeatureCollection',
        features: list.map(cp => ({
          type: 'Feature',
          geometry: { type: 'Point', coordinates: cp.coords },
          properties: { kind: cp.kind || 'parking', nameZh: cp.nameZh, nameEn: cp.nameEn, noteZh: cp.noteZh, noteEn: cp.noteEn }
        }))
      });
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
            const snapped = list.map(cp => {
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
                geometry: { type: 'Point', coordinates: coords },
                properties: { kind: cp.kind || 'parking', nameZh: cp.nameZh, nameEn: cp.nameEn, noteZh: cp.noteZh, noteEn: cp.noteEn }
              };
            });
            pisteMapInstance.getSource('ski-carparks').setData({ type: 'FeatureCollection', features: snapped });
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

    function initPisteMap() {
      syncOfficialMapBtn();
      if (typeof maplibregl === 'undefined') {
        loadVendorLib('maplibre', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.css', 'https://unpkg.com/maplibre-gl@4.7.1/dist/maplibre-gl.js')
          .then(() => initPisteMap()).catch(() => {});
        return;
      }
      const r = getResort();
      if (!pisteMapInstance) {
        const demSource = {
          type: 'raster-dem',
          tiles: ['https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{x}/{y}.png'],
          tileSize: 256,
          encoding: 'terrarium',
          maxzoom: 12
        };
        pisteMapInstance = new maplibregl.Map({
          container: 'pisteMap',
          center: [r.lon, r.lat],
          zoom: 13.1,
          minZoom: 10.2,
          maxZoom: 16.2,
          pitch: pisteMode === '3d' ? 54 : 0,
          bearing: pisteMode === '3d' ? -15 : 0,
          maxPitch: 62,
          fadeDuration: 120,
          maxTileCacheSize: 36,
          attributionControl: false,
          style: {
            version: 8,
            glyphs: 'https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf',
            sources: {
              terrain: demSource,
              hillshade: demSource,
              openfreemap: { type: 'vector', url: 'https://tiles.openfreemap.org/planet' },
              'ski-pistes': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-lifts': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-stations': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-sectors': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-shuttles': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-borders': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-restaurants': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-carparks': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-carpark-pads': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-route-highlight': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-focus-pin': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gates': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gate-zone': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-gate-return': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-steep-pin': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-tap-highlight': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-resort-mask': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-resort-area': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } },
              'ski-buildings': { type: 'geojson', data: { type: 'FeatureCollection', features: [] } }
            },
            terrain: { source: 'terrain', exaggeration: 1.55 },
            sky: {
              'sky-color': '#5da9e9',
              'horizon-color': '#dbeeff',
              'fog-color': '#e8f1f8',
              'sky-horizon-blend': 0.55
            },
            layers: [
              { id: 'snow-bg', type: 'background', paint: { 'background-color': '#eaf2f8' } },
              {
                id: 'mountain-hillshade',
                type: 'hillshade',
                source: 'hillshade',
                paint: {
                  'hillshade-illumination-direction': 315,
                  'hillshade-exaggeration': 0.82,
                  'hillshade-shadow-color': '#496b8c',
                  'hillshade-highlight-color': '#ffffff',
                  'hillshade-accent-color': '#8fb0cc'
                }
              },
              {
                id: 'osm-forest-canopy',
                type: 'fill',
                source: 'openfreemap',
                'source-layer': 'landcover',
                filter: ['==', ['get', 'class'], 'wood'],
                paint: {
                  'fill-color': '#1b4d3e',
                  'fill-opacity': ['interpolate', ['linear'], ['zoom'], 10.5, 0.28, 13.5, 0.42]
                }
              },
              {
                id: 'resort-area-mask',
                type: 'fill',
                source: 'ski-resort-mask',
                paint: {
                  'fill-color': '#9eb6cc',
                  'fill-opacity': 0.42
                }
              },
              {
                id: 'resort-area-fill',
                type: 'fill',
                source: 'ski-resort-area',
                paint: {
                  'fill-color': '#ffffff',
                  'fill-opacity': 0.16
                }
              },
              {
                id: 'resort-area-outline',
                type: 'line',
                source: 'ski-resort-area',
                paint: {
                  'line-color': '#0284c7',
                  'line-width': 2.0,
                  'line-dasharray': [3.5, 2.0],
                  'line-opacity': 0.65
                }
              },
              {
                id: 'building-probe',
                type: 'fill',
                source: 'openfreemap',
                'source-layer': 'building',
                minzoom: 12.5,
                paint: {
                  'fill-color': 'rgba(0,0,0,0)',
                  'fill-outline-color': 'rgba(0,0,0,0)',
                  'fill-antialias': false,
                  'fill-opacity': 0
                }
              },
              {
                id: 'building-footprint',
                type: 'fill',
                source: 'ski-buildings',
                minzoom: 12.5,
                paint: {
                  'fill-color': '#8fa4ba',
                  'fill-opacity': 0.58
                }
              },
              {
                id: 'building-outline',
                type: 'line',
                source: 'ski-buildings',
                minzoom: 12.5,
                paint: {
                  'line-color': '#475569',
                  'line-width': 1.0,
                  'line-opacity': 0.8
                }
              },
              {
                id: 'building-3d',
                type: 'fill-extrusion',
                source: 'ski-buildings',
                minzoom: 12.5,
                paint: {
                  'fill-extrusion-color': ['interpolate', ['linear'], ['coalesce', ['get', 'render_height'], 8], 0, '#cbd5e1', 12, '#b6c7d9', 30, '#8fa4ba'],
                  'fill-extrusion-height': ['coalesce', ['get', 'render_height'], 8],
                  'fill-extrusion-base': ['coalesce', ['get', 'render_min_height'], 0],
                  'fill-extrusion-opacity': 0.92,
                  'fill-extrusion-vertical-gradient': true
                }
              },
              {
                id: 'carpark-pad-fill',
                type: 'fill',
                source: 'ski-carpark-pads',
                paint: {
                  'fill-color': '#64748b',
                  'fill-opacity': 0.36
                }
              },
              {
                id: 'carpark-pad-outline',
                type: 'line',
                source: 'ski-carpark-pads',
                paint: {
                  'line-color': '#3b82f6',
                  'line-width': 1.4,
                  'line-dasharray': [2.5, 1.5],
                  'line-opacity': 0.75
                }
              },
              {
                id: 'gate-zone-fill',
                type: 'fill',
                source: 'ski-gate-zone',
                paint: {
                  'fill-color': ['case', ['==', ['get', 'kind'], 'tree'], '#16a34a', '#f59e0b'],
                  'fill-opacity': 0.24
                }
              },
              {
                id: 'gate-zone-outline',
                type: 'line',
                source: 'ski-gate-zone',
                paint: {
                  'line-color': ['case', ['==', ['get', 'kind'], 'tree'], '#4ade80', '#f59e0b'],
                  'line-width': 2.2,
                  'line-dasharray': [2, 1.5]
                }
              },
              {
                id: 'tap-highlight-line',
                type: 'line',
                source: 'ski-tap-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#f59e0b',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 7, 15, 12],
                  'line-opacity': 0.78,
                  'line-blur': 1.2
                }
              },
              {
                id: 'piste-casing',
                type: 'line',
                source: 'ski-pistes',
                filter: ['all', ['!=', ['get', 'level'], 'orange'], ['!=', ['get', 'level'], 'double_black']],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': ['match', ['get', 'level'], 'black', '#ffffff', 'rgba(255,255,255,0.85)'],
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 3.2, 15, 6.2]
                }
              },
              {
                id: 'piste-lines',
                type: 'line',
                source: 'ski-pistes',
                filter: ['all', ['!=', ['get', 'level'], 'orange'], ['!=', ['get', 'level'], 'double_black']],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'level'],
                    'green', '#16a34a',
                    'red', '#dc2626',
                    'black', '#111827',
                    '#16a34a'
                  ],
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.0, 15, 3.8]
                }
              },
              {
                id: 'piste-double-black-line',
                type: 'line',
                source: 'ski-pistes',
                filter: ['==', ['get', 'level'], 'double_black'],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#09090b',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 2.1, 15, 3.9],
                  'line-dasharray': [1.4, 1.8]
                }
              },
              {
                id: 'piste-arrows',
                type: 'symbol',
                source: 'ski-pistes',
                minzoom: 12.2,
                filter: ['all', ['==', ['get', 'showArrow'], 1], ['!=', ['get', 'level'], 'orange']],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 95,
                  'icon-image': ['match', ['get', 'level'], 'green', 'piste-arrow-green', 'red', 'piste-arrow-red', 'piste-arrow-black'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 12.2, 0.48, 15.5, 0.78],
                  'icon-keep-upright': false,
                  'icon-rotation-alignment': 'map',
                  'icon-pitch-alignment': 'map',
                  'icon-allow-overlap': true
                }
              },
              {
                id: 'piste-hit',
                type: 'line',
                source: 'ski-pistes',
                filter: ['!=', ['get', 'level'], 'orange'],
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#000000',
                  'line-width': 20,
                  'line-opacity': 0.0
                }
              },
              {
                id: 'route-highlight-glow',
                type: 'line',
                source: 'ski-route-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#38bdf8',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 9, 15, 14],
                  'line-opacity': 0.45,
                  'line-blur': 3
                }
              },
              {
                id: 'route-highlight-line',
                type: 'line',
                source: 'ski-route-highlight',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#fde047',
                  'line-width': ['interpolate', ['linear'], ['zoom'], 11, 4.2, 15, 6.5],
                  'line-opacity': 0.95
                }
              },
              {
                id: 'gate-return-glow',
                type: 'line',
                source: 'ski-gate-return',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': '#ffffff',
                  'line-width': 6.8,
                  'line-dasharray': [1.6, 1.3],
                  'line-opacity': 0.92
                }
              },
              {
                id: 'gate-return-line',
                type: 'line',
                source: 'ski-gate-return',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': '#0284c7',
                  'line-width': 4.0,
                  'line-dasharray': [1.6, 1.3],
                  'line-opacity': 1.0
                }
              },
              {
                id: 'gate-return-arrows',
                type: 'symbol',
                source: 'ski-gate-return',
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 52,
                  'text-field': '▶',
                  'text-size': 12.5,
                  'text-font': ['Open Sans Semibold'],
                  'text-keep-upright': false,
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#0369a1',
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'lift-casing',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#0f172a',
                  'line-width': ['match', ['get', 'kind'], 'gondola', 5.5, 'carpet', 3.2, 4.2]
                }
              },
              {
                id: 'lift-lines',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#ea580c',
                    'standby', '#15803d',
                    'closed', '#64748b',
                    '#94a3b8'
                  ],
                  'line-width': ['match', ['get', 'kind'], 'gondola', 3.6, 'carpet', 2.0, 2.6]
                }
              },
              {
                id: 'lift-lines-stripe',
                type: 'line',
                source: 'ski-lifts',
                filter: ['in', ['get', 'liveStatus'], ['literal', ['open', 'standby']]],
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: {
                  'line-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#fdba74',
                    'standby', '#bef264',
                    'transparent'
                  ],
                  'line-dasharray': [1.6, 1.6],
                  'line-width': ['case', ['==', ['get', 'kind'], 'gondola'], 3.6, 2.6]
                }
              },
              {
                id: 'lift-arrows',
                type: 'symbol',
                source: 'ski-lifts',
                minzoom: 11.8,
                filter: ['==', ['get', 'showArrow'], 1],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 100,
                  'icon-image': ['match', ['get', 'liveStatus'], 'open', 'lift-arrow-open', 'standby', 'lift-arrow-standby', 'lift-arrow-closed'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.8, 0.50, 15.5, 0.80],
                  'icon-keep-upright': false,
                  'icon-rotation-alignment': 'map',
                  'icon-pitch-alignment': 'map',
                  'icon-allow-overlap': true
                }
              },
              {
                id: 'lift-hit',
                type: 'line',
                source: 'ski-lifts',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: {
                  'line-color': '#000000',
                  'line-width': 18,
                  'line-opacity': 0.0
                }
              },
              {
                id: 'lift-stations',
                type: 'circle',
                source: 'ski-stations',
                filter: ['!=', ['get', 'kind'], 'carpet'],
                paint: {
                  'circle-radius': ['case', ['==', ['get', 'kind'], 'gondola'], 4.2, 3.0],
                  'circle-color': [
                    'match', ['get', 'liveStatus'],
                    'open', '#ea580c',
                    'standby', '#15803d',
                    'closed', '#64748b',
                    '#64748b'
                  ],
                  'circle-stroke-color': '#ffffff',
                  'circle-stroke-width': 1.4
                }
              },
              {
                id: 'lift-station-icons',
                type: 'symbol',
                source: 'ski-stations',
                minzoom: 12.8,
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'gondola', 'station-gondola', 'carpet', 'station-carpet', 'station-chair'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 12.8, 0.36, 15.5, 0.56],
                  'icon-allow-overlap': false
                }
              },
              {
                id: 'piste-labels',
                type: 'symbol',
                source: 'ski-pistes',
                minzoom: 12.2,
                filter: ['all', ['!=', ['get', 'label'], ''], ['!=', ['get', 'level'], 'orange']],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 155,
                  'text-max-angle': 75,
                  'text-padding': 1,
                  'text-field': ['step', ['zoom'], ['get', 'shortLabel'], 14.3, ['get', 'label']],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 12, 9.5, 15, 11.5],
                  'text-font': ['Open Sans Semibold']
                },
                paint: {
                  'text-color': ['match', ['get', 'level'], 'green', '#14532d', 'red', '#991b1b', 'black', '#111827', 'orange', '#9a3412', '#14532d'],
                  'text-halo-color': 'rgba(255,255,255,0.92)',
                  'text-halo-width': 1.8
                }
              },
              {
                id: 'lift-labels',
                type: 'symbol',
                source: 'ski-lifts',
                minzoom: 11.2,
                filter: ['!=', ['get', 'label'], ''],
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 180,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 11.2, 10, 15, 12.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#0f172a',
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'shuttle-road-casing',
                type: 'line',
                source: 'ski-shuttles',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: { 'line-color': '#1e293b', 'line-width': 5.0, 'line-opacity': 0.85 }
              },
              {
                id: 'shuttle-road-line',
                type: 'line',
                source: 'ski-shuttles',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: { 'line-color': '#facc15', 'line-width': 2.4, 'line-dasharray': [2.5, 2.0], 'line-opacity': 0.95 }
              },
              {
                id: 'shuttle-road-label',
                type: 'symbol',
                source: 'ski-shuttles',
                minzoom: 10.5,
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 260,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.5, 11.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: { 'text-color': '#fef08a', 'text-halo-color': '#0f172a', 'text-halo-width': 2.0 }
              },
              {
                id: 'border-line-casing',
                type: 'line',
                source: 'ski-borders',
                layout: { 'line-cap': 'round', 'line-join': 'round' },
                paint: { 'line-color': '#ffffff', 'line-width': 4.6, 'line-opacity': 0.88 }
              },
              {
                id: 'border-line',
                type: 'line',
                source: 'ski-borders',
                layout: { 'line-cap': 'butt', 'line-join': 'round' },
                paint: { 'line-color': '#c026d3', 'line-width': 2.4, 'line-dasharray': [4.0, 2.0, 1.0, 2.0], 'line-opacity': 0.96 }
              },
              {
                id: 'border-label',
                type: 'symbol',
                source: 'ski-borders',
                minzoom: 10.5,
                layout: {
                  'symbol-placement': 'line',
                  'symbol-spacing': 260,
                  'text-field': ['get', 'name'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.5, 11.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-optional': true
                },
                paint: { 'text-color': '#f5d0fe', 'text-halo-color': '#581c87', 'text-halo-width': 2.0 }
              },
              {
                id: 'focus-pin-glow',
                type: 'circle',
                source: 'ski-focus-pin',
                paint: {
                  'circle-radius': 13,
                  'circle-color': '#14b8a6',
                  'circle-opacity': 0.22,
                  'circle-stroke-width': 1.8,
                  'circle-stroke-color': '#ffffff',
                  'circle-stroke-opacity': 0.9
                }
              },
              {
                id: 'restaurant-pins',
                type: 'symbol',
                source: 'ski-restaurants',
                layout: {
                  'icon-image': ['match', ['coalesce', ['get', 'category'], ['get', 'kind'], 'restaurant'], 'pokemon', 'pikachu-icon', 'cafe', 'cafe-icon', 'bar', 'bar-icon', 'cafe-bar', 'bar-icon', 'rest-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.44, 13.5, 0.62, 15.5, 0.80],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true
                }
              },
              {
                id: 'gate-pins',
                type: 'symbol',
                source: 'ski-gates',
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'gate', 'gate-icon', 'tree-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.52, 13.5, 0.72, 15.5, 0.90],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true,
                  'text-field': ['case', ['==', ['get', 'kind'], 'gate'], ['get', 'code'], ''],
                  'text-size': 10,
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, 1.35],
                  'text-anchor': 'top',
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': ['match', ['get', 'kind'], 'gate', '#7f1d1d', '#14532d'],
                  'text-halo-width': 2.0
                }
              },
              {
                id: 'carpark-pins',
                type: 'symbol',
                source: 'ski-carparks',
                layout: {
                  'icon-image': ['match', ['get', 'kind'], 'info', 'info-icon', 'peak', 'peak-icon', 'carpark-icon'],
                  'icon-size': ['interpolate', ['linear'], ['zoom'], 11.5, 0.50, 13.5, 0.68, 15.5, 0.85],
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true
                }
              },
              {
                id: 'sector-labels',
                type: 'symbol',
                source: 'ski-sectors',
                minzoom: 10.2,
                layout: {
                  'icon-image': 'sector-pill',
                  'icon-text-fit': 'both',
                  'icon-text-fit-padding': [2, 5, 2, 5],
                  'icon-allow-overlap': true,
                  'text-field': ['get', 'label'],
                  'text-size': ['interpolate', ['linear'], ['zoom'], 10.5, 9.5, 13.0, 10.8, 14.5, 9.5],
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, -1.6],
                  'text-padding': 4,
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#f8fafc',
                  'text-opacity': ['interpolate', ['linear'], ['zoom'], 13.7, 0.96, 14.7, 0.0],
                  'icon-opacity': ['interpolate', ['linear'], ['zoom'], 13.7, 0.92, 14.7, 0.0]
                }
              },
              {
                id: 'steep-pin-layer',
                type: 'symbol',
                source: 'ski-steep-pin',
                layout: {
                  'icon-image': 'steep-icon',
                  'icon-size': 0.58,
                  'icon-allow-overlap': true,
                  'icon-ignore-placement': true,
                  'text-field': ['get', 'label'],
                  'text-size': 10.5,
                  'text-font': ['Open Sans Semibold'],
                  'text-offset': [0, 1.3],
                  'text-anchor': 'top',
                  'text-allow-overlap': true
                },
                paint: {
                  'text-color': '#ffffff',
                  'text-halo-color': '#991b1b',
                  'text-halo-width': 2.0
                }
              }
            ]
          }
        });

        pisteMapInstance.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');

        pisteMapInstance.on('load', () => {
          const mkBadge = (bg, drawFn, fg = '#ffffff', ring = '#ffffff') => {
            const c = document.createElement('canvas');
            c.width = 64; c.height = 64;
            const ctx = c.getContext('2d');
            ctx.fillStyle = bg;
            ctx.beginPath(); ctx.arc(32, 32, 26, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 4; ctx.strokeStyle = ring; ctx.stroke();
            ctx.fillStyle = fg; ctx.strokeStyle = fg; ctx.lineCap = 'round';
            drawFn(ctx);
            return ctx.getImageData(0, 0, 64, 64);
          };
          pisteMapInstance.addImage('rest-icon', mkBadge('#ea580c', ctx => {
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(23, 18); ctx.lineTo(23, 28); ctx.moveTo(19, 18); ctx.lineTo(19, 25); ctx.moveTo(27, 18); ctx.lineTo(27, 25); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(19, 25); ctx.quadraticCurveTo(23, 30, 27, 25); ctx.stroke();
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(23, 28); ctx.lineTo(23, 45); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(41, 18); ctx.quadraticCurveTo(46, 24, 42, 32); ctx.lineTo(42, 45); ctx.lineTo(39, 45); ctx.lineTo(39, 18); ctx.closePath(); ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('cafe-icon', mkBadge('#92400e', ctx => {
            ctx.fillRect(20, 24, 18, 13);
            ctx.beginPath(); ctx.arc(29, 37, 9, 0, Math.PI); ctx.fill();
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(39, 30, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
            ctx.lineWidth = 2.4;
            ctx.beginPath(); ctx.moveTo(24, 20); ctx.lineTo(24, 16); ctx.moveTo(30, 20); ctx.lineTo(30, 15); ctx.moveTo(35, 20); ctx.lineTo(35, 16); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('bar-icon', mkBadge('#eab308', ctx => {
            ctx.fillRect(21, 22, 16, 22);
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(38, 32, 4.5, -Math.PI / 2, Math.PI / 2); ctx.stroke();
            ctx.beginPath(); ctx.arc(25, 20, 4, 0, Math.PI * 2); ctx.arc(31, 19, 4.5, 0, Math.PI * 2); ctx.arc(35, 21, 3.5, 0, Math.PI * 2); ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('gate-icon', mkBadge('#dc2626', ctx => {
            ctx.lineWidth = 3.6;
            ctx.beginPath(); ctx.moveTo(21, 44); ctx.lineTo(21, 20); ctx.moveTo(43, 44); ctx.lineTo(43, 20); ctx.moveTo(18, 22); ctx.lineTo(46, 22); ctx.moveTo(21, 31); ctx.lineTo(43, 31); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('tree-icon', mkBadge('#15803d', ctx => {
            ctx.beginPath(); ctx.moveTo(32, 14); ctx.lineTo(44, 30); ctx.lineTo(37, 30); ctx.lineTo(46, 42); ctx.lineTo(18, 42); ctx.lineTo(27, 30); ctx.lineTo(20, 30); ctx.closePath(); ctx.fill();
            ctx.fillRect(29, 42, 6, 7);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('carpark-icon', mkBadge('#1d4ed8', ctx => {
            ctx.font = 'bold 30px -apple-system, BlinkMacSystemFont, sans-serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('P', 32, 34);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('info-icon', mkBadge('#0d9488', ctx => {
            ctx.font = 'bold 32px Georgia, serif';
            ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
            ctx.fillText('i', 32, 34);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('peak-icon', mkBadge('#7c3aed', ctx => {
            ctx.beginPath();
            ctx.moveTo(32, 16);
            ctx.lineTo(48, 44);
            ctx.lineTo(16, 44);
            ctx.closePath();
            ctx.fill();
            ctx.fillStyle = '#7c3aed';
            ctx.beginPath();
            ctx.moveTo(26, 28);
            ctx.lineTo(30, 32);
            ctx.lineTo(34, 28);
            ctx.lineTo(38, 31);
            ctx.lineTo(43, 40);
            ctx.lineTo(21, 40);
            ctx.closePath();
            ctx.fill();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-gondola', mkBadge('#0f172a', ctx => {
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(32, 13); ctx.lineTo(32, 21); ctx.moveTo(23, 13); ctx.lineTo(41, 13); ctx.stroke();
            ctx.fillStyle = '#38bdf8';
            ctx.fillRect(20, 22, 24, 14);
            ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2.4; ctx.strokeRect(20, 22, 24, 22);
            ctx.fillStyle = '#fb923c'; ctx.fillRect(21, 36, 22, 7);
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-chair', mkBadge('#1e293b', ctx => {
            ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(32, 14); ctx.lineTo(32, 26); ctx.moveTo(21, 26); ctx.lineTo(43, 26); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(23, 26); ctx.lineTo(23, 39); ctx.lineTo(41, 39); ctx.lineTo(41, 26); ctx.stroke();
            ctx.fillStyle = '#fb923c'; ctx.fillRect(22, 34, 20, 6);
            ctx.lineWidth = 2.6; ctx.beginPath(); ctx.moveTo(27, 40); ctx.lineTo(27, 47); ctx.moveTo(37, 40); ctx.lineTo(37, 47); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('station-carpet', mkBadge('#1e293b', ctx => {
            // Conveyor belt / magic carpet track in matching sky-blue & orange accent
            ctx.fillStyle = 'rgba(56,189,248,0.28)';
            ctx.beginPath(); ctx.moveTo(30, 41); ctx.lineTo(48, 41); ctx.lineTo(48, 48); ctx.lineTo(34, 48); ctx.closePath(); ctx.fill();
            ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 2.4; ctx.lineCap = 'round';
            ctx.beginPath(); ctx.moveTo(16, 41); ctx.lineTo(48, 41); ctx.moveTo(16, 48); ctx.lineTo(48, 48); ctx.stroke();
            ctx.strokeStyle = '#fb923c'; ctx.lineWidth = 2.2;
            ctx.beginPath(); ctx.moveTo(18, 44.5); ctx.lineTo(33, 44.5); ctx.stroke();
            // White skier standing on magic carpet with ski pole
            ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#ffffff'; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
            ctx.beginPath(); ctx.arc(31, 18, 3.4, 0, Math.PI * 2); ctx.fill();
            ctx.lineWidth = 3.8;
            ctx.beginPath(); ctx.moveTo(30, 23); ctx.lineTo(25.5, 30); ctx.lineTo(30, 36.5); ctx.lineTo(26, 43); ctx.stroke();
            ctx.lineWidth = 2.8;
            ctx.beginPath(); ctx.moveTo(29.5, 24.5); ctx.lineTo(35, 31.5); ctx.stroke();
            ctx.lineWidth = 1.8;
            ctx.beginPath(); ctx.moveTo(35, 31.5); ctx.lineTo(22, 38); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapInstance.addImage('steep-icon', mkBadge('#dc2626', ctx => {
            ctx.lineWidth = 3.2;
            ctx.beginPath(); ctx.moveTo(19, 43); ctx.lineTo(45, 43); ctx.lineTo(45, 21); ctx.closePath(); ctx.stroke();
            ctx.fillStyle = '#fde047';
            ctx.beginPath(); ctx.arc(38, 36, 3.2, 0, Math.PI * 2); ctx.fill();
          }), { pixelRatio: 2 });
          const mkLineArrow = (fill, stroke) => {
            const c = document.createElement('canvas');
            c.width = 32; c.height = 32;
            const ctx = c.getContext('2d');
            ctx.beginPath();
            ctx.moveTo(7, 7.5);
            ctx.lineTo(25.5, 16);
            ctx.lineTo(7, 24.5);
            ctx.lineTo(12.2, 16);
            ctx.closePath();
            ctx.lineJoin = 'round';
            ctx.lineWidth = 4.6;
            ctx.strokeStyle = stroke;
            ctx.stroke();
            ctx.fillStyle = fill;
            ctx.fill();
            return ctx.getImageData(0, 0, 32, 32);
          };
          pisteMapInstance.addImage('piste-arrow-green', mkLineArrow('#15803d', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('piste-arrow-red', mkLineArrow('#dc2626', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('piste-arrow-black', mkLineArrow('#09090b', '#ffffff'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-open', mkLineArrow('#ffffff', '#9a3412'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-standby', mkLineArrow('#ffffff', '#14532d'), { pixelRatio: 2 });
          pisteMapInstance.addImage('lift-arrow-closed', mkLineArrow('#cbd5e1', '#0f172a'), { pixelRatio: 2 });
          const spC = document.createElement('canvas'); spC.width = 48; spC.height = 36;
          const spX = spC.getContext('2d');
          spX.beginPath(); spX.roundRect(2, 2, 44, 32, 16);
          spX.fillStyle = 'rgba(15, 23, 42, 0.86)'; spX.fill();
          spX.lineWidth = 2; spX.strokeStyle = 'rgba(94, 234, 212, 0.58)'; spX.stroke();
          pisteMapInstance.addImage('sector-pill', spX.getImageData(0, 0, 48, 36), {
            pixelRatio: 2, stretchX: [[16, 32]], stretchY: [[12, 24]], content: [12, 6, 36, 30]
          });
          pisteMapInstance.addImage('pikachu-icon', mkBadge('#facc15', ctx => {
            // Centered in 64x64 badge (center 32, 32)
            ctx.fillStyle = '#facc15'; ctx.strokeStyle = '#18181b'; ctx.lineWidth = 2.4;
            // Pointy ears with black tips
            ctx.beginPath(); ctx.moveTo(19, 27); ctx.lineTo(14, 11); ctx.lineTo(28, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(45, 27); ctx.lineTo(50, 11); ctx.lineTo(36, 21); ctx.closePath(); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.moveTo(14, 11); ctx.lineTo(19, 15); ctx.lineTo(16, 18); ctx.closePath(); ctx.fill();
            ctx.beginPath(); ctx.moveTo(50, 11); ctx.lineTo(45, 15); ctx.lineTo(48, 18); ctx.closePath(); ctx.fill();
            // Round yellow face centered at (32, 36)
            ctx.fillStyle = '#facc15';
            ctx.beginPath(); ctx.arc(32, 36, 14.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
            // Eyes
            ctx.fillStyle = '#18181b';
            ctx.beginPath(); ctx.arc(26.5, 34, 2.5, 0, Math.PI * 2); ctx.arc(37.5, 34, 2.5, 0, Math.PI * 2); ctx.fill();
            ctx.fillStyle = '#ffffff';
            ctx.beginPath(); ctx.arc(25.8, 33.2, 0.9, 0, Math.PI * 2); ctx.arc(36.8, 33.2, 0.9, 0, Math.PI * 2); ctx.fill();
            // Red cheeks
            ctx.fillStyle = '#ef4444';
            ctx.beginPath(); ctx.arc(21.5, 39, 3.1, 0, Math.PI * 2); ctx.arc(42.5, 39, 3.1, 0, Math.PI * 2); ctx.fill();
            // Cute w-smile
            ctx.strokeStyle = '#18181b'; ctx.lineWidth = 1.8; ctx.beginPath();
            ctx.moveTo(28, 40.5); ctx.quadraticCurveTo(30, 43, 32, 40.8); ctx.quadraticCurveTo(34, 43, 36, 40.5); ctx.stroke();
          }), { pixelRatio: 2 });
          pisteMapReady = true;
          pisteMapInstance.on('sourcedata', e => {
            if (e.sourceId === 'openfreemap' && e.isSourceLoaded) scheduleBuildingSync(120);
          });
          pisteMapInstance.on('moveend', () => scheduleBuildingSync(80));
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
      syncOfficialMapBtn();
      if (!pisteMapInstance || !pisteMapReady) return;
      const r = getResort(), isEn = state.lang === 'en';
      document.getElementById('pisteBadge').textContent = isEn ? 'Loading…' : '載入雪道中…';
      pisteMapInstance.jumpTo({
        center: [r.lon, r.lat],
        zoom: 13.1,
        pitch: pisteMode === '3d' ? 54 : 0,
        bearing: pisteMode === '3d' ? -15 : 0
      });
      const [bundle] = await Promise.all([fetchResortSkiVectors(r), loadResortRestaurants(), loadResortRoutes()]);
      if (bundle) {
        applyPisteGeoData(bundle);
        fitResortBounds(bundle, true);
      } else {
        document.getElementById('pisteBadge').textContent = isEn ? '3D Terrain' : '3D 地形';
      }
    }
