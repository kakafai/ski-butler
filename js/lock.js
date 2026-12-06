// Self-contained Plan A client-side passcode lock for Resort & Lifts tabs.
// To revert completely: remove <script src="./js/lock.js"> from index.html.
(function () {
  const LOCKED_TABS = new Set(['resort', 'lifts']);
  const STORAGE_KEY = 'sb_unlock_v1';
  // SHA-256 of passcode (default test PIN: "2026")
  const PASS_HASH = '158a323a7ba44870f23d96f1516dd70aa48e9a72db4ebb026b0a89e212a208ab';

  let pendingTab = null;
  let pendingDir = 0;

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
      .tab-btn .sb-lock-ico { font-size: 11px; margin-right: 3px; opacity: 0.85; }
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

  function ensureModal() {
    if (document.getElementById('sbLockModal')) return;
    injectStyles();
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

  function openModal(tab, dir) {
    ensureModal();
    pendingTab = tab;
    pendingDir = dir || 0;
    const isEn = typeof state !== 'undefined' && state.lang === 'en';
    document.getElementById('sbLockTitle').textContent = isEn ? '🔒 Resort & Lifts Locked' : '🔒 雪場與纜車已上鎖';
    document.getElementById('sbLockSub').textContent = isEn
      ? 'Enter passcode once to unlock permanently on this device.'
      : '輸入密碼即可永久解鎖（本機只需輸入一次）';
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
    pendingTab = null;
  }

  async function tryUnlock(silentFail) {
    const inp = document.getElementById('sbLockInput');
    const val = (inp.value || '').trim();
    if (!val) return;
    const h = await sha256Hex(val);
    if (h === PASS_HASH) {
      const target = pendingTab;
      const dir = pendingDir;
      setUnlocked(true);
      closeModal();
      if (target && typeof window._origSwitchTab === 'function') {
        window._origSwitchTab(target, dir);
      }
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
    const unlocked = isUnlocked();
    document.querySelectorAll('.tab-btn').forEach(btn => {
      if (!LOCKED_TABS.has(btn.dataset.tab)) return;
      const existing = btn.querySelector('.sb-lock-ico');
      if (!unlocked && !existing) {
        const sp = document.createElement('span');
        sp.className = 'sb-lock-ico';
        sp.textContent = '🔒';
        btn.prepend(sp);
      } else if (unlocked && existing) {
        existing.remove();
      }
    });
    // Add a subtle re-lock button inside Resort & Lifts panels so user can test locking anytime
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
          btn.addEventListener('click', () => {
            setUnlocked(false);
            if (typeof window._origSwitchTab === 'function') window._origSwitchTab('overview', 0);
          });
          wrap.appendChild(btn);
          panel.appendChild(wrap);
        }
        const isEn = typeof state !== 'undefined' && state.lang === 'en';
        wrap.querySelector('.sb-relock-btn').textContent = isEn ? '🔒 Lock Resort & Lifts' : '🔒 重新上鎖雪場與纜車';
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
    if (typeof window.switchTab === 'function' && !window._origSwitchTab) {
      window._origSwitchTab = window.switchTab;
      window.switchTab = function (tab, swipeDir = 0) {
        if (LOCKED_TABS.has(tab) && !isUnlocked()) {
          openModal(tab, swipeDir);
          return;
        }
        return window._origSwitchTab(tab, swipeDir);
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
