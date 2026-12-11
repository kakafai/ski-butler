    function resortLocalMinutes(tz) {
      try {
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz || 'Asia/Tokyo', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()).split(':');
        return parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
      } catch { return null; }
    }

    function parseLiftHours(hoursStr) {
      const m = (hoursStr || '').match(/(\d{1,2}):(\d{2})\s*[–\-~]\s*(\d{1,2}):(\d{2})/);
      if (!m) return null;
      const startM = parseInt(m[1], 10) * 60 + parseInt(m[2], 10);
      const endM = parseInt(m[3], 10) * 60 + parseInt(m[4], 10);
      if (endM <= startM) return null;
      return { startM, endM };
    }

    function effectiveLiftStatus(l) {
      return l && l.status ? l.status : 'closed';
    }

    function liftPillMeta(st, hoursStr, r, isEn) {
      if (st === 'unknown') return { cls: 'closed', text: isEn ? 'Check Site' : '現場為準' };
      if (st === 'closed') return { cls: 'closed', text: isEn ? 'Closed' : '停運' };
      if (st === 'standby') return { cls: 'standby', text: isEn ? 'Standby' : '待機/慢行' };
      return { cls: 'open', text: isEn ? 'Open' : '運行中' };
    }

    const _liftPreNorm = s => {
      let t = (s || '').replace(/[０-９]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0xfee0));
      if (/[\u3040-\u30ff\u4e00-\u9fff]/.test(t) && typeof jaToEnLabel === 'function') t = jaToEnLabel(t);
      return t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/œ/g, 'oe').replace(/ß/g, 'ss')
        .replace(/Ⅱ/g, ' 2 ').replace(/Ⅲ/g, ' 3 ')
        .replace(/羊蹄|yotei/g, 'west')
        .replace(/サホロ/g, 'sahoro ')
        .replace(/ペアリフト|ペア/g, ' pair ')
        .replace(/ゴンドラ/g, ' gondola ')
        .replace(/ロープウェ[イー]?/g, ' ropeway ')
        .replace(/エ[クキ]スプレス/g, ' express ')
        .replace(/\bace family quad #?1\b/g, 'ace family quad')
        .replace(/\bking holiday pair #?1\b/g, 'king holiday pair')
        .replace(/\bmarchen\s*#?1\b/g, 'marchen')
        .replace(/\btenjintoge\b/g, 'tenjin touge')
        .replace(/\bskyliner\b/g, 'sky liner')
        .replace(/\btomi\b/g, 'toomi')
        .replace(/\bsky\s*four\b/g, 'sky 4')
        .replace(/\bline\s+([ab])\b/g, ' $1 ')
        .replace(/\bline\s*([a-e])\b/g, ' line $1 ')
        .replace(/\btp\b/g, 'tapis ')
        .replace(/\bsunkid\b/g, 'sun kid ')
        .replace(/\bs\./g, 'santa ')
        .replace(/第(\d+)|(\d+)号線/g, ' $1$2 ')
        .replace(/\b(?:1st|first)\b/g, ' 1 ')
        .replace(/\b(?:2nd|second)\b/g, ' 2 ')
        .replace(/\b(?:3rd|third)\b/g, ' 3 ')
        .replace(/\b([4-9])th\b/g, ' $1 ')
        .replace(/\bsixth\b/g, ' 6 ')
        .replace(/\bseventh\b/g, ' 7 ')
        .replace(/\beighth\b/g, ' 8 ')
        .replace(/\bno\.?\s*(\d+)/g, ' $1 ');
    };
    const _liftIsGond = s => /\b(gondola|ropeway|cable|cabin)\b/.test(_liftPreNorm(s));
    const _liftHasCarpetKw = s => /\b(tappeto|tapis|carpet|forderband|foerderband|magic_carpet|sun kid)\b/.test(_liftPreNorm(s));
    const _liftSeatType = s => {
      const p = _liftPreNorm(s);
      if (/\bsingle\b/.test(p)) return 'single';
      if (/\bpair\b/.test(p)) return 'pair';
      if (/\btriple\b/.test(p)) return 'triple';
      if (/\b(quad|quattro)\b/.test(p)) return 'quad';
      return '';
    };
    const _liftNums = s => (_liftPreNorm(s).match(/\d+/g) || []).join(',');
    const _liftWords = s => {
      const p = _liftPreNorm(s);
      const w = p
        .replace(/\b(gondola|ropeway|cable|chairlift|chair|double|pair|quad|quattro|triple|single|sixpack|hooded|romance|lift|express|swift|high-speed|high|speed|person|number|no|line|tappeto|tapis|carpet|forderband|foerderband|tlc)\b/g, ' ')
        .replace(/(クワッドリフト|クワッド|リフト|超高速|高速)/g, ' ')
        .split(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/).filter(Boolean);
      return w.length ? w : p.replace(/\b(lift|chairlift|chair)\b/g, ' ').split(/[^a-z0-9\u3040-\u30ff\u4e00-\u9fff]+/).filter(Boolean);
    };
    const _liftTokens = (s, kind) => {
      const w = _liftWords(s);
      if (/\bpair\b/.test(_liftPreNorm(s)) && w.every(t => /^\d+$/.test(t))) w.push('pair');
      return {
        tk: [...w].sort().join('|'),
        nk: w.join(''),
        ws: new Set(w),
        isRoute: /\s[-–—]\s/.test(s || ''),
        g: _liftIsGond(s),
        cKw: _liftHasCarpetKw(s),
        isC: kind === 'carpet' || _liftHasCarpetKw(s),
        seat: _liftSeatType(s),
        num: _liftNums(s)
      };
    };
    const _liftDistinctMods = new Set(['upper', 'lower', 'family', 'center', 'king', 'ace', 'west', 'east', 'north', 'south', 'pair', 'single', 'triple', 'quad', 'new', 'sun', 'kid', 'baby', 'mini', 'petit', 'grand']);
    function scoreLiftMatch(aStr, bStr, bKind) {
      const a = _liftTokens(aStr), b = _liftTokens(bStr, bKind);
      if (!a.nk || !b.nk) return 0;
      if (a.g !== b.g || a.num !== b.num) return 0;
      if (a.cKw && !b.isC) return 0;
      if (b.cKw && !a.isC) return 0;
      if (a.seat && b.seat && a.seat !== b.seat) return 0;
      if (a.tk === b.tk || a.nk === b.nk) return 1000;
      const [sm, bg] = a.ws.size <= b.ws.size ? [a.ws, b.ws] : [b.ws, a.ws];
      if (!sm.size || ![...sm].some(w => !/^\d+$/.test(w))) return 0;
      if ((a.isRoute || b.isRoute) && sm.size < 2) return 0;
      if (![...sm].every(w => bg.has(w))) return 0;
      if ([...bg].some(w => !sm.has(w) && _liftDistinctMods.has(w))) return 0;
      return 500 + sm.size * 10 - (bg.size - sm.size);
    }

    function matchLiveLiftStatus(liftName, liftKind) {
      const r = getResort();
      const resortsMap = liftDataCache && liftDataCache.resorts;
      let entry = resortsMap && liftDataCache.resorts[r.id];
      if ((r.id === 'shiga' || r.id === 'yokoteyama') && resortsMap) {
        const a1 = (resortsMap.shiga && resortsMap.shiga.areas) || [];
        const a2 = (resortsMap.yokoteyama && resortsMap.yokoteyama.areas) || [];
        if (a1.length || a2.length) entry = { areas: [...a1, ...a2] };
      } else if ((r.id === 'goryu' || r.id === 'hakuba47') && resortsMap) {
        const a1 = (resortsMap.goryu && resortsMap.goryu.areas) || [];
        const a2 = (resortsMap.hakuba47 && resortsMap.hakuba47.areas) || [];
        if (a1.length || a2.length) entry = { areas: [...a1, ...a2] };
      } else if ((r.id === 'cortina' || r.id === 'norikura') && resortsMap) {
        const a1 = (resortsMap.cortina && resortsMap.cortina.areas) || [];
        const a2 = (resortsMap.norikura && resortsMap.norikura.areas) || [];
        if (a1.length || a2.length) entry = { areas: [...a1, ...a2] };
      }
      if (!entry || !entry.areas || !liftName) return 'unknown';
      const allLifts = [];
      for (const a of entry.areas) for (const l of a.lifts) allLifts.push(l);
      const aliases = liftName.split(',').map(x => x.trim()).filter(Boolean);
      let bestScore = 0, bestLift = null;
      for (const al of aliases) {
        for (const l of allLifts) {
          const sc = scoreLiftMatch(l.name, al, liftKind);
          if (sc > bestScore) { bestScore = sc; bestLift = l; if (sc >= 1000) return effectiveLiftStatus(l, r); }
        }
      }
      return bestLift ? effectiveLiftStatus(bestLift, r) : 'unknown';
    }

    let liftFeedError = false;
    let liftFeedInFlight = false;

    async function loadLiftStatus() {
      if (liftFeedInFlight) return;
      liftFeedInFlight = true;
      const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
      const timer = ctrl ? setTimeout(() => ctrl.abort(), 8000) : null;
      try {
        const fetchOpts = { cache: 'no-cache' };
        if (ctrl) fetchOpts.signal = ctrl.signal;
        const res = await fetch('./lift-status.json', fetchOpts);
        if (!res.ok) throw new Error('HTTP ' + res.status);
        liftDataCache = await res.json();
        liftFeedError = false;
        const r = getResort();
        if (!pisteGeoCache[r.id] && !pisteGeoInFlight[r.id] && typeof ensureLiftVectorsAndRender === 'function') ensureLiftVectorsAndRender();
        renderLiftStatus();
        if (state.data) renderAll();
        if (pisteGeoCache[r.id]) applyPisteGeoData(pisteGeoCache[r.id]);
      } catch {
        liftFeedError = true;
        renderLiftStatus();
      } finally {
        if (timer) clearTimeout(timer);
        liftFeedInFlight = false;
      }
    }

    let liftFilter = 'all';
    let collapsedLiftAreas = {};
    let selectedLiftKey = null;

    function setLiftFilter(f) {
      liftFilter = f;
      renderLiftStatus();
    }

    function toggleLiftAreaCollapse(area) {
      collapsedLiftAreas[area] = !collapsedLiftAreas[area];
      renderLiftStatus();
    }

    function toggleAllLiftAreas() {
      const r = getResort();
      const entry = liftDataCache && liftDataCache.resorts && liftDataCache.resorts[r.id];
      const names = [...document.querySelectorAll('#liftStatusBody .lift-area-group')].map(el => el.dataset.area).filter(Boolean);
      const areaNames = names.length ? names : ((entry && entry.areas) || []).map(a => a.area);
      const allCollapsed = areaNames.length > 0 && areaNames.every(a => collapsedLiftAreas[a]);
      areaNames.forEach(a => { collapsedLiftAreas[a] = !allCollapsed; });
      renderLiftStatus();
    }

    function getCountableGeoLifts(r, bundle) {
      if (!bundle || !bundle.lifts || !bundle.lifts.features) return [];
      const seenNames = new Set();
      const out = [];
      for (const f of bundle.lifts.features) {
        const raw = (f.properties && f.properties.name) || '';
        const kind = (f.properties && f.properties.kind) || '';
        if (kind === 'carpet' && /^magic_carpet$/i.test(raw.trim())) continue;
        const pts = (f.geometry && f.geometry.coordinates) || [];
        if (r && r.id === 'yokoteyama' && !pts.some(pt => pt[1] < 36.700)) continue;
        if (r && r.id === 'shiga' && !pts.some(pt => pt[1] >= 36.700)) continue;
        if (r && r.id === 'hakuba47' && !/line|ライン/i.test(raw)) continue;
        if (r && r.id === 'goryu' && /line|ライン/i.test(raw)) continue;
        if (r && r.id === 'cortina' && !/cortina|コルチナ/i.test(raw)) continue;
        if (r && r.id === 'norikura' && /cortina|コルチナ/i.test(raw)) continue;
        const key = (typeof formatMapLabel === 'function' ? formatMapLabel(raw, r.country) : raw).toLowerCase().trim();
        if (key && seenNames.has(key)) continue;
        if (key) seenNames.add(key);
        out.push(f);
      }
      return out;
    }

    async function ensureLiftVectorsAndRender() {
      const r = getResort();
      if (!pisteGeoCache[r.id]) await fetchResortSkiVectors(r);
      if (getResort().id === r.id) renderLiftStatus();
    }

    function calcLineKm(coords) {
      if (!coords || coords.length < 2) return 0;
      let total = 0;
      for (let i = 1; i < coords.length; i++) {
        const [lon1, lat1] = coords[i - 1], [lon2, lat2] = coords[i];
        const rad = Math.PI / 180;
        const dLat = (lat2 - lat1) * rad;
        const dLon = (lon2 - lon1) * rad * Math.cos(((lat1 + lat2) / 2) * rad);
        total += Math.hypot(dLat, dLon) * 6371;
      }
      return total;
    }

    function findLiftFeature(apiName, bundle) {
      if (!bundle || !bundle.lifts || !bundle.lifts.features) return null;
      let bestScore = 0, bestFeat = null;
      for (const f of bundle.lifts.features) {
        for (const al of (f.properties.name || '').split(',').map(x => x.trim()).filter(Boolean)) {
          const sc = scoreLiftMatch(apiName, al, f.properties.kind);
          if (sc > bestScore) { bestScore = sc; bestFeat = f; if (sc >= 1000) return f; }
        }
      }
      return bestFeat;
    }

    function liftTypeSvg(isGond) {
      if (isGond === 'carpet') {
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="vertical-align:-3px;flex:0 0 auto;"><path d="M12 16.5h9v3h-6.5z" fill="#38bdf8" opacity="0.3"/><path d="M3 16.5h18M3 19.5h18" stroke="#38bdf8" stroke-width="1.6" stroke-linecap="round"/><path d="M4.5 18h8" stroke="#fb923c" stroke-width="1.5" stroke-linecap="round"/><circle cx="11.5" cy="5.5" r="1.7" fill="#e2e8f0"/><path d="M11 8.2L8.8 11.6l2.2 2.8-2 3" stroke="#e2e8f0" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><path d="M11 9l2.6 3.2M13.6 12.2l-5.8 2.8" stroke="#e2e8f0" stroke-width="1.3" stroke-linecap="round"/></svg>`;
      }
      if (isGond) {
        return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="vertical-align:-3px;flex:0 0 auto;"><path d="M12 2v4m-4-4h8" stroke="#94a3b8" stroke-width="1.8" stroke-linecap="round"/><rect x="4.5" y="7" width="15" height="13" rx="4" fill="#1e293b" stroke="#e2e8f0" stroke-width="1.7"/><rect x="7" y="9.5" width="10" height="5.5" rx="1.5" fill="#38bdf8" opacity="0.85"/><path d="M6 17.2h12" stroke="#fb923c" stroke-width="2" stroke-linecap="round"/></svg>`;
      }
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" style="vertical-align:-3px;flex:0 0 auto;"><path d="M12 2.2h3.2c.8 0 1.3.6 1.1 1.4l-.8 3.2c-.2.6-.7 1-1.3 1H12" stroke="#fb923c" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/><circle cx="11.8" cy="2.2" r="1.3" fill="#e2e8f0"/><path d="M8 8.2h8c1.3 0 2.2 1 2 2.3l-.9 5.5c-.2 1.1-1.1 1.8-2.2 1.8H9.1c-1.1 0-2-.7-2.2-1.8L6 10.5c-.2-1.3.7-2.3 2-2.3z" stroke="#e2e8f0" stroke-width="1.6"/><rect x="8.2" y="13" width="7.6" height="3.4" rx="1.2" fill="#fb923c"/><path d="M7.2 15.5h9.6M9.5 15.5v5.3M14.5 15.5v5.3M7.5 21h9" stroke="#e2e8f0" stroke-width="1.5" stroke-linecap="round"/></svg>`;
    }

    function toggleSelectLift(key) {
      selectedLiftKey = (selectedLiftKey === key) ? null : key;
      renderLiftStatus();
    }

    function jumpToLift3D(apiName) {
      const r = getResort();
      const bundle = pisteGeoCache[r.id];
      const feat = findLiftFeature(apiName, bundle);
      switchTab('resort');
      if (pisteMode === 'official') setPisteMode('3d');
      const focus = () => {
        if (!pisteMapInstance || !pisteMapReady || !feat) return;
        const bearing = pisteMode === '3d' ? calcUphillBearing(r, bundle) : 0;
        if (pisteMapInstance.getSource('ski-route-highlight')) {
          pisteMapInstance.getSource('ski-route-highlight').setData({ type: 'FeatureCollection', features: [feat] });
        }
        hasMapHighlight = true;
        syncClearBtn();
        const coords = feat.geometry.coordinates || [];
        let minLon = Infinity, minLat = Infinity, maxLon = -Infinity, maxLat = -Infinity;
        coords.forEach(pt => {
          if (pt[0] < minLon) minLon = pt[0]; if (pt[0] > maxLon) maxLon = pt[0];
          if (pt[1] < minLat) minLat = pt[1]; if (pt[1] > maxLat) maxLat = pt[1];
        });
        if (isFinite(minLon)) {
          const padLon = Math.max(0.001, (maxLon - minLon) * 0.2);
          const padLat = Math.max(0.001, (maxLat - minLat) * 0.2);
          pisteMapInstance.fitBounds([[minLon - padLon, minLat - padLat], [maxLon + padLon, maxLat + padLat]], {
            padding: { top: 80, bottom: 64, left: 52, right: 52 },
            pitch: pisteMode === '3d' ? 28 : 0, bearing, maxZoom: 14.0, duration: 650
          });
        }
        closeMapPopup();
        setFocusPin(null);
      };
      setTimeout(() => {
        scrollToMapCard();
        if (pisteMapReady && pisteGeoCache[r.id]) setTimeout(focus, 120);
        else setTimeout(focus, 550);
      }, 120);
    }

    const liftMiniCache = {};
    function getLiftMiniBase(r, bundle) {
      const cached = liftMiniCache[r.id];
      if (cached && cached.bundle === bundle) return cached;
      const bearingRad = (calcUphillBearing(r, bundle) || 0) * Math.PI / 180;
      const cosLat = Math.cos(r.lat * Math.PI / 180);
      const cosB = Math.cos(bearingRad), sinB = Math.sin(bearingRad);
      const proj = ([lon, lat]) => {
        const x0 = (lon - r.lon) * cosLat;
        const y0 = (lat - r.lat);
        return [x0 * cosB - y0 * sinB, -(x0 * sinB + y0 * cosB)];
      };
      const inMiniZone = pt => {
        if (r.id === 'yokoteyama') return pt[1] < 36.700;
        if (r.id === 'shiga') return pt[1] >= 36.700;
        const maxDLon = r.country === 'EU' ? 0.30 : 0.08;
        const maxDLat = r.country === 'EU' ? 0.25 : 0.06;
        return Math.abs(pt[0] - r.lon) <= maxDLon && Math.abs(pt[1] - r.lat) <= maxDLat;
      };
      let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
      const addBounds = fc => (fc && fc.features || []).forEach(f => (f.geometry.coordinates || []).forEach(pt => {
        if (!inMiniZone(pt)) return;
        const [x, y] = proj(pt);
        if (x < minX) minX = x; if (x > maxX) maxX = x;
        if (y < minY) minY = y; if (y > maxY) maxY = y;
      }));
      addBounds(bundle.lifts);
      addBounds(bundle.pistes);
      const W = 380, H = 195, pad = 20;
      const spanX = Math.max(1e-5, maxX - minX), spanY = Math.max(1e-5, maxY - minY);
      const sc = Math.min((W - pad * 2) / spanX, (H - pad * 2) / spanY);
      const ox = (W - spanX * sc) / 2, oy = (H - spanY * sc) / 2;
      const toXY = pt => {
        const [x, y] = proj(pt);
        return [ox + (x - minX) * sc, oy + (y - minY) * sc];
      };
      // Merge all background pistes into ONE lightweight SVG <path> with 1.8px vertex decimation
      const dParts = [];
      (bundle.pistes && bundle.pistes.features || []).forEach(f => {
        const raw = f.geometry.coordinates || [];
        let started = false, lx = 0, ly = 0;
        for (let i = 0; i < raw.length; i++) {
          if (!inMiniZone(raw[i])) continue;
          const [sx, sy] = toXY(raw[i]);
          if (!started) {
            dParts.push(`M${sx.toFixed(1)} ${sy.toFixed(1)}`);
            lx = sx; ly = sy; started = true;
          } else if (i === raw.length - 1 || Math.hypot(sx - lx, sy - ly) >= 1.8) {
            dParts.push(`L${sx.toFixed(1)} ${sy.toFixed(1)}`);
            lx = sx; ly = sy;
          }
        }
      });
      const pistePathSvg = dParts.length
        ? `<path d="${dParts.join('')}" fill="none" stroke="rgba(255,255,255,0.13)" stroke-width="1.2" stroke-linecap="round"/>`
        : '';
      // Precompute lift SVG geometry once per resort
      const liftGeoms = bundle.lifts.features.map(f => {
        const pts = (f.geometry.coordinates || []).filter(inMiniZone);
        if (pts.length < 2) return null;
        const xy = pts.map(toXY);
        const pStr = xy.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(' ');
        const midI = Math.max(0, Math.floor((xy.length - 1) / 2));
        const aPt = xy[midI], bPt = xy[Math.min(xy.length - 1, midI + 1)];
        const mx = ((aPt[0] + bPt[0]) * 0.5).toFixed(1);
        const my = ((aPt[1] + bPt[1]) * 0.5).toFixed(1);
        const ang = (Math.atan2(xy[xy.length - 1][1] - xy[0][1], xy[xy.length - 1][0] - xy[0][0]) * 180 / Math.PI).toFixed(1);
        const pxLen = Math.hypot(xy[xy.length - 1][0] - xy[0][0], xy[xy.length - 1][1] - xy[0][1]);
        return {
          feat: f,
          pStr,
          x1: xy[0][0].toFixed(1),
          y1: xy[0][1].toFixed(1),
          x2: xy[xy.length - 1][0].toFixed(1),
          y2: xy[xy.length - 1][1].toFixed(1),
          mx,
          my,
          ang,
          pxLen
        };
      }).filter(Boolean);
      const res = { bundle, W, H, pistePathSvg, liftGeoms };
      liftMiniCache[r.id] = res;
      return res;
    }

    function renderLiftMiniMap(r, bundle, liftItems) {
      const wrap = document.getElementById('liftMiniMapWrap');
      if (!wrap) return;
      const isEn = state.lang === 'en';
      if (!bundle) {
        wrap.style.display = 'block';
        wrap.innerHTML = `<div class="lift-mini-bar empty">${isEn ? 'Loading lift map…' : '正在載入纜車路線圖…'}</div>`;
        if (!pisteGeoInFlight[r.id]) ensureLiftVectorsAndRender();
        return;
      }
      if (!bundle.lifts || !bundle.lifts.features || !bundle.lifts.features.length) {
        wrap.style.display = 'none';
        return;
      }
      wrap.style.display = 'block';
      const base = getLiftMiniBase(r, bundle);
      const featToItem = new Map();
      liftItems.forEach(it => {
        if (!it.feat) return;
        const prev = featToItem.get(it.feat);
        if (!prev || it.key === selectedLiftKey || (prev.key !== selectedLiftKey && prev.st !== 'open' && it.st === 'open')) {
          featToItem.set(it.feat, it);
        }
      });
      const showMiniArrows = true;
      const liftSvg = base.liftGeoms.map(g => {
        const f = g.feat;
        const it = featToItem.get(f);
        const st = it ? it.st : matchLiveLiftStatus(f.properties.name, f.properties.kind);
        const isSel = it && selectedLiftKey === it.key;
        const col = isSel ? '#fde047' : st === 'open' ? '#fb923c' : st === 'standby' ? '#bef264' : '#64748b';
        const sw = (f.properties.kind === 'gondola' ? 4.2 : 2.6) + (isSel ? 1.8 : 0);
        const clickAttr = it ? `onclick="event.stopPropagation();toggleSelectLift('${it.key.replace(/'/g, "\\'")}')" style="cursor:pointer;"` : '';
        const arrowSvg = (showMiniArrows && g.pxLen >= 16 && f.properties.kind !== 'carpet')
          ? `<polygon points="4.6,0 -3.2,-3.1 -1.5,0 -3.2,3.1" transform="translate(${g.mx},${g.my}) rotate(${g.ang})" fill="${isSel ? '#fef08a' : '#ffffff'}" stroke="#0c100f" stroke-width="1" stroke-linejoin="round"/>`
          : '';
        return `<g ${clickAttr}>${isSel ? `<polyline points="${g.pStr}" fill="none" stroke="rgba(56,189,248,0.55)" stroke-width="${sw + 6}" stroke-linecap="round"/>` : ''}<polyline points="${g.pStr}" fill="none" stroke="transparent" stroke-width="14"/><polyline points="${g.pStr}" fill="none" stroke="${col}" stroke-width="${sw}" stroke-linecap="round" opacity="${isSel || st === 'open' || st === 'standby' ? 1 : 0.65}"/>${arrowSvg}<circle cx="${g.x1}" cy="${g.y1}" r="${isSel ? 3.8 : 2.4}" fill="${col}" stroke="#0c100f" stroke-width="1"/><circle cx="${g.x2}" cy="${g.y2}" r="${isSel ? 3.8 : 2.4}" fill="${col}" stroke="#0c100f" stroke-width="1"/></g>`;
      }).join('');

      const selItem = liftItems.find(it => it.key === selectedLiftKey);
      const noVecTxt = r.country === 'EU' ? (isEn ? 'Rail / off-map' : '鐵路或無地圖線') : (isEn ? 'No map track' : '暫無地圖軌跡');
      const barHtml = selItem
        ? `<div class="lift-mini-bar"><div><strong>${selItem.icon} ${selItem.displayName}</strong><span style="color:var(--muted);margin-left:6px;">${selItem.kmTxt}${selItem.hours ? ' · ' + selItem.hours : ''}</span></div>${selItem.feat ? `<button class="lift-3d-btn" onclick="jumpToLift3D('${selItem.rawName.replace(/'/g, "\\'")}')">🏔 3D ↗</button>` : `<span style="font-size:11px;color:var(--muted);white-space:nowrap;">${noVecTxt}</span>`}</div>`
        : `<div class="lift-mini-bar empty">${isEn ? 'Tap any lift on the map or list below to highlight its location' : '點擊圖上線條或下方任何一條纜車，即刻標示位置'}</div>`;

      wrap.innerHTML = `<div class="lift-mini-top"><span>▲ ${isEn ? 'Summit' : '山頂方向'}</span><span>🟠 ${isEn ? 'Open' : '運行'} · 🟢 ${isEn ? 'Standby/Slow' : '待機/慢行'} · ⚪ ${isEn ? 'Closed' : '停運'}</span></div><svg class="lift-mini-svg" viewBox="0 0 ${base.W} ${base.H}" onclick="if(selectedLiftKey)toggleSelectLift(selectedLiftKey)">${base.pistePathSvg}${liftSvg}</svg>${barHtml}`;
    }

    function renderLiftStatus() {
      const r = getResort(), isEn = state.lang === 'en';
      const body = document.getElementById('liftStatusBody');
      const badge = document.getElementById('liftSummaryBadge');
      const filterRow = document.getElementById('liftFilterRow');
      const miniWrap = document.getElementById('liftMiniMapWrap');
      if (!body || !badge) return;
      const entry = liftDataCache && liftDataCache.resorts && liftDataCache.resorts[r.id];
      const jpUrl = (entry && entry.source) || JP_LIFT_URLS[r.id];
      const buildFeedErrBanner = hasCache => {
        if (!liftFeedError) return '';
        const msg = hasCache
          ? (isEn ? 'Offline or timed out — showing last cached lift status.' : '未能連線更新即時纜車，現顯示上次快取資料。')
          : (isEn ? 'Unable to load live lift status (offline or timed out).' : '暫時未能載入即時纜車資料（離線或連線逾時）。');
        return `<div style="margin-bottom:8px;padding:7px 10px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.38);color:#fbbf24;font-size:11.5px;line-height:1.4;display:flex;align-items:center;justify-content:space-between;gap:8px;"><span>⚠️ ${msg}</span><button type="button" onclick="loadLiftStatus()" style="flex:0 0 auto;padding:4px 9px;border-radius:8px;border:1px solid rgba(251,191,36,0.45);background:rgba(245,158,11,0.18);color:#fde047;font-size:11px;font-weight:700;cursor:pointer;white-space:nowrap;">↻ ${isEn ? 'Retry' : '重試'}</button></div>`;
      };

      if (!entry || !entry.areas || !entry.areas.length) {
        if (filterRow) filterRow.style.display = 'none';
        if (miniWrap) miniWrap.style.display = 'none';
        if (!liftDataCache && liftFeedError) {
          badge.textContent = isEn ? 'Offline' : '連線異常';
          const linkCard = jpUrl ? `<a class="ext-link" href="${jpUrl}" target="_blank" rel="noopener"><div><div class="ext-link-title">${isEn ? `${r.nameEn} Official Lift Status` : `${r.nameZh} 官方即時纜車狀態`}</div><div class="ext-link-sub">${isEn ? 'Open official resort lift & trail page' : '前往官網頁面即時檢視'}</div></div><span class="ext-arrow">↗</span></a>` : '';
          body.innerHTML = buildFeedErrBanner(false) + linkCard;
          return;
        }
        if (jpUrl) {
          badge.textContent = isEn ? 'Official Live' : '官方即時';
          body.innerHTML = `<a class="ext-link" href="${jpUrl}" target="_blank" rel="noopener"><div><div class="ext-link-title">${isEn ? `${r.nameEn} Official Lift Status` : `${r.nameZh} 官方即時纜車狀態`}</div><div class="ext-link-sub">${isEn ? 'Open official resort lift & trail page' : '此雪場暫未開季或需於官網頁面即時檢視'}</div></div><span class="ext-arrow">↗</span></a>`;
        } else {
          badge.textContent = isEn ? 'JP Only' : '僅支援日本';
          body.innerHTML = `<p class="note-text">${isEn ? 'Auto-sync live chairlifts are currently enabled for Japanese resorts only. Check the links below for this resort.' : '即時纜車自動同步目前專注於日本雪場；此地區請使用下方連結查閱。'}</p>`;
        }
        return;
      }

      const bundle = pisteGeoCache[r.id] || null;
      const fmtLiftName = nm => r.country === 'JP'
        ? (nm || '').replace(/\b(?:1st|First)\b/gi, '#1').replace(/\b(?:2nd|Second)\b/gi, '#2').replace(/\b(?:3rd|Third)\b/gi, '#3').replace(/\b([4-9])th\b/gi, '#$1').replace(/\s+#/g, ' #').replace(/\s+/g, ' ').trim()
        : (nm || '');

      const liftItems = [];
      const matchedFeats = new Set();
      const areaOrder = entry.areas.map(a => a.area);
      const areaAnchors = [];

      entry.areas.forEach((a, ai) => {
        a.lifts.forEach((l, li) => {
          const st = effectiveLiftStatus(l, r);
          const feat = findLiftFeature(l.name, bundle);
          if (feat) {
            matchedFeats.add(feat);
            const c = feat.geometry && feat.geometry.coordinates;
            if (c && c.length) {
              areaAnchors.push({ area: a.area, pt: c[0] });
              if (c.length > 1) areaAnchors.push({ area: a.area, pt: c[c.length - 1] });
            }
          }
          const isGond = (feat && feat.properties.kind === 'gondola') || /gondola|ropeway|cable|cabin/i.test(l.name);
          const isCarpet = (feat && feat.properties.kind === 'carpet') || /tappeto|tapis|carpet|forderband|foerderband|sun\s*kid/i.test(l.name);
          const km = feat ? calcLineKm(feat.geometry.coordinates) : 0;
          liftItems.push({
            key: `${ai}-${li}`,
            area: a.area,
            rawName: l.name,
            displayName: fmtLiftName(l.name),
            st,
            rawSt: l.status || 'closed',
            hours: (l.hours && l.hours !== '--:--') ? l.hours : '',
            isGond,
            isCarpet,
            icon: liftTypeSvg(isCarpet ? 'carpet' : isGond),
            kmTxt: km >= 0.15 ? `${km.toFixed(1)}km` : '',
            feat
          });
        });
      });

      // Sync remaining named GeoJSON lifts omitted from official feed as closed ("停運")
      if (bundle) {
        const cosLat = Math.cos((r.lat || 45) * Math.PI / 180);
        const otherAreaName = isEn ? 'Closed / Other Lifts' : '停運／未開放纜車';
        const geoLifts = getCountableGeoLifts(r, bundle);
        geoLifts.forEach((f, gi) => {
          if (matchedFeats.has(f)) return;
          const raw = (f.properties && f.properties.name) || '';
          let disp = (typeof formatMapLabel === 'function' ? formatMapLabel(raw, r.country) : raw) || raw;
          disp = fmtLiftName(disp);
          if (!disp) return;
          let targetArea = areaOrder[0] || otherAreaName;
          const c = f.geometry && f.geometry.coordinates;
          if (areaAnchors.length && c && c.length) {
            const mid = c[Math.floor(c.length / 2)];
            let bestD = Infinity;
            for (const an of areaAnchors) {
              const d = Math.hypot((mid[0] - an.pt[0]) * cosLat, mid[1] - an.pt[1]);
              if (d < bestD) { bestD = d; targetArea = an.area; }
            }
          } else if (areaOrder.length > 1) {
            targetArea = otherAreaName;
          }
          if (!areaOrder.includes(targetArea)) areaOrder.push(targetArea);
          const isGond = f.properties.kind === 'gondola' || /gondola|ropeway|cable|cabin/i.test(disp);
          const isCarpet = f.properties.kind === 'carpet';
          const km = calcLineKm(c);
          liftItems.push({
            key: `geo-${gi}`,
            area: targetArea,
            rawName: raw,
            displayName: disp,
            st: 'closed',
            hours: '',
            isGond,
            isCarpet,
            icon: liftTypeSvg(isCarpet ? 'carpet' : isGond),
            kmTxt: km >= 0.15 ? `${km.toFixed(1)}km` : '',
            feat: f
          });
        });
      }

      let openCnt = 0, standbyCnt = 0, closedCnt = 0, gondCnt = 0, chairCnt = 0;
      const totalCnt = liftItems.length;
      liftItems.forEach(it => {
        if (it.st === 'open') openCnt++;
        else if (it.st === 'standby') standbyCnt++;
        else closedCnt++;
        if (it.isGond) gondCnt++;
        else if (!it.isCarpet) chairCnt++;
      });

      const activeAreas = areaOrder.filter(nm => liftItems.some(it => it.area === nm));

      if (filterRow) {
        filterRow.style.display = 'flex';
        const opts = [
          { id: 'all', zh: `全部 (${totalCnt})`, en: `All (${totalCnt})` },
          { id: 'open', zh: `🟠 運行中 (${openCnt + standbyCnt})`, en: `🟠 Open (${openCnt + standbyCnt})` }
        ];
        if (!opts.some(o => o.id === liftFilter)) liftFilter = 'all';
        const allCol = activeAreas.length > 0 && activeAreas.every(a => collapsedLiftAreas[a]);
        const colBtn = activeAreas.length >= 2
          ? `<button class="filter-btn" style="margin-left:auto;" onclick="toggleAllLiftAreas()">${allCol ? (isEn ? 'Expand All ▾' : '全部展開 ▾') : (isEn ? 'Collapse All ▸' : '全部摺疊 ▸')}</button>`
          : '';
        filterRow.innerHTML = opts.map(o => `<button class="filter-btn ${liftFilter === o.id ? 'active' : ''}" onclick="setLiftFilter('${o.id}')">${isEn ? o.en : o.zh}</button>`).join('') + colBtn;
      }

      renderLiftMiniMap(r, bundle, liftItems);

      let geoPos = null;
      if (r.country === 'EU' && bundle) {
        const bRad = (calcUphillBearing(r, bundle) || 0) * Math.PI / 180;
        const cosL = Math.cos((r.lat || 45) * Math.PI / 180), cosB = Math.cos(bRad), sinB = Math.sin(bRad);
        const proj = pt => {
          const x0 = (pt[0] - r.lon) * cosL, y0 = pt[1] - r.lat;
          return [x0 * cosB - y0 * sinB, -(x0 * sinB + y0 * cosB)];
        };
        geoPos = it => {
          const c = it.feat && it.feat.geometry && it.feat.geometry.coordinates;
          if (!c || !c.length) return { band: 99999, baseY: -99999, midY: -99999 };
          const p0 = proj(c[0]), p1 = proj(c[c.length - 1]);
          const mid = proj(c[Math.floor(c.length / 2)]);
          return { band: Math.round(mid[0] * 45), baseY: Math.max(p0[1], p1[1]), midY: mid[1] };
        };
      }

      const htmlAreas = activeAreas.map(areaName => {
        const areaItems = liftItems.filter(it => it.area === areaName && (liftFilter === 'all' || it.st === 'open' || it.st === 'standby'));
        if (!areaItems.length) return '';
        if (r.country === 'EU' && geoPos) {
          areaItems.sort((a, b) => {
            const ga = geoPos(a), gb = geoPos(b);
            if (ga.band !== gb.band) return ga.band - gb.band;
            if (Math.abs(gb.baseY - ga.baseY) > 1e-4) return gb.baseY - ga.baseY;
            if (Math.abs(gb.midY - ga.midY) > 1e-4) return gb.midY - ga.midY;
            return a.displayName.localeCompare(b.displayName, undefined, { numeric: true, sensitivity: 'base' });
          });
        }
        const areaOpen = areaItems.filter(it => it.st === 'open' || it.st === 'standby').length;
        const isCol = !!collapsedLiftAreas[areaName];
        const rows = areaItems.map(it => {
          const pill = liftPillMeta(it.st, it.hours, r, isEn, it.rawSt);
          const isSel = selectedLiftKey === it.key;
          return `<div class="lift-row ${isSel ? 'selected' : ''}" onclick="toggleSelectLift('${it.key}')"><span class="lift-name-wrap"><span>${it.icon}</span><span class="lift-name">${it.displayName}</span>${it.kmTxt ? `<span class="lift-len">${it.kmTxt}</span>` : ''}</span><span class="lift-hours">${it.hours}</span><span class="lift-pill ${pill.cls}">${pill.text}</span></div>`;
        }).join('');
        const safeArea = areaName.replace(/'/g, "\\'");
        const safeAttr = areaName.replace(/"/g, '&quot;');
        const hdrMeta = `<span class="lift-area-meta">${areaOpen}/${areaItems.length} <span>${isCol ? '▸' : '▾'}</span></span>`;
        return `<div class="lift-area-group ${isCol ? 'collapsed' : ''}" data-area="${safeAttr}"><div class="lift-area-title" onclick="toggleLiftAreaCollapse('${safeArea}')"><span>${areaName}</span>${hdrMeta}</div><div class="lift-area-rows">${rows}</div></div>`;
      }).join('');

      const isNoLiveApi = !!(entry.noLiveApi || r.id === 'yunding' || r.id === 'songhua');
      const sbPart = standbyCnt > 0 ? (isEn ? ` (${standbyCnt} Standby)` : ` (${standbyCnt} 待機)`) : '';
      badge.textContent = isNoLiveApi
        ? (isEn ? `${totalCnt} Lifts · No Live API` : `${totalCnt} 條索道 · 暫無即時 API`)
        : `${openCnt} / ${totalCnt} ${isEn ? 'Open' : '運行'}${sbPart}`;
      const srcLink = jpUrl ? ` · <a href="${jpUrl}" target="_blank" rel="noopener" style="color:var(--emerald);text-decoration:none;">${isEn ? 'Official ↗' : '官網核對 ↗'}</a>` : '';
      const feedErrBanner = buildFeedErrBanner(true);
      const noApiBanner = isNoLiveApi
        ? `<div style="margin-bottom:8px;padding:7px 10px;border-radius:10px;background:rgba(56,189,248,0.12);border:1px solid rgba(56,189,248,0.32);color:#7dd3fc;font-size:11.5px;line-height:1.4;">ℹ️ ${isEn ? 'This resort does not publish a public live lift-status API. Showing full lift directory below — check official mini-program / on-site board for live status.' : '此雪場暫未提供公開即時索道開放資料，以下為完整索道清單；當日實際開放狀態請以官方小程式或現場公告為準。'}</div>`
        : '';
      const resortStaleBanner = (!isNoLiveApi && !liftFeedError && entry.stale)
        ? `<div style="margin-bottom:8px;padding:7px 10px;border-radius:10px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.38);color:#fbbf24;font-size:11.5px;line-height:1.4;">⚠️ ${isEn ? 'Official lift page temporarily unreachable — showing last saved status.' : '此雪場官網暫時未能更新，現顯示上次資料，建議以官網為準。'}${jpUrl ? ` <a href="${jpUrl}" target="_blank" rel="noopener" style="color:#fde047;text-decoration:underline;white-space:nowrap;">${isEn ? 'Official ↗' : '官網核對 ↗'}</a>` : ''}</div>`
        : '';
      let staleHtml = '';
      let updatedLocalStr = liftDataCache.updatedAt || '';
      const um = String(liftDataCache.updatedAt || '').match(/^(\d{4}-\d{2}-\d{2})\s+(\d{2}:\d{2})/);
      if (um) {
        const tsMs = Date.parse(`${um[1]}T${um[2]}:00+09:00`);
        if (!isNaN(tsMs)) {
          try {
            const parts = new Intl.DateTimeFormat('en-GB', {
              timeZone: r.tz || 'Asia/Tokyo',
              year: 'numeric', month: '2-digit', day: '2-digit',
              hour: '2-digit', minute: '2-digit', hour12: false,
              timeZoneName: 'short'
            }).formatToParts(new Date(tsMs));
            const gp = t => (parts.find(p => p.type === t) || {}).value || '';
            const tzName = gp('timeZoneName').replace(/^GMT\+9$/, r.tz === 'Asia/Seoul' ? 'KST' : 'JST').replace(/^GMT\+8$/, 'CST').replace(/^GMT\+1$/, 'CET').replace(/^GMT\+2$/, 'CEST').replace(/^GMT\+13$/, 'NZDT').replace(/^GMT\+12$/, 'NZST');
            updatedLocalStr = `${gp('year')}-${gp('month')}-${gp('day')} ${gp('hour')}:${gp('minute')} ${tzName}`.trim();
          } catch {}
          if (!isNoLiveApi && !entry.stale && !liftFeedError) {
            const ageMin = Math.floor((Date.now() - tsMs) / 60000);
            if (ageMin > 210) {
              const ageTxt = ageMin >= 60 ? `${Math.floor(ageMin / 60)}h ${ageMin % 60}m` : `${ageMin}m`;
              staleHtml = `<div style="margin-top:6px;padding:5px 8px;border-radius:8px;background:rgba(245,158,11,0.14);border:1px solid rgba(245,158,11,0.38);color:#fbbf24;font-size:11px;line-height:1.35;">⚠️ ${isEn ? `Lift feed is ${ageTxt} old — tap Official link above to verify.` : `纜車資料已逾 ${ageTxt} 未更新，建議點擊「官網核對」作準。`}</div>`;
            }
          }
        }
      }
      body.innerHTML = feedErrBanner + noApiBanner + resortStaleBanner + (htmlAreas || `<p class="note-text">${isEn ? 'No lifts match this filter.' : '此分類下暫無纜車。'}</p>`) + `<p class="note-text" style="margin-top:8px;">${isEn ? 'Updated' : '更新時間'}：${updatedLocalStr}${srcLink}</p>${staleHtml}`;
      renderTicketCard(r);
    }

    let ticketCache = null;
    let ticketPromise = null;
    let ticketErr = false;

    function escTicketHtml(s) {
      return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
    }

    async function loadTicketData() {
      if (ticketCache) return ticketCache;
      if (ticketPromise) return ticketPromise;
      ticketPromise = (async () => {
        try {
          const res = await fetch('./data/tickets.json', { cache: 'default' });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          ticketCache = await res.json();
          ticketErr = false;
          return ticketCache;
        } catch {
          ticketErr = true;
          return null;
        } finally {
          ticketPromise = null;
        }
      })();
      return ticketPromise;
    }

    function renderTicketCard(r) {
      const body = $('liftTicketBody');
      const badge = $('liftTicketBadge');
      const titleEl = $('liftTicketTitle');
      if (!body || !r) return;
      const isEn = state.lang === 'en';
      if (titleEl) titleEl.textContent = isEn ? 'Lift Tickets & Passes' : '纜車票價與通行證';

      if (r.country === 'JP' && !ticketCache) {
        if (badge) {
          badge.className = 'badge';
          badge.textContent = isEn ? 'Loading…' : '載入中…';
        }
        body.innerHTML = `<p class="note-text">${ticketErr ? (isEn ? 'Unable to load ticket data offline.' : '暫時未能載入票價資料。') : (isEn ? 'Loading official 2026/27 lift ticket rates…' : '正喺度載入 26/27 官方票價…')}</p>`;
        if (!ticketErr) {
          loadTicketData().then(() => {
            if (state.resort && state.resort.id === r.id) renderTicketCard(r);
          });
          return;
        }
      }

      const t = ticketCache ? ticketCache[r.id] : null;
      if (badge) {
        if (r.ikon) {
          badge.className = 'badge badge-open';
          badge.textContent = '✓ Ikon Pass';
        } else if (t) {
          badge.className = 'badge';
          badge.textContent = isEn ? '26/27 Rates' : '26/27 票價';
        } else {
          badge.className = 'badge';
          badge.textContent = isEn ? 'Official' : '官網購票';
        }
      }

      const ikonBanner = r.ikon
        ? `<div style="margin-bottom:8px;padding:6px 9px;border-radius:8px;background:rgba(34,197,94,0.12);border:1px solid rgba(34,197,94,0.35);color:#86efac;font-size:12px;line-height:1.4;">✓ ${isEn ? 'Ikon Pass accepted (5–7 days depending on pass tier; check blackout dates).' : '適用 Ikon Pass（視乎通行證等級享 5–7 日，留意不適用日子）。'}</div>`
        : '';

      if (t) {
        const ageTxt = isEn ? (t.ageEn || 'Child') : (t.ageZh || '小童');
        const altTxt = isEn ? t.altEn : t.altZh;
        const depTxt = isEn ? t.depositEn : t.depositZh;
        const noteTxt = isEn ? t.noteEn : t.noteZh;
        const extraLines = [altTxt, depTxt, noteTxt].filter(Boolean).map(line => `<p class="note-text" style="margin-top:5px;">${escTicketHtml(line)}</p>`).join('');
        body.innerHTML = `${ikonBanner}<div class="grid-2"><div class="metric-box"><div class="metric-label">${isEn ? '1-Day Adult' : '1 日券（成人）'}</div><div class="metric-val">${escTicketHtml(t.adult)}</div></div><div class="metric-box"><div class="metric-label">${isEn ? `1-Day Child (${escTicketHtml(ageTxt)})` : `1 日券（小童 · ${escTicketHtml(ageTxt)}）`}</div><div class="metric-val">${escTicketHtml(t.child)}</div></div></div>${extraLines}<a class="ext-link" href="${escTicketHtml(t.url)}" target="_blank" rel="noopener noreferrer" style="margin-top:9px;">🎟 ${isEn ? 'Official Lift Tickets & Online Rates' : '官方購票及最新票價'} ↗</a>`;
      } else {
        const fallbackUrl = (typeof JP_LIFT_URLS !== 'undefined' && JP_LIFT_URLS[r.id]) || '';
        const linkHtml = fallbackUrl
          ? `<a class="ext-link" href="${escTicketHtml(fallbackUrl)}" target="_blank" rel="noopener noreferrer" style="margin-top:8px;">🎟 ${isEn ? 'Official Lift Tickets & Passes' : '前往官網查閱票價及購票'} ↗</a>`
          : '';
        body.innerHTML = `${ikonBanner}<p class="note-text">${isEn ? 'Check the official resort site for dynamic 2026/27 day-ticket pricing and multi-day passes.' : '歐美及中韓雪場多採浮動定價，請於官網查閱最新 26/27 日票及多日券價格。'}</p>${linkHtml}`;
      }
    }


