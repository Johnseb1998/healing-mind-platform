/* Healing Mind - Shared Live Notifications Panel
 * Shows:
 *  1. Next Session Date (from localStorage.upcomingAppointment)
 *  2. Pending & Expired Tasks of the Day (from localStorage.healingMindDailyTasks_v2)
 *  3. Updates from Therapist (from localStorage.healingMindTherapistUpdates)
 * Also lets therapists post new updates directly into the client's notifications.
 */
(function () {
  const TASKS_STORAGE_KEY = 'healingMindDailyTasks_v2';
  const UPDATES_STORAGE_KEY = 'healingMindTherapistUpdates';

  function pad(n) {
    return String(n).padStart(2, '0');
  }

  function toISO(dateObj) {
    return `${dateObj.getFullYear()}-${pad(dateObj.getMonth() + 1)}-${pad(dateObj.getDate())}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getCurrentUserInfo() {
    const userId = localStorage.getItem('loggedInUser');
    let users = {};
    try {
      users = JSON.parse(localStorage.getItem('healingMindUsers')) || {};
    } catch (e) {}
    const user = userId ? users[userId] : null;
    const role = ((user && user.role) || localStorage.getItem('userRole') || 'client').toLowerCase();
    const name = (user && user.name) || 'Therapist';
    return { userId, role, name, isTherapist: role === 'therapist' };
  }

  function getUpcomingAppointment() {
    try {
      const raw = localStorage.getItem('upcomingAppointment');
      if (!raw) return null;
      const appt = JSON.parse(raw);
      return appt && appt.therapist ? appt : null;
    } catch (e) {
      return null;
    }
  }

  function getDefaultTodayTasks() {
    return [
      { id: 'default-jpmr', title: "JPMR (Jacobson's Progressive Muscle Relaxation)", period: 'Morning', dueTime: '23:59', recurring: true },
      { id: 'default-walk', title: 'Daily Walking / Morning Exercise', period: 'Morning', dueTime: '23:59', recurring: true },
      { id: 'default-breakfast', title: 'Healthy Breakfast (Daily Food)', period: 'Morning', dueTime: '11:00', recurring: true },
      { id: 'default-cbt', title: 'CBT Thought Record (Homework)', period: 'Afternoon', dueTime: '22:00', recurring: true },
      { id: 'default-breath', title: '5-Minute Mindful Breathing', period: 'Afternoon', dueTime: '20:00', recurring: true },
      { id: 'default-mood', title: 'Evening Mood Journal (Homework)', period: 'Evening', dueTime: '23:59', recurring: true },
      { id: 'default-dinner', title: 'Balanced Dinner (Daily Food)', period: 'Evening', dueTime: '23:00', recurring: true },
      { id: 'default-gratitude', title: 'Gratitude & Sleep Reflection', period: 'Night', dueTime: '23:59', recurring: true }
    ];
  }

  function getTodayTaskSummary() {
    const now = new Date();
    const todayISO = toISO(now);
    const nowMinutes = now.getHours() * 60 + now.getMinutes();

    let tasks = getDefaultTodayTasks();
    let completions = {};
    try {
      const raw = localStorage.getItem(TASKS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Array.isArray(parsed.tasks)) {
          tasks = parsed.tasks.filter(t => t.recurring || t.dateISO === todayISO);
        }
        if (parsed && parsed.completions && parsed.completions[todayISO]) {
          completions = parsed.completions[todayISO];
        }
      }
    } catch (e) {}

    const pending = [];
    const expired = [];
    let completedCount = 0;

    tasks.forEach(t => {
      if (completions[t.id]) {
        completedCount++;
        return;
      }
      if (t.dueTime) {
        const [h, m] = t.dueTime.split(':').map(Number);
        if (nowMinutes > h * 60 + m) {
          expired.push(t);
          return;
        }
      }
      pending.push(t);
    });

    return { total: tasks.length, pending, expired, completedCount };
  }

  function getTherapistUpdates() {
    try {
      const raw = localStorage.getItem(UPDATES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {}

    const therapistName = localStorage.getItem('selectedTherapist') || 'John Sebastian';
    const seed = [
      {
        id: 'upd-seed-1',
        from: therapistName,
        title: 'Morning JPMR Reminder',
        message: 'Please continue your daily morning JPMR audio session without pause and upload your CBT Thought Record before your next session.',
        createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
        read: false
      },
      {
        id: 'upd-seed-2',
        from: therapistName,
        title: 'Sleep Check-In Tip',
        message: 'Remember to mark your Bedtime and Awake Time in Sleep Track so we can review your sleep cycle together.',
        createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
        read: false
      }
    ];
    localStorage.setItem(UPDATES_STORAGE_KEY, JSON.stringify(seed));
    return seed;
  }

  function saveTherapistUpdates(list) {
    localStorage.setItem(UPDATES_STORAGE_KEY, JSON.stringify(list));
  }

  function formatRelativeTime(iso) {
    const diffMs = Date.now() - new Date(iso).getTime();
    const mins = Math.max(0, Math.floor(diffMs / 60000));
    if (mins < 1) return 'Just now';
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    const days = Math.floor(hrs / 24);
    return `${days}d ago`;
  }

  // Expose helper so daily_tasks_progress can push live therapist task alerts
  window.pushTherapistNotification = function (from, title, message) {
    const list = getTherapistUpdates();
    list.unshift({
      id: 'upd-' + Date.now(),
      from: from || 'Therapist',
      title: title || 'New Update from Therapist',
      message: message || '',
      createdAt: new Date().toISOString(),
      read: false
    });
    saveTherapistUpdates(list);
    refreshAllBadges();
  };

  function getUnreadCount() {
    const appt = getUpcomingAppointment();
    const taskSum = getTodayTaskSummary();
    const updates = getTherapistUpdates();
    const unreadUpdates = updates.filter(u => !u.read).length;
    const sessionBadge = appt ? 1 : 0;
    const pendingTaskBadge = taskSum.pending.length > 0 || taskSum.expired.length > 0 ? 1 : 0;
    return unreadUpdates + sessionBadge + pendingTaskBadge;
  }

  let activePanel = null;
  let badgeEls = [];

  function refreshAllBadges() {
    const count = getUnreadCount();
    badgeEls.forEach(badge => {
      if (count > 0) {
        badge.textContent = count > 9 ? '9+' : String(count);
        badge.classList.remove('hidden');
      } else {
        badge.classList.add('hidden');
      }
    });
  }

  function renderPanelContent(panel) {
    const userInfo = getCurrentUserInfo();
    const appt = getUpcomingAppointment();
    const taskSum = getTodayTaskSummary();
    const updates = getTherapistUpdates();
    const unreadCount = updates.filter(u => !u.read).length;

    const sessionHtml = appt
      ? `
        <a href="../client_schedule/code.html" class="block rounded-xl bg-green-50 border border-green-300 hover:bg-green-100 p-3 transition-colors">
          <div class="flex items-start gap-2.5">
            <div class="w-8 h-8 rounded-full bg-green-600 text-white flex items-center justify-center flex-shrink-0">
              <span class="material-symbols-outlined text-[18px]">event_available</span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-green-800">Next Session Date</p>
              <p class="text-sm font-bold text-green-950 truncate">${escapeHtml(appt.therapist)}</p>
              <p class="text-xs text-green-900 mt-0.5">${escapeHtml(appt.date)} at <strong>${escapeHtml(appt.time)}</strong></p>
            </div>
            <span class="material-symbols-outlined text-green-700 text-[18px] self-center">chevron_right</span>
          </div>
        </a>
      `
      : `
        <a href="../book_an_appointment_therapist_select/code.html" class="block rounded-xl bg-blue-50 border border-blue-200 hover:bg-blue-100 p-3 transition-colors">
          <div class="flex items-start gap-2.5">
            <div class="w-8 h-8 rounded-full bg-primary text-white flex items-center justify-center flex-shrink-0">
              <span class="material-symbols-outlined text-[18px]">calendar_add_on</span>
            </div>
            <div class="min-w-0 flex-1">
              <p class="text-[10px] font-bold uppercase tracking-wider text-primary">Next Session</p>
              <p class="text-sm font-semibold text-on-surface">No upcoming session booked</p>
              <p class="text-xs text-on-surface-variant">Tap to choose a therapist &amp; book a slot.</p>
            </div>
            <span class="material-symbols-outlined text-primary text-[18px] self-center">chevron_right</span>
          </div>
        </a>
      `;

    const pendingListItems = taskSum.pending.slice(0, 4).map(t => `
      <li class="flex items-center gap-1.5 text-xs text-green-950">
        <span class="w-1.5 h-1.5 rounded-full bg-green-600 flex-shrink-0"></span>
        <span class="truncate">${escapeHtml(t.title)}</span>
      </li>
    `).join('');
    const pendingExtra = taskSum.pending.length > 4
      ? `<li class="text-[11px] font-semibold text-green-800 pl-3">+${taskSum.pending.length - 4} more pending</li>`
      : '';

    const expiredListHtml = taskSum.expired.length > 0
      ? `
        <div class="mt-2 rounded-lg bg-red-50 border border-red-300 px-2.5 py-2">
          <p class="text-[10px] font-bold uppercase tracking-wider text-red-800 mb-1">Expired / Missed Today (${taskSum.expired.length})</p>
          <ul class="space-y-0.5">
            ${taskSum.expired.slice(0, 3).map(t => `<li class="text-xs text-red-900 flex items-center gap-1.5"><span class="w-1.5 h-1.5 rounded-full bg-red-600 flex-shrink-0"></span><span class="truncate">${escapeHtml(t.title)}</span></li>`).join('')}
          </ul>
        </div>
      `
      : '';

    const tasksHtml = (taskSum.pending.length > 0 || taskSum.expired.length > 0)
      ? `
        <a href="../daily_tasks_progress/code.html" class="block rounded-xl bg-green-50/70 border border-green-300 hover:bg-green-50 p-3 transition-colors">
          <div class="flex items-center justify-between gap-2 mb-1.5">
            <div class="flex items-center gap-1.5">
              <span class="material-symbols-outlined text-green-700 text-[18px]">assignment_late</span>
              <span class="text-[10px] font-bold uppercase tracking-wider text-green-900">Pending Tasks Today (${taskSum.pending.length})</span>
            </div>
            <span class="text-[10px] font-semibold text-gray-600">${taskSum.completedCount}/${taskSum.total} done</span>
          </div>
          ${taskSum.pending.length > 0 ? `<ul class="space-y-1">${pendingListItems}${pendingExtra}</ul>` : '<p class="text-xs text-green-900">No active pending tasks.</p>'}
          ${expiredListHtml}
        </a>
      `
      : `
        <a href="../daily_tasks_progress/code.html" class="block rounded-xl bg-gray-100 border border-gray-300 p-3">
          <div class="flex items-center gap-2 text-gray-700 text-xs font-semibold">
            <span class="material-symbols-outlined text-[18px]">check_circle</span>
            All ${taskSum.total} tasks for today are completed!
          </div>
        </a>
      `;

    const updatesHtml = updates.length > 0
      ? updates.map(u => `
          <div class="rounded-lg border p-2.5 ${u.read ? 'bg-gray-50 border-gray-200 opacity-80' : 'bg-white border-primary/30 shadow-sm'}">
            <div class="flex items-start justify-between gap-2">
              <div class="min-w-0">
                <div class="flex items-center gap-1.5">
                  ${u.read ? '' : '<span class="w-2 h-2 rounded-full bg-primary flex-shrink-0"></span>'}
                  <p class="text-xs font-bold text-on-surface truncate">${escapeHtml(u.title)}</p>
                </div>
                <p class="text-[10px] text-primary font-semibold mt-0.5">From ${escapeHtml(u.from)} &bull; ${formatRelativeTime(u.createdAt)}</p>
              </div>
              ${u.read ? '' : `<button type="button" data-mark-read="${escapeHtml(u.id)}" class="text-[10px] font-semibold text-primary hover:underline whitespace-nowrap flex-shrink-0">Mark read</button>`}
            </div>
            <p class="text-xs text-on-surface-variant mt-1 leading-relaxed">${escapeHtml(u.message)}</p>
          </div>
        `).join('')
      : '<p class="text-xs text-on-surface-variant text-center py-3">No updates from your therapist yet.</p>';

    const therapistComposerHtml = userInfo.isTherapist
      ? `
        <form id="hmNotifPostForm" class="mt-2 pt-2 border-t border-outline-variant/20 space-y-2">
          <p class="text-[10px] font-bold uppercase tracking-wider text-primary">Post Update to Client (Therapist)</p>
          <input id="hmNotifTitleInput" type="text" required placeholder="Update title..." class="w-full h-8 px-2.5 text-xs rounded-md border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary"/>
          <textarea id="hmNotifMsgInput" rows="2" required placeholder="Write note or reminder for client..." class="w-full px-2.5 py-1.5 text-xs rounded-md border border-outline-variant bg-white focus:border-primary focus:ring-1 focus:ring-primary resize-none"></textarea>
          <button type="submit" class="w-full h-8 rounded-md bg-primary hover:bg-primary-container text-white text-xs font-semibold transition-colors">Send Notification</button>
        </form>
      `
      : '';

    const therapistDigest = userInfo.isTherapist ? getTherapistDigestData() : null;
    const therapistDigestHtml = therapistDigest
      ? `
        <div class="rounded-xl bg-indigo-50 border border-indigo-200 p-3 space-y-2">
          <div class="flex items-center justify-between gap-2">
            <span class="text-[10px] font-bold uppercase tracking-wider text-indigo-900 flex items-center gap-1">
              <span class="material-symbols-outlined text-[15px]">wb_sunny</span>
              Morning Schedule &amp; Task Digest
            </span>
            <span class="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-600 text-white">Today</span>
          </div>
          <div class="grid grid-cols-3 gap-1.5 text-center text-[11px]">
            <div class="rounded-lg bg-white border border-blue-200 py-1.5 px-1">
              <strong class="block text-base text-primary leading-tight">${therapistDigest.booked.length}</strong>
              <span class="text-slate-600">Booked</span>
            </div>
            <div class="rounded-lg bg-white border border-gray-300 py-1.5 px-1">
              <strong class="block text-base text-gray-800 leading-tight">${therapistDigest.empty.length}</strong>
              <span class="text-slate-600">Empty</span>
            </div>
            <div class="rounded-lg bg-white border border-amber-300 py-1.5 px-1">
              <strong class="block text-base text-amber-800 leading-tight">${therapistDigest.pendingSelfTasks}</strong>
              <span class="text-slate-600">Pending Tasks</span>
            </div>
          </div>
          <div class="text-[11px] space-y-1 text-slate-800">
            <p><strong>Booked Times:</strong> ${therapistDigest.booked.length ? escapeHtml(therapistDigest.booked.map(b => b.time).join(', ')) : 'None today'}</p>
            <p><strong>Empty Slots:</strong> ${therapistDigest.empty.length ? escapeHtml(therapistDigest.empty.map(e => e.time).join(', ')) : 'All filled'}</p>
            ${therapistDigest.nextBooked ? `<p class="rounded-md bg-green-100 border border-green-300 px-2 py-1 text-green-950 font-semibold">Next Slot Booked: ${escapeHtml(therapistDigest.nextBooked.clientName)} at ${escapeHtml(therapistDigest.nextBooked.time)}</p>` : ''}
            ${therapistDigest.ongoing ? `<p class="rounded-md bg-amber-100 border border-amber-400 px-2 py-1 text-amber-950 font-bold">Active Session: ${escapeHtml(therapistDigest.ongoing.clientName)} (${escapeHtml(therapistDigest.ongoing.time)}) — Remember to end &amp; save notes on time!</p>` : ''}
          </div>
        </div>
      `
      : '';

    panel.innerHTML = `
      <div class="px-4 py-3 border-b border-outline-variant/20 flex items-center justify-between bg-surface-container-low/60">
        <div class="flex items-center gap-2">
          <span class="material-symbols-outlined text-primary text-[20px]">notifications</span>
          <h3 class="font-bold text-sm text-on-surface">Notifications</h3>
        </div>
        ${unreadCount > 0 ? `<button type="button" id="hmMarkAllReadBtn" class="text-[11px] font-semibold text-primary hover:underline">Mark all read</button>` : '<span class="text-[11px] text-on-surface-variant">All caught up</span>'}
      </div>
      <div class="p-3 space-y-3 max-h-[70vh] overflow-y-auto bg-white">
        ${therapistDigestHtml}
        ${sessionHtml}
        ${tasksHtml}
        <div>
          <div class="flex items-center justify-between mb-1.5 px-0.5">
            <span class="text-[10px] font-bold uppercase tracking-wider text-on-surface-variant">Updates from Therapist (${updates.length})</span>
            ${unreadCount > 0 ? `<span class="text-[10px] font-bold px-1.5 py-0.5 rounded-full bg-primary text-white">${unreadCount} new</span>` : ''}
          </div>
          <div class="space-y-2">${updatesHtml}</div>
          ${therapistComposerHtml}
        </div>
      </div>
      <div class="px-3 py-2 border-t border-outline-variant/20 bg-slate-50 flex items-center justify-between gap-2">
        <a href="../notification_center/code.html" class="text-[11px] font-bold text-primary hover:underline inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[15px]">tune</span>
          WhatsApp &bull; Email &bull; App Settings
        </a>
        <a href="../reminders/code.html" class="text-[11px] font-bold text-green-700 hover:underline inline-flex items-center gap-1">
          <span class="material-symbols-outlined text-[15px]">alarm</span>
          Alarms
        </a>
      </div>
    `;

    panel.querySelectorAll('[data-mark-read]').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.markRead;
        const list = getTherapistUpdates().map(u => (u.id === id ? { ...u, read: true } : u));
        saveTherapistUpdates(list);
        renderPanelContent(panel);
        refreshAllBadges();
      });
    });

    const markAllBtn = panel.querySelector('#hmMarkAllReadBtn');
    if (markAllBtn) {
      markAllBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        const list = getTherapistUpdates().map(u => ({ ...u, read: true }));
        saveTherapistUpdates(list);
        renderPanelContent(panel);
        refreshAllBadges();
      });
    }

    const postForm = panel.querySelector('#hmNotifPostForm');
    if (postForm) {
      postForm.addEventListener('submit', (e) => {
        e.preventDefault();
        e.stopPropagation();
        const t = panel.querySelector('#hmNotifTitleInput').value.trim();
        const m = panel.querySelector('#hmNotifMsgInput').value.trim();
        if (!t || !m) return;
        window.pushTherapistNotification(userInfo.name, t, m);
        renderPanelContent(panel);
      });
    }
  }

  function closePanel() {
    if (activePanel) {
      activePanel.remove();
      activePanel = null;
    }
  }

  function openPanel(anchorBtn) {
    if (activePanel && activePanel._anchor === anchorBtn) {
      closePanel();
      return;
    }
    closePanel();

    const panel = document.createElement('div');
    panel._anchor = anchorBtn;
    panel.className = 'fixed top-16 right-3 sm:right-5 z-[120] w-[calc(100vw-24px)] max-w-sm rounded-2xl border border-outline-variant/40 bg-white shadow-2xl overflow-hidden';
    panel.addEventListener('click', (e) => e.stopPropagation());
    renderPanelContent(panel);
    document.body.appendChild(panel);
    activePanel = panel;
  }

  function getTherapistDigestData() {
    const todayISO = toISO(new Date());
    let slots = [];
    try {
      const db = JSON.parse(localStorage.getItem('healingMindSessionsDB_v1'));
      if (db && Array.isArray(db[todayISO])) slots = db[todayISO];
    } catch (e) {}
    const booked = slots.filter(s => s && (s.state === 'booked' || s.state === 'new_booking'));
    const empty = slots.filter(s => s && s.state === 'empty');
    const ongoing = booked.find(s => s.label === 'On Going') || null;
    const nextBooked = booked.find(s => s.label !== 'Completed') || null;

    let pendingSelfTasks = 0;
    try {
      const todos = JSON.parse(localStorage.getItem('healingMindTherapistSelfTodos_v1'));
      if (Array.isArray(todos)) pendingSelfTasks += todos.filter(t => !t.done).length;
    } catch (e) {}
    try {
      const wf = JSON.parse(localStorage.getItem('healingMindTherapistWorkflow_v1'));
      if (wf && wf[todayISO]) {
        if (!wf[todayISO].blog || !wf[todayISO].blog.done) pendingSelfTasks += 1;
      }
    } catch (e) {}

    return { todayISO, booked, empty, ongoing, nextBooked, pendingSelfTasks };
  }

  function autoSendTherapistMorningDigest() {
    const userInfo = getCurrentUserInfo();
    if (!userInfo.isTherapist) return;
    const todayISO = toISO(new Date());
    const KEY = 'healingMindTherapistMorningDigest_v1';
    if (localStorage.getItem(KEY) === todayISO) return;

    const d = getTherapistDigestData();
    const bookedStr = d.booked.length ? d.booked.map(b => b.time).join(', ') : 'None';
    const emptyStr = d.empty.length ? d.empty.map(e => e.time).join(', ') : 'None';
    const msg = `Booked: ${d.booked.length} (${bookedStr}) | Empty: ${d.empty.length} (${emptyStr}) | Pending Tasks: ${d.pendingSelfTasks}${d.nextBooked ? ` | Next Slot: ${d.nextBooked.clientName} at ${d.nextBooked.time}` : ''}.`;
    if (typeof window.pushTherapistNotification === 'function') {
      window.pushTherapistNotification('Healing Mind Daily Digest', `Morning Schedule Summary (${todayISO})`, msg);
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(`Morning Summary: ${d.booked.length} Booked, ${d.empty.length} Empty`, { body: msg }); } catch (e) {}
    }
    localStorage.setItem(KEY, todayISO);
  }

  function initNotifications() {
    const iconSpans = document.querySelectorAll('header span.material-symbols-outlined');
    iconSpans.forEach(span => {
      if (span.textContent.trim() !== 'notifications') return;
      const btn = span.closest('button');
      if (!btn || btn.dataset.hmNotifReady === '1') return;
      btn.dataset.hmNotifReady = '1';
      btn.classList.add('relative');

      const badge = document.createElement('span');
      badge.className = 'hidden absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-red-600 text-white text-[10px] font-bold flex items-center justify-center leading-none border-2 border-white pointer-events-none';
      btn.appendChild(badge);
      badgeEls.push(badge);

      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        openPanel(btn);
      });
    });

    autoSendTherapistMorningDigest();
    refreshAllBadges();

    document.addEventListener('click', closePanel);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closePanel();
    });
    window.addEventListener('storage', () => {
      refreshAllBadges();
      if (activePanel) renderPanelContent(activePanel);
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initNotifications);
  } else {
    initNotifications();
  }
})();
