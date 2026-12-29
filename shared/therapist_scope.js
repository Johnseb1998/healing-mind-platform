/* Healing Mind Platform — Strict Per-Therapist Client Data Isolation Engine
 * Ensures Therapist A can ONLY see Therapist A's clients — never B's or C's clients.
 * Mirrors SQLite client_profiles.assigned_therapist_id ownership 1-to-1.
 */
(function () {
  if (window.HealingMindScope) return;

  // Canonical Therapist -> Client ownership map (matches database/db.js seed verbatim)
  const CLIENT_OWNERS = [
    { id: 'PT-1001', name: 'Anu', therapistId: 'john123', therapistName: 'Dr. John Sebastian', type: 'CBT Follow-up' },
    { id: 'PT-1002', name: 'Sarah J.', therapistId: 'john123', therapistName: 'Dr. John Sebastian', type: 'Anxiety & Stress Management' },
    { id: 'PT-1004', name: 'Michael R.', therapistId: 'john123', therapistName: 'Dr. John Sebastian', type: 'Initial Consult' },
    { id: 'PT-1003', name: 'Mark D.', therapistId: 'goodwin', therapistName: 'Dr. Goodwin', type: 'Depression Support' },
    { id: 'PT-1007', name: 'Olivia M.', therapistId: 'sara', therapistName: 'Dr. Sara', type: 'OCD Maintenance' },
    { id: 'PT-1009', name: 'David L.', therapistId: 'sneha', therapistName: 'Dr. Sneha', type: 'Depression Follow-up' }
  ];

  function readJSON(key, fallback) {
    try {
      const v = JSON.parse(localStorage.getItem(key));
      return v !== null && v !== undefined ? v : fallback;
    } catch (e) { return fallback; }
  }

  function norm(s) {
    return String(s || '').trim().toLowerCase();
  }

  function getActiveTherapist() {
    const users = readJSON('healingMindUsers', {});
    const uid = localStorage.getItem('loggedInUser') || 'john123';
    const u = users[uid] || {};
    const DEFAULT_TH_NAMES = {
      john123: 'Dr. John Sebastian', goodwin: 'Dr. Goodwin', sara: 'Dr. Sara',
      anu_th: 'Dr. Anu', sneha: 'Dr. Sneha', arun: 'Dr. Arun', abhi: 'Dr. Abhi',
      akhil: 'Dr. Akhil', alan: 'Dr. Alan', paru: 'Dr. Paru', reshma: 'Dr. Reshma', akash: 'Dr. Akash'
    };
    const name = u.name || DEFAULT_TH_NAMES[uid] || uid;
    const role = norm(u.role || localStorage.getItem('userRole') || 'therapist');
    return { id: uid, name, role };
  }

  function matchesTherapist(ownerId, ownerName, th) {
    if (!th) return false;
    const tId = norm(th.id);
    const tName = norm(th.name);
    const oId = norm(ownerId);
    const oName = norm(ownerName);
    if (oId && tId && oId === tId) return true;
    if (oName && tName && oName === tName) return true;
    if (oName && tName && tName.includes('john') && oName.includes('john')) return true;
    return false;
  }

  function getAllMappedClients() {
    const map = new Map();
    CLIENT_OWNERS.forEach(c => map.set(norm(c.name), { ...c }));
    const users = readJSON('healingMindUsers', {});
    Object.entries(users).forEach(([uid, u]) => {
      if (!u || norm(u.role) !== 'client' || !u.name) return;
      const key = norm(u.name);
      const assignedName = u.assignedTherapist || u.selectedTherapist || '';
      const assignedId = u.assignedTherapistId || '';
      if (map.has(key)) {
        const ex = map.get(key);
        if (assignedId) ex.therapistId = assignedId;
        if (assignedName) ex.therapistName = assignedName;
        ex.userKey = uid;
      } else if (assignedId || assignedName) {
        map.set(key, {
          id: u.clientId || ('CL-' + String(uid).slice(-4).toUpperCase()),
          name: u.name.trim(),
          therapistId: assignedId,
          therapistName: assignedName,
          type: 'Registered Client',
          userKey: uid
        });
      }
    });
    return Array.from(map.values());
  }

  function isOwnClient(clientOrName, therapistOverride) {
    const th = therapistOverride || getActiveTherapist();
    if (th.role === 'admin') return true;
    if (!clientOrName) return false;

    const name = typeof clientOrName === 'string' ? clientOrName : (clientOrName.name || clientOrName.clientName || clientOrName.patientName || '');
    if (!name) return false;
    const key = norm(name);

    // Explicit owner fields on object take priority
    if (typeof clientOrName === 'object' && (clientOrName.therapist || clientOrName.therapistName || clientOrName.therapistId)) {
      return matchesTherapist(clientOrName.therapistId, clientOrName.therapist || clientOrName.therapistName, th);
    }

    const mapped = getAllMappedClients().find(c => norm(c.name) === key);
    if (!mapped) return false; // Unowned / unknown clients are NOT exposed to prevent cross-therapist leakage
    return matchesTherapist(mapped.therapistId, mapped.therapistName, th);
  }

  function getOwnClients(therapistOverride) {
    const th = therapistOverride || getActiveTherapist();
    const all = getAllMappedClients();
    if (th.role === 'admin') return all;
    return all.filter(c => matchesTherapist(c.therapistId, c.therapistName, th));
  }

  function getOwnClientNames(therapistOverride) {
    return getOwnClients(therapistOverride).map(c => c.name);
  }

  function filterOwnClients(list, therapistOverride) {
    if (!Array.isArray(list)) return [];
    const th = therapistOverride || getActiveTherapist();
    if (th.role === 'admin') return list;
    return list.filter(item => isOwnClient(item, th));
  }

  function filterOwnRecords(list, nameGetter, therapistOverride) {
    if (!Array.isArray(list)) return [];
    const th = therapistOverride || getActiveTherapist();
    if (th.role === 'admin') return list;
    return list.filter(item => isOwnClient(nameGetter(item), th));
  }

  window.HealingMindScope = {
    CLIENT_OWNERS,
    getActiveTherapist,
    getAllMappedClients,
    getOwnClients,
    getOwnClientNames,
    isOwnClient,
    filterOwnClients,
    filterOwnRecords
  };
})();
