// Self-contained Plan A teaser glass-lock for Resort (3D map + cards) & Lifts tabs.
// Shows a blurred teaser preview ("比人知小小又睇唔哂"); unlocks permanently via localStorage after 1 passcode entry.
// To revert completely: remove <script src="./js/lock.js"> from index.html.
(function () {
  const STORAGE_KEY = 'sb_unlock_v1';
  // SHA-256 of passcode (default test PIN: "2026")
  const PASS_HASH = '158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab';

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
      body.sb-locked #pisteMap { filter: blur(1.6px) saturate(0.95); pointer-events: none; user-select: none; }
      body.sb-locked .piste-toolbar { opacity: 0.5; pointer-events: none; }
      body.sb-locked #officialMapWrap { filter: blur(4px); pointer-events: none; }
      .sb-teaser-veil {
        display: none; position: absolute; inset: 0; z-index: 25;
        align-items: center; justify-content: center; padding: 16px;
        border-radius: 14px;
        background: radial-gradient(circle at 50% 45%, rgba(10, 16, 20, 0.14) 0%, rgba(8, 12, 16, 0.72) 100%);
        backdrop-filter: blur(1.5px); -webkit-backdrop-filter: blur(1.5px);
      }
      body.sb-locked .sb-teaser-veil { display: flex; }
      .sb-teaser-card {
        max-width: 268px; width: 100%; padding: 16px 16px 14px; text-align: center;
        border-radius: 16px; background: rgba(13, 19, 24, 0.88);
        border: 1px solid rgba(94, 234, 212, 0.36);
        box-shadow: 0 12px 34px rgba(0, 0, 0, 0.55);
      }
      .sb-teaser-title { font-size: 14.5px; font-weight: 700; color: #f8fafc; margin-bottom: 5px; }
      .sb-teaser-sub { font-size: 11.8px; color: #cbd5e1; line-height: 1.4; margin-bottom: 11px; }
      .sb-teaser-btn {
        display: inline-flex; align-items: center; justify-content: center; gap: 5px;
        padding: 8px 16px; border-radius: 999px; border: none; cursor: pointer;
        background: #2dd4bf; color: #042f2e; font-size: 12.8px; font-weight: 700;
        box-shadow: 0 4px 14px rgba(45, 212, 191, 0.3);
      }
      /* Lifts teaser: match 3D map centered frosted-glass blur over lift map & list */
      body.sb-locked #liftStatusCard { position: relative; max-height: 360px; min-height: 240px; overflow: hidden; }
      body.sb-locked #liftMiniMapWrap, body.sb-locked #liftStatusBody, body.sb-locked #liftFilterRow {
        filter: blur(1.8px) saturate(0.95); pointer-events: none; user-select: none;
      }
      .sb-lifts-veil {
        display: none; position: absolute; inset: 48px 0 0 0; z-index: 25;
        align-items: center; justify-content: center; padding: 16px;
        border-radius: 0 0 16px 16px;
        background: radial-gradient(circle at 50% 45%, rgba(10, 16, 20, 0.16) 0%, rgba(8, 12, 16, 0.76) 100%);
        backdrop-filter: blur(1.5px); -webkit-backdrop-filter: blur(1.5px);
      }
      body.sb-locked .sb-lifts-veil { display: flex; }
      body.sb-locked #liftLinksCard { opacity: 0.45; filter: blur(2px); pointer-events: none; }
      /* Locked sub-cards in Resort tab show count badge but lock expansion */
      body.sb-locked #routesCard .collapse-arrow::after,
      body.sb-locked #restaurantCard .collapse-arrow::after,
      body.sb-locked #resortLinksCard .collapse-arrow::after { content: ' 🔒'; font-size: 11px; }
      body.sb-locked #routesCard .card-body-collapse,
      body.sb-locked #restaurantCard .card-body-collapse,
      body.sb-locked #resortLinksCard .card-body-collapse { display: none !important; }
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
      veil.className = 'sb-teaser-veil';
      veil.innerHTML = `
        <div class="sb-teaser-card">
          <div class="sb-teaser-title" id="sbMapVeilTitle"></div>
          <div class="sb-teaser-sub" id="sbMapVeilSub"></div>
          <button type="button" class="sb-teaser-btn" id="sbMapVeilBtn"></button>
        </div>
      `;
      veil.addEventListener('click', openModal);
      host.appendChild(veil);
    }

    // 2. Add bottom fade veil to #liftStatusCard
    const liftCard = document.getElementById('liftStatusCard');
    if (liftCard && !document.getElementById('sbLiftsVeil')) {
      const veil = document.createElement('div');
      veil.id = 'sbLiftsVeil';
      veil.className = 'sb-lifts-veil';
      veil.innerHTML = `
        <div class="sb-teaser-card">
          <div class="sb-teaser-title" id="sbLiftsVeilTitle"></div>
          <div class="sb-teaser-sub" id="sbLiftsVeilSub"></div>
          <button type="button" class="sb-teaser-btn" id="sbLiftsVeilBtn"></button>
        </div>
      `;
      veil.addEventListener('click', openModal);
      liftCard.appendChild(veil);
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
        <input id="sbLockInput" class="sb-lock-input" type="password" inputmode="numeric" autocomplete="one-time-code" placeholder="••••" />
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
      if (inp.value.length >= 4) tryUnlock(true);
    });
    inp.addEventListener('keydown', e => {
      if (e.key === 'Enter') tryUnlock(false);
      else if (e.key === 'Escape') closeModal();
    });
    document.getElementById('sbLockSubmit').addEventListener('click', () => tryUnlock(false));
    document.getElementById('sbLockCancel').addEventListener('click', closeModal);
  }

  function openModal() {
    ensureModal();
    const isEn = typeof state !== 'undefined' && state.lang === 'en';
    document.getElementById('sbLockTitle').textContent = isEn ? '🔒 Unlock Full Resort & Lifts' : '🔒 解鎖完整雪場與纜車功能';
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
  }

  async function tryUnlock(silentFail) {
    const inp = document.getElementById('sbLockInput');
    const val = (inp.value || '').trim();
    if (!val) return;
    const h = await sha256Hex(val);
    if (h === PASS_HASH) {
      setUnlocked(true);
      closeModal();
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
        ? 'Unlock to pan, zoom, inspect pistes, BC gates & dining'
        : '解鎖後可自由旋轉縮放、睇雪道坡度、BC Gate 及餐廳詳情';
      document.getElementById('sbMapVeilBtn').textContent = isEn ? '🔓 Enter Passcode' : '🔓 輸入密碼解鎖';
    }
    const lt = document.getElementById('sbLiftsVeilTitle');
    if (lt) {
      lt.textContent = isEn ? '🔒 Live Lifts & Map Preview' : '🔒 即時纜車與路線圖（預覽）';
      document.getElementById('sbLiftsVeilSub').textContent = isEn
        ? 'Unlock to inspect all live lifts, operating hours & map focus'
        : '解鎖後可睇全場即時纜車狀態、營業時間及點擊定位';
      document.getElementById('sbLiftsVeilBtn').textContent = isEn ? '🔓 Enter Passcode' : '🔓 輸入密碼解鎖';
    }

    // Subtle re-lock button at bottom of Resort & Lifts panels for testing
    ['panel-resort', 'panel-lifts'].forEach(pid => {
      const panel = document.getElementById(pid);
      if (!panel) return;
      let wrap = panel.querySelector('.sb-relock-wrap');
      if (unlocked) {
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
        wrap.querySelector('.sb-relock-btn').textContent = isEn ? '🔒 Lock Preview Again' : '🔒 重新上鎖預覽';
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
        const h = await sha256Hex(p.trim());
        if (h === PASS_HASH) setUnlocked(true);
        u.searchParams.delete('pass');
        window.history.replaceState({}, '', u.pathname + u.search + u.hash);
      }
    } catch {}
  }

  function initLock() {
    injectStyles();
    ensureOverlays();
    // Intercept expanding locked Resort cards (routes / restaurants / links)
    if (typeof window.toggleCardCollapse === 'function' && !window._origToggleCardCollapseForLock) {
      window._origToggleCardCollapseForLock = window.toggleCardCollapse;
      window.toggleCardCollapse = function (id) {
        if (!isUnlocked() && (id === 'routesCard' || id === 'restaurantCard' || id === 'resortLinksCard')) {
          openModal();
          return;
        }
        return window._origToggleCardCollapseForLock.apply(this, arguments);
      };
    }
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
