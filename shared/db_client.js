/* Healing Mind Platform — Universal Cross-Portal SQLite Sync Client
 * Integrates Admin, Therapist, and Client portals directly with database/server.js:
 *   1. Intercepts localStorage.setItem for all healingMind* & auth keys and pushes to SQLite.
 *   2. Pulls latest DB snapshot on load + polls every 4s (when visible & online) so
 *      changes made in Admin, Therapist, or Client portals appear live across all portals.
 *   3. Dispatches synthetic StorageEvents on remote updates so existing UI listeners re-render.
 *   4. Stays 100% graceful offline when opened via file://.
 */
(function () {
  if (window.HealingMindDB) return;

  const isHttp = window.location.protocol === 'http:' || window.location.protocol === 'https:';
  const API_BASE = isHttp ? '/api' : 'http://localhost:8080/api';
  const SYNC_PREFIX = /^(healingMind|upcomingAppointment|selectedTherapist|isNewUser|isFollowUpState|loggedInUser|userRole)/;
  // Session-identity keys stay per-browser tab so Admin/Therapist/Client can run side-by-side
  const LOCAL_ONLY_KEYS = new Set(['loggedInUser', 'userRole', 'isNewUser']);

  let online = false;
  let pendingPush = {};
  let pushTimer = null;
  let pulling = false;
  const origSetItem = Storage.prototype.setItem;

  async function apiFetch(path, opts) {
    const res = await fetch(API_BASE + path, {
      ...(opts || {}),
      headers: { 'Content-Type': 'application/json', ...((opts && opts.headers) || {}) }
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  function updatePill(state, label) {
    if (!isHttp) return;
    const render = () => {
      let pill = document.getElementById('hmDbSyncPill');
      if (!pill) {
        pill = document.createElement('a');
        pill.id = 'hmDbSyncPill';
        pill.href = (window.location.pathname.match(/\/[^/]+\/[^/]+$/) ? '../' : '') + 'admin_database_console/code.html';
        pill.title = 'Healing Mind SQLite Database Sync — Click to open Database Console';
        pill.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:45;display:inline-flex;align-items:center;gap:6px;padding:5px 10px;border-radius:999px;font-family:"Public Sans",system-ui,sans-serif;font-size:10px;font-weight:700;text-decoration:none;box-shadow:0 4px 12px rgba(15,23,42,0.16);border:1px solid #cbd5e1;background:rgba(255,255,255,0.92);color:#334155;backdrop-filter:blur(6px);';
        document.body.appendChild(pill);
      }
      const dotColor = state === 'online' ? '#16a34a' : (state === 'syncing' ? '#0284c7' : '#d97706');
      pill.innerHTML = `<span style="width:7px;height:7px;border-radius:999px;background:${dotColor};display:inline-block;"></span><span>${label}</span>`;
    };
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render, { once: true });
    else render();
  }

  async function checkHealth() {
    try {
      const h = await apiFetch('/health');
      online = !!h.ok;
      updatePill(online ? 'online' : 'offline', online ? 'DB Synced' : 'Local Only');
      return h;
    } catch (e) {
      online = false;
      updatePill('offline', 'Local Only');
      return { ok: false };
    }
  }

  async function pushBatch() {
    const batch = pendingPush;
    pendingPush = {};
    if (!online || !Object.keys(batch).length) return;
    updatePill('syncing', 'Syncing...');
    try {
      await apiFetch('/sync/push', { method: 'POST', body: JSON.stringify({ entries: batch }) });
      updatePill('online', 'DB Synced');
    } catch (e) {
      online = false;
      updatePill('offline', 'Local Only');
    }
  }

  function queuePush(key, value) {
    if (!online || !SYNC_PREFIX.test(key) || LOCAL_ONLY_KEYS.has(key)) return;
    pendingPush[key] = value;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(pushBatch, 200);
  }

  // Transparent write-through hook for ALL existing Admin, Therapist, and Client pages
  Storage.prototype.setItem = function (key, value) {
    origSetItem.apply(this, arguments);
    if (this === window.localStorage) queuePush(key, value);
  };

  async function pushAllLocal() {
    const entries = {};
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i);
      if (k && SYNC_PREFIX.test(k) && !LOCAL_ONLY_KEYS.has(k)) entries[k] = localStorage.getItem(k);
    }
    return apiFetch('/sync/push', { method: 'POST', body: JSON.stringify({ entries }) });
  }

  async function pullAll(emitEvents = true) {
    if (pulling) return { ok: false, count: 0 };
    pulling = true;
    try {
      const res = await apiFetch('/sync/pull');
      if (res && res.ok && res.data) {
        let count = 0;
        let changed = 0;
        Object.entries(res.data).forEach(([k, v]) => {
          if (!SYNC_PREFIX.test(k) || LOCAL_ONLY_KEYS.has(k)) return;
          const nextVal = typeof v === 'string' ? v : JSON.stringify(v);
          const prevVal = localStorage.getItem(k);
          if (prevVal !== nextVal) {
            origSetItem.call(localStorage, k, nextVal);
            changed++;
            if (emitEvents) {
              try {
                window.dispatchEvent(new StorageEvent('storage', { key: k, oldValue: prevVal, newValue: nextVal, storageArea: localStorage }));
              } catch (e) {
                window.dispatchEvent(new Event('storage'));
              }
            }
          }
          count++;
        });
        return { ok: true, count, changed };
      }
      return { ok: false, count: 0, changed: 0 };
    } finally {
      pulling = false;
    }
  }

  async function uploadFileBlob({ blob, name, category, clientName, uploadedBy }) {
    const buf = await blob.arrayBuffer();
    const bytes = new Uint8Array(buf);
    let bin = '';
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    const base64 = btoa(bin);
    return apiFetch('/files', {
      method: 'POST',
      body: JSON.stringify({
        name,
        mime_type: blob.type || 'application/octet-stream',
        category: category || 'general',
        client_name: clientName || null,
        uploaded_by: uploadedBy || null,
        base64
      })
    });
  }

  async function flushNow(entries) {
    if (!isHttp || !entries || !Object.keys(entries).length) return { ok: false };
    try {
      const res = await apiFetch('/sync/push', { method: 'POST', body: JSON.stringify({ entries }) });
      return res;
    } catch (e) {
      return { ok: false, error: e.message };
    }
  }

  window.HealingMindDB = {
    API_BASE,
    isOnline: () => online,
    checkHealth,
    pushAllLocal,
    pullAll,
    flushNow,
    getStats: () => apiFetch('/stats'),
    getTable: (name, limit = 100) => apiFetch(`/tables/${encodeURIComponent(name)}?limit=${limit}`),
    exportBackup: () => apiFetch('/export'),
    uploadFileBlob,
    login: (id, password) => apiFetch('/auth/login', { method: 'POST', body: JSON.stringify({ id, password }) }),
    register: (payload) => apiFetch('/auth/register', { method: 'POST', body: JSON.stringify(payload) })
  };

  if (isHttp) {
    checkHealth().then(async h => {
      if (!h.ok) return;
      await pullAll(true).catch(() => {});
      // Periodic cross-portal live sync every 4s while tab is visible
      setInterval(() => {
        if (online && document.visibilityState === 'visible') {
          pullAll(true).catch(() => {});
        }
      }, 4000);
    });
  }
})();
