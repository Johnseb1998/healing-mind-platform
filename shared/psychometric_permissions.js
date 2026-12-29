/* Healing Mind - Shared Psychometric Tool Permissions, Request & Client Assignment Engine
 * Enforces:
 *   1. Clients can ONLY see/open psychometric tools assigned to them as an active task.
 *   2. Therapists can use/assign a tool ONLY with active permission (One-Time, 1 Week,
 *      1 Month, Multiple Months, or 1 Year) — otherwise displayed as "Available on Request".
 *   3. Admins can edit global tool availability, therapist permissions, uses, expiry dates,
 *      and approve/reject/override requests at any time.
 */
(function () {
  if (window.HealingMindPsych) return;

  const KEYS = {
    config: 'healingMindPsychToolsConfig_v1',
    perms: 'healingMindPsychPermissions_v1',
    requests: 'healingMindPsychRequests_v1',
    assignments: 'healingMindPsychAssignments_v1',
    audit: 'healingMindPsychAudit_v1',
    tasks: 'healingMindDailyTasks_v2'
  };

  const TOOLS = [
    { id: 'phq9', name: 'PHQ-9 (Mood / Depression)', shortName: 'PHQ-9', category: 'Clinical & Mood', items: '9 items', duration: '5–10 min', description: 'Patient Health Questionnaire-9 for screening and monitoring depressive symptom severity.', href: '../psychometric_assessments_phq9/code.html', interactive: true, icon: 'mood' },
    { id: 'epq_r', name: 'Eysenck Personality Questionnaire-Revised (EPQ-R)', shortName: 'EPQ-R', category: 'Personality', items: '100 items', duration: '20–30 min', description: 'Measures Extraversion, Neuroticism, Psychoticism, and Lie scale dimensions.', href: '../psychometric_assessments_epq_r/code.html', interactive: true, icon: 'psychology' },
    { id: 'locus_of_control', name: 'Locus of Control (IPC)', shortName: 'LOC (IPC)', category: 'Personality', items: '24 items', duration: '10 min', description: "Levenson's IPC scale assessing Internal, Powerful Others, and Chance orientations.", href: '../psychometric_assessments_locus_of_control/code.html', interactive: true, icon: 'compare_arrows' },
    { id: 'raven_spm', name: "Raven's Standard Progressive Matrices (SPM)", shortName: "Raven's SPM", category: 'Cognitive (IQ)', items: '60 items', duration: '45 min', description: 'Evaluates fluid intelligence and non-verbal abstract reasoning.', href: '../psychometric_assessments_raven_spm/code.html', interactive: true, icon: 'neurology' },
    { id: 'youth_problem_inventory', name: 'Youth Problem Inventory (YPI-V)', shortName: 'YPI-V', category: 'Clinical & Mood', items: '80 items', duration: '15–20 min', description: 'Assesses problems among youth in family, school, social, and personal domains.', href: '../psychometric_assessments_youth_problem_inventory/code.html', interactive: true, icon: 'psychology_alt' },
    { id: 'aics', name: 'Adjustment Inventory for College Students (AICS)', shortName: 'AICS', category: 'Clinical & Mood', items: '102 items', duration: '15–20 min', description: 'Measures adjustment across Home, Health, Social, Emotional, and Educational areas.', href: '../psychometric_assessments_aics/code.html', interactive: true, icon: 'balance' },
    { id: 'dst', name: 'Developmental Screening Test (DST)', shortName: 'DST', category: 'Developmental', items: '88 items', duration: '15–20 min', description: 'Assesses developmental milestones from 3 months to 15 years and calculates Developmental Quotient (DQ).', href: '../psychometric_assessments_dst/code.html', interactive: true, icon: 'child_care' },
    { id: 'vanderbilt_teacher', name: 'Vanderbilt ADHD Teacher Rating Scale', shortName: 'Vanderbilt-T', category: 'Child & Adolescent', items: '35 + 8 items', duration: '10–15 min', description: 'Teacher rating scale for ADHD subtypes, ODD/CD, Anxiety/Depression, and school performance.', href: '../psychometric_assessments_vanderbilt_teacher/code.html', interactive: true, icon: 'school' },
    { id: 'vanderbilt_parent', name: 'Vanderbilt ADHD Parent Rating Scale', shortName: 'Vanderbilt-P', category: 'Child & Adolescent', items: '47 + 8 items', duration: '10–15 min', description: 'Parent rating scale covering past-6-month ADHD, ODD, Conduct, Anxiety/Depression, and performance.', href: '../psychometric_assessments_vanderbilt_parent/code.html', interactive: true, icon: 'family_restroom' },
    { id: 'cars2', name: 'CARS2 Licensed Score-Entry Sheet', shortName: 'CARS2', category: 'Developmental', items: '15 domains', duration: 'Clinician entry', description: 'Copyright-safe numeric score-entry sheet (1–4 in 0.5 steps) for WPS-licensed CARS2-ST/HF users.', href: '../psychometric_assessments_cars2/code.html', interactive: true, icon: 'fact_check' },
    { id: 'gad7', name: 'Anxiety Scale (GAD-7)', shortName: 'GAD-7', category: 'Clinical & Mood', items: '7 items', duration: '5 min', description: 'Screens severity of generalized anxiety symptoms over the past two weeks.', href: '', interactive: false, icon: 'monitor_heart' },
    { id: 'big5', name: 'Big Five Inventory (BFI)', shortName: 'Big 5', category: 'Personality', items: '44 items', duration: '10–15 min', description: 'Assesses Openness, Conscientiousness, Extraversion, Agreeableness, and Neuroticism.', href: '', interactive: false, icon: 'group_work' },
    { id: '16pf', name: '16PF Questionnaire', shortName: '16PF', category: 'Personality', items: '185 items', duration: '35–50 min', description: 'Sixteen Personality Factor self-report assessment for normal adult personality range.', href: '', interactive: false, icon: 'psychology' },
    { id: 'neo_pi_r', name: 'NEO PI-R', shortName: 'NEO PI-R', category: 'Personality', items: '240 items', duration: '40–60 min', description: 'Revised Five-Factor Model personality inventory for adults and adolescents.', href: '', interactive: false, icon: 'psychology' },
    { id: 'wais', name: 'IQ Assessment (WAIS)', shortName: 'WAIS', category: 'Cognitive (IQ)', items: 'Varies', duration: '60–90 min', description: 'Comprehensive cognitive ability evaluation across reasoning, memory, and processing.', href: '', interactive: false, icon: 'neurology' },
    { id: 'pss', name: 'Perceived Stress Scale (PSS)', shortName: 'PSS', category: 'Clinical & Mood', items: '10 items', duration: '10 min', description: 'Measures perceived unpredictability and overload in everyday life.', href: '', interactive: false, icon: 'more_horiz' }
  ];

  const DURATION_LABELS = {
    one_time: 'One-Time Usage (1 Use)',
    '1_week': '1 Week (7 Days)',
    '1_month': '1 Month (30 Days)',
    multi_month: 'Multiple Months',
    '1_year': '1 Year (365 Days)',
    unlimited: 'Unlimited (Admin Override)'
  };

  const DEFAULT_THERAPISTS = [
    { id: 'john123', name: 'Dr. John Sebastian' },
    { id: 'goodwin', name: 'Dr. Goodwin' },
    { id: 'sara', name: 'Dr. Sara' },
    { id: 'sneha', name: 'Dr. Sneha' }
  ];

  const DEFAULT_CLIENTS = ['Anu', 'Sarah J.', 'Mark D.', 'Michael R.', 'Olivia M.', 'David L.', 'Priya N.'];

  function readJSON(k, fallback) {
    try {
      const raw = localStorage.getItem(k);
      if (raw === null) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function writeJSON(k, val) {
    localStorage.setItem(k, JSON.stringify(val));
  }

  function escapeHtml(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function getDurationLabel(durationType, months) {
    if (durationType === 'multi_month') {
      const m = Math.max(2, Number(months) || 2);
      return `${m} Months (${m * 30} Days)`;
    }
    return DURATION_LABELS[durationType] || durationType || 'Custom';
  }

  function computeGrantDates(durationType, months, baseDate) {
    const start = baseDate ? new Date(baseDate) : new Date();
    const grantedAt = start.toISOString();
    if (durationType === 'one_time') {
      return { grantedAt, expiresAt: null, usesAllowed: 1, months: 0 };
    }
    if (durationType === '1_week') {
      return { grantedAt, expiresAt: new Date(start.getTime() + 7 * 86400000).toISOString(), usesAllowed: null, months: 0 };
    }
    if (durationType === '1_month') {
      return { grantedAt, expiresAt: new Date(start.getTime() + 30 * 86400000).toISOString(), usesAllowed: null, months: 1 };
    }
    if (durationType === 'multi_month') {
      const m = Math.max(2, Math.min(36, parseInt(months, 10) || 3));
      return { grantedAt, expiresAt: new Date(start.getTime() + m * 30 * 86400000).toISOString(), usesAllowed: null, months: m };
    }
    if (durationType === '1_year') {
      return { grantedAt, expiresAt: new Date(start.getTime() + 365 * 86400000).toISOString(), usesAllowed: null, months: 12 };
    }
    return { grantedAt, expiresAt: null, usesAllowed: null, months: 0 };
  }

  function ensureSeeded() {
    if (!localStorage.getItem(KEYS.config)) {
      const cfg = {};
      TOOLS.forEach(t => { cfg[t.id] = { mode: 'available_on_request', updatedAt: new Date().toISOString(), updatedBy: 'System Default' }; });
      writeJSON(KEYS.config, cfg);
    }

    if (!localStorage.getItem(KEYS.perms)) {
      const now = Date.now();
      const perms = {
        john123: {
          epq_r: {
            enabled: true,
            durationType: '1_month',
            months: 1,
            grantedAt: new Date(now).toISOString(),
            expiresAt: new Date(now + 30 * 86400000).toISOString(),
            usesAllowed: null,
            usesUsed: 1,
            grantedBy: 'Admin (Initial Seed)'
          },
          phq9: {
            enabled: true,
            durationType: 'one_time',
            months: 0,
            grantedAt: new Date(now).toISOString(),
            expiresAt: null,
            usesAllowed: 1,
            usesUsed: 0,
            grantedBy: 'Admin (Initial Seed)'
          }
        }
      };
      writeJSON(KEYS.perms, perms);
    }

    if (!localStorage.getItem(KEYS.requests)) {
      writeJSON(KEYS.requests, [
        {
          id: 'PREQ-1001',
          therapistId: 'john123',
          therapistName: 'Dr. John Sebastian',
          toolId: 'locus_of_control',
          toolName: 'Locus of Control (IPC)',
          durationType: 'multi_month',
          months: 3,
          reason: 'Quarterly CBT cohort evaluating locus of control shifts pre/post therapy.',
          status: 'pending',
          createdAt: new Date().toISOString()
        }
      ]);
    }

    if (!localStorage.getItem(KEYS.assignments)) {
      const today = new Date().toISOString().slice(0, 10);
      const due = new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
      writeJSON(KEYS.assignments, [
        {
          id: 'PASSN-1001',
          toolId: 'epq_r',
          toolName: 'Eysenck Personality Questionnaire-Revised (EPQ-R)',
          clientName: 'Anu',
          clientId: '9876543210',
          therapistId: 'john123',
          therapistName: 'Dr. John Sebastian',
          assignedAt: today,
          dueDate: due,
          status: 'assigned',
          note: 'Please complete honestly before our next follow-up session.'
        }
      ]);
    }

    if (!localStorage.getItem(KEYS.audit)) {
      writeJSON(KEYS.audit, [
        {
          id: 'AUD-1',
          at: new Date().toISOString(),
          actor: 'System',
          action: 'Policy Initialized',
          detail: 'All psychometric tools set to Available on Request; clients limited strictly to assigned tasks.'
        }
      ]);
    }
  }

  ensureSeeded();

  function addAudit(actor, action, detail) {
    const log = readJSON(KEYS.audit, []);
    log.unshift({
      id: 'AUD-' + Date.now() + '-' + Math.floor(Math.random() * 999),
      at: new Date().toISOString(),
      actor: actor || 'Admin',
      action,
      detail
    });
    writeJSON(KEYS.audit, log.slice(0, 200));
  }

  function getActiveUser() {
    const uid = localStorage.getItem('loggedInUser') || '';
    const users = readJSON('healingMindUsers', {});
    const u = uid ? users[uid] : null;
    const roleRaw = (u && u.role) || localStorage.getItem('userRole') || '';
    const path = (window.location.pathname || '').toLowerCase();
    let role = roleRaw.toLowerCase();
    if (!role) {
      if (path.includes('admin_')) role = 'admin';
      else if (path.includes('therapist_')) role = 'therapist';
      else role = 'client';
    }
    return {
      userId: uid || (role === 'therapist' ? 'john123' : (role === 'admin' ? 'admin' : 'guest')),
      name: (u && u.name) || (role === 'therapist' ? 'Dr. John Sebastian' : (role === 'admin' ? 'Clinic Admin' : 'Client')),
      role
    };
  }

  function getToolById(toolId) {
    return TOOLS.find(t => t.id === toolId) || null;
  }

  function getToolConfig(toolId) {
    const cfg = readJSON(KEYS.config, {});
    return cfg[toolId] || { mode: 'available_on_request' };
  }

  function setToolConfigMode(toolId, mode, actor) {
    const cfg = readJSON(KEYS.config, {});
    cfg[toolId] = { mode, updatedAt: new Date().toISOString(), updatedBy: actor || 'Admin' };
    writeJSON(KEYS.config, cfg);
    const tool = getToolById(toolId);
    addAudit(actor || 'Admin', 'Global Mode Updated', `${tool ? tool.shortName : toolId} → ${mode.replace(/_/g, ' ')}`);
  }

  function getTherapistsList() {
    const users = readJSON('healingMindUsers', {});
    const map = new Map();
    DEFAULT_THERAPISTS.forEach(t => map.set(t.id, { ...t }));
    Object.entries(users).forEach(([id, u]) => {
      if (u && (u.role || '').toLowerCase() === 'therapist' && !map.has(id)) {
        map.set(id, { id, name: u.name || id });
      }
    });
    return Array.from(map.values());
  }

  function getClientsList() {
    const users = readJSON('healingMindUsers', {});
    const set = new Map();
    DEFAULT_CLIENTS.forEach(name => set.set(name.toLowerCase(), { name, id: '' }));
    Object.entries(users).forEach(([id, u]) => {
      if (u && (u.role || '').toLowerCase() === 'client' && u.name) {
        set.set(u.name.trim().toLowerCase(), { name: u.name.trim(), id });
      }
    });
    return Array.from(set.values());
  }

  function getPermissionRecord(therapistId, toolId) {
    const perms = readJSON(KEYS.perms, {});
    const tMap = perms[therapistId] || {};
    return tMap[toolId] || null;
  }

  function evaluateTherapistAccess(toolId, therapistId) {
    const cfg = getToolConfig(toolId);
    if (cfg.mode === 'disabled') {
      return { allowed: false, status: 'disabled_global', label: 'Disabled by Admin', detail: 'This tool is currently disabled globally by the administrator.', grant: null };
    }
    if (cfg.mode === 'enabled_all') {
      return { allowed: true, status: 'open_all', label: 'Open to All Therapists', detail: 'Globally unlocked by Admin.', grant: null };
    }

    const grant = getPermissionRecord(therapistId, toolId);
    const pendingReq = getRequests().find(r => r.therapistId === therapistId && r.toolId === toolId && r.status === 'pending');

    if (!grant) {
      if (pendingReq) {
        return {
          allowed: false,
          status: 'pending_request',
          label: 'Pending Admin Approval',
          detail: `Requested ${getDurationLabel(pendingReq.durationType, pendingReq.months)} on ${new Date(pendingReq.createdAt).toLocaleDateString()}.`,
          grant: null,
          request: pendingReq
        };
      }
      return {
        allowed: false,
        status: 'on_request',
        label: 'Available on Request',
        detail: 'Request 1-time, 1-week, 1-month, multi-month, or 1-year usage from Admin.',
        grant: null
      };
    }

    if (!grant.enabled) {
      return { allowed: false, status: 'revoked', label: 'Revoked / Disabled', detail: 'Permission paused or revoked by Admin. You can submit a new request.', grant, request: pendingReq };
    }

    if (grant.expiresAt && new Date(grant.expiresAt).getTime() < Date.now()) {
      return { allowed: false, status: 'expired', label: 'Access Expired', detail: `Expired on ${grant.expiresAt.slice(0, 10)}. Request renewal from Admin.`, grant, request: pendingReq };
    }

    if (grant.usesAllowed !== null && grant.usesAllowed !== undefined && (grant.usesUsed || 0) >= grant.usesAllowed) {
      return { allowed: false, status: 'exhausted', label: 'One-Time Use Completed', detail: `All ${grant.usesAllowed} allowed use(s) consumed. Request another grant if needed.`, grant, request: pendingReq };
    }

    let detail = getDurationLabel(grant.durationType, grant.months);
    if (grant.usesAllowed !== null && grant.usesAllowed !== undefined) {
      const rem = Math.max(0, grant.usesAllowed - (grant.usesUsed || 0));
      detail += ` • ${rem} use${rem === 1 ? '' : 's'} remaining`;
    } else if (grant.expiresAt) {
      const daysLeft = Math.max(0, Math.ceil((new Date(grant.expiresAt).getTime() - Date.now()) / 86400000));
      detail += ` • ${daysLeft}d left (till ${grant.expiresAt.slice(0, 10)})`;
    }
    return { allowed: true, status: 'approved', label: 'Approved & Active', detail, grant };
  }

  function grantPermission(therapistId, toolId, opts, actor) {
    const perms = readJSON(KEYS.perms, {});
    if (!perms[therapistId]) perms[therapistId] = {};
    const durationType = opts.durationType || '1_month';
    const dates = computeGrantDates(durationType, opts.months);

    const usesAllowed = opts.usesAllowed !== undefined
      ? (opts.usesAllowed === '' || opts.usesAllowed === null ? null : Math.max(1, parseInt(opts.usesAllowed, 10)))
      : dates.usesAllowed;

    const expiresAt = opts.expiresAt !== undefined
      ? (opts.expiresAt ? new Date(opts.expiresAt + 'T23:59:59').toISOString() : null)
      : dates.expiresAt;

    perms[therapistId][toolId] = {
      enabled: opts.enabled !== false,
      durationType,
      months: dates.months || Number(opts.months) || 0,
      grantedAt: new Date().toISOString(),
      expiresAt,
      usesAllowed,
      usesUsed: opts.resetUses ? 0 : ((perms[therapistId][toolId] && perms[therapistId][toolId].usesUsed) || 0),
      grantedBy: actor || 'Admin',
      note: opts.note || ''
    };
    writeJSON(KEYS.perms, perms);

    const tool = getToolById(toolId);
    addAudit(actor || 'Admin', 'Permission Updated', `${therapistId} → ${tool ? tool.shortName : toolId}: ${perms[therapistId][toolId].enabled ? 'ENABLED' : 'DISABLED'} (${getDurationLabel(durationType, opts.months)})`);
    return perms[therapistId][toolId];
  }

  function revokePermission(therapistId, toolId, actor) {
    const perms = readJSON(KEYS.perms, {});
    if (perms[therapistId] && perms[therapistId][toolId]) {
      perms[therapistId][toolId].enabled = false;
      writeJSON(KEYS.perms, perms);
      const tool = getToolById(toolId);
      addAudit(actor || 'Admin', 'Permission Revoked', `${therapistId} → ${tool ? tool.shortName : toolId}`);
    }
  }

  function getRequests() {
    return readJSON(KEYS.requests, []);
  }

  function submitRequest({ therapistId, therapistName, toolId, durationType, months, reason }) {
    const tool = getToolById(toolId);
    if (!tool) return null;
    const reqs = getRequests();
    const rec = {
      id: 'PREQ-' + Math.floor(1000 + Math.random() * 8999),
      therapistId,
      therapistName,
      toolId,
      toolName: tool.name,
      durationType,
      months: durationType === 'multi_month' ? Math.max(2, parseInt(months, 10) || 2) : 0,
      reason: (reason || '').trim(),
      status: 'pending',
      createdAt: new Date().toISOString()
    };
    reqs.unshift(rec);
    writeJSON(KEYS.requests, reqs);
    addAudit(therapistName || therapistId, 'Access Requested', `${tool.shortName} for ${getDurationLabel(durationType, rec.months)}`);
    return rec;
  }

  function reviewRequest(requestId, action, overrideOpts, actor) {
    const reqs = getRequests();
    const idx = reqs.findIndex(r => r.id === requestId);
    if (idx === -1) return null;
    const r = reqs[idx];
    r.status = action === 'approve' ? 'approved' : 'rejected';
    r.reviewedAt = new Date().toISOString();
    r.reviewedBy = actor || 'Admin';
    r.adminNote = (overrideOpts && overrideOpts.adminNote) || '';

    if (action === 'approve') {
      const dur = (overrideOpts && overrideOpts.durationType) || r.durationType;
      const mos = (overrideOpts && overrideOpts.months !== undefined) ? overrideOpts.months : r.months;
      r.approvedDuration = getDurationLabel(dur, mos);
      grantPermission(r.therapistId, r.toolId, {
        durationType: dur,
        months: mos,
        enabled: true,
        resetUses: true,
        note: r.adminNote
      }, actor || 'Admin');
    } else {
      addAudit(actor || 'Admin', 'Request Rejected', `${r.therapistName} → ${r.toolName} (${r.id})`);
    }

    writeJSON(KEYS.requests, reqs);
    return r;
  }

  function getAssignments() {
    return readJSON(KEYS.assignments, []);
  }

  function getClientAssignments(clientUser) {
    const user = clientUser || getActiveUser();
    const myName = (user.name || '').trim().toLowerCase();
    const myId = (user.userId || '').trim().toLowerCase();
    return getAssignments().filter(a => {
      if (!a || a.status === 'revoked') return false;
      const matchName = myName && (a.clientName || '').trim().toLowerCase() === myName;
      const matchId = myId && (a.clientId || '').trim().toLowerCase() === myId;
      // Fallback for default demo client login
      const demoAnu = (!matchName && !matchId && (myName === 'client' || myName === 'anu' || myId === '9876543210') && (a.clientName || '').toLowerCase() === 'anu');
      return matchName || matchId || demoAnu;
    });
  }

  function canClientAccessTool(toolId, clientUser) {
    const matching = getClientAssignments(clientUser).filter(a => a.toolId === toolId);
    const active = matching.find(a => a.status === 'assigned');
    if (active) return { allowed: true, assignment: active, completed: false };
    const done = matching.find(a => a.status === 'completed');
    if (done) return { allowed: false, assignment: done, completed: true };
    return { allowed: false, assignment: null, completed: false };
  }

  function assignToolToClient({ toolId, clientName, clientId, therapistId, therapistName, dueDate, dueTime, timeToComplete, note }) {
    const access = evaluateTherapistAccess(toolId, therapistId);
    if (!access.allowed) return { ok: false, error: access.detail };
    const tool = getToolById(toolId);
    if (!tool) return { ok: false, error: 'Unknown tool' };

    const finalDueDate = dueDate || new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10);
    const finalDueTime = (dueTime || '23:59').trim();
    const finalEstTime = (timeToComplete || tool.duration || '20 min').trim();

    const rec = {
      id: 'PASSN-' + Math.floor(1000 + Math.random() * 8999),
      toolId,
      toolName: tool.name,
      clientName: clientName.trim(),
      clientId: clientId || '',
      therapistId,
      therapistName,
      assignedAt: new Date().toISOString().slice(0, 10),
      dueDate: finalDueDate,
      dueTime: finalDueTime,
      timeToComplete: finalEstTime,
      status: 'assigned',
      note: (note || '').trim()
    };
    const list = getAssignments();
    list.unshift(rec);
    writeJSON(KEYS.assignments, list);

    // Also add into healingMindDailyTasks_v2 so client sees it in Daily Task Center
    try {
      const tasks = readJSON(KEYS.tasks, []);
      if (Array.isArray(tasks)) {
        tasks.unshift({
          id: 'psych-' + rec.id,
          title: `Psychometric Assessment: ${tool.shortName}`,
          description: `${rec.note ? rec.note + ' • ' : ''}Time to complete: ${finalEstTime}. Complete by ${finalDueDate} ${finalDueTime}.`,
          period: 'Afternoon',
          dueDate: finalDueDate,
          dueTime: finalDueTime,
          timeToComplete: finalEstTime,
          recommendedLabel: `Est. ${finalEstTime}`,
          recurring: false,
          icon: tool.icon || 'psychology',
          assignedBy: therapistName,
          clientName: rec.clientName,
          completionType: 'psychometric',
          toolId: tool.id,
          href: tool.href || '../psychometric_assessments/code.html',
          status: 'pending'
        });
        writeJSON(KEYS.tasks, tasks);
      }
    } catch (e) {}

    // Consume 1 use if grant has a finite usesAllowed (e.g., One-Time Usage)
    const cfg = getToolConfig(toolId);
    if (cfg.mode !== 'enabled_all') {
      const perms = readJSON(KEYS.perms, {});
      if (perms[therapistId] && perms[therapistId][toolId]) {
        const g = perms[therapistId][toolId];
        if (g.usesAllowed !== null && g.usesAllowed !== undefined) {
          g.usesUsed = (g.usesUsed || 0) + 1;
          writeJSON(KEYS.perms, perms);
        }
      }
    }

    addAudit(therapistName || therapistId, 'Assigned to Client', `${tool.shortName} → ${rec.clientName} (Due ${rec.dueDate} ${rec.dueTime}, Est. ${finalEstTime})`);
    return { ok: true, assignment: rec };
  }

  function updateAssignmentStatus(assignmentId, status, actor) {
    const list = getAssignments();
    const a = list.find(x => x.id === assignmentId);
    if (!a) return false;
    a.status = status;
    a.updatedAt = new Date().toISOString();
    writeJSON(KEYS.assignments, list);
    addAudit(actor || 'System', 'Assignment Status', `${a.toolName} (${a.clientName}) → ${status}`);
    return true;
  }

  function markClientToolCompleted(toolId) {
    const user = getActiveUser();
    if (user.role !== 'client') return false;
    const access = canClientAccessTool(toolId, user);
    if (!access.allowed || !access.assignment) return false;
    updateAssignmentStatus(access.assignment.id, 'completed', user.name);
    try {
      const tasks = readJSON(KEYS.tasks, []);
      if (Array.isArray(tasks)) {
        const t = tasks.find(x => x.id === 'psych-' + access.assignment.id || (x.toolId === toolId && (x.clientName || '').toLowerCase() === (user.name || '').toLowerCase()));
        if (t) {
          t.status = 'completed';
          t.completedAt = new Date().toISOString();
          writeJSON(KEYS.tasks, tasks);
        }
      }
    } catch (e) {}
    return true;
  }

  function guardQuestionnairePage(toolId) {
    const run = () => {
      const tool = getToolById(toolId);
      const user = getActiveUser();

      if (user.role === 'admin') {
        const banner = document.createElement('div');
        banner.className = 'bg-blue-900 text-white text-xs font-semibold px-4 py-2 text-center sticky top-0 z-50 flex flex-wrap items-center justify-center gap-3';
        banner.innerHTML = `<span>Admin Preview Mode &bull; ${escapeHtml(tool ? tool.shortName : toolId)}</span><a href="../admin_psychometric_permissions/code.html" class="underline font-bold text-blue-200 hover:text-white">Edit Permissions</a>`;
        document.body.prepend(banner);
        return;
      }

      if (user.role === 'therapist') {
        const check = evaluateTherapistAccess(toolId, user.userId);
        if (check.allowed) {
          const banner = document.createElement('div');
          banner.className = 'bg-emerald-800 text-white text-xs font-semibold px-4 py-2 text-center flex flex-wrap items-center justify-center gap-2';
          banner.innerHTML = `<span>Therapist Access Active: <strong>${escapeHtml(check.detail)}</strong></span><a href="../psychometric_assessments/code.html" class="underline text-emerald-200">Manage / Assign</a>`;
          document.body.prepend(banner);
          return;
        }
        renderBlockOverlay(
          'lock',
          'Tool Available on Request',
          `${tool ? tool.name : 'This psychometric tool'} requires active Admin permission for your account.`,
          check.label + ' — ' + check.detail,
          '../psychometric_assessments/code.html',
          'Request Access from Admin',
          '../therapist_dashboard_home/code.html',
          'Back to Therapist Portal'
        );
        return;
      }

      // CLIENT ROLE: Strict assigned-as-task check
      const cCheck = canClientAccessTool(toolId, user);
      if (cCheck.allowed) {
        const banner = document.createElement('div');
        banner.className = 'bg-primary text-white text-xs font-semibold px-4 py-2 text-center flex flex-wrap items-center justify-center gap-2';
        banner.innerHTML = `<span>Assigned Task by <strong>${escapeHtml(cCheck.assignment.therapistName || 'Your Therapist')}</strong> &bull; Due: ${escapeHtml(cCheck.assignment.dueDate || '—')}${cCheck.assignment.dueTime ? ' at ' + escapeHtml(cCheck.assignment.dueTime) : ''}${cCheck.assignment.timeToComplete ? ' &bull; Time to complete: ' + escapeHtml(cCheck.assignment.timeToComplete) : ''}</span>`;
        document.body.prepend(banner);
        return;
      }

      const msg = cCheck.completed
        ? `You have already completed ${tool ? tool.shortName : 'this assessment'}. Please wait for your therapist if another submission is needed.`
        : `${tool ? tool.name : 'This questionnaire'} is restricted. Clients can only view or take psychometric tools when assigned as a task by their therapist.`;
      renderBlockOverlay(
        cCheck.completed ? 'task_alt' : 'assignment_late',
        cCheck.completed ? 'Assessment Already Completed' : 'Not Assigned as a Task',
        msg,
        cCheck.completed ? 'Task Completed' : 'Client Access Restricted',
        '../daily_tasks_progress/code.html',
        'Go to My Daily Tasks',
        '../client_dashboard/code.html',
        'Back to Client Dashboard'
      );
    };

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
    else run();
  }

  function renderBlockOverlay(icon, title, message, pillText, primaryHref, primaryLabel, secHref, secLabel) {
    const main = document.querySelector('main');
    if (main) main.style.display = 'none';
    const box = document.createElement('div');
    box.id = 'hmPsychAccessBlocked';
    box.className = 'min-h-[75vh] flex items-center justify-center p-6';
    box.innerHTML = `
      <div class="max-w-lg w-full bg-white rounded-2xl border-2 border-slate-200 shadow-xl p-8 text-center space-y-4">
        <div class="w-16 h-16 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center mx-auto">
          <span class="material-symbols-outlined text-4xl">${escapeHtml(icon)}</span>
        </div>
        <span class="inline-block px-3 py-1 rounded-full text-[11px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-300">${escapeHtml(pillText)}</span>
        <h2 class="text-2xl font-bold text-slate-900">${escapeHtml(title)}</h2>
        <p class="text-sm text-slate-600 leading-relaxed">${escapeHtml(message)}</p>
        <div class="flex flex-col sm:flex-row gap-2.5 justify-center pt-2">
          <a href="${escapeHtml(primaryHref)}" class="h-11 px-5 rounded-xl bg-[#003d7e] hover:bg-[#0d54a5] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5">${escapeHtml(primaryLabel)}</a>
          <a href="${escapeHtml(secHref)}" class="h-11 px-5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold inline-flex items-center justify-center gap-1.5">${escapeHtml(secLabel)}</a>
        </div>
      </div>
    `;
    const header = document.querySelector('header');
    if (header && header.parentNode) header.parentNode.insertBefore(box, header.nextSibling);
    else document.body.prepend(box);
  }

  window.HealingMindPsych = {
    KEYS,
    TOOLS,
    DURATION_LABELS,
    escapeHtml,
    getDurationLabel,
    getActiveUser,
    getToolById,
    getToolConfig,
    setToolConfigMode,
    getTherapistsList,
    getClientsList,
    getPermissionRecord,
    evaluateTherapistAccess,
    grantPermission,
    revokePermission,
    getRequests,
    submitRequest,
    reviewRequest,
    getAssignments,
    getClientAssignments,
    canClientAccessTool,
    assignToolToClient,
    updateAssignmentStatus,
    markClientToolCompleted,
    guardQuestionnairePage,
    getAuditLog: () => readJSON(KEYS.audit, [])
  };
})();
