/* Healing Mind - Multi-Channel Notification Preferences & Dispatcher
 * Supports WhatsApp (wa.me), Email (mailto:), and In-App / Browser Notifications
 * tailored per role (Client, Therapist, Admin) and duty.
 * Note: Automated server-side WhatsApp Business API & SMTP delivery requires a backend.
 */
(function () {
  if (window.__hmNotifChannelsInit) return;
  window.__hmNotifChannelsInit = true;

  const PREFS_KEY = 'healingMindNotifPrefs_v1';
  const LOG_KEY = 'healingMindNotifLog_v1';

  const ROLE_DUTIES = {
    client: {
      label: 'Client',
      icon: 'person',
      duties: [
        { id: 'cl_appt', title: 'Appointment & Video Room Reminders', desc: 'Upcoming session date/time, reschedules, and live video room passcode.', defaultTiming: '15m before', wa: true, email: true, app: true, sample: 'Reminder: Your Healing Mind therapy session with Dr. John Sebastian starts soon. Please join inside the Healing Mind app with camera & mic ON.' },
        { id: 'cl_tasks_new', title: 'New Tasks Assigned by Therapist', desc: 'When your therapist assigns daily JPMR, worksheets, audio/video notes, or homework.', defaultTiming: 'Instant', wa: true, email: true, app: true, sample: 'New Task Assigned: Your therapist has scheduled a new daily task and attachment in Healing Mind. Open Daily Tasks to view instructions.' },
        { id: 'cl_tasks_pending', title: 'Pending / Missed Task Check-In', desc: 'Gentle reminder to complete pending daily tasks before deadline.', defaultTiming: 'Evening 6 PM', wa: true, email: false, app: true, sample: 'Task Check-In: You still have pending wellness tasks today (e.g., JPMR / Mood Log). Complete them in Healing Mind.' },
        { id: 'cl_daily_activity', title: 'Daily Activity & Wellness Routine', desc: 'Walking, healthy meals, sleep bedtime/awake tracking, and hydration prompts.', defaultTiming: 'Morning 8 AM', wa: false, email: false, app: true, sample: 'Good morning! Time for your daily Healing Mind wellness routine: JPMR relaxation, morning walk, and breakfast.' },
        { id: 'cl_feedback', title: 'Therapist Updates & Session Feedback', desc: 'New messages from your therapist and post-session 5-star rating prompt.', defaultTiming: 'Instant', wa: true, email: true, app: true, sample: 'Thank you for attending your session! Please share your 5-star rating & feedback inside the Healing Mind app.' }
      ]
    },
    therapist: {
      label: 'Therapist',
      icon: 'psychology',
      duties: [
        { id: 'th_appt', title: 'Next Slot Booked & Session Reminders', desc: 'Instant alert for next booked slot, cancellations, and reschedules.', defaultTiming: '15m before', wa: true, email: true, app: true, sample: 'Therapist Alert: Next slot booked — Sarah J. at 10:00 AM. Open Dashboard to create the dedicated Video Room.' },
        { id: 'th_morning_digest', title: 'Daily Morning Slot & Pending Task Digest', desc: 'Every morning summary of booked slot count & times, empty slots, and pending tasks.', defaultTiming: 'Morning 8 AM', wa: true, email: true, app: true, sample: 'Good morning! Today: 4 slots booked (09:00 AM, 10:00 AM, 11:00 AM, 02:00 PM), 3 empty slots (12:00 PM, 03:00 PM, 04:00 PM), and 3 pending self tasks.' },
        { id: 'th_end_session', title: 'Reminder to End Active Session', desc: '5-minute wrap-up warning & end-of-session alert during live therapy calls.', defaultTiming: 'Instant', wa: false, email: false, app: true, sample: 'Wrap-Up Reminder: 5 minutes left in your active session. Prepare to end and save recording & notes.' },
        { id: 'th_task_sub', title: 'Client Homework & Task Submissions', desc: 'Alerts when clients upload worksheets (PDF/DOC/Image) or finish daily tasks.', defaultTiming: 'Instant', wa: false, email: true, app: true, sample: 'Client Submission: A client uploaded a homework worksheet for your review in Healing Mind Task Hub.' },
        { id: 'th_daily_report', title: 'Daily Report & Check-Out Duty', desc: 'Reminder to complete check-in/out times, brief case histories, MSE & daily summary.', defaultTiming: 'Evening 6 PM', wa: true, email: true, app: true, sample: 'Duty Reminder: Please finalize today\'s Therapist Daily Report (check-out time, cases taken, MSE & follow-ups).' },
        { id: 'th_admin_leave', title: 'Leave Approvals & Admin Notices', desc: 'Status of leave applications, profile update requests, and clinic circulars.', defaultTiming: 'Instant', wa: true, email: true, app: true, sample: 'Admin Update: Your leave application / profile update request status has been updated in Healing Mind.' },
        { id: 'th_ratings', title: 'Client Ratings & Feedback Received', desc: 'Notifications when clients submit post-session 5-star ratings or comments.', defaultTiming: 'Daily Digest', wa: false, email: true, app: true, sample: 'Feedback Update: A new post-session rating is now available in your Practice Analytics dashboard.' }
      ]
    },
    admin: {
      label: 'Admin',
      icon: 'admin_panel_settings',
      duties: [
        { id: 'ad_new_client', title: 'New Client Registrations', desc: 'Instant alert when a new client registers or books an initial consult.', defaultTiming: 'Instant', wa: false, email: true, app: true, sample: 'Admin Alert: A new client has completed onboarding registration on Healing Mind.' },
        { id: 'ad_th_requests', title: 'Therapist Leave & Profile Requests', desc: 'When a therapist submits leave requests, credential changes, or Contact Admin messages.', defaultTiming: 'Instant', wa: true, email: true, app: true, sample: 'Action Required: A therapist submitted a new Leave / Profile Update request in the Admin Inbox.' },
        { id: 'ad_daily_kpi', title: 'Daily Practice & Benchmark Digest', desc: 'Summary of online therapists, active sessions, major/empty slots & benchmark flags.', defaultTiming: 'Evening 6 PM', wa: true, email: true, app: true, sample: 'Daily Executive Digest: Review today\'s active sessions, therapist benchmark status, and slot occupancy in Admin Overview.' },
        { id: 'ad_qa_hr', title: 'Clinical QA, Audits & HR Deadlines', desc: 'Pending background verifications, certificate renewals & quarterly chart audits.', defaultTiming: 'Morning 8 AM', wa: false, email: true, app: true, sample: 'Compliance Reminder: Clinical audits and clinician license renewals require review in Operations & HR.' },
        { id: 'ad_emergency', title: 'Urgent Escalations & Safety Alerts', desc: 'High-priority clinical escalations or emergency messages from therapists.', defaultTiming: 'Instant', wa: true, email: true, app: true, sample: 'URGENT Escalation: A priority alert has been logged in the Healing Mind Admin Inbox. Please review immediately.' }
      ]
    }
  };

  function buildDefaultPrefs() {
    const prefs = {
      contacts: {
        client: { whatsapp: '+91 9876543210', email: 'client@example.com' },
        therapist: { whatsapp: '+91 9847055120', email: 'john.mathew@healingmind.clinic' },
        admin: { whatsapp: '+91 4842201122', email: 'admin@healingmind.clinic' }
      },
      matrix: {}
    };
    Object.entries(ROLE_DUTIES).forEach(([role, cfg]) => {
      prefs.matrix[role] = {};
      cfg.duties.forEach(d => {
        prefs.matrix[role][d.id] = {
          whatsapp: !!d.wa,
          email: !!d.email,
          app: !!d.app,
          timing: d.defaultTiming
        };
      });
    });
    return prefs;
  }

  function loadPrefs() {
    try {
      const raw = JSON.parse(localStorage.getItem(PREFS_KEY));
      if (raw && raw.contacts && raw.matrix) return raw;
    } catch (e) {}
    const def = buildDefaultPrefs();
    localStorage.setItem(PREFS_KEY, JSON.stringify(def));
    return def;
  }

  function savePrefs(p) {
    localStorage.setItem(PREFS_KEY, JSON.stringify(p));
    window.dispatchEvent(new CustomEvent('hm-notif-prefs-updated', { detail: p }));
  }

  function loadLog() {
    try {
      const arr = JSON.parse(localStorage.getItem(LOG_KEY));
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function appendLog(entry) {
    const list = loadLog();
    list.unshift({
      id: 'NLOG-' + Date.now() + '-' + Math.random().toString(36).slice(2, 5),
      timestamp: new Date().toISOString(),
      ...entry
    });
    localStorage.setItem(LOG_KEY, JSON.stringify(list.slice(0, 80)));
    window.dispatchEvent(new CustomEvent('hm-notif-log-updated'));
  }

  function sanitizePhoneForWa(phone) {
    return String(phone || '').replace(/[^0-9]/g, '');
  }

  function openWhatsApp(phone, message, role, title) {
    const clean = sanitizePhoneForWa(phone);
    if (!clean) {
      alert('Please enter a valid WhatsApp number with country code (e.g. +91 9876543210).');
      return false;
    }
    const url = `https://wa.me/${clean}?text=${encodeURIComponent(message)}`;
    appendLog({ role, channel: 'WhatsApp', recipient: phone, title: title || 'Healing Mind Alert', message, status: 'Launched wa.me' });
    window.open(url, '_blank', 'noopener');
    return true;
  }

  function openEmail(email, subject, message, role) {
    if (!email || !email.includes('@')) {
      alert('Please enter a valid Email address.');
      return false;
    }
    const url = `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    appendLog({ role, channel: 'Email', recipient: email, title: subject, message, status: 'Opened mailto' });
    window.location.href = url;
    return true;
  }

  function sendInAppAlert(title, message, role, recipient) {
    appendLog({ role, channel: 'App', recipient: recipient || role, title, message, status: 'Delivered In-App' });
    if (typeof window.pushTherapistNotification === 'function') {
      window.pushTherapistNotification(`Healing Mind (${role.toUpperCase()})`, title, message);
    }
    if ('Notification' in window && Notification.permission === 'granted') {
      try { new Notification(title, { body: message }); } catch (e) {}
    }
    return true;
  }

  window.HealingMindNotifChannels = {
    PREFS_KEY,
    LOG_KEY,
    ROLE_DUTIES,
    loadPrefs,
    savePrefs,
    loadLog,
    appendLog,
    openWhatsApp,
    openEmail,
    sendInAppAlert
  };
})();
