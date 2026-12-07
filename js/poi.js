// POI module: Restaurants, Scenic Routes, Gates & Leaflet Overview Map
    function gmapsLinkHtml(lngLat, placeName) {
      const r = getResort();
      const rawResort = (r && (r.nameEn || r.nameZh)) || '';
      const rName = rawResort.replace(/\s*\([^)]*\)/g, '').replace(/\s*[·–—].*$/, '').replace(/^ABLE\s+/i, '').replace(/\s+United$/i, '').trim();
      const clean = (placeName || '').replace(/（[^）]*）|\([^)]*\)/g, '').replace(/\s*Ticket\s*&\s*(Info|Guest Services)/i, '').trim();
      let q = '';
      if (clean) {
        const firstTok = (rName.split(/\s+/)[0] || '').toLowerCase();
        q = (firstTok && clean.toLowerCase().includes(firstTok)) ? clean : `${clean} ${rName}`.trim();
      } else {
        const lon = Array.isArray(lngLat) ? lngLat[0] : (lngLat && lngLat.lng);
        const lat = Array.isArray(lngLat) ? lngLat[1] : (lngLat && lngLat.lat);
        if (!isFinite(lat) || !isFinite(lon)) return '';
        q = `${lat.toFixed(5)},${lon.toFixed(5)}`;
      }
      const lbl = state.lang === 'en' ? 'Google Maps ↗' : 'Google Maps 導航 ↗';
      return `<div><a class="mic-gmaps" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}" target="_blank" rel="noopener">${lbl}</a></div>`;
    }

    const restaurantGeoInFlight = {};

    async function fetchResortRestaurants(r) {
      if (r.id in restaurantGeoCache) return restaurantGeoCache[r.id];
      if (restaurantGeoInFlight[r.id]) return restaurantGeoInFlight[r.id];
      restaurantGeoInFlight[r.id] = (async () => {
        try {
          const restId = r.id === 'yokoteyama' ? 'shiga' : r.id;
          const res = await fetch(`./data/restaurants/${restId}.json?v=20261205z39`);
          if (res.ok) {
            const fc = await res.json();
            restaurantGeoCache[r.id] = fc;
            return fc;
          }
        } catch {}
        restaurantGeoCache[r.id] = null;
        return null;
      })().finally(() => { delete restaurantGeoInFlight[r.id]; });
      return restaurantGeoInFlight[r.id];
    }

    let restFilter = 'all';

    function setRestFilter(f) {
      restFilter = f;
      renderRestaurantCard(restaurantGeoCache[state.resortId] || null);
    }

    function restCategoryMatch(cat, f) {
      const c = cat || 'restaurant';
      if (f === 'all') return true;
      if (f === 'bar') return c === 'bar' || c === 'cafe-bar';
      if (f === 'cafe') return c === 'cafe' || c === 'cafe-bar' || c === 'pokemon';
      return c === f;
    }

    function restCategoryIcon(cat) {
      if (cat === 'pokemon') return '⚡';
      if (cat === 'cafe') return '☕';
      if (cat === 'bar' || cat === 'cafe-bar') return '🍺';
      return '🍴';
    }

    function showRestaurantPopup(props, lngLat) {
      const isEn = state.lang === 'en';
      const icon = restCategoryIcon(props.category || props.kind);
      const zone = props.zone || props.area || '';
      const loc = isEn ? (props.locationEn || '') : (props.locationZh || '');
      const hrs = isEn ? (props.hoursEn || props.hours || '') : (props.hours || '');
      const seats = props.seats ? `${props.seats}${isEn ? ' seats' : ' 席'}` : '';
      const meta = [loc, hrs, seats].filter(Boolean).join(' · ');
      const must = isEn ? (props.mustEatEn || '') : (props.mustEatZh || '');
      const note = !must ? (isEn ? (props.noteEn || props.commentEn || '') : (props.noteZh || props.commentZh || '')) : '';
      setSteepPin(null); setTapHighlight(null);
      openMapPopup(lngLat, `<div class="mic-head"><div class="mic-title"><span>${icon} ${props.name}</span>${zone ? `<span class="rest-zone">${zone}</span>` : ''}</div><button class="mic-close" onclick="clearRouteHighlight()">✕</button></div>${meta ? `<div class="ml-pop-sub" style="margin-top:4px;">${meta}</div>` : ''}${must ? `<div class="ml-pop-sub" style="margin-top:5px;color:#e2e8f0;font-weight:600;">${isEn ? 'Must-Eat: ' : '必食：'}${must}</div>` : ''}${note ? `<div class="ml-pop-sub" style="margin-top:5px;color:#cbd5e1;line-height:1.45;">${note}</div>` : ''}${gmapsLinkHtml(lngLat, props.name)}`);
    }

    function scrollToMapCard() {
      const mapEl = document.getElementById('pisteMap');
      const target = (mapEl && mapEl.closest('.card')) || mapEl;
      if (!target) return;
      requestAnimationFrame(() => {
        const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - 10);
        window.scrollTo({ top, behavior: 'smooth' });
      });
    }

    function setFocusPin(coords) {
      if (!pisteMapInstance || !pisteMapReady || !pisteMapInstance.getSource('ski-focus-pin')) return;
      pisteMapInstance.getSource('ski-focus-pin').setData(coords
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: coords }, properties: {} }] }
        : { type: 'FeatureCollection', features: [] });
    }

    function focusRestaurant(idx) {
      const r = getResort();
      const fc = restaurantGeoCache[r.id];
      if (!fc || !fc.features || !fc.features[idx]) return;
      const feat = fc.features[idx];
      const coords = feat._displayCoords || feat.geometry.coordinates;
      if (pisteMode === 'official') setPisteMode('3d');
      scrollToMapCard();
      if (pisteMapInstance && pisteMapReady) {
        closeMapPopup();
        setFocusPin(coords);
        hasMapHighlight = true;
        syncClearBtn();
        showRestaurantPopup(feat.properties, feat.geometry.coordinates);
        const bearing = calcUphillBearing(r, pisteGeoCache[r.id]);
        pisteMapInstance.easeTo({
          center: coords,
          zoom: 14.5,
          pitch: pisteMode === '3d' ? 22 : 0,
          bearing,
          padding: { top: 56, bottom: 16, left: 16, right: 16 },
          duration: 550
        });
      }
    }

    function renderRestaurantCard(fc) {
      const card = document.getElementById('restaurantCard');
      const list = document.getElementById('restaurantList');
      const badge = document.getElementById('restCountBadge');
      const legItem = document.getElementById('restLegendItem');
      const filterRow = document.getElementById('restFilterRow');
      if (!card || !list) return;
      if (!fc || !fc.features || !fc.features.length) {
        card.style.display = 'none';
        if (legItem) legItem.style.display = 'none';
        if (filterRow) filterRow.style.display = 'none';
        window._activeRestFeatures = [];
        if (typeof _syncDeconflictedPois === 'function') _syncDeconflictedPois();
        else if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-restaurants')) {
          pisteMapInstance.getSource('ski-restaurants').setData({ type: 'FeatureCollection', features: [] });
        }
        return;
      }
      const isEn = state.lang === 'en';
      card.style.display = 'block';
      if (legItem) legItem.style.display = 'inline-flex';
      const hasCafe = fc.features.some(f => restCategoryMatch(f.properties.category || f.properties.kind, 'cafe'));
      const hasBar = fc.features.some(f => restCategoryMatch(f.properties.category || f.properties.kind, 'bar'));
      if (filterRow) {
        if (hasCafe || hasBar) {
          filterRow.style.display = 'flex';
          const opts = [
            { id: 'all', zh: `全部 (${fc.features.length})`, en: `All (${fc.features.length})` },
            { id: 'restaurant', zh: '🍴 餐廳', en: '🍴 Dining' },
            ...(hasCafe ? [{ id: 'cafe', zh: '☕ 咖啡', en: '☕ Café' }] : []),
            ...(hasBar ? [{ id: 'bar', zh: '🍺 酒吧', en: '🍺 Bar' }] : [])
          ];
          filterRow.innerHTML = opts.map(o => `<button class="filter-btn ${restFilter === o.id ? 'active' : ''}" onclick="setRestFilter('${o.id}')">${isEn ? o.en : o.zh}</button>`).join('');
        } else {
          filterRow.style.display = 'none';
        }
      }
      const indexed = fc.features.map((f, idx) => ({ f, idx })).filter(({ f }) => restCategoryMatch(f.properties.category || f.properties.kind, restFilter));
      badge.textContent = isEn ? `${indexed.length} Spots` : `${indexed.length} 間`;
      list.innerHTML = indexed.map(({ f, idx }) => {
        const p = f.properties;
        const icon = restCategoryIcon(p.category || p.kind);
        const zone = p.zone || p.area || '';
        const loc = isEn ? (p.locationEn || '') : (p.locationZh || '');
        const hrs = isEn ? (p.hoursEn || p.hours || '') : (p.hours || '');
        const seats = p.seats ? `${p.seats}${isEn ? ' seats' : ' 席'}` : '';
        const meta = [loc, hrs, seats].filter(Boolean).join(' · ');
        const must = isEn ? (p.mustEatEn || '') : (p.mustEatZh || '');
        const comment = isEn ? (p.commentEn || p.noteEn || '') : (p.commentZh || p.noteZh || '');
        return `<div class="rest-item" onclick="focusRestaurant(${idx})">
          <div class="rest-head">
            <span class="rest-name">${icon} ${p.name}</span>
            ${zone ? `<span class="rest-zone">${zone}</span>` : ''}
          </div>
          ${meta ? `<div class="rest-meta">${meta}</div>` : ''}
          ${must ? `<div class="rest-must">${isEn ? 'Must-Eat: ' : '必食：'}${must}</div>` : ''}
          ${comment ? `<div class="rest-comment">${comment}</div>` : ''}
          <div class="rest-actions">
            <span class="rest-locate">📍 ${isEn ? 'Locate on Map' : '喺地圖定位'}</span>
            ${p.sourceUrl ? `<a class="rest-src" href="${p.sourceUrl}" target="_blank" rel="noopener" onclick="event.stopPropagation()">${isEn ? 'Source ↗' : '官網/食評 ↗'}</a>` : ''}
          </div>
        </div>`;
      }).join('');
      window._activeRestFeatures = indexed.map(x => x.f);
      if (typeof _syncDeconflictedPois === 'function') _syncDeconflictedPois();
      else if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-restaurants')) {
        pisteMapInstance.getSource('ski-restaurants').setData({ type: 'FeatureCollection', features: window._activeRestFeatures });
      }
    }

    async function loadResortRestaurants() {
      restFilter = 'all';
      const r = getResort();
      const fc = await fetchResortRestaurants(r);
      if (getResort().id === r.id) renderRestaurantCard(fc);
    }

    const routeGeoCache = {};
    const routeGeoInFlight = {};
    let routeFilter = 'all';
    let activeRouteId = null;
    let hasMapHighlight = false;

    function toggleCardCollapse(id) {
      const el = document.getElementById(id);
      if (el) el.classList.toggle('collapsed');
    }

    function syncClearBtn() {
      const btn = document.getElementById('pmClearBtn');
      if (!btn) return;
      btn.textContent = state.lang === 'en' ? '✕ Clear' : '✕ 清除標示';
      btn.style.display = (hasMapHighlight && pisteMode !== 'official') ? 'inline-block' : 'none';
    }

    async function fetchResortRoutes(r) {
      if (r.id in routeGeoCache) return routeGeoCache[r.id];
      if (routeGeoInFlight[r.id]) return routeGeoInFlight[r.id];
      routeGeoInFlight[r.id] = (async () => {
        try {
          const res = await fetch(`./data/routes/${r.id}.json?v=20261205z24`);
          if (res.ok) {
            const data = await res.json();
            routeGeoCache[r.id] = data;
            return data;
          }
        } catch {}
        routeGeoCache[r.id] = null;
        return null;
      })().finally(() => { delete routeGeoInFlight[r.id]; });
      return routeGeoInFlight[r.id];
    }

    function setGateOverlay(zonePoly, returnPath, kind = 'gate') {
      if (!pisteMapInstance || !pisteMapReady) return;
      const zSrc = pisteMapInstance.getSource('ski-gate-zone');
      const rSrc = pisteMapInstance.getSource('ski-gate-return');
      if (zSrc) {
        zSrc.setData(Array.isArray(zonePoly) && zonePoly.length >= 4
          ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Polygon', coordinates: [zonePoly] }, properties: { kind } }] }
          : { type: 'FeatureCollection', features: [] });
      }
      if (rSrc) {
        rSrc.setData(Array.isArray(returnPath) && returnPath.length >= 2
          ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'LineString', coordinates: returnPath }, properties: { kind } }] }
          : { type: 'FeatureCollection', features: [] });
      }
    }

    function setSteepPin(coords, deg = null) {
      if (!pisteMapInstance || !pisteMapReady) return;
      const src = pisteMapInstance.getSource('ski-steep-pin');
      if (!src) return;
      src.setData(coords && deg != null
        ? { type: 'FeatureCollection', features: [{ type: 'Feature', geometry: { type: 'Point', coordinates: coords }, properties: { label: `${Math.round(deg)}°` } }] }
        : { type: 'FeatureCollection', features: [] });
    }

    function parseMaybeJson(v) {
      if (typeof v !== 'string') return v;
      try { return JSON.parse(v); } catch { return null; }
    }

    function calcPathUphillBearing(pathPts) {
      if (!Array.isArray(pathPts) || pathPts.length < 2) return null;
      const pTop = pathPts[0], pBot = pathPts[pathPts.length - 1];
      const cosL = Math.cos(((pTop[1] + pBot[1]) / 2) * Math.PI / 180);
      const dx = (pTop[0] - pBot[0]) * cosL;
      const dy = pTop[1] - pBot[1];
      if (Math.hypot(dx, dy) < 1e-5) return null;
      return ((Math.atan2(dx, dy) * 180 / Math.PI) + 360) % 360;
    }

    function fitPointsOnPisteMap(pts, maxZoom = 14.1, customBearing = null, customPitch = null) {
      if (!pisteMapInstance || !pisteMapReady || !pts || !pts.length) return;
      let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
      pts.forEach(pt => {
        if (!Array.isArray(pt) || pt.length < 2) return;
        if (pt[0] < minLon) minLon = pt[0]; if (pt[0] > maxLon) maxLon = pt[0];
        if (pt[1] < minLat) minLat = pt[1]; if (pt[1] > maxLat) maxLat = pt[1];
      });
      if (!isFinite(minLon)) return;
      const r = getResort();
      const bearing = pisteMode === '3d' ? (customBearing != null ? customBearing : calcUphillBearing(r, pisteGeoCache[r.id])) : 0;
      const pitch = pisteMode === '3d' ? (customPitch != null ? customPitch : 32) : 0;
      const padLon = Math.max(0.0012, (maxLon - minLon) * 0.22);
      const padLat = Math.max(0.0012, (maxLat - minLat) * 0.22);
      pisteMapInstance.fitBounds([[minLon - padLon, minLat - padLat], [maxLon + padLon, maxLat + padLat]], {
        padding: { top: 76, bottom: 58, left: 44, right: 44 },
        pitch,
        bearing,
        maxZoom,
        duration: 720
      });
    }

    function clearRouteHighlight(skipRender = false) {
      activeRouteId = null;
      hasMapHighlight = false;
      syncClearBtn();
      closeMapPopup();
      setFocusPin(null);
      setGateOverlay(null, null);
      setSteepPin(null);
      if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-route-highlight')) {
        pisteMapInstance.getSource('ski-route-highlight').setData({ type: 'FeatureCollection', features: [] });
      }
      if (!skipRender) renderRoutesPanel(routeGeoCache[state.resortId] || null, true);
    }

    function setRouteFilter(f) {
      routeFilter = f;
      renderRoutesPanel(routeGeoCache[state.resortId] || null, true);
    }

    function showGatePopup(props, lngLat, skipFit = false) {
      const isEn = state.lang === 'en';
      const rData = routeGeoCache[getResort().id];
      const fullFeat = (rData && rData.gates && rData.gates.features) ? rData.gates.features.find(f => f.properties && f.properties.id === props.id) : null;
      const p = fullFeat ? fullFeat.properties : props;
      const nm = isEn ? p.nameEn : p.nameZh;
      const kind = p.kind || 'gate';
      const icon = kind === 'gate' ? '🟠' : '🌲';
      const zonePoly = parseMaybeJson(p.zonePoly);
      const returnPath = parseMaybeJson(p.returnPath);
      const note = isEn ? p.noteEn : p.noteZh;
      const retLbl = isEn ? p.returnLabelEn : p.returnLabelZh;

      if ((zonePoly && zonePoly.length >= 4) || (returnPath && returnPath.length >= 2)) {
        setGateOverlay(zonePoly, returnPath, kind);
        setFocusPin(lngLat);
        hasMapHighlight = true;
        syncClearBtn();
        if (!skipFit) {
          const pts = [lngLat, ...(zonePoly || []), ...(returnPath || [])];
          const gBear = calcPathUphillBearing(returnPath);
          fitPointsOnPisteMap(pts, 14.0, gBear, 42);
        }
      }

      const noteHtml = note ? `<div class="ml-pop-sub" style="margin-top:5px;line-height:1.45;">${note}</div>` : '';
      const retHtml = retLbl ? `<div style="margin-top:6px;padding:5px 8px;border-radius:8px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.35);color:#7dd3fc;font-size:11.5px;font-weight:700;line-height:1.38;">${retLbl}</div>` : '';
      const isNisekoArea = state.resortId === 'niseko' || state.resortId === 'moiwa';
      const warnHtml = (zonePoly || returnPath) ? `<div style="margin-top:5px;font-size:10.5px;color:#94a3b8;line-height:1.35;">${isEn ? (isNisekoArea ? '⚠ Reference zone only — obey Ski Patrol & Niseko Rules.' : '⚠ Reference zone only — obey Ski Patrol & local resort rules.') : (isNisekoArea ? '⚠ 僅供方向參考，實際開放與路線請以巡邏隊及 Niseko Rules 為準。' : '⚠ 僅供方向參考，實際開放與路線請以當地巡邏隊及雪場安全守則為準。')}</div>` : '';
      setSteepPin(null); setTapHighlight(null);
      openMapPopup(lngLat, `<div class="mic-head"><div class="mic-title"><span>${icon} ${nm}</span>${p.elev ? `<span style="color:#fbbf24;font-size:11px;">${p.elev}</span>` : ''}</div><button class="mic-close" onclick="clearRouteHighlight()">✕</button></div>${noteHtml}${retHtml}${warnHtml}`);
    }

    function highlightRouteOnMap(rt) {
      if (!pisteMapInstance || !pisteMapReady || !rt) return;
      const r = getResort();
      const bundle = pisteGeoCache[r.id];
      const bearing = pisteMode === '3d' ? calcUphillBearing(r, bundle) : 0;
      const hiFeats = [];
      if (rt.path && rt.path.length >= 2) {
        hiFeats.push({ type: 'Feature', geometry: { type: 'LineString', coordinates: rt.path }, properties: {} });
      } else if (bundle && bundle.pistes && rt.pisteMatch && rt.pisteMatch.length) {
        const matchTerm = (nm, k) => {
          const kl = k.toLowerCase().trim();
          if (kl.startsWith('=')) {
            const exact = kl.slice(1).trim();
            return nm === exact || nm.split(',').some(s => s.trim() === exact);
          }
          return nm.includes(kl);
        };
        const matchedIdx = new Set();
        bundle.pistes.features.forEach((f, idx) => {
          const nm = (f.properties.name || '').toLowerCase().trim();
          if (rt.pisteMatch.some(k => matchTerm(nm, k))) matchedIdx.add(idx);
        });
        // Shortest-path bridge across connecting pistes (both named & unnamed) so scenic routes stay continuous
        const allFeats = bundle.pistes.features;
        if (matchedIdx.size > 1 && allFeats.length <= 1200) {
          if (!bundle._pisteAdj) {
            const n = allFeats.length;
            const ptsArr = allFeats.map(f => f.geometry.type === 'MultiLineString' ? f.geometry.coordinates.flat() : (f.geometry.coordinates || []));
            const bboxes = ptsArr.map(pts => {
              let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
              for (const p of pts) { if (p[0] < x0) x0 = p[0]; if (p[0] > x1) x1 = p[0]; if (p[1] < y0) y0 = p[1]; if (p[1] > y1) y1 = p[1]; }
              return [x0, y0, x1, y1];
            });
            const hav = (a, b) => {
              const dLat = (b[1] - a[1]) * 0.0174533, dLon = (b[0] - a[0]) * 0.0174533;
              const s = Math.sin(dLat / 2) ** 2 + Math.cos(a[1] * 0.0174533) * Math.cos(b[1] * 0.0174533) * Math.sin(dLon / 2) ** 2;
              return 12742000 * Math.asin(Math.sqrt(s));
            };
            const lens = ptsArr.map(pts => { let s = 0; for (let i = 1; i < pts.length; i++) s += hav(pts[i - 1], pts[i]); return s; });
            const adj = Array.from({ length: n }, () => []);
            for (let i = 0; i < n; i++) {
              const b1 = bboxes[i], p1 = ptsArr[i];
              for (let j = i + 1; j < n; j++) {
                const b2 = bboxes[j];
                if (Math.max(0, b1[0] - b2[2], b2[0] - b1[2]) * 85000 > 200 || Math.max(0, b1[1] - b2[3], b2[1] - b1[3]) * 111000 > 200) continue;
                let best = Infinity; const p2 = ptsArr[j];
                for (let a = 0; a < p1.length; a++) {
                  for (let b = 0; b < p2.length; b++) {
                    const d = hav(p1[a], p2[b]);
                    if (d < best) { best = d; if (best < 15) break; }
                  }
                  if (best < 15) break;
                }
                if (best <= 140) { adj[i].push([j, lens[j] + best * 2]); adj[j].push([i, lens[i] + best * 2]); }
              }
            }
            bundle._pisteAdj = adj;
          }
          const adj = bundle._pisteAdj, n = allFeats.length;
          const getComps = () => {
            const vis = new Set(), comps = [];
            for (const idx of matchedIdx) {
              if (vis.has(idx)) continue;
              const c = [], q = [idx]; vis.add(idx);
              while (q.length) {
                const u = q.shift(); c.push(u);
                for (const [v] of adj[u]) if (matchedIdx.has(v) && !vis.has(v)) { vis.add(v); q.push(v); }
              }
              comps.push(c);
            }
            return comps;
          };
          let comps = getComps(), guard = 0;
          while (comps.length > 1 && guard++ < 10) {
            let bestPath = null, bestCost = Infinity;
            for (let a = 0; a < comps.length; a++) {
              const targets = new Set();
              for (let b = 0; b < comps.length; b++) if (b !== a) comps[b].forEach(x => targets.add(x));
              const dist = new Float64Array(n).fill(Infinity), prev = new Int32Array(n).fill(-1), used = new Uint8Array(n);
              for (const s of comps[a]) dist[s] = 0;
              for (let it = 0; it < n; it++) {
                let u = -1, bd = Infinity;
                for (let i = 0; i < n; i++) if (!used[i] && dist[i] < bd) { bd = dist[i]; u = i; }
                if (u === -1 || bd >= bestCost || bd > 6000) break;
                used[u] = 1;
                if (targets.has(u)) {
                  const p = []; let cur = u;
                  while (cur !== -1) { p.push(cur); cur = prev[cur]; }
                  bestPath = p; bestCost = bd; break;
                }
                for (const [v, w] of adj[u]) { const nd = bd + w; if (nd < dist[v]) { dist[v] = nd; prev[v] = u; } }
              }
            }
            if (!bestPath) break;
            bestPath.forEach(idx => matchedIdx.add(idx));
            comps = getComps();
          }
        }
        matchedIdx.forEach(idx => hiFeats.push(allFeats[idx]));
      }
      if (pisteMapInstance.getSource('ski-route-highlight')) {
        pisteMapInstance.getSource('ski-route-highlight').setData({ type: 'FeatureCollection', features: hiFeats });
      }
      setGateOverlay(null, null);
      hasMapHighlight = hiFeats.length > 0;
      syncClearBtn();
      const rData = routeGeoCache[r.id];
      const gFeat = (rt.gateId && rData && rData.gates) ? rData.gates.features.find(f => f.properties.id === rt.gateId) : null;
      const zPoly = rt.zonePoly || (gFeat && gFeat.properties.zonePoly);
      const rPath = rt.returnPath || (gFeat && gFeat.properties.returnPath);
      if (hiFeats.length) {
        const pts = [];
        hiFeats.forEach(f => (f.geometry.coordinates || []).forEach(pt => pts.push(pt)));
        fitPointsOnPisteMap(pts, 13.8);
      } else if ((zPoly && zPoly.length >= 4) || (rPath && rPath.length >= 2)) {
        const pts = [...(gFeat ? [gFeat.geometry.coordinates] : []), ...(zPoly || []), ...(rPath || [])];
        const gBear = calcPathUphillBearing(rPath);
        fitPointsOnPisteMap(pts, 14.0, gBear, 42);
      } else if (rt.focusCoords) {
        pisteMapInstance.easeTo({
          center: rt.focusCoords,
          zoom: 14.2,
          pitch: pisteMode === '3d' ? 30 : 0,
          bearing,
          duration: 650
        });
      }
      closeMapPopup();
      const isEn = state.lang === 'en';
      if (gFeat || (zPoly && zPoly.length >= 4) || (rPath && rPath.length >= 2)) {
        const baseProps = gFeat ? gFeat.properties : {};
        const gProps = {
          ...baseProps,
          id: baseProps.id || rt.id,
          kind: baseProps.kind || 'gate',
          nameZh: baseProps.nameZh || rt.nameZh,
          nameEn: baseProps.nameEn || rt.nameEn,
          noteZh: baseProps.noteZh || rt.highlightZh,
          noteEn: baseProps.noteEn || rt.highlightEn,
          returnLabelZh: baseProps.returnLabelZh || rt.returnZh,
          returnLabelEn: baseProps.returnLabelEn || rt.returnEn,
          zonePoly: zPoly,
          returnPath: rPath
        };
        const gCoords = gFeat ? gFeat.geometry.coordinates : (rt.focusCoords || [r.lon, r.lat]);
        setFocusPin(gCoords);
        hasMapHighlight = true;
        syncClearBtn();
        showGatePopup(gProps, gCoords, true);
      } else {
        setFocusPin(null);
        const nm = isEn ? rt.nameEn : rt.nameZh;
        const lv = isEn ? rt.levelEn : rt.levelZh;
        const lift = isEn ? rt.liftEn : rt.liftZh;
        const hi = isEn ? rt.highlightEn : rt.highlightZh;
        const rawRet = isEn ? rt.returnEn : rt.returnZh;
        const ret = rawRet ? rawRet.replace(/^↩\s*(?:建議路線|Suggested line)\s*[:：]\s*/i, '') : '';
        const retLbl = rt.category === 'gate' ? (isEn ? 'Exit Line: ' : '出谷路線：') : (isEn ? 'Next Lift: ' : '落山接駁：');
        let kmTotal = 0;
        hiFeats.forEach(f => { kmTotal += calcLineKm(f.geometry && f.geometry.coordinates); });
        const kmPill = kmTotal >= 0.15 ? `<span style="font-size:10.5px;font-weight:700;padding:1px 7px;border-radius:999px;background:rgba(94,234,212,0.16);color:#5eead4;">${kmTotal.toFixed(1)} km</span>` : '';
        openMapPopup(rt.focusCoords || [r.lon, r.lat], `<div class="mic-head"><div class="mic-title"><span>${nm}</span>${kmPill}</div><button class="mic-close" onclick="clearRouteHighlight()">✕</button></div>${lv ? `<div class="ml-pop-sub" style="margin-top:4px;">${lv}</div>` : ''}${lift ? `<div class="ml-pop-sub" style="margin-top:5px;color:#cbd5e1;"><strong style="color:#5eead4;">${isEn ? 'Lift: ' : '搭車：'}</strong>${lift}</div>` : ''}${hi ? `<div class="ml-pop-sub" style="margin-top:4px;color:#e2e8f0;line-height:1.45;">${hi}</div>` : ''}${ret ? `<div class="ml-pop-sub" style="margin-top:4px;color:#93c5fd;"><strong style="color:#38bdf8;">${retLbl}</strong>${ret}</div>` : ''}`);
      }
    }

    function focusRouteOnMap(idx) {
      const r = getResort();
      const data = routeGeoCache[r.id];
      if (!data || !data.routes || !data.routes[idx]) return;
      const rt = data.routes[idx];
      if (activeRouteId === rt.id) {
        clearRouteHighlight();
        return;
      }
      activeRouteId = rt.id;
      renderRoutesPanel(data, true);
      if (pisteMode === 'official') setPisteMode('3d');
      scrollToMapCard();
      if (pisteMapReady && pisteGeoCache[r.id]) setTimeout(() => highlightRouteOnMap(rt), 120);
      else setTimeout(() => highlightRouteOnMap(rt), 480);
    }

    function renderRoutesPanel(data, keepHighlight = false) {
      const card = document.getElementById('routesCard');
      const list = document.getElementById('routesList');
      const badge = document.getElementById('routesCountBadge');
      const filterRow = document.getElementById('routeFilterRow');
      const wxBanner = document.getElementById('routesWxBanner');
      if (!card || !list || !badge) return;
      const isEn = state.lang === 'en';
      if (!data || !data.routes || !data.routes.length) {
        card.style.display = 'none';
        if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-gates')) {
          pisteMapInstance.getSource('ski-gates').setData({ type: 'FeatureCollection', features: [] });
          if (!keepHighlight && pisteMapInstance.getSource('ski-route-highlight')) pisteMapInstance.getSource('ski-route-highlight').setData({ type: 'FeatureCollection', features: [] });
        }
        return;
      }
      card.style.display = 'block';
      if (wxBanner && state.data && state.data.summit) {
        const sCur = state.data.summit.current;
        const maxGust = Math.max(sCur.wind_gusts_10m || 0, state.data.summit.daily.wind_gusts_10m_max[0] || 0);
        const visM = state.data.summit.hourly.visibility ? state.data.summit.hourly.visibility[0] : 10000;
        if (maxGust >= 40 || visM < 2500) {
          wxBanner.style.display = 'block';
          document.getElementById('routesWxTitle').textContent = isEn ? '⚠ Summit Wind / Visibility Alert' : '⚠ 山頂風雪／能見度提醒';
          document.getElementById('routesWxBody').textContent = isEn
            ? `Summit gusts ${fmtWind(maxGust)} · Visibility ${fmtVis(visM)} — use caution near tree zones & BC gates.`
            : `目前山頂陣風 ${fmtWind(maxGust)} · 能見度 ${fmtVis(visM)} — 進樹林區／出界 Gate 務必評估風險並戴頭盔與雪崩裝備。`;
        } else {
          wxBanner.style.display = 'none';
        }
      }
      const isJp = getResort().country === 'JP' || getResort().id === 'treblecone' || getResort().id === 'remarkables';
      const allowedRoutes = data.routes.map((rt, idx) => ({ rt, idx })).filter(({ rt }) => isJp || rt.category !== 'gate');
      const rTitle = document.getElementById('routesCardTitle');
      if (rTitle) rTitle.textContent = isJp ? (isEn ? 'Scenic Runs · Gate Info' : '必滑風景路線 · Gate 入口') : (isEn ? 'Must-Ski Scenic Runs' : '必滑風景路線');
      if (!allowedRoutes.length) {
        card.style.display = 'none';
        if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-gates')) {
          pisteMapInstance.getSource('ski-gates').setData({ type: 'FeatureCollection', features: [] });
        }
        return;
      }
      const scCnt = allowedRoutes.filter(({ rt }) => rt.category === 'scenic').length;
      const gtCnt = allowedRoutes.filter(({ rt }) => rt.category === 'gate').length;
      if (!isJp && routeFilter === 'gate') routeFilter = 'all';
      if (filterRow) {
        if (isJp && gtCnt > 0) {
          filterRow.style.display = 'flex';
          const opts = [
            { id: 'all', zh: `全部 (${allowedRoutes.length})`, en: `All (${allowedRoutes.length})` },
            { id: 'scenic', zh: `📸 風景路線 (${scCnt})`, en: `📸 Scenic (${scCnt})` },
            { id: 'gate', zh: `🟠 Gate／樹林簡介 (${gtCnt})`, en: `🟠 Gates / Trees (${gtCnt})` }
          ];
          filterRow.innerHTML = opts.map(o => `<button class="filter-btn ${routeFilter === o.id ? 'active' : ''}" onclick="setRouteFilter('${o.id}')">${isEn ? o.en : o.zh}</button>`).join('');
        } else {
          filterRow.style.display = 'none';
        }
      }
      const indexed = allowedRoutes.filter(({ rt }) => routeFilter === 'all' || rt.category === routeFilter);
      badge.textContent = isEn ? `${indexed.length} Picks` : `${indexed.length} 項`;
      list.innerHTML = indexed.map(({ rt, idx }) => {
        const isGate = rt.category === 'gate';
        const isActive = activeRouteId === rt.id;
        const btnLabel = isActive
          ? (isEn ? '✕ Clear Highlight' : '✕ 清除標示')
          : (isGate ? (isEn ? '📍 Locate Gate on Map' : '📍 喺地圖定位入口') : (isEn ? '📍 Show on 3D Map' : '📍 喺 3D 地圖標示'));
        const rawRet = isEn ? rt.returnEn : rt.returnZh;
        const ret = rawRet ? rawRet.replace(/^↩\s*(?:建議路線|Suggested line)\s*[:：]\s*/i, '') : '';
        const retLbl = isGate ? (isEn ? 'Exit Line:' : '出谷路線：') : (isEn ? 'Next Lift:' : '落山接駁：');
        return `<div class="route-card ${isGate ? 'offpiste' : ''}"><div class="route-head"><div class="route-name">${isEn ? rt.nameEn : rt.nameZh}</div><span class="route-badge ${isGate ? 'offpiste' : ''}">${isEn ? rt.badgeEn : rt.badgeZh}</span></div><div class="route-meta">${isEn ? rt.levelEn : rt.levelZh}</div><div class="route-step"><strong>${isEn ? 'Lift:' : '搭車：'}</strong>${isEn ? rt.liftEn : rt.liftZh}</div><div class="route-step"><strong>${isGate ? (isEn ? 'Overview:' : '簡介：') : (isEn ? 'Highlight:' : '亮點：')}</strong>${isEn ? rt.highlightEn : rt.highlightZh}</div>${ret ? `<div class="route-step"><strong>${retLbl}</strong>${ret}</div>` : ''}<div class="route-actions"><button class="route-btn ${isActive ? 'active' : ''}" onclick="focusRouteOnMap(${idx})">${btnLabel}</button></div></div>`;
      }).join('');
      if (pisteMapInstance && pisteMapReady && pisteMapInstance.getSource('ski-gates')) {
        pisteMapInstance.getSource('ski-gates').setData((isJp && data.gates) ? data.gates : { type: 'FeatureCollection', features: [] });
        if (!keepHighlight && pisteMapInstance.getSource('ski-route-highlight')) pisteMapInstance.getSource('ski-route-highlight').setData({ type: 'FeatureCollection', features: [] });
      }
    }

    async function loadResortRoutes() {
      routeFilter = 'all';
      activeRouteId = null;
      hasMapHighlight = false;
      syncClearBtn();
      closeMapPopup();
      setGateOverlay(null, null);
      setSteepPin(null);
      const r = getResort();
      const data = await fetchResortRoutes(r);
      if (getResort().id === r.id) renderRoutesPanel(data);
    }


    function initMap() {
      if (mapInstance) return;
      if (typeof L === 'undefined') {
        loadVendorLib('leaflet', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css', 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js')
          .then(() => initMap()).catch(() => {});
        return;
      }
      mapInstance = L.map('skiMap', { zoomControl: true }).setView([43.1, 141.7], 7);
      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
        maxZoom: 18
      }).addTo(mapInstance);
      renderMapMarkers();
    }

    function renderMapMarkers() {
      if (!mapInstance) return;
      mapMarkers.forEach(m => mapInstance.removeLayer(m));
      mapMarkers = [];
      const t = I18N[state.lang], isEn = state.lang === 'en';
      RESORTS.forEach(r => {
        const isSelected = r.id === state.resortId;
        const fill = r.ikon ? '#fbbf24' : '#5eead4';
        const marker = L.circleMarker([r.lat, r.lon], {
          radius: isSelected ? 10 : 7,
          fillColor: fill,
          color: isSelected ? '#ffffff' : '#0c100f',
          weight: isSelected ? 3 : 1.5,
          opacity: 1,
          fillOpacity: isSelected ? 1 : 0.85
        }).addTo(mapInstance);

        const popupHtml = `
          <div class="popup-box">
            <div class="popup-title">
              <span>${isEn ? r.nameEn : r.nameZh}</span>
              ${r.ikon ? '<span class="ikon-pill">IKON</span>' : ''}
            </div>
            <div class="popup-sub">${t.elevation}: ${fmtElev(r.baseElev)}–${fmtElev(r.summitElev)}</div>
            <button class="popup-btn" onclick="selectResort('${r.id}', true)">${t.switchHere}</button>
          </div>`;
        marker.bindPopup(popupHtml);
        mapMarkers.push(marker);
      });
    }

    function zoomMap(zone) {
      if (!mapInstance) initMap();
      if (!mapInstance) return;
      if (zone === 'hokkaido') mapInstance.setView([43.1, 141.7], 7);
      else if (zone === 'honshu') mapInstance.setView([37.8, 139.3], 7);
      else if (zone === 'cnkr') mapInstance.setView([40.8, 124.0], 5);
      else if (zone === 'nz') mapInstance.setView([-44.3, 170.0], 7);
      else if (zone === 'europe') mapInstance.setView([45.8, 8.2], 6);
      else if (zone === 'current') {
        const r = getResort();
        mapInstance.setView([r.lat, r.lon], 10);
      } else {
        mapInstance.fitBounds([[-46, 0], [48, 174]], { padding: [16, 16] });
      }
    }

