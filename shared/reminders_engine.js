/* Healing Mind - Shared Reminders, Clock Alarm, Notification, Vibrate & Snooze Engine
 * Works for ALL user roles (clients, therapists, admins) across every portal page.
 * Persists reminders in localStorage ("healingMindReminders_v1") and runs a lightweight
 * background scheduler that rings active alarms with Web Audio tones, Vibration API,
 * Browser Notifications, and customizable Snooze controls.
 */
(function () {
  if (window.__hmRemindersEngineInit) return;
  window.__hmRemindersEngineInit = true;

  const REMINDERS_KEY = 'healingMindReminders_v1';
  const FIRED_KEY = 'healingMindRemindersFired_v1';
  const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const VIBRATE_PATTERNS = {
    short: [250, 150, 250],
    double: [300, 120, 300, 400, 300, 120, 300],
    strong: [600, 200, 600, 200, 600],
    heartbeat: [180, 120, 180, 500, 180, 120, 180]
  };

  function pad(n) { return String(n).padStart(2, '0'); }
  function toISO(d) { return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; }
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActiveUser() {
    const userId = localStorage.getItem('loggedInUser') || 'guest';
    let users = {};
    try { users = JSON.parse(localStorage.getItem('healingMindUsers')) || {}; } catch (e) {}
    const u = users[userId] || null;
    const role = ((u && u.role) || localStorage.getItem('userRole') || 'client').toLowerCase();
    const name = (u && u.name) || (role === 'therapist' ? 'Therapist' : 'User');
    return { userId, role, name };
  }

  function loadAllReminders() {
    try {
      const parsed = JSON.parse(localStorage.getItem(REMINDERS_KEY));
      if (Array.isArray(parsed)) return parsed;
    } catch (e) {}
    return [];
  }

  function saveAllReminders(list) {
    localStorage.setItem(REMINDERS_KEY, JSON.stringify(list));
  }

  function seedDefaultRemindersForUser(user) {
    const all = loadAllReminders();
    const hasForUser = all.some(r => r.ownerId === user.userId);
    if (hasForUser) return all;

    const today = toISO(new Date());
    const defaults = user.role === 'therapist'
      ? [
          {
            id: 'rem-seed-th-1-' + user.userId,
            ownerId: user.userId,
            ownerRole: user.role,
            title: 'Check Today\'s Client Tasks & Session Notes',
            category: 'Task Check',
            linkedTaskId: '',
            date: today,
            time: '09:00',
            repeat: 'weekdays',
            customDays: [1, 2, 3, 4, 5],
            leadMinutes: 5,
            alarmEnabled: true,
            tone: 'chime',
            volume: 70,
            notifyEnabled: true,
            vibrateEnabled: true,
            vibratePattern: 'double',
            snoozeEnabled: true,
            snoozeMinutes: 10,
            maxSnoozes: 3,
            snoozeCount: 0,
            snoozedUntil: null,
            notes: 'Review client task submissions and prepare before first session.',
            enabled: true,
            completedDates: []
          },
          {
            id: 'rem-seed-th-2-' + user.userId,
            ownerId: user.userId,
            ownerRole: user.role,
            title: 'Submit Therapist Daily Report',
            category: 'Therapist Duty',
            linkedTaskId: '',
            date: today,
            time: '17:15',
            repeat: 'weekdays',
            customDays: [1, 2, 3, 4, 5],
            leadMinutes: 0,
            alarmEnabled: true,
            tone: 'bell',
            volume: 80,
            notifyEnabled: true,
            vibrateEnabled: true,
            vibratePattern: 'short',
            snoozeEnabled: true,
            snoozeMinutes: 15,
            maxSnoozes: 3,
            snoozeCount: 0,
            snoozedUntil: null,
            notes: 'Verify check-out estimate, case histories, and follow-up schedules.',
            enabled: true,
            completedDates: []
          }
        ]
      : [
          {
            id: 'rem-seed-cl-1-' + user.userId,
            ownerId: user.userId,
            ownerRole: user.role,
            title: 'Morning JPMR Relaxation Task',
            category: 'Task Check',
            linkedTaskId: 'default-jpmr',
            date: today,
            time: '07:00',
            repeat: 'daily',
            customDays: [0, 1, 2, 3, 4, 5, 6],
            leadMinutes: 0,
            alarmEnabled: true,
            tone: 'chime',
            volume: 75,
            notifyEnabled: true,
            vibrateEnabled: true,
            vibratePattern: 'heartbeat',
            snoozeEnabled: true,
            snoozeMinutes: 5,
            maxSnoozes: 3,
            snoozeCount: 0,
            snoozedUntil: null,
            notes: 'Open Daily Tasks and play the 15-minute JPMR audio without interruption.',
            enabled: true,
            completedDates: []
          },
          {
            id: 'rem-seed-cl-2-' + user.userId,
            ownerId: user.userId,
            ownerRole: user.role,
            title: 'Hydration & Short Walk Break',
            category: 'Exercise / Walking',
            linkedTaskId: '',
            date: today,
            time: '16:30',
            repeat: 'daily',
            customDays: [0, 1, 2, 3, 4, 5, 6],
            leadMinutes: 0,
            alarmEnabled: true,
            tone: 'pulse',
            volume: 60,
            notifyEnabled: true,
            vibrateEnabled: true,
            vibratePattern: 'short',
            snoozeEnabled: true,
            snoozeMinutes: 10,
            maxSnoozes: 2,
            snoozeCount: 0,
            snoozedUntil: null,
            notes: 'Drink a glass of water and stretch for 5 minutes.',
            enabled: true,
            completedDates: []
          }
        ];

    const merged = all.concat(defaults);
    saveAllReminders(merged);
    return merged;
  }

  function getUserReminders() {
    const user = getActiveUser();
    const all = seedDefaultRemindersForUser(user);
    return all.filter(r => r.ownerId === user.userId);
  }

  function loadFiredMap() {
    try { return JSON.parse(localStorage.getItem(FIRED_KEY)) || {}; } catch (e) { return {}; }
  }
  function saveFiredMap(m) {
    try {
      const keys = Object.keys(m);
      if (keys.length > 200) {
        keys.slice(0, keys.length - 150).forEach(k => delete m[k]);
      }
      localStorage.setItem(FIRED_KEY, JSON.stringify(m));
    } catch (e) {}
  }

  function matchesDate(rem, dateObj) {
    const iso = toISO(dateObj);
    const dow = dateObj.getDay();
    if (!rem.enabled) return false;
    if (rem.date && iso < rem.date && rem.repeat !== 'once') return false;
    if (rem.repeat === 'once') return rem.date === iso;
    if (rem.repeat === 'daily') return true;
    if (rem.repeat === 'weekdays') return dow >= 1 && dow <= 5;
    if (rem.repeat === 'weekends') return dow === 0 || dow === 6;
    if (rem.repeat === 'custom') return Array.isArray(rem.customDays) && rem.customDays.includes(dow);
    return rem.date === iso;
  }

  function getNextOccurrence(rem, fromDate) {
    const base = fromDate ? new Date(fromDate.getTime()) : new Date();
    if (!rem.enabled) return null;
    if (rem.snoozedUntil) {
      const sn = new Date(rem.snoozedUntil);
      if (sn > base) return sn;
    }
    const [hh, mm] = (rem.time || '09:00').split(':').map(Number);
    for (let i = 0; i < 60; i++) {
      const d = new Date(base.getFullYear(), base.getMonth(), base.getDate() + i, hh || 0, mm || 0, 0, 0);
      if (d <= base) continue;
      if (matchesDate(rem, d)) return d;
    }
    return null;
  }

  // ---------- Web Audio Alarm Tone Synthesizer ----------
  let sharedCtx = null;
  let ringLoopTimer = null;
  let vibLoopTimer = null;

  function ensureAudioCtx() {
    if (!sharedCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      sharedCtx = new Ctx();
    }
    if (sharedCtx.state === 'suspended') sharedCtx.resume().catch(() => {});
    return sharedCtx;
  }

  function playToneOnce(tone, volumePct) {
    const ctx = ensureAudioCtx();
    if (!ctx) return;
    const vol = Math.max(0.02, Math.min(1, (Number(volumePct) || 70) / 100)) * 0.28;
    const now = ctx.currentTime;

    const seq = tone === 'classic'
      ? [{ f: 880, t: 0, d: 0.14 }, { f: 880, t: 0.18, d: 0.14 }, { f: 880, t: 0.36, d: 0.14 }]
      : tone === 'bell'
      ? [{ f: 659.25, t: 0, d: 0.45 }, { f: 523.25, t: 0.22, d: 0.55 }]
      : tone === 'pulse'
      ? [{ f: 440, t: 0, d: 0.22 }, { f: 554.37, t: 0.28, d: 0.28 }]
      : [{ f: 523.25, t: 0, d: 0.25 }, { f: 659.25, t: 0.2, d: 0.25 }, { f: 783.99, t: 0.4, d: 0.45 }];

    seq.forEach(n => {
      try {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = tone === 'classic' ? 'square' : 'sine';
        osc.frequency.setValueAtTime(n.f, now + n.t);
        g.gain.setValueAtTime(0.0001, now + n.t);
        g.gain.linearRampToValueAtTime(vol, now + n.t + 0.02);
        g.gain.exponentialRampToValueAtTime(0.0001, now + n.t + n.d);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + n.t);
        osc.stop(now + n.t + n.d + 0.05);
      } catch (e) {}
    });
  }

  function stopAlarmFeedback() {
    if (ringLoopTimer) { clearInterval(ringLoopTimer); ringLoopTimer = null; }
    if (vibLoopTimer) { clearInterval(vibLoopTimer); vibLoopTimer = null; }
    if (navigator.vibrate) {
      try { navigator.vibrate(0); } catch (e) {}
    }
  }

  // ---------- .ics Calendar File Export ----------
  function exportToICS(remindersToExport, filename) {
    const list = Array.isArray(remindersToExport) ? remindersToExport : [remindersToExport];
    const lines = [
      'BEGIN:VCALENDAR',
      'VERSION:2.0',
      'PRODID:-//Healing Mind//Reminders & Alarms//EN',
      'CALSCALE:GREGORIAN',
      'METHOD:PUBLISH'
    ];

    list.forEach(r => {
      const dateStr = (r.date || toISO(new Date())).replace(/-/g, '');
      const timeStr = (r.time || '09:00').replace(/:/g, '') + '00';
      const [eh, em] = (r.time || '09:00').split(':').map(Number);
      const endDate = new Date(2000, 0, 1, eh || 0, (em || 0) + 15);
      const endTimeStr = `${pad(endDate.getHours())}${pad(endDate.getMinutes())}00`;

      lines.push('BEGIN:VEVENT');
      lines.push(`UID:${r.id}@healingmind.clinic`);
      lines.push(`DTSTART:${dateStr}T${timeStr}`);
      lines.push(`DTEND:${dateStr}T${endTimeStr}`);
      lines.push(`SUMMARY:${(r.title || 'Healing Mind Reminder').replace(/[,;]/g, ' ')}`);
      lines.push(`DESCRIPTION:${(r.notes || r.category || 'Scheduled reminder').replace(/\r?\n/g, ' ')}`);

      if (r.repeat === 'daily') lines.push('RRULE:FREQ=DAILY');
      else if (r.repeat === 'weekdays') lines.push('RRULE:FREQ=WEEKLY;BYDAY=MO,TU,WE,TH,FR');
      else if (r.repeat === 'weekends') lines.push('RRULE:FREQ=WEEKLY;BYDAY=SA,SU');
      else if (r.repeat === 'custom' && Array.isArray(r.customDays) && r.customDays.length) {
        const map = ['SU', 'MO', 'TU', 'WE', 'TH', 'FR', 'SA'];
        lines.push(`RRULE:FREQ=WEEKLY;BYDAY=${r.customDays.map(d => map[d]).join(',')}`);
      }

      if (r.alarmEnabled || r.notifyEnabled) {
        lines.push('BEGIN:VALARM');
        lines.push(`TRIGGER:-PT${Math.max(0, Number(r.leadMinutes) || 0)}M`);
        lines.push('ACTION:DISPLAY');
        lines.push(`DESCRIPTION:${(r.title || 'Reminder').replace(/[,;]/g, ' ')}`);
        lines.push('END:VALARM');
      }
      lines.push('END:VEVENT');
    });

    lines.push('END:VCALENDAR');
    const blob = new Blob([lines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || 'healing-mind-reminders.ics';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
  }

  // ---------- Ringing Alarm Overlay Modal ----------
  const style = document.createElement('style');
  style.textContent = `
    @keyframes hmRingShake {
      0%, 100% { transform: rotate(0deg) scale(1); }
      15% { transform: rotate(14deg) scale(1.06); }
      30% { transform: rotate(-14deg) scale(1.06); }
      45% { transform: rotate(10deg) scale(1.04); }
      60% { transform: rotate(-10deg) scale(1.04); }
      75% { transform: rotate(4deg) scale(1.02); }
    }
    .hm-ring-animate { animation: hmRingShake 1s ease-in-out infinite; }
    #hmAlarmOverlay {
      position: fixed; inset: 0; z-index: 9999;
      background: rgba(15, 23, 42, 0.72);
      backdrop-filter: blur(6px);
      display: flex; align-items: center; justify-content: center;
      padding: 16px;
      font-family: 'Public Sans', system-ui, sans-serif;
    }
    #hmAlarmOverlay.hidden { display: none; }
    .hm-alarm-card {
      background: #fff; border-radius: 20px; width: 100%; max-width: 440px;
      box-shadow: 0 24px 60px rgba(0, 0, 0, 0.35); overflow: hidden;
      border: 3px solid #003d7e;
    }
  `;
  document.head.appendChild(style);

  let overlay = null;
  let activeRingingReminder = null;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.id = 'hmAlarmOverlay';
    overlay.className = 'hidden';
    overlay.innerHTML = `
      <div class="hm-alarm-card">
        <div style="background:linear-gradient(135deg,#003d7e,#0d54a5);color:#fff;padding:24px 20px;text-align:center;">
          <div style="width:68px;height:68px;margin:0 auto 12px;border-radius:999px;background:rgba(255,255,255,0.2);display:flex;align-items:center;justify-content:center;">
            <span id="hmAlarmBellIcon" class="material-symbols-outlined hm-ring-animate" style="font-size:38px;">alarm</span>
          </div>
          <div id="hmAlarmCatBadge" style="display:inline-block;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;background:rgba(255,255,255,0.2);padding:3px 10px;border-radius:999px;margin-bottom:6px;">Reminder</div>
          <h2 id="hmAlarmTitle" style="font-size:20px;font-weight:700;margin:0;">Alarm Title</h2>
          <p id="hmAlarmTime" style="font-size:13px;color:#dbeafe;margin:6px 0 0;">09:00 AM</p>
        </div>
        <div style="padding:18px 20px;space-y:12px;">
          <p id="hmAlarmNotes" style="font-size:13px;color:#334155;margin:0 0 12px;line-height:1.45;text-align:center;"></p>
          <div id="hmAlarmIndicators" style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;font-size:11px;font-weight:700;"></div>

          <div id="hmSnoozeRow" style="margin-bottom:12px;">
            <p style="font-size:11px;font-weight:700;color:#475569;text-align:center;margin:0 0 6px;text-transform:uppercase;">Snooze Alarm</p>
            <div style="display:flex;gap:6px;justify-content:center;flex-wrap:wrap;">
              <button type="button" data-hm-snooze="5" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">5 min</button>
              <button type="button" data-hm-snooze="10" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">10 min</button>
              <button type="button" data-hm-snooze="15" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">15 min</button>
              <button type="button" data-hm-snooze="30" style="padding:7px 12px;border-radius:10px;border:1px solid #cbd5e1;background:#f8fafc;font-size:12px;font-weight:700;color:#0f172a;cursor:pointer;">30 min</button>
            </div>
          </div>

          <div style="display:flex;gap:8px;">
            <button id="hmAlarmDoneBtn" type="button" style="flex:1;height:42px;border-radius:12px;border:none;background:#16a34a;color:#fff;font-size:13px;font-weight:700;cursor:pointer;">Mark Done &amp; Stop</button>
            <button id="hmAlarmDismissBtn" type="button" style="height:42px;padding:0 16px;border-radius:12px;border:1px solid #cbd5e1;background:#fff;color:#334155;font-size:13px;font-weight:700;cursor:pointer;">Dismiss</button>
          </div>
          <div style="text-align:center;margin-top:10px;">
            <a id="hmAlarmOpenLink" href="${resolveRemindersHref()}" style="font-size:11px;font-weight:700;color:#003d7e;text-decoration:underline;">Open Reminders &amp; Alarm Settings</a>
          </div>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.querySelectorAll('[data-hm-snooze]').forEach(btn => {
      btn.addEventListener('click', () => {
        if (!activeRingingReminder) return;
        const mins = Number(btn.dataset.hmSnooze) || 5;
        snoozeReminder(activeRingingReminder.id, mins);
        closeAlarmOverlay();
      });
    });

    document.getElementById('hmAlarmDoneBtn').addEventListener('click', () => {
      if (activeRingingReminder) {
        markReminderDoneToday(activeRingingReminder.id);
      }
      closeAlarmOverlay();
    });

    document.getElementById('hmAlarmDismissBtn').addEventListener('click', closeAlarmOverlay);
    return overlay;
  }

  function resolveRemindersHref() {
    const p = (window.location.pathname || '').replace(/\\/g, '/');
    if (p.includes('/reminders/')) return 'code.html';
    return '../reminders/code.html';
  }

  function formatTime12(hhmm) {
    if (!hhmm || !hhmm.includes(':')) return hhmm || '';
    const [hS, mS] = hhmm.split(':');
    let h = parseInt(hS, 10);
    const suf = h >= 12 ? 'PM' : 'AM';
    h = h % 12 || 12;
    return `${h}:${mS || '00'} ${suf}`;
  }

  function ringReminder(rem, isTest) {
    stopAlarmFeedback();
    activeRingingReminder = rem;
    const ov = ensureOverlay();

    document.getElementById('hmAlarmCatBadge').textContent = (isTest ? 'TEST • ' : '') + (rem.category || 'Reminder');
    document.getElementById('hmAlarmTitle').textContent = rem.title || 'Scheduled Reminder';
    document.getElementById('hmAlarmTime').textContent = formatTime12(rem.time) + (rem.leadMinutes > 0 && !isTest ? ` (${rem.leadMinutes}m advance alert)` : '');
    document.getElementById('hmAlarmNotes').textContent = rem.notes || 'Time for your scheduled task or activity.';

    const ind = [];
    if (rem.alarmEnabled) ind.push(`<span style="background:#dbeafe;color:#1e3a8a;padding:2px 8px;border-radius:999px;">Alarm: ${escapeHtml(rem.tone || 'chime')} (${rem.volume ?? 70}%)</span>`);
    if (rem.vibrateEnabled) ind.push(`<span style="background:#fef3c7;color:#92400e;padding:2px 8px;border-radius:999px;">Vibrate: ${escapeHtml(rem.vibratePattern || 'short')}</span>`);
    if (rem.notifyEnabled) ind.push(`<span style="background:#dcfce7;color:#166534;padding:2px 8px;border-radius:999px;">Notify On</span>`);
    document.getElementById('hmAlarmIndicators').innerHTML = ind.join('');

    const snoozeRow = document.getElementById('hmSnoozeRow');
    const maxS = Number(rem.maxSnoozes);
    const usedS = Number(rem.snoozeCount) || 0;
    const canSnooze = rem.snoozeEnabled !== false && (!maxS || usedS < maxS || isTest);
    snoozeRow.style.display = canSnooze ? 'block' : 'none';

    ov.classList.remove('hidden');

    if (rem.alarmEnabled) {
      playToneOnce(rem.tone || 'chime', rem.volume ?? 70);
      ringLoopTimer = setInterval(() => playToneOnce(rem.tone || 'chime', rem.volume ?? 70), 2200);
    }

    if (rem.vibrateEnabled && navigator.vibrate) {
      const pat = VIBRATE_PATTERNS[rem.vibratePattern] || VIBRATE_PATTERNS.short;
      try { navigator.vibrate(pat); } catch (e) {}
      vibLoopTimer = setInterval(() => {
        try { navigator.vibrate(pat); } catch (e) {}
      }, 2800);
    }

    if (rem.notifyEnabled && 'Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(rem.title || 'Healing Mind Reminder', {
          body: rem.notes || `Scheduled for ${formatTime12(rem.time)}`,
          tag: 'hm-rem-' + rem.id,
          requireInteraction: false
        });
      } catch (e) {}
    }
  }

  function closeAlarmOverlay() {
    stopAlarmFeedback();
    if (overlay) overlay.classList.add('hidden');
    activeRingingReminder = null;
  }

  function snoozeReminder(id, minutes) {
    const all = loadAllReminders();
    const target = all.find(r => r.id === id);
    if (!target) return;
    target.snoozedUntil = new Date(Date.now() + minutes * 60 * 1000).toISOString();
    target.snoozeCount = (Number(target.snoozeCount) || 0) + 1;
    saveAllReminders(all);
    window.dispatchEvent(new CustomEvent('hm-reminders-updated'));
    updateHeaderShortcutBadge();
  }

  function markReminderDoneToday(id) {
    const today = toISO(new Date());
    const all = loadAllReminders();
    const target = all.find(r => r.id === id);
    if (!target) return;
    if (!Array.isArray(target.completedDates)) target.completedDates = [];
    if (!target.completedDates.includes(today)) target.completedDates.push(today);
    target.snoozedUntil = null;
    target.snoozeCount = 0;
    if (target.repeat === 'once') target.enabled = false;
    saveAllReminders(all);
    window.dispatchEvent(new CustomEvent('hm-reminders-updated'));
    updateHeaderShortcutBadge();
  }

  function checkDueReminders() {
    const user = getActiveUser();
    const all = seedDefaultRemindersForUser(user);
    const mine = all.filter(r => r.ownerId === user.userId && r.enabled);
    if (!mine.length || activeRingingReminder) return;

    const now = new Date();
    const today = toISO(now);
    const nowMs = now.getTime();
    const fired = loadFiredMap();
    let firedChanged = false;
    let allChanged = false;

    for (const r of mine) {
      // 1. Check snooze expiration
      if (r.snoozedUntil) {
        const snMs = new Date(r.snoozedUntil).getTime();
        if (nowMs >= snMs && nowMs - snMs < 120000) {
          r.snoozedUntil = null;
          allChanged = true;
          ringReminder(r, false);
          break;
        }
        continue;
      }

      if (!matchesDate(r, now)) continue;
      if (Array.isArray(r.completedDates) && r.completedDates.includes(today)) continue;

      const [hh, mm] = (r.time || '09:00').split(':').map(Number);
      const lead = Number(r.leadMinutes) || 0;
      const fireDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hh || 0, (mm || 0) - lead, 0, 0);
      const diffMs = nowMs - fireDate.getTime();
      const dedupeKey = `${r.id}__${today}__${pad(fireDate.getHours())}:${pad(fireDate.getMinutes())}`;

      // Trigger within the active 55-second window
      if (diffMs >= 0 && diffMs < 55000 && !fired[dedupeKey]) {
        fired[dedupeKey] = true;
        firedChanged = true;
        ringReminder(r, false);
        break;
      }
    }

    if (allChanged) saveAllReminders(all);
    if (firedChanged) saveFiredMap(fired);
  }

  // ---------- Inject Header Shortcut Alarm Icon Beside Notification Bell ----------
  function injectHeaderShortcut() {
    if ((window.location.pathname || '').replace(/\\/g, '/').includes('/reminders/')) return;
    const bellBtns = Array.from(document.querySelectorAll('button')).filter(b => {
      const icon = b.querySelector('.material-symbols-outlined');
      return icon && icon.textContent.trim() === 'notifications';
    });

    const activeCount = getUserReminders().filter(r => r.enabled).length;
    bellBtns.forEach(bell => {
      const parent = bell.parentElement;
      if (!parent || parent.querySelector('[data-hm-reminder-shortcut]')) return;
      const a = document.createElement('a');
      a.href = resolveRemindersHref();
      a.setAttribute('data-hm-reminder-shortcut', 'true');
      a.title = 'Reminders & Clock Alarms';
      a.setAttribute('aria-label', 'Reminders and Clock Alarms');
      a.className = 'relative w-10 h-10 rounded-full flex items-center justify-center text-primary hover:bg-surface-container-high transition-colors';
      a.innerHTML = `
        <span class="material-symbols-outlined">alarm</span>
        <span data-hm-rem-badge class="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-green-600 text-white text-[10px] font-bold flex items-center justify-center ${activeCount ? '' : 'hidden'}">${activeCount}</span>
      `;
      parent.insertBefore(a, bell);
    });
  }

  function updateHeaderShortcutBadge() {
    const activeCount = getUserReminders().filter(r => r.enabled).length;
    document.querySelectorAll('[data-hm-rem-badge]').forEach(el => {
      el.textContent = activeCount;
      el.classList.toggle('hidden', activeCount === 0);
    });
  }

  // Expose API for reminders/code.html
  window.HealingMindReminders = {
    getActiveUser,
    loadAllReminders,
    saveAllReminders,
    getUserReminders,
    matchesDate,
    getNextOccurrence,
    playToneOnce,
    ringReminder,
    snoozeReminder,
    markReminderDoneToday,
    exportToICS,
    VIBRATE_PATTERNS,
    DAY_SHORT,
    formatTime12,
    updateHeaderShortcutBadge
  };

  function boot() {
    injectHeaderShortcut();
    setInterval(checkDueReminders, 10000);
    window.addEventListener('storage', (e) => {
      if (e.key === REMINDERS_KEY) {
        updateHeaderShortcutBadge();
        window.dispatchEvent(new CustomEvent('hm-reminders-updated'));
      }
    });
    setTimeout(checkDueReminders, 2500);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
