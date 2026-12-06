// Self-contained Plan A maps-only teaser blur-lock (3D Map + Lift Mini-Map).
// All text cards (routes, restaurants, live lift list, links) stay 100% open & readable.
// Clicking any map or "Locate on Map" button prompts passcode once, remembered forever via localStorage.
// To revert completely: remove <script src="./js/lock.js"> from index.html.
(function () {
  const STORAGE_KEY = 'sb_unlock_v1';
  // SHA-256 of passcode
  const PASS_HASH = 'caacfd5c39540ef9ece05bb91aa1852c59083159f8cf0bf74a1c657c20ae2cf8';

  let pendingAction = null;

  async function sha256Hex(str) {
    if (window.crypto && window.crypto.subtle) {
      const buf = await window.crypto.subtle.digest('SHA-256', new TextEncoder().encode(str));
      return Array.from(new Uint8Array(buf)).map(b => b.toString(16).padStart(2, '0')).join('');
    }
    return '';
  }

  function isUnlocked() {
    try { return localStorage.getItem(STORAGE_KEY) === PASS_HASH; }
    catch { return false; }
  }

  function setUnlocked(on) {
    try {
      if (on) localStorage.setItem(STORAGE_KEY, PASS_HASH);
      else localStorage.removeItem(STORAGE_KEY);
    } catch {}
    syncLockUi();
  }

  function injectStyles() {
    if (document.getElementById('sbLockStyle')) return;
    const st = document.createElement('style');
    st.id = 'sbLockStyle';
    st.textContent = `
      .sb-map-lock-host { position: relative; }
      body.sb-locked #pisteMap { filter: blur(1.8px) saturate(0.95); pointer-events: none; user-select: none; }
      body.sb-locked .piste-toolbar { opacity: 0.5; pointer-events: none; }
      body.sb-locked #officialMapWrap { filter: blur(4px); pointer-events: none; }
      body.sb-locked #liftMiniMapWrap { filter: blur(2.2px) saturate(0.95); pointer-events: none; user-select: none; }
      .sb-teaser-veil {
        display: none; position: absolute; inset: 0; z-index: 25;
        align-items: center; justify-content: center; padding: 14px;
        border-radius: 14px;
        background: radial-gradient(circle at 50% 45%, rgba(10, 16, 20, 0.14) 0%, rgba(8, 12, 16, 0.72) 100%);
        backdrop-filter: blur(1.5px); -webkit-backdrop-filter: blur(1.5px);
      }
      body.sb-locked .sb-teaser-veil.active { display: flex; }
      .sb-teaser-card {
        max-width: 264px; width: 100%; padding: 14px 15px 13px; text-align: center;
        border-radius: 16px; background: rgba(13, 19, 24, 0.88);
        border: 1px solid rgba(94, 234, 212, 0.36);
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
      }
      .sb-teaser-title { font-size: 14px; font-weight: 700; color: #f8fafc; margin-bottom: 4px; }
      .sb-teaser-sub { font-size: 11.5px; color: #cbd5e1; line-height: 1.4; margin-bottom: 10px; }
      .sb-teaser-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 7px 15px; border-radius: 999px; border: none; cursor: pointer;
        background: #2dd4bf; color: #042f2e; font-size: 12.5px; font-weight: 700;
        box-shadow: 0 4px 14px rgba(45, 212, 191, 0.3);
      }
      /* Modal */
      #sbLockModal {
        position: fixed; inset: 0; z-index: 9999; display: none;
        align-items: center; justify-content: center; padding: 20px;
        background: rgba(6, 10, 12, 0.78); backdrop-filter: blur(10px); -webkit-backdrop-filter: blur(10px);
      }
      #sbLockModal.open { display: flex; }
      .sb-lock-box {
        width: 100%; max-width: 330px; padding: 22px 20px 18px;
        border-radius: 18px; background: rgba(17, 24, 28, 0.96);
        border: 1px solid rgba(94, 234, 212, 0.28);
        box-shadow: 0 20px 50px rgba(0, 0, 0, 0.55); text-align: center;
      }
      .sb-lock-title { font-size: 16px; font-weight: 700; color: #f1f5f9; margin-bottom: 6px; }
      .sb-lock-sub { font-size: 12.5px; color: #94a3b8; line-height: 1.45; margin-bottom: 14px; }
      .sb-lock-input {
        width: 100%; box-sizing: border-box; padding: 12px 14px; border-radius: 12px;
        background: rgba(15, 23, 42, 0.9); border: 1px solid rgba(148, 163, 184, 0.35);
        color: #f8fafc; font-size: 20px; letter-spacing: 6px; text-align: center; outline: none;
      }
      .sb-lock-input:focus { border-color: #5eead4; box-shadow: 0 0 0 2px rgba(94, 234, 212, 0.2); }
      .sb-lock-err { min-height: 18px; margin-top: 8px; font-size: 12px; color: #f87171; }
      .sb-lock-actions { display: flex; gap: 8px; margin-top: 10px; }
      .sb-lock-btn {
        flex: 1; padding: 10px 12px; border-radius: 11px; border: none;
        font-size: 13.5px; font-weight: 700; cursor: pointer;
      }
      .sb-lock-btn.primary { background: #2dd4bf; color: #042f2e; }
      .sb-lock-btn.ghost { background: rgba(148, 163, 184, 0.14); color: #cbd5e1; }
      @keyframes sbShake {
        0%,100% { transform: translateX(0); }
        25% { transform: translateX(-7px); }
        75% { transform: translateX(7px); }
      }
      .sb-lock-box.shake { animation: sbShake 0.26s ease; }
      .sb-relock-wrap { text-align: right; margin-top: 10px; }
      .sb-relock-btn {
        background: rgba(148, 163, 184, 0.1); border: 1px solid rgba(148, 163, 184, 0.22);
        color: #94a3b8; font-size: 11.5px; padding: 5px 10px; border-radius: 999px; cursor: pointer;
      }
    `;
    document.head.appendChild(st);
  }

  function syncLiftMapVeilVis() {
    const lm = document.getElementById('liftMiniMapWrap');
    const lv = document.getElementById('sbLiftsVeil');
    if (!lm || !lv) return;
    const shown = lm.style.display !== 'none' && lm.innerHTML.trim().length > 0;
    lv.classList.toggle('active', shown);
  }

  function ensureOverlays() {
    // 1. Wrap #pisteMap in a relative host with teaser veil
    const mapEl = document.getElementById('pisteMap');
    if (mapEl && !document.getElementById('sbMapVeil')) {
      const host = document.createElement('div');
      host.className = 'sb-map-lock-host';
      mapEl.parentNode.insertBefore(host, mapEl);
      host.appendChild(mapEl);
      const veil = document.createElement('div');
      veil.id = 'sbMapVeil';
      veil.className = 'sb-teaser-veil active';
      veil.innerHTML = `
        <div class="sb-teaser-card">
          <div class="sb-teaser-title" id="sbMapVeilTitle"></div>
          <div class="sb-teaser-sub" id="sbMapVeilSub"></div>
          <button type="button" class="sb-teaser-btn" id="sbMapVeilBtn"></button>
        </div>
      `;
      veil.addEventListener('click', () => openModal(null));
      host.appendChild(veil);
    }

    // 2. Wrap ONLY #liftMiniMapWrap (leaving lift list & links 100% open & readable)
    const liftMapEl = document.getElementById('liftMiniMapWrap');
    if (liftMapEl && !document.getElementById('sbLiftsVeil')) {
      const host = document.createElement('div');
      host.className = 'sb-map-lock-host';
      liftMapEl.parentNode.insertBefore(host, liftMapEl);
      host.appendChild(liftMapEl);
      const veil = document.createElement('div');
      veil.id = 'sbLiftsVeil';
      veil.className = 'sb-teaser-veil';
      veil.innerHTML = `
        <div class="sb-teaser-card">
          <div class="sb-teaser-title" id="sbLiftsVeilTitle"></div>
          <div class="sb-teaser-sub" id="sbLiftsVeilSub"></div>
          <button type="button" class="sb-teaser-btn" id="sbLiftsVeilBtn"></button>
        </div>
      `;
      veil.addEventListener('click', () => openModal(null));
      host.appendChild(veil);
      new MutationObserver(syncLiftMapVeilVis).observe(liftMapEl, { attributes: true, childList: true });
      syncLiftMapVeilVis();
    }
  }

  function ensureModal() {
    if (document.getElementById('sbLockModal')) return;
    const modal = document.createElement('div');
    modal.id = 'sbLockModal';
    modal.innerHTML = `
      <div class="sb-lock-box" id="sbLockBox">
        <div class="sb-lock-title" id="sbLockTitle"></div>
        <div class="sb-lock-sub" id="sbLockSub"></div>
        <input id="sbLockInput" class="sb-lock-input" type="password" autocapitalize="off" autocorrect="off" spellcheck="false" autocomplete="off" placeholder="•••••••" />
        <div class="sb-lock-err" id="sbLockErr"></div>
        <div class="sb-lock-actions">
          <button type="button" class="sb-lock-btn ghost" id="sbLockCancel"></button>
          <button type="button" class="sb-lock-btn primary" id="sbLockSubmit"></button>
        </div>
      </div>
    `;
    modal.addEventListener('click', e => { if (e.target === modal) closeModal(); });
    document.body.appendChild(modal);

    const inp = document.getElementById('sbLockInput');
    inp.addEventListener('input', () => {
      document.getElementById('sbLockErr').textContent = '';
      if (inp.value.trim().length >= 7) tryUnlock(true);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') tryUnlock(false);
      else if (e.key === 'Escape') closeModal();
    });
    document.getElementById('sbLockSubmit').addEventListener('click', () => tryUnlock(false));
    document.getElementById('sbLockCancel').addEventListener('click', closeModal);
  }

  function openModal(afterUnlockFn) {
    ensureModal();
    pendingAction = typeof afterUnlockFn === 'function' ? afterUnlockFn : null;
    const isEn = typeof state !== 'undefined' && state.lang === 'en';
    document.getElementById('sbLockTitle').textContent = isEn ? '🔒 Unlock Interactive Ski Maps' : '🔒 解鎖互動雪道與纜車地圖';
    document.getElementById('sbLockSub').textContent = isEn
      ? 'Enter passcode once to unlock permanently on this device.'
      : '輸入密碼一次，本機以後自動記住唔使再入';
    document.getElementById('sbLockSubmit').textContent = isEn ? 'Unlock' : '解鎖';
    document.getElementById('sbLockCancel').textContent = isEn ? 'Cancel' : '取消';
    document.getElementById('sbLockErr').textContent = '';
    const inp = document.getElementById('sbLockInput');
    inp.value = '';
    document.getElementById('sbLockModal').classList.add('open');
    setTimeout(() => inp.focus(), 60);
  }

  function closeModal() {
    const m = document.getElementById('sbLockModal');
    if (m) m.classList.remove('open');
    pendingAction = null;
  }

  async function tryUnlock(silentFail) {
    const inp = document.getElementById('sbLockInput');
    const val = (inp.value || '').trim().toLowerCase();
    if (!val) return;
    const h = await sha256Hex(val);
    if (h === PASS_HASH) {
      const cb = pendingAction;
      setUnlocked(true);
      closeModal();
      if (cb) setTimeout(cb, 80);
      return;
    }
    if (!silentFail) {
      const isEn = typeof state !== 'undefined' && state.lang === 'en';
      document.getElementById('sbLockErr').textContent = isEn ? 'Incorrect passcode' : '密碼不正確，請再試';
      const box = document.getElementById('sbLockBox');
      box.classList.remove('shake');
      void box.offsetWidth;
      box.classList.add('shake');
      inp.select();
    }
  }

  function syncLockUi() {
    ensureOverlays();
    const unlocked = isUnlocked();
    document.body.classList.toggle('sb-locked', !unlocked);
    const isEn = typeof state !== 'undefined' && state.lang === 'en';

    const mt = document.getElementById('sbMapVeilTitle');
    if (mt) {
      mt.textContent = isEn ? '🔒 Interactive 3D Map Preview' : '🔒 3D 雪道互動圖（預覽）';
      document.getElementById('sbMapVeilSub').textContent = isEn
        ? 'Unlock to pan, zoom, inspect pistes, BC gates & dining pins'
        : '解鎖後可自由旋轉縮放、睇雪道坡度、BC Gate 及地圖定位';
      document.getElementById('sbMapVeilBtn').textContent = isEn ? '🔓 Enter Passcode' : '🔓 輸入密碼解鎖';
    }
    const lt = document.getElementById('sbLiftsVeilTitle');
    if (lt) {
      lt.textContent = isEn ? '🔒 Interactive Lift Map Preview' : '🔒 纜車互動路線圖（預覽）';
      document.getElementById('sbLiftsVeilSub').textContent = isEn
        ? 'Unlock to highlight lifts on map & jump to 3D terrain'
        : '解鎖後可點擊高亮纜車位置及跳轉 3D 地形圖';
      document.getElementById('sbLiftsVeilBtn').textContent = isEn ? '🔓 Enter Passcode' : '🔓 輸入密碼解鎖';
    }
    syncLiftMapVeilVis();
    const isDebug = /(?:^|[?&])debug=1(?:&|$)/.test(window.location.search);
    ['panel-resort', 'panel-lifts'].forEach(pid => {
      const panel = document.getElementById(pid);
      if (!panel) return;
      let wrap = panel.querySelector('.sb-relock-wrap');
      if (unlocked && isDebug) {
        if (!wrap) {
          wrap = document.createElement('div');
          wrap.className = 'sb-relock-wrap';
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'sb-relock-btn';
          btn.addEventListener('click', () => setUnlocked(false));
          wrap.appendChild(btn);
          panel.appendChild(wrap);
        }
        wrap.querySelector('.sb-relock-btn').textContent = isEn ? '🔒 Lock Map Preview Again' : '🔒 重新上鎖地圖預覽';
      } else if (wrap) {
        wrap.remove();
      }
    });
  }

  async function checkUrlPass() {
    try {
      const u = new URL(window.location.href);
      const p = u.searchParams.get('pass');
      if (p) {
        const h = await sha256Hex(p.trim().toLowerCase());
        if (h === PASS_HASH) setUnlocked(true);
        u.searchParams.delete('pass');
        window.history.replaceState({}, '', u.pathname + u.search + u.hash);
      }
    } catch {}
  }

  function wrapMapAction(fnName) {
    const orig = window[fnName];
    if (typeof orig !== 'function' || orig._sbWrapped) return;
    const wrapped = function () {
      const args = arguments;
      if (!isUnlocked()) {
        openModal(() => orig.apply(this, args));
        return;
      }
      return orig.apply(this, args);
    };
    wrapped._sbWrapped = true;
    window[fnName] = wrapped;
  }

  function initLock() {
    injectStyles();
    ensureOverlays();
    // Keep all text cards open; naturally prompt unlock only when user clicks "Locate on Map"
    ['focusRouteOnMap', 'focusRestaurant', 'jumpToLift3D'].forEach(wrapMapAction);

    if (typeof window.applyStaticLabels === 'function' && !window._origApplyStaticLabelsForLock) {
      window._origApplyStaticLabelsForLock = window.applyStaticLabels;
      window.applyStaticLabels = function () {
        const r = window._origApplyStaticLabelsForLock.apply(this, arguments);
        syncLockUi();
        return r;
      };
    }
    checkUrlPass().finally(syncLockUi);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initLock);
  } else {
    initLock();
  }
})();
