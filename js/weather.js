    const _savedFilter = localStorage.getItem('sb_filter') === 'ikon-jp' ? 'honshu' : localStorage.getItem('sb_filter');
    let state = {
      lang: localStorage.getItem('sb_lang') || 'zh',
      unit: 'metric',
      filter: FILTERS.some(f => f.id === _savedFilter) ? _savedFilter : 'hokkaido',
      resortId: RESORTS.some(r => r.id === localStorage.getItem('sb_resort')) ? localStorage.getItem('sb_resort') : 'niseko',
      rider: localStorage.getItem('sb_rider') || 'men',
      data: null,
      lastUpdated: null
    };

    let mapInstance = null;
    let mapMarkers = [];
    let pisteMapInstance = null;
    let liftDataCache = null;

    const getResort = () => RESORTS.find(r => r.id === state.resortId) || RESORTS[0];
    const fmtTemp = c => c == null ? '--' : (state.unit === 'imperial' ? `${Math.round(c * 9 / 5 + 32)}°F` : `${Math.round(c)}°C`);
    const fmtSnow = cm => cm == null ? '--' : (state.unit === 'imperial' ? `${(cm / 2.54).toFixed(1)} in` : `${cm.toFixed(1)} cm`);
    const fmtWind = kmh => kmh == null ? '--' : (state.unit === 'imperial' ? `${Math.round(kmh * 0.621371)} mph` : `${Math.round(kmh)} km/h`);
    const windBeaufort = kmh => {
      if (kmh == null) return 0;
      const b = [1, 6, 12, 20, 29, 39, 50, 62, 75, 89, 103, 118];
      let f = 0; while (f < b.length && kmh >= b[f]) f++;
      return f;
    };
    const fmtElev = m => m == null ? '--' : (state.unit === 'imperial' ? `${Math.round(m * 3.28084).toLocaleString()} ft` : `${Math.round(m).toLocaleString()} m`);
    const fmtVis = m => m == null ? '--' : (state.unit === 'imperial' ? `${(m / 1609.34).toFixed(1)} mi` : `${(m / 1000).toFixed(1)} km`);

    function wmoIcon(code) {
      if ([71, 73, 75, 77, 85, 86].includes(code)) return '❄️';
      if ([51, 53, 55, 61, 63, 65, 80, 81, 82].includes(code)) return '🌧️';
      if ([45, 48].includes(code)) return '🌫️';
      if ([95, 96, 99].includes(code)) return '⛈️';
      if ([1, 2, 3].includes(code)) return '⛅';
      return '☀️';
    }

    function calcSnowRatio(t, en) {
      if (t <= -15) return en ? '18:1 (Dry Pow)' : '18:1 (乾粉)';
      if (t <= -10) return en ? '15:1 (Dry Pow)' : '15:1 (乾粉)';
      if (t <= -5) return en ? '12:1 (Classic)' : '12:1 (標準)';
      if (t <= -1) return en ? '9:1 (Dense)' : '9:1 (偏濕)';
      return en ? '7:1 (Wet)' : '7:1 (濕雪)';
    }

    function setRider(r) {
      state.rider = r;
      localStorage.setItem('sb_rider', r);
      document.getElementById('riderMen').classList.toggle('active', r === 'men');
      document.getElementById('riderWomen').classList.toggle('active', r === 'women');
      if (state.data) renderGearRecommendations();
      renderLiftStatus();
    }

    function anonWeatherSvg(type, size = 34) {
      if (type === 'sunny') {
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18" cy="18" r="6.5"/>
          <line x1="18" y1="4.5" x2="18" y2="8"/>
          <line x1="18" y1="28" x2="18" y2="31.5"/>
          <line x1="4.5" y1="18" x2="8" y2="18"/>
          <line x1="28" y1="18" x2="31.5" y2="18"/>
          <line x1="8.5" y1="8.5" x2="11" y2="11"/>
          <line x1="25" y1="25" x2="27.5" y2="27.5"/>
          <line x1="27.5" y1="8.5" x2="25" y2="11"/>
          <line x1="11" y1="25" x2="8.5" y2="27.5"/>
        </svg>`;
      }
      if (type === 'variable') {
        return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
          <path d="M10.5 18.5a4.5 4.5 0 1 1 6.3-5.2"/>
          <line x1="12.5" y1="6.5" x2="12.5" y2="8.8"/>
          <line x1="5.5" y1="14.5" x2="7.5" y2="14.5"/>
          <line x1="7.5" y1="9.2" x2="9.2" y2="10.9"/>
          <line x1="17.5" y1="9.2" x2="16" y2="10.8"/>
          <path d="M12.5 26.5h14a4.5 4.5 0 0 0 .8-8.9A6.5 6.5 0 0 0 14.8 16a4.5 4.5 0 0 0-2.3 10.5z"/>
        </svg>`;
      }
      return `<svg width="${size}" height="${size}" viewBox="0 0 36 36" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M9.5 19.5H6.8a3.3 3.3 0 0 1-.2-6.6 4.2 4.2 0 0 1 7.6-1.2"/>
        <path d="M11.5 24.5h11.5a4.8 4.8 0 0 0 .6-9.5 6.2 6.2 0 0 0-11.9-1.2 4.5 4.5 0 0 0-.2 10.7z"/>
        <path d="M21 27.5h8.2a2.8 2.8 0 0 0 .3-5.6 3.7 3.7 0 0 0-7-.6 2.8 2.8 0 0 0-1.5 6.2z"/>
      </svg>`;
    }

    function resortLocalIsoDate(tz, offsetDays = 0) {
      try {
        const ms = Date.now() + offsetDays * 86400000;
        return new Intl.DateTimeFormat('en-CA', { timeZone: tz || 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit' }).format(new Date(ms));
      } catch {
        return new Date(Date.now() + offsetDays * 86400000).toISOString().slice(0, 10);
      }
    }
    function resortLocalIsoHour(tz) {
      try {
        const parts = new Intl.DateTimeFormat('en-GB', {
          timeZone: tz || 'Asia/Tokyo', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', hour12: false
        }).formatToParts(new Date());
        const gp = t => (parts.find(p => p.type === t) || {}).value || '00';
        const hr = gp('hour') === '24' ? '00' : gp('hour');
        return `${gp('year')}-${gp('month')}-${gp('day')}T${hr}:00`;
      } catch {
        return new Date().toISOString().slice(0, 13) + ':00';
      }
    }
    function getTodayDailyIdx(summit, tz) {
      const times = summit && summit.daily && summit.daily.time;
      if (!Array.isArray(times) || !times.length) return 0;
      const idx = times.indexOf(resortLocalIsoDate(tz, 0));
      return idx >= 0 ? idx : 0;
    }
    function getNowHourlyIdx(summit, tz) {
      const times = summit && summit.hourly && summit.hourly.time;
      if (!Array.isArray(times) || !times.length) return 0;
      const nowIso = resortLocalIsoHour(tz);
      const idx = times.findIndex(t => t >= nowIso);
      return idx >= 0 ? idx : 0;
    }
    function calcLastNightSnowCm(summit, tz) {
      const times = summit && summit.hourly && summit.hourly.time;
      const snow = summit && summit.hourly && summit.hourly.snowfall;
      if (!Array.isArray(times) || !Array.isArray(snow)) return null;
      const yest = resortLocalIsoDate(tz, -1);
      const today = resortLocalIsoDate(tz, 0);
      const startIso = `${yest}T18:00`;
      const endIso = `${today}T06:00`;
      let total = 0, hits = 0;
      for (let i = 0; i < times.length; i++) {
        const t = times[i];
        if (t >= startIso && t < endIso) {
          total += (snow[i] || 0);
          hits++;
        }
      }
      return hits >= 6 ? total : null;
    }

    function renderGearRecommendations() {
      const isEn = state.lang === 'en';
      const r = getResort();
      const { summit } = state.data;
      const sCur = summit.current;
      const dIdx = getTodayDailyIdx(summit, r.tz);
      const todaySnow = summit.daily.snowfall_sum[dIdx] || 0;
      const cloud = Math.round(sCur.cloud_cover || 0);
      const lowLight = (cloud >= 60 || todaySnow >= 2);

      let mode, badgeTxt, lensName, vltTxt, catCode, frameTxt;
      if (state.rider === 'men') {
        frameTxt = 'ANON M4S · Summit Taupe';
        if (lowLight) {
          mode = 'cloudy'; catCode = 'S1'; vltTxt = '59% VLT · CAT S1';
          badgeTxt = isEn ? 'CLOUDY LENS (S1)' : '陰天鏡 · CLOUDY';
          lensName = 'Perceive Cloudy Burst';
        } else {
          mode = 'sunny'; catCode = 'S3'; vltTxt = '17% VLT · CAT S3';
          badgeTxt = isEn ? 'SUNNY LENS (S3)' : '晴天鏡 · SUNNY';
          lensName = 'Perceive Sunny Bronze';
        }
      } else {
        frameTxt = 'ANON M4S · Coral';
        if (lowLight) {
          mode = 'cloudy'; catCode = 'S1'; vltTxt = '53% VLT · CAT S1';
          badgeTxt = isEn ? 'CLOUDY LENS (S1)' : '陰天鏡 · CLOUDY';
          lensName = 'Perceive Cloudy Pink';
        } else {
          mode = 'variable'; catCode = 'S2'; vltTxt = '21% VLT · CAT S2';
          badgeTxt = isEn ? 'SUNNY / VARIABLE (S2)' : '晴天鏡 · VARIABLE';
          lensName = 'Perceive Sunny Bronze';
        }
      }

      const reason = lowLight
        ? (isEn
            ? `Cloud cover ${cloud}% · Today's snow ${fmtSnow(todaySnow)} → High-VLT lens for flat light & snow contrast`
            : `山頂雲量 ${cloud}% · 今日降雪 ${fmtSnow(todaySnow)} → 陰天／落雪換高透光鏡片睇清雪面凹凸`)
        : (isEn
            ? `Cloud cover ${cloud}% · Bright visibility → Low-VLT lens to cut snow glare`
            : `山頂雲量 ${cloud}% · 光線充足 → 用深色晴天鏡抗雪面反光`);



      const feels = sCur.apparent_temperature != null ? sCur.apparent_temperature : (sCur.temperature_2m || -8);
      let baseTxt, midTxt;
      if (state.rider === 'men') {
        if (feels <= -15) {
          baseTxt = isEn ? 'icebreaker Oasis 200 Merino (Top + Bottom)' : 'icebreaker Oasis 200 Merino 上下身（極寒鎖溫首選）';
          midTxt = isEn ? 'icebreaker Merino Blend 300 RealFleece Descender Zip' : 'icebreaker Merino 300 RealFleece Descender（重磅鎖溫）';
        } else if (feels <= -8) {
          baseTxt = isEn ? 'TNF X Smartwool Merino 150 ¼-Zip or TNF FD Pro 160' : 'TNF X Smartwool 150 ¼-Zip 或 TNF FD Pro 160 上下身';
          midTxt = isEn ? 'TNF Besar Fleece' : 'TNF Besar Fleece（中厚抓絨）';
        } else if (feels <= -2) {
          baseTxt = isEn ? 'TNF X Smartwool Merino 150 ¼-Zip or TNF FD Pro 160' : 'TNF X Smartwool 150 ¼-Zip 或 TNF FD Pro 160 上下身';
          midTxt = isEn ? 'Montbell Climaplus 100 Fleece Jacket' : 'Montbell Climaplus 100 輕量抓絨（活動透氣）';
        } else {
          baseTxt = isEn ? 'TNF X Smartwool Merino 150 ¼-Zip (Breathable)' : 'TNF X Smartwool 150 ¼-Zip（單穿排汗透氣）';
          midTxt = isEn ? 'Skip mid-layer (or pack Montbell Climaplus 100)' : '可免中層（或袋住 Montbell Climaplus 100 備用）';
        }
      } else {
        if (feels <= -12) {
          baseTxt = isEn ? 'icebreaker Oasis 200 Merino (Top + Bottom)' : 'icebreaker Oasis 200 Merino 上下身（極寒鎖溫）';
          midTxt = isEn ? 'icebreaker Merino Blend 300 RealFleece Descender Hoodie' : 'icebreaker Merino 300 RealFleece Descender 連帽中層（重磅保暖）';
        } else if (feels <= -6) {
          baseTxt = isEn ? 'TNF FD Pro 160 (Crew + Tights) or TNF X Smartwool 150' : 'TNF FD Pro 160 上下身 或 TNF X Smartwool 150';
          midTxt = isEn ? 'TNF Besar Fleece (or icebreaker 300 Hoodie)' : 'TNF Besar Fleece（中厚抓絨，怕冷可改著 icebreaker 300）';
        } else if (feels <= 0) {
          baseTxt = isEn ? 'TNF FD Pro 160 (Crew + Tights) or TNF X Smartwool 150' : 'TNF FD Pro 160 上下身 或 TNF X Smartwool 150';
          midTxt = isEn ? 'Montbell Climaplus 100 Fleece Jacket' : 'Montbell Climaplus 100 輕量抓絨（活動透氣）';
        } else {
          baseTxt = isEn ? 'TNF FD Pro 160 (Crew + Tights) or TNF X Smartwool 150' : 'TNF FD Pro 160 上下身 或 TNF X Smartwool 150';
          midTxt = isEn ? 'Optional: pack Montbell Climaplus 100 just in case' : '體感溫和，可免中層（或袋住 Montbell Climaplus 100 備用）';
        }
      }

      document.getElementById('layerList').innerHTML = `
        <div class="goggle-hero">
          <div class="goggle-icon-box ${mode}">${anonWeatherSvg(mode, 38)}</div>
          <div class="goggle-main">
            <div class="goggle-pill ${mode}">${badgeTxt}</div>
            <div class="goggle-lens-name">${lensName}</div>
            <div class="goggle-frame">${frameTxt} · <strong>${vltTxt}</strong></div>
            <div class="goggle-reason">${reason}</div>
          </div>
        </div>
        <div class="layer-row">
          <div class="layer-tag">${isEn ? 'Base' : '打底層'}</div>
          <div class="layer-desc">${baseTxt}<div class="layer-sub">${isEn ? `Summit feels ${fmtTemp(feels)}` : `山頂體感 ${fmtTemp(feels)}`}</div></div>
        </div>
        <div class="layer-row">
          <div class="layer-tag">${isEn ? 'Mid' : '中層保暖'}</div>
          <div class="layer-desc">${midTxt}</div>
        </div>`;
    }

    let resortSearchQuery = '';
    function openResortPicker() {
      const m = document.getElementById('resortModal');
      if (!m) return;
      resortSearchQuery = '';
      const inp = document.getElementById('resortSearchInput');
      if (inp) inp.value = '';
      renderFilters(true);
      renderResortChips();
      const grid = document.getElementById('resortModalGrid');
      if (grid) grid.scrollTop = 0;
      m.classList.add('open');
    }
    function closeResortPicker() {
      const m = document.getElementById('resortModal');
      if (m) m.classList.remove('open');
    }
    function onResortSearch(val) {
      resortSearchQuery = (val || '').trim().toLowerCase();
      renderResortChips();
    }

    function renderFilters(scrollActive = false) {
      const el = document.getElementById('filterRow');
      if (!el) return;
      const prevScroll = el.scrollLeft;
      el.innerHTML = FILTERS.map(f => `
        <button class="filter-btn ${f.id === state.filter ? 'active' : ''}" onclick="setFilter('${f.id}')">
          ${state.lang === 'zh' ? f.zh : f.en}
        </button>`).join('');
      el.scrollLeft = prevScroll;
      if (scrollActive) {
        const activeBtn = el.querySelector('.filter-btn.active');
        if (activeBtn && activeBtn.scrollIntoView) {
          activeBtn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
      }
    }

    function setFilter(f, swipeDir = 0) {
      state.filter = f; localStorage.setItem('sb_filter', f);
      renderFilters(true); renderResortChips();
      const grid = document.getElementById('resortModalGrid');
      if (grid) {
        grid.scrollTop = 0;
        grid.classList.remove('swipe-next', 'swipe-prev');
        if (swipeDir) {
          void grid.offsetWidth;
          grid.classList.add(swipeDir > 0 ? 'swipe-next' : 'swipe-prev');
        }
      }
    }

    function renderResortChips() {
      const rCur = getResort();
      const isEn = state.lang === 'en';
      const pName = document.getElementById('resortPickerName');
      if (pName) pName.textContent = isEn ? rCur.nameEn : rCur.nameZh;
      const pIkon = document.getElementById('resortPickerIkon');
      if (pIkon) pIkon.style.display = rCur.ikon ? 'inline-block' : 'none';
      const grid = document.getElementById('resortModalGrid');
      if (!grid) return;
      const q = resortSearchQuery;
      const matchesQuery = r => !q || [r.nameZh, r.nameEn, r.regionZh, r.regionEn, r.baseZh, r.baseEn].some(s => (s || '').toLowerCase().includes(q));
      const renderGroupBlock = (title, list) => {
        if (!list.length) return '';
        const cards = list.map(r => `
          <button class="rs-card ${r.id === state.resortId ? 'active' : ''}" onclick="selectResort('${r.id}');closeResortPicker();">
            <div class="rs-card-top">
              <span class="rs-card-name">${isEn ? r.nameEn : r.nameZh}</span>
              ${r.ikon ? '<span class="chip-dot" title="Ikon Pass"></span>' : ''}
            </div>
            <div class="rs-card-sub">${isEn ? `${r.regionEn} · ${r.baseEn}` : `${r.regionZh} · ${r.baseZh}`}</div>
          </button>`).join('');
        return `<div class="rs-group"><div class="rs-group-hdr"><span>${title}</span><span class="rs-group-cnt">${list.length} ${isEn ? 'resorts' : '個雪場'}</span></div><div class="rs-grid">${cards}</div></div>`;
      };
      let html = '';
      if (state.filter === 'honshu' && typeof HONSHU_SUBGROUPS !== 'undefined') {
        html = HONSHU_SUBGROUPS.map(sg => {
          const list = RESORTS.filter(r => r.tags.includes('honshu') && r.subRegion === sg.id && matchesQuery(r));
          return renderGroupBlock(isEn ? sg.en : sg.zh, list);
        }).join('');
      } else {
        const groups = state.filter === 'all'
          ? FILTERS.filter(f => f.id !== 'all')
          : FILTERS.filter(f => f.id === state.filter);
        html = groups.map(grp => {
          let list = RESORTS.filter(r => r.tags.includes(grp.id) && matchesQuery(r));
          if (grp.id === 'honshu') list.sort((a, b) => b.lat - a.lat);
          const gTitle = isEn ? grp.en.replace(/\s*\(\d+\)$/, '') : grp.zh.replace(/\s*\(\d+\)$/, '');
          return renderGroupBlock(gTitle, list);
        }).join('');
      }
      grid.innerHTML = html || `<p class="note-text" style="text-align:center;padding:18px 0;">${isEn ? 'No matching resorts found' : '找不到符合條件的雪場'}</p>`;
    }

    function setLang(l) {
      state.lang = l; localStorage.setItem('sb_lang', l);
      document.getElementById('langZh').classList.toggle('active', l === 'zh');
      document.getElementById('langEn').classList.toggle('active', l === 'en');
      applyStaticLabels(); renderFilters(); renderResortChips();
      if (state.data) renderAll();
      renderRestaurantCard(restaurantGeoCache[state.resortId] || null);
      renderRoutesPanel(routeGeoCache[state.resortId] || null);
      if (mapInstance) renderMapMarkers();
    }

    function setUnit() { state.unit = 'metric'; }

    function selectResort(id, goOverview = false) {
      state.resortId = id; localStorage.setItem('sb_resort', id);
      selectedLiftKey = null; liftFilter = 'all'; collapsedLiftAreas = {};
      applyStaticLabels();
      renderResortChips();
      renderLiftStatus();
      const inResortTab = !goOverview && document.getElementById('panel-resort')?.classList.contains('active');
      if (inResortTab) {
        loadResortRestaurants();
        loadResortRoutes();
      }
      syncOfficialMapBtn();
      if (mapInstance) renderMapMarkers();
      if (pisteMapInstance) updatePisteMap();
      if (goOverview) switchTab('overview');
      else if (document.getElementById('panel-lifts').classList.contains('active')) ensureLiftVectorsAndRender();
      fetchAllData();
    }

    function switchTab(tab, swipeDir = 0) {
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
      document.querySelectorAll('.panel').forEach(p => {
        const on = p.id === `panel-${tab}`;
        p.classList.toggle('active', on);
        p.classList.remove('swipe-next', 'swipe-prev');
        if (on && swipeDir) {
          void p.offsetWidth;
          p.classList.add(swipeDir > 0 ? 'swipe-next' : 'swipe-prev');
        }
      });
      if (tab === 'map') {
        setTimeout(() => {
          initMap();
          mapInstance.invalidateSize();
        }, 60);
      } else if (tab === 'resort') {
        loadResortRestaurants();
        loadResortRoutes();
        setTimeout(() => {
          initPisteMap();
          if (pisteMapInstance && pisteMapReady) pisteMapInstance.resize();
        }, 60);
      } else if (tab === 'lifts') {
        ensureLiftVectorsAndRender();
      }
    }

    function applyStaticLabels() {
      const t = I18N[state.lang], r = getResort(), isEn = state.lang === 'en';
      document.getElementById('appTitle').textContent = t.appTitle;
      document.getElementById('refreshLabel').textContent = t.refresh;
      const mt = document.getElementById('resortModalTitle');
      if (mt) mt.textContent = isEn ? 'Choose a Resort' : '選擇雪場';
      const inp = document.getElementById('resortSearchInput');
      if (inp) inp.placeholder = isEn ? 'Search resort, region or town…' : '搜尋雪場、地區或城市…';
      Object.entries(t.tabs).forEach(([k, v]) => { const el = document.getElementById('tab' + k[0].toUpperCase() + k.slice(1)); if (el) el.textContent = v; });
      ['layerCardTitle','riderMen','riderWomen','wxCompareTitle','hourlyTitle','dailyTitle','roadCardTitle','routesCardTitle','resortSpecsTitle','liftCardTitle','restCardTitle','restLegendText','pisteCardTitle','pisteBadge','pisteNote','resortLinksTitle','liftLinksTitle','mapCardTitle','mapCountBadge','zAll','zHok','zHon','zCnKr','zNz','zEu','zCur','legIkon','legHok']
        .forEach(id => { const el = document.getElementById(id); if (el) el.textContent = t[id]; });
      const rst = document.getElementById('pmResetBtn');
      if (rst) rst.textContent = state.lang === 'en' ? '↻ Reset' : '↻ 重置視角';
      syncClearBtn();
      const offSuffix = !navigator.onLine
        ? (isEn ? ' · Offline' : ' · 離線中')
        : (state.data && state.data.offline ? (isEn ? ' · Cached' : ' · 用緊上次資料') : '');
      document.getElementById('statusLine').textContent = (isEn
        ? `${r.regionEn} · ${r.baseEn} · ${r.nameEn}`
        : `${r.regionZh} · ${r.baseZh} · ${r.nameZh}`) + offSuffix;
    }

    async function manualRefresh() {
      await Promise.all([fetchAllData(), loadLiftStatus()]);
      const lbl = document.getElementById('refreshLabel');
      if (lbl) {
        lbl.textContent = state.lang === 'en' ? 'Updated ✓' : '已更新 ✓';
        setTimeout(() => { lbl.textContent = I18N[state.lang].refresh; }, 1200);
      }
    }

    const WX_DB_NAME = 'sb-weather-db';
    const WX_STORE = 'forecasts';
    let _wxDbPromise = null;
    function openWeatherDb() {
      if (_wxDbPromise) return _wxDbPromise;
      _wxDbPromise = new Promise((resolve, reject) => {
        if (typeof indexedDB === 'undefined') {
          _wxDbPromise = null;
          return reject(new Error('no idb'));
        }
        const req = indexedDB.open(WX_DB_NAME, 1);
        req.onupgradeneeded = () => {
          const db = req.result;
          if (!db.objectStoreNames.contains(WX_STORE)) db.createObjectStore(WX_STORE, { keyPath: 'id' });
        };
        req.onblocked = () => {
          _wxDbPromise = null;
          reject(new Error('idb blocked'));
        };
        req.onsuccess = () => {
          const db = req.result;
          db.onversionchange = () => { db.close(); _wxDbPromise = null; };
          db.onclose = () => { _wxDbPromise = null; };
          resolve(db);
        };
        req.onerror = () => {
          _wxDbPromise = null;
          reject(req.error);
        };
      });
      return _wxDbPromise;
    }
    async function saveWeatherCache(resortId, payload) {
      try {
        const db = await openWeatherDb();
        await new Promise((resolve, reject) => {
          const tx = db.transaction(WX_STORE, 'readwrite');
          tx.objectStore(WX_STORE).put({ id: resortId, ...payload });
          tx.oncomplete = () => resolve();
          tx.onerror = () => reject(tx.error);
        });
      } catch (err) {
        if (err && err.name === 'QuotaExceededError') console.warn('Weather IDB quota exceeded');
      }
    }
    async function loadWeatherCache(resortId) {
      try {
        const db = await openWeatherDb();
        return await new Promise(resolve => {
          const tx = db.transaction(WX_STORE, 'readonly');
          const g = tx.objectStore(WX_STORE).get(resortId);
          g.onsuccess = () => resolve(g.result || null);
          g.onerror = () => resolve(null);
        });
      } catch { return null; }
    }

    async function fetchAllData() {
      const btn = document.getElementById('refreshBtn');
      btn.classList.add('loading'); applyStaticLabels();
      const r = getResort();
      const jpPast = r.country === 'JP' ? '&past_days=1' : '';
      const sUrl = `https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lon}&elevation=${r.summitElev}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,cloud_cover,snowfall,snow_depth&hourly=temperature_2m,snowfall,wind_gusts_10m,freezing_level_height,visibility,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max&timezone=${encodeURIComponent(r.tz)}${jpPast}&forecast_days=16`;
      const bUrl = `https://api.open-meteo.com/v1/forecast?latitude=${r.baseLat}&longitude=${r.baseLon}&elevation=${r.townElev}&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,snowfall,snow_depth&timezone=${encodeURIComponent(r.tz)}&forecast_days=2`;
      const jmaUrl = r.country === 'JP'
        ? `https://api.open-meteo.com/v1/forecast?latitude=${r.lat}&longitude=${r.lon}&elevation=${r.summitElev}&models=jma_seamless&current=temperature_2m,apparent_temperature,weather_code,wind_speed_10m,wind_gusts_10m,cloud_cover,snowfall&hourly=temperature_2m,snowfall,wind_gusts_10m,weather_code&daily=weather_code,temperature_2m_max,temperature_2m_min,snowfall_sum,wind_gusts_10m_max&timezone=${encodeURIComponent(r.tz)}${jpPast}&forecast_days=11`
        : null;
      let loadedAt = new Date();
      try {
        const [sRes, bRes, jmaRes] = await Promise.all([fetch(sUrl), fetch(bUrl), jmaUrl ? fetch(jmaUrl).catch(() => null) : Promise.resolve(null)]);
        if (!sRes.ok || !bRes.ok) throw new Error('API error');
        const fromSwCache = sRes.headers.get('X-SB-From-Cache') === '1' || bRes.headers.get('X-SB-From-Cache') === '1';
        const swCachedAt = parseInt(sRes.headers.get('X-SB-Cached-At') || bRes.headers.get('X-SB-Cached-At') || '0', 10);
        const summit = await sRes.json();
        const base = await bRes.json();
        let modelTag = 'ECMWF / Best Match';
        if (jmaRes && jmaRes.ok) {
          const jma = await jmaRes.json().catch(() => null);
          if (jma && jma.current && jma.daily && jma.daily.snowfall_sum) {
            modelTag = 'JMA + ECMWF';
            ['temperature_2m', 'apparent_temperature', 'weather_code', 'wind_speed_10m', 'wind_gusts_10m', 'cloud_cover', 'snowfall'].forEach(k => {
              if (jma.current[k] != null) summit.current[k] = jma.current[k];
            });
            if (jma.hourly) {
              ['temperature_2m', 'snowfall', 'wind_gusts_10m', 'weather_code'].forEach(k => {
                if (Array.isArray(jma.hourly[k]) && summit.hourly[k]) {
                  for (let i = 0; i < Math.min(jma.hourly[k].length, summit.hourly[k].length); i++) {
                    if (jma.hourly[k][i] != null) summit.hourly[k][i] = jma.hourly[k][i];
                  }
                }
              });
            }
            ['weather_code', 'temperature_2m_max', 'temperature_2m_min', 'snowfall_sum', 'wind_gusts_10m_max'].forEach(k => {
              if (Array.isArray(jma.daily[k]) && summit.daily[k]) {
                for (let i = 0; i < Math.min(jma.daily[k].length, summit.daily[k].length); i++) {
                  if (jma.daily[k][i] != null) summit.daily[k][i] = jma.daily[k][i];
                }
              }
            });
          }
        }
        if (fromSwCache) {
          const idbCached = await loadWeatherCache(r.id);
          const ts = swCachedAt || (idbCached && idbCached.savedAt) || Date.now();
          state.data = { summit, base, offline: true, isRealCache: true, cachedAt: ts, modelTag };
          loadedAt = new Date(ts);
        } else {
          state.data = { summit, base, offline: false, isRealCache: false, modelTag };
          saveWeatherCache(r.id, { summit, base, modelTag, savedAt: Date.now() });
        }
      } catch {
        const cached = await loadWeatherCache(r.id);
        if (cached && cached.summit && cached.base) {
          state.data = { summit: cached.summit, base: cached.base, offline: true, isRealCache: true, cachedAt: cached.savedAt, modelTag: cached.modelTag || 'Best Match' };
          loadedAt = new Date(cached.savedAt || Date.now());
        } else {
          state.data = buildOfflineFallback(r);
        }
      } finally {
        state.lastUpdated = loadedAt;
        applyStaticLabels();
        renderAll();
        btn.classList.remove('loading');
      }
    }

    function buildOfflineFallback(r) {
      const now = new Date();
      const hours = Array.from({ length: 24 }, (_, i) => new Date(now.getTime() + i * 3600000).toISOString().slice(0, 16));
      const days = Array.from({ length: 16 }, (_, i) => new Date(now.getTime() + i * 86400000).toISOString().slice(0, 10));
      const sampleSnow = [16.0, 8.5, 1.0, 0, 12.0, 20.5, 3.0, 0, 4.5, 14.2, 6.0, 0, 2.0, 11.5, 5.0, 0];
      return {
        offline: true,
        summit: {
          current: { temperature_2m: -10, apparent_temperature: -16, weather_code: 73, wind_speed_10m: 20, wind_gusts_10m: 34, cloud_cover: 80, snowfall: 0.9 },
          hourly: { time: hours, temperature_2m: hours.map((_, i) => -11 + Math.sin(i / 4) * 3), snowfall: hours.map((_, i) => i < 10 ? 1.4 : 0.2), wind_gusts_10m: hours.map(() => 32), freezing_level_height: hours.map(() => Math.max(200, r.baseElev - 300)), visibility: hours.map(() => 4800), weather_code: hours.map(() => 73) },
          daily: {
            time: days,
            weather_code: sampleSnow.map(s => s >= 10 ? 75 : s > 0 ? 71 : 2),
            temperature_2m_max: days.map((_, i) => -7 - (i % 4)),
            temperature_2m_min: days.map((_, i) => -14 - (i % 5)),
            snowfall_sum: sampleSnow,
            wind_gusts_10m_max: days.map(() => 32)
          }
        },
        base: { current: { temperature_2m: -3, apparent_temperature: -7, weather_code: 71, wind_speed_10m: 10, wind_gusts_10m: 18, snowfall: 0.3 } }
      };
    }

    function renderAll() {
      const t = I18N[state.lang], r = getResort(), isEn = state.lang === 'en';
      const { summit, base, offline } = state.data;
      const sCur = summit.current, bCur = base.current;
      const dIdx = getTodayDailyIdx(summit, r.tz);
      const hIdx = getNowHourlyIdx(summit, r.tz);
      const lastNightSnow = r.country === 'JP' ? calcLastNightSnowCm(summit, r.tz) : null;
      const todaySnow = summit.daily.snowfall_sum[dIdx] || 0;
      const maxGust = Math.max(sCur.wind_gusts_10m || 0, summit.daily.wind_gusts_10m_max[dIdx] || 0);
      const visM = summit.hourly.visibility ? summit.hourly.visibility[hIdx] : 10000;
      const snowLineM = Math.max(0, (summit.hourly.freezing_level_height?.[hIdx] || r.baseElev) - 300);

      const curMonth = new Date().getMonth() + 1;
      const isNzOffSeason = r.country === 'NZ' && (curMonth <= 5 || curMonth >= 11);
      const isNorthOffSeason = r.country !== 'NZ' && r.id !== 'zermatt' && (curMonth >= 6 && curMonth <= 10);
      const isOffSeason = isNzOffSeason || isNorthOffSeason;

      const liftEntry = liftDataCache && liftDataCache.resorts && liftDataCache.resorts[r.id];
      const isNoLiveApi = !!(liftEntry && (liftEntry.noLiveApi || r.id === 'yunding' || r.id === 'songhua'));
      const allLifts = (liftEntry && liftEntry.areas || []).flatMap(a => a.lifts || []);
      const rawOpenLifts = allLifts.filter(l => l.status === 'open' || l.status === 'standby').length;
      const hasHoursToday = allLifts.some(l => /\d{1,2}:\d{2}\s*[–\-~]\s*\d{1,2}:\d{2}/.test(l.hours || ''));
      const isAllLiftsClosed = !isNoLiveApi && allLifts.length > 0 && rawOpenLifts === 0 && !hasHoursToday;
      const isLimitedOpen = !isNoLiveApi && allLifts.length >= 4 && rawOpenLifts > 0 && (rawOpenLifts / allLifts.length) <= 0.2;

      const offSnowfall = liftEntry && liftEntry.snowfallCm;
      const hasOffSnowfall = typeof offSnowfall === 'number' && offSnowfall >= 0;
      const overnightSnow = hasOffSnowfall ? offSnowfall : lastNightSnow;
      const offSnow = liftEntry && liftEntry.snowSummitCm;
      const hasOffSnow = typeof offSnow === 'number' && offSnow > 0;
      const summitSnowCm = hasOffSnow ? offSnow : (sCur.snow_depth != null ? Math.round(sCur.snow_depth * 100) : null);
      const baseSnowCm = bCur.snow_depth != null ? Math.round(bCur.snow_depth * 100) : null;
      const hasNoSnow = (summitSnowCm != null && summitSnowCm < 10) && (baseSnowCm == null || baseSnowCm < 5) && todaySnow < 5 && (overnightSnow == null || overnightSnow < 5);
      const hasThinSnow = !hasNoSnow && ((summitSnowCm != null && summitSnowCm < 35) || (baseSnowCm != null && baseSnowCm === 0 && sCur.temperature_2m >= 3));

      let level = 'go', hZh = '狀態一流，直接出發衝雪道！', hEn = 'Green Light — Prime Riding';
      if (isOffSeason) {
        level = 'hold';
        hZh = isNzOffSeason ? '非雪季休館中（紐西蘭雪季：6–10 月）' : '非雪季休館中（北半球雪季：11–5 月）';
        hEn = isNzOffSeason ? 'Off-Season · Closed (NZ Season: Jun–Oct)' : 'Off-Season · Closed (Winter: Nov–May)';
      } else if (isAllLiftsClosed || hasNoSnow) {
        level = 'hold';
        if (isAllLiftsClosed && hasNoSnow) {
          hZh = '雪場未開放且積雪不足，暫不建議出發';
          hEn = 'Closed & Insufficient Snow — Do Not Go';
        } else if (isAllLiftsClosed) {
          hZh = '今日纜車全線停運／未開季，暫不建議出發';
          hEn = 'All Lifts Closed / Pre-Season — Hold';
        } else {
          hZh = `積雪嚴重不足（山頂 ${summitSnowCm ?? 0} cm），暫不建議出發`;
          hEn = `Insufficient Snowpack (${summitSnowCm ?? 0} cm) — Hold`;
        }
      } else if (maxGust >= 65) {
        level = 'hold';
        hZh = `山頂強風（${fmtWind(maxGust)}），建議延後或只滑山腰`;
        hEn = `High Summit Gusts (${fmtWind(maxGust)}) — Lower Mountain Only`;
      } else if (sCur.apparent_temperature <= -28) {
        level = 'hold';
        hZh = `山頂嚴寒（體感 ${fmtTemp(sCur.apparent_temperature)}），建議延後或做足極寒防護`;
        hEn = `Extreme Wind Chill (${fmtTemp(sCur.apparent_temperature)}) — Hold`;
      } else if (isLimitedOpen || hasThinSnow) {
        level = 'caution';
        if (isLimitedOpen) {
          hZh = `局部開放（僅 ${rawOpenLifts}/${allLifts.length} 條纜車），出發前先核對雪道`;
          hEn = `Partial Opening (${rawOpenLifts}/${allLifts.length} Lifts) — Check Runs`;
        } else {
          hZh = `積雪偏薄（山頂 ${summitSnowCm ?? '--'} cm），留意融雪與碎石`;
          hEn = `Thin Snowpack (${summitSnowCm ?? '--'} cm Summit) — Use Caution`;
        }
      } else if (visM < 800) {
        level = 'caution';
        hZh = `山頂大霧／能見度低（${fmtVis(visM)}），建議滑樹林道或山腰`;
        hEn = `Low Summit Visibility (${fmtVis(visM)}) — Stick to Trees / Lower Runs`;
      } else if (todaySnow >= 10 || (overnightSnow != null && overnightSnow >= 8) || maxGust >= 42 || visM < 3000 || sCur.apparent_temperature <= -20) {
        level = 'caution';
        hZh = (todaySnow >= 10 || (overnightSnow != null && overnightSnow >= 8)) ? '粉雪日！建議早啲出發，滑行時留意雪況同能見度' : '可以出發，山頂有陣風記得做足保暖';
        hEn = (todaySnow >= 10 || (overnightSnow != null && overnightSnow >= 8)) ? 'Go Early — Powder Day, Slow Drive' : 'Go — Watch Summit Gusts & Cold';
      }

      document.getElementById('verdictCard').className = `verdict-card ${level}`;
      document.getElementById('verdictRoute').innerHTML = `<span>${isEn ? `${r.regionEn} · ${r.baseEn} · ${r.nameEn}` : `${r.regionZh} · ${r.baseZh} · ${r.nameZh}`}</span>${r.ikon ? '<span class="ikon-pill">IKON</span>' : ''}`;
      document.getElementById('verdictHeadline').textContent = isEn ? hEn : hZh;

      const lastNightPartZh = overnightSnow != null ? `昨晚降雪量 <strong>${fmtSnow(overnightSnow)}</strong> · ` : '';
      const lastNightPartEn = overnightSnow != null ? `Overnight Snow: <strong>${fmtSnow(overnightSnow)}</strong> · ` : '';
      const liftBulletZh = !isNoLiveApi && allLifts.length ? `實時纜車：<strong>${rawOpenLifts} / ${allLifts.length} 條運行</strong> · 山頂積雪 <strong>${summitSnowCm != null ? `${summitSnowCm} cm` : '--'}</strong> · 山腳 <strong>${baseSnowCm != null ? `${baseSnowCm} cm` : '--'}</strong>` : null;
      const liftBulletEn = !isNoLiveApi && allLifts.length ? `Live lifts: <strong>${rawOpenLifts} / ${allLifts.length} open</strong> · Summit snow <strong>${summitSnowCm != null ? `${summitSnowCm} cm` : '--'}</strong> · Base <strong>${baseSnowCm != null ? `${baseSnowCm} cm` : '--'}</strong>` : null;

      const bullets = isOffSeason ? (isEn ? [
        `Winter ski lifts & runs are currently closed for the ${isNzOffSeason ? 'Southern' : 'Northern'} Hemisphere summer.`,
        `Current alpine weather: Summit <strong>${fmtTemp(sCur.temperature_2m)}</strong> · Base <strong>${fmtTemp(bCur.temperature_2m)}</strong>`,
        `Summit gusts <strong>${fmtWind(maxGust)}</strong> · Visibility <strong>${fmtVis(visM)}</strong> (summer sightseeing / MTB check official site)`
      ] : [
        `現正處於${isNzOffSeason ? '南半球' : '北半球'}夏季非雪季，冬季滑雪道及吊椅暫停營業`,
        `實時山地氣溫：山頂 <strong>${fmtTemp(sCur.temperature_2m)}</strong>（體感 ${fmtTemp(sCur.apparent_temperature)}）· 山下 <strong>${fmtTemp(bCur.temperature_2m)}</strong>`,
        `山頂陣風 <strong>${fmtWind(maxGust)}</strong>，能見度 <strong>${fmtVis(visM)}</strong>（如需查詢夏季觀光／單車請睇官網）`
      ]) : (isAllLiftsClosed || hasNoSnow || isLimitedOpen || hasThinSnow) ? (isEn ? [
        liftBulletEn || `Summit snow <strong>${summitSnowCm != null ? `${summitSnowCm} cm` : '--'}</strong> · Base <strong>${baseSnowCm != null ? `${baseSnowCm} cm` : '--'}</strong>`,
        `${lastNightPartEn}Today's snow: <strong>${fmtSnow(todaySnow)}</strong> · Summit ${fmtTemp(sCur.temperature_2m)} · Base ${fmtTemp(bCur.temperature_2m)}`,
        `Summit gusts <strong>${fmtWind(maxGust)}</strong> · Visibility <strong>${fmtVis(visM)}</strong>`
      ] : [
        liftBulletZh || `山頂積雪 <strong>${summitSnowCm != null ? `${summitSnowCm} cm` : '--'}</strong> · 山腳積雪 <strong>${baseSnowCm != null ? `${baseSnowCm} cm` : '--'}</strong>`,
        `${lastNightPartZh}今日預計降雪約 <strong>${fmtSnow(todaySnow)}</strong>，山頂 ${fmtTemp(sCur.temperature_2m)}（山下 ${fmtTemp(bCur.temperature_2m)}）`,
        `山頂陣風 <strong>${fmtWind(maxGust)}（${windBeaufort(maxGust)} 級風）</strong>，能見度 <strong>${fmtVis(visM)}</strong>`
      ]) : (isEn ? [
        `${lastNightPartEn}Today's snow: <strong>${fmtSnow(todaySnow)}</strong> · Summit ${fmtTemp(sCur.temperature_2m)} (feels ${fmtTemp(sCur.apparent_temperature)})`,
        `Summit gusts up to <strong>${fmtWind(maxGust)} (Force ${windBeaufort(maxGust)})</strong> — ${maxGust >= 55 ? 'high summit wind-hold risk' : maxGust >= 45 ? 'upper lifts may hold' : maxGust >= 30 ? 'breezy on ridges' : 'lifts normal'}`,
        `Base ${fmtTemp(bCur.temperature_2m)} · Mountain visibility <strong>${fmtVis(visM)}</strong>`
      ] : [
        `${lastNightPartZh}今日預計降雪約 <strong>${fmtSnow(todaySnow)}</strong>，山頂 ${fmtTemp(sCur.temperature_2m)}（體感 ${fmtTemp(sCur.apparent_temperature)}）`,
        `山頂最大陣風 <strong>${fmtWind(maxGust)}（${windBeaufort(maxGust)} 級風）</strong>，${maxGust >= 55 ? '高機會封山頂／停吊車' : maxGust >= 45 ? '山頂纜車易減速或停運' : maxGust >= 30 ? '山脊有風吹雪，注意保暖' : '纜車正常運行'}`,
        `山下市鎮 ${fmtTemp(bCur.temperature_2m)}，上山能見度約 <strong>${fmtVis(visM)}</strong>`
      ]);
      document.getElementById('verdictBullets').innerHTML = bullets.map(b => `<li><span class="dot">·</span><span>${b}</span></li>`).join('');
      const timeStr = state.lastUpdated.toLocaleTimeString(isEn ? 'en-US' : 'zh-HK', { hour: '2-digit', minute: '2-digit' });
      const mTag = state.data.modelTag || 'Best Match';
      document.getElementById('verdictFooter').textContent = `${t.basis} (${mTag}) · ${t.updatedAt} ${timeStr}${offline ? ' (Offline)' : ''}`;

      const hasCondAlert = !isOffSeason && (isAllLiftsClosed || hasNoSnow || isLimitedOpen || hasThinSnow);
      const hasAlert = maxGust >= 45 || todaySnow >= 12 || sCur.apparent_temperature <= -20 || offline || hasCondAlert;
      document.getElementById('alertCard').className = `alert-card ${hasAlert ? '' : 'ok'}`;
      if (offline) {
        if (state.data.isRealCache) {
          const tsLabel = state.lastUpdated.toLocaleString(isEn ? 'en-US' : 'zh-HK', { month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hour12: false });
          document.getElementById('alertTitle').textContent = isEn ? '⚠ Offline · Showing Last Saved Forecast' : '⚠ 離線中，睇緊上次資料';
          document.getElementById('alertBody').textContent = isEn
            ? `Last updated ${tsLabel}. Normal to lose signal on the mountain — tap Update once back online.`
            : `最後更新：${tsLabel}。山上冇訊號好正常，連線後撳「更新」即可攞最新雪況。`;
        } else {
          document.getElementById('alertTitle').textContent = isEn ? '⚠ Demo Data (Not Live Weather)' : '⚠ 示範資料（唔係實時雪況）';
          document.getElementById('alertBody').textContent = isEn
            ? 'This resort was not opened while online yet, so placeholder figures are shown. Connect briefly to load real forecasts.'
            : '呢個雪場未喺有網時開過，暫時只顯示示範數字（唔好作真實雪況判斷）；連線後撳「更新」即可讀取實時資料。';
        }
      } else if (hasAlert) {
        document.getElementById('alertTitle').textContent = isEn ? '⚠ Resort & Weather Advisory' : '⚠ 雪況與氣象提醒';
        const rs = [];
        if (isAllLiftsClosed) rs.push(isEn ? `All ${allLifts.length} lifts currently closed / pre-season` : `全場 ${allLifts.length} 條纜車暫停／未開季`);
        else if (isLimitedOpen) rs.push(isEn ? `Only ${rawOpenLifts}/${allLifts.length} lifts open` : `僅局部開放 ${rawOpenLifts}/${allLifts.length} 條纜車`);
        if (hasNoSnow) rs.push(isEn ? `No skiable snowpack (${summitSnowCm ?? 0} cm summit)` : `積雪嚴重不足（山頂 ${summitSnowCm ?? 0} cm）`);
        else if (hasThinSnow) rs.push(isEn ? `Thin snow (${summitSnowCm ?? '--'} cm summit, ${baseSnowCm ?? 0} cm base)` : `初季／回暖雪薄（山頂 ${summitSnowCm ?? '--'} cm · 山腳 ${baseSnowCm ?? 0} cm）`);
        if (todaySnow >= 12) rs.push(isEn ? `Heavy snow (${fmtSnow(todaySnow)})` : `今日強降雪 (${fmtSnow(todaySnow)})，雪道積雪深兼能見度較低，滑行小心控制速度`);
        if (maxGust >= 45) rs.push(isEn ? `Strong gusts (${fmtWind(maxGust)}, Force ${windBeaufort(maxGust)})` : `山頂陣風達 ${fmtWind(maxGust)}（${windBeaufort(maxGust)} 級風），留意纜車停運公告`);
        if (sCur.apparent_temperature <= -20) rs.push(isEn ? `Severe wind chill (${fmtTemp(sCur.apparent_temperature)})` : `山頂體感低至 ${fmtTemp(sCur.apparent_temperature)}，注意防凍傷`);
        document.getElementById('alertBody').textContent = rs.join(' · ');
      } else {
        document.getElementById('alertTitle').textContent = isEn ? '✓ No Severe Weather Alerts' : '✓ 無極端天氣警報';
        document.getElementById('alertBody').textContent = isEn ? 'Wind, temperature, and visibility look solid for riding.' : '氣溫、風速與能見度都在舒適滑行範圍內，適合專心練走刃或者順滑兜風睇風景。';
      }

      renderGearRecommendations();

      document.getElementById('snowRatioBadge').textContent = `${t.snowRatio} ${calcSnowRatio(sCur.temperature_2m, isEn)}`;
      document.getElementById('wxCompareGrid').innerHTML = `
        <div class="metric-box">
          <div class="metric-label">${t.summit} (${fmtElev(r.summitElev)})</div>
          <div class="metric-val">${wmoIcon(sCur.weather_code)} ${fmtTemp(sCur.temperature_2m)}</div>
          <div class="metric-sub">${t.feelsLike} ${fmtTemp(sCur.apparent_temperature)} · ${t.gusts} ${fmtWind(sCur.wind_gusts_10m)}</div>
        </div>
        <div class="metric-box">
          <div class="metric-label">${t.town} (${fmtElev(r.townElev)})</div>
          <div class="metric-val">${wmoIcon(bCur.weather_code)} ${fmtTemp(bCur.temperature_2m)}</div>
          <div class="metric-sub">${t.feelsLike} ${fmtTemp(bCur.apparent_temperature)} · ${t.gusts} ${fmtWind(bCur.wind_gusts_10m)}</div>
        </div>`;

      document.getElementById('snowLineBadge').textContent = `${t.snowLine} ${fmtElev(snowLineM)}`;
      const hSnow = summit.hourly.snowfall.slice(hIdx, hIdx + 24), maxH = Math.max(2, ...hSnow);
      document.getElementById('hourlyStrip').innerHTML = summit.hourly.time.slice(hIdx, hIdx + 24).map((iso, i) => `
        <div class="hour-col">
          <div class="hour-time">${iso.slice(11, 16)}</div>
          <div class="hour-bar-wrap"><div class="hour-bar" style="height:${Math.min(100, Math.round((hSnow[i] / maxH) * 100))}%"></div></div>
          <div class="hour-snow">${hSnow[i] > 0 ? hSnow[i].toFixed(1) : '0'}</div>
          <div class="hour-temp">${fmtTemp(summit.hourly.temperature_2m[hIdx + i])}</div>
        </div>`).join('');

      const dailyTimes = (summit.daily.time || []).slice(dIdx);
      const dailySnow = (summit.daily.snowfall_sum || []).slice(dIdx);
      const dailyCode = (summit.daily.weather_code || []).slice(dIdx);
      const dailyMax = (summit.daily.temperature_2m_max || []).slice(dIdx);
      const dailyMin = (summit.daily.temperature_2m_min || []).slice(dIdx);
      const total16 = dailySnow.reduce((acc, v) => acc + (v || 0), 0);
      document.getElementById('totalSnow16Badge').textContent = `${t.total16Prefix} ❄ ${fmtSnow(total16)}`;

      const wZh = ['日','一','二','三','四','五','六'], wEn = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
      document.getElementById('dailyList').innerHTML = dailyTimes.map((dStr, i) => {
        const dt = new Date(dStr + 'T12:00:00'), sSum = dailySnow[i] || 0;
        const label = i === 0 ? (isEn ? 'Today' : '今日') : (isEn ? `${wEn[dt.getDay()]} ${dStr.slice(8)}` : `${dStr.slice(5)} (${wZh[dt.getDay()]})`);
        const divider = i === 7 ? `<div class="trend-divider">${t.trendDivider}</div>` : '';
        const cls = `${sSum >= 10 ? 'pow-day' : ''} ${i >= 7 ? 'extended' : ''}`;
        return `${divider}<div class="day-row ${cls}"><div class="day-name">${label}</div><div>${wmoIcon(dailyCode[i])}</div><div class="day-snow">${sSum > 0.1 ? `❄ ${fmtSnow(sSum)}` : '—'}</div><div class="day-temps">${fmtTemp(dailyMax[i])} <span>/ ${fmtTemp(dailyMin[i])}</span></div></div>`;
      }).join('');

      document.getElementById('wxModelTitle').textContent = isEn ? 'Weather Models & Cross-Check' : '氣象模型與交叉核對';
      document.getElementById('wxModelBadge').textContent = mTag;
      const sfUrl = r.country === 'JP' ? 'https://www.snow-forecast.com/countries/Japan/resorts' : r.country === 'NZ' ? 'https://www.snow-forecast.com/countries/New-Zealand/resorts' : 'https://www.snow-forecast.com/';
      const wxCross = [
        { titleZh: 'Snow-Forecast 多海拔降雪預報', titleEn: 'Snow-Forecast Multi-Elevation', subZh: '核對山頂／山腰／山腳 6 日雪量與 Freezing Level', subEn: 'Cross-check top/mid/base 6-day snow & freezing level', url: sfUrl },
        { titleZh: 'Windy 即時風速與降雪雷達', titleEn: 'Windy Live Wind & Snow Radar', subZh: '對比 ECMWF / GFS 雲帶與山頂陣風', subEn: 'Compare ECMWF / GFS snow accumulation & gusts', url: `https://www.windy.com/${r.lat}/${r.lon}?snowAccu,${r.lat},${r.lon},11` }
      ];
      document.getElementById('wxCrossLinks').innerHTML = wxCross.map(l => `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div><div class="ext-link-title">${isEn ? l.titleEn : l.titleZh}</div><div class="ext-link-sub">${isEn ? l.subEn : l.subZh}</div></div><span class="ext-arrow">↗</span></a>`).join('');

      const iceRisk = (bCur.temperature_2m <= 1 && (todaySnow >= 2 || bCur.snowfall > 0)) ? (isEn ? 'High (Ice/Snow)' : '高（結冰／積雪）')
        : bCur.temperature_2m <= 0 ? (isEn ? 'Med (Black Ice)' : '中（早晚易結薄冰跣胎）') : (isEn ? 'Low' : '低');
      const rb = document.getElementById('roadRiskBadge');
      rb.textContent = iceRisk; rb.className = `badge ${bCur.temperature_2m <= 1 ? 'warn' : ''}`;
      document.getElementById('roadMetrics').innerHTML = `
        <div class="metric-box"><div class="metric-label">${t.visibility}</div><div class="metric-val">${fmtVis(visM)}</div><div class="metric-sub">${isEn ? r.baseEn : r.baseZh}</div></div>
        <div class="metric-box"><div class="metric-label">${t.snow24}</div><div class="metric-val">${fmtSnow(todaySnow)}</div><div class="metric-sub">${t.roadFreeze}: ${iceRisk}</div></div>`;
      document.getElementById('roadAdvice').textContent = isEn ? r.commuteEn : r.commuteZh;

      const mapUrl = r.country === 'CN'
        ? `https://www.amap.com/`
        : `https://www.google.com/maps/dir/?api=1&destination=${r.lat},${r.lon}`;
      const roadLinks = [
        { titleZh: r.country === 'CN' ? '高德地圖即時路況' : 'Google Maps 即時上山路況', titleEn: r.country === 'CN' ? 'Amap Live Traffic' : 'Google Maps Live Route', subZh: `查看往 ${r.nameZh} 沿途塞車與封路`, subEn: `Check live drive time to ${r.nameEn}`, url: mapUrl },
        { titleZh: 'Windy 即時風速與雷達回波', titleEn: 'Windy Live Wind & Snow Radar', subZh: '查看山頂陣風與暴雪雲帶移動', subEn: 'Live gusts & snow radar overlay', url: `https://www.windy.com/${r.lat}/${r.lon}?snowAccu,${r.lat},${r.lon},11` }
      ];
      document.getElementById('roadLinks').innerHTML = roadLinks.map(l => `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div><div class="ext-link-title">${isEn ? l.titleEn : l.titleZh}</div><div class="ext-link-sub">${isEn ? l.subEn : l.subZh}</div></div><span class="ext-arrow">↗</span></a>`).join('');

      document.getElementById('resortElevBadge').textContent = `${fmtElev(r.baseElev)}–${fmtElev(r.summitElev)}`;
      const surf = (todaySnow >= 10 || (overnightSnow != null && overnightSnow >= 8)) ? (isEn ? 'Fresh Powder' : '新落粉雪') : sCur.temperature_2m <= -6 ? (isEn ? 'Crisp Groomers' : '乾冷壓雪 (刻滑佳)') : (isEn ? 'Packed / Soft' : '中性雪面');
      const sDepth = summitSnowCm != null ? `${summitSnowCm} cm` : '--';
      const sDepthLabel = hasOffSnow ? (isEn ? 'Official Summit Depth' : '實測山頂積雪') : (isEn ? 'Est. Summit Depth' : '推算山頂積雪');
      const sDepthSub = overnightSnow != null ? `<div class="metric-sub">${isEn ? 'Overnight Snow' : '昨晚降雪量'}: ${fmtSnow(overnightSnow)}</div>` : '';
      const bDepth = baseSnowCm != null ? `${baseSnowCm} cm` : '--';
      document.getElementById('resortSpecsGrid').innerHTML = `
        <div class="metric-box"><div class="metric-label">${t.vertical}</div><div class="metric-val">${fmtElev(r.summitElev - r.baseElev)}</div><div class="metric-sub">${t.elevation}: ${fmtElev(r.summitElev)}</div></div>
        <div class="metric-box"><div class="metric-label">${t.surface}</div><div class="metric-val" style="font-size:17px;padding-top:4px;">${surf}</div><div class="metric-sub">${t.snowRatio}: ${calcSnowRatio(sCur.temperature_2m, isEn)}</div></div>
        <div class="metric-box"><div class="metric-label">${sDepthLabel}</div><div class="metric-val">${sDepth}</div>${sDepthSub}</div>
        <div class="metric-box"><div class="metric-label">${isEn ? 'Est. Base Depth' : '推算山腳積雪'}</div><div class="metric-val">${bDepth}</div></div>`;

      const resortLinks = [
        { titleZh: `${r.nameZh} 即時 Webcam / 官方資訊`, titleEn: `${r.nameEn} Live Cams / Info`, subZh: '查看最新雪道與山頂實景畫面（外部開啟）', subEn: 'Check live mountain views & status', url: r.camUrl },
        { titleZh: `${r.nameZh} OpenSkiMap 全山互動雪道圖`, titleEn: `${r.nameEn} OpenSkiMap Interactive Trails`, subZh: '點擊查看每條雪道名稱、坡度與海拔落差', subEn: 'Tap runs for trail names, pitch & elevation profile', url: `https://openskimap.org/#13.5/${r.lat}/${r.lon}` },
        ...(r.id === 'beidahu' ? [{ titleZh: `${r.nameZh} 官方全山雪道圖`, titleEn: `${r.nameEn} Official Trail Map`, subZh: '開啟北大湖官方雪道圖與資料頁', subEn: 'Open Beidahu official trail map', url: 'https://www.beidahu.com/about/6.html' }] : r.id === 'songhua' ? [{ titleZh: `${r.nameZh} 官方全山雪道圖 (PDF)`, titleEn: `${r.nameEn} Official Trail Map (PDF)`, subZh: '開啟松花湖官方全山雪道圖 PDF', subEn: 'Open Lake Songhua official trail map PDF', url: 'https://d18slle4wlf9ku.cloudfront.net/seibuprince.com-1509694152/cms/pressroom/2024_1.pdf' }] : [])
      ];
      if (r.ikon) {
        resortLinks.push({ titleZh: 'Ikon Pass 官方雪場權益頁', titleEn: 'Ikon Pass Official Destinations', subZh: '確認 26/27 季天數、預約與 Blackout 日期', subEn: 'Check 26/27 pass access & reservations', url: 'https://www.ikonpass.com/en/destinations' });
      }
      const renderExtLinks = arr => arr.map(l => `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div><div class="ext-link-title">${isEn ? l.titleEn : l.titleZh}</div><div class="ext-link-sub">${isEn ? l.subEn : l.subZh}</div></div><span class="ext-arrow">↗</span></a>`).join('');
      const resortLinksEl = document.getElementById('resortLinks');
      if (resortLinksEl) resortLinksEl.innerHTML = renderExtLinks(resortLinks);

      const liftLinks = [
        { titleZh: `${r.nameZh} 官方即時開道與纜車狀態`, titleEn: `${r.nameEn} Official Live Lifts & Runs`, subZh: JP_LIFT_URLS[r.id] ? '直達雪場官網查看當日已開放雪道與運行纜車' : '於 SkiResort.info 查看當日已開放雪道與運行纜車數', subEn: JP_LIFT_URLS[r.id] ? 'Open official resort live lift & trail status page' : 'Check open pistes & lifts on SkiResort.info', url: JP_LIFT_URLS[r.id] || `https://www.skiresort.info/ski-resorts/?q=${encodeURIComponent(r.nameEn)}` }
      ];
      const liftLinksEl = document.getElementById('liftLinks');
      if (liftLinksEl) liftLinksEl.innerHTML = renderExtLinks(liftLinks);
      renderRoutesPanel(routeGeoCache[state.resortId] || null, true);
    }

    document.getElementById('langZh').classList.toggle('active', state.lang === 'zh');
    document.getElementById('langEn').classList.toggle('active', state.lang === 'en');

    document.getElementById('riderMen').classList.toggle('active', state.rider === 'men');
    document.getElementById('riderWomen').classList.toggle('active', state.rider === 'women');
    (function initPullToRefresh() {
      let startY = 0, pulling = false, triggered = false;
      const bar = document.getElementById('ptrBar');
      if (!bar) return;
      window.addEventListener('touchstart', e => {
        if (window.scrollY > 2 || e.touches.length !== 1) return;
        if (e.target.closest('#pisteMap, #skiMap, #resortModal, .hourly-strip, .filter-row')) return;
        startY = e.touches[0].clientY;
        pulling = true; triggered = false;
      }, { passive: true });
      window.addEventListener('touchmove', e => {
        if (!pulling) return;
        const dy = e.touches[0].clientY - startY;
        if (dy <= 0) { bar.style.height = '0px'; bar.style.opacity = '0'; return; }
        if (window.scrollY <= 0 && dy > 10) {
          const h = Math.min(46, Math.round(dy * 0.45));
          bar.style.height = h + 'px';
          bar.style.opacity = Math.min(1, dy / 60).toFixed(2);
          triggered = dy >= 75;
          bar.textContent = triggered
            ? (state.lang === 'en' ? '↻ Release to reload' : '↻ 放開重新整理')
            : (state.lang === 'en' ? '↓ Pull to reload' : '↓ 繼續下拉更新');
        }
      }, { passive: true });
      window.addEventListener('touchend', () => {
        if (!pulling) return;
        pulling = false;
        if (triggered) {
          bar.textContent = state.lang === 'en' ? '↻ Reloading…' : '↻ 更新中…';
          bar.style.height = '38px';
          setTimeout(() => location.reload(), 120);
        } else {
          bar.style.height = '0px'; bar.style.opacity = '0';
        }
      }, { passive: true });
    })();


    (function initResortModalSwipe() {
      const modal = document.getElementById('resortModal');
      if (!modal) return;
      let startX = 0, startY = 0, startTime = 0, tracking = false, lockedHoriz = false;
      const getGrid = () => document.getElementById('resortModalGrid');
      const resetDrag = smooth => {
        const g = getGrid();
        if (!g) return;
        g.style.transition = smooth ? 'transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.2s ease' : '';
        g.style.transform = '';
        g.style.opacity = '';
        if (smooth) setTimeout(() => { if (!tracking && g) g.style.transition = ''; }, 210);
      };
      modal.addEventListener('touchstart', e => {
        if (!modal.classList.contains('open') || e.touches.length !== 1) { tracking = false; return; }
        if (e.target.closest('#filterRow, input, textarea')) { tracking = false; return; }
        startX = e.touches[0].clientX;
        startY = e.touches[0].clientY;
        startTime = Date.now();
        tracking = true; lockedHoriz = false;
      }, { passive: true });
      modal.addEventListener('touchmove', e => {
        if (!tracking) return;
        if (e.touches.length > 1) { tracking = false; resetDrag(true); return; }
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        if (!lockedHoriz) {
          if (Math.abs(dy) > 16 && Math.abs(dy) >= Math.abs(dx)) { tracking = false; return; }
          if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.4) lockedHoriz = true;
        }
        if (lockedHoriz) {
          const g = getGrid();
          if (g) {
            const shift = Math.max(-22, Math.min(22, dx * 0.16));
            g.style.transition = 'none';
            g.style.transform = `translateX(${shift.toFixed(1)}px)`;
            g.style.opacity = String((1 - Math.min(0.22, Math.abs(dx) * 0.0022)).toFixed(2));
          }
        }
      }, { passive: true });
      modal.addEventListener('touchcancel', () => { tracking = false; lockedHoriz = false; resetDrag(true); }, { passive: true });
      modal.addEventListener('touchend', e => {
        if (!tracking) return;
        tracking = false;
        const wasHoriz = lockedHoriz;
        lockedHoriz = false;
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) { resetDrag(true); return; }
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        const dt = Date.now() - startTime;
        const curIdx = FILTERS.findIndex(f => f.id === state.filter);
        const dir = dx < 0 ? 1 : -1;
        const nextIdx = curIdx + dir;
        if (dt < 700 && Math.abs(dx) >= 48 && Math.abs(dx) > Math.abs(dy) * 1.35 && curIdx !== -1 && nextIdx >= 0 && nextIdx < FILTERS.length) {
          resetDrag(false);
          setFilter(FILTERS[nextIdx].id, dir);
        } else if (wasHoriz) {
          resetDrag(true);
        }
      }, { passive: true });
    })();

    (function initTabSwipe() {
      const MAIN_TABS = ['overview', 'weather', 'resort', 'lifts', 'map'];
      let startX = 0, startY = 0, startTime = 0, tracking = false, lockedHoriz = false, activePanel = null;
      const resetDrag = smooth => {
        if (!activePanel) return;
        const p = activePanel;
        p.style.transition = smooth ? 'transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.22s ease' : '';
        p.style.transform = '';
        p.style.opacity = '';
        if (smooth) setTimeout(() => { p.style.transition = ''; }, 230);
        activePanel = null;
      };
      window.addEventListener('touchstart', e => {
        const modal = document.getElementById('resortModal');
        if (modal && modal.classList.contains('open')) { tracking = false; return; }
        if (e.touches.length !== 1) { tracking = false; return; }
        const t = e.touches[0];
        if (t.clientX < 24 || t.clientX > window.innerWidth - 24) { tracking = false; return; }
        if (e.target.closest('#pisteMap, #skiMap, #hourlyStrip, .filter-row, input, textarea, select, #resortModal')) {
          tracking = false; return;
        }
        startX = t.clientX;
        startY = t.clientY;
        startTime = Date.now();
        tracking = true; lockedHoriz = false;
        activePanel = document.querySelector('.panel.active');
      }, { passive: true });
      window.addEventListener('touchmove', e => {
        if (!tracking) return;
        if (e.touches.length > 1) { tracking = false; resetDrag(true); return; }
        const dx = e.touches[0].clientX - startX;
        const dy = e.touches[0].clientY - startY;
        if (!lockedHoriz) {
          if (Math.abs(dy) > 16 && Math.abs(dy) >= Math.abs(dx)) { tracking = false; activePanel = null; return; }
          if (Math.abs(dx) > 16 && Math.abs(dx) > Math.abs(dy) * 1.5) lockedHoriz = true;
        }
        if (lockedHoriz && activePanel) {
          const shift = Math.max(-22, Math.min(22, dx * 0.14));
          activePanel.style.transition = 'none';
          activePanel.style.transform = `translateX(${shift.toFixed(1)}px)`;
          activePanel.style.opacity = String((1 - Math.min(0.22, Math.abs(dx) * 0.002)).toFixed(2));
        }
      }, { passive: true });
      window.addEventListener('touchcancel', () => { tracking = false; lockedHoriz = false; resetDrag(true); }, { passive: true });
      window.addEventListener('touchend', e => {
        if (!tracking) return;
        tracking = false;
        const wasHoriz = lockedHoriz;
        lockedHoriz = false;
        const modal = document.getElementById('resortModal');
        if (modal && modal.classList.contains('open')) { resetDrag(true); return; }
        const t = e.changedTouches && e.changedTouches[0];
        if (!t) { resetDrag(true); return; }
        const dx = t.clientX - startX;
        const dy = t.clientY - startY;
        const dt = Date.now() - startTime;
        const activeBtn = document.querySelector('.tab-btn.active');
        const curTab = activeBtn ? activeBtn.dataset.tab : 'overview';
        const curIdx = MAIN_TABS.indexOf(curTab);
        const dir = dx < 0 ? 1 : -1;
        const nextIdx = curIdx + dir;
        if (dt < 650 && Math.abs(dx) >= 62 && Math.abs(dx) > Math.abs(dy) * 1.6 && curIdx !== -1 && nextIdx >= 0 && nextIdx < MAIN_TABS.length) {
          resetDrag(false);
          const nextTab = MAIN_TABS[nextIdx];
          switchTab(nextTab, dir);
          if ((nextTab === 'resort' || nextTab === 'map') && window.scrollY > 180) {
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }
        } else if (wasHoriz) {
          resetDrag(true);
        } else {
          activePanel = null;
        }
      }, { passive: true });
    })();

    window.addEventListener('online', () => {
      applyStaticLabels();
      if (state.data && state.data.offline) manualRefresh();
    });
    window.addEventListener('offline', () => applyStaticLabels());

    window.addEventListener('DOMContentLoaded', () => {
      if (navigator.storage && navigator.storage.persist) navigator.storage.persist().catch(() => {});
      applyStaticLabels(); renderFilters(); renderResortChips(); fetchAllData(); loadLiftStatus();
    });
