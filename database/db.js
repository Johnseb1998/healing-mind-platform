/* Healing Mind Platform — SQLite Database Engine (Node.js built-in node:sqlite)
 * Creates database/healing_mind.db, applies schema.sql, seeds realistic data idempotently,
 * hashes passwords with salted scrypt, and exposes clean CRUD/stats/export helpers.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');

const DB_DIR = __dirname;
const DB_PATH = path.join(DB_DIR, 'healing_mind.db');
const SCHEMA_PATH = path.join(DB_DIR, 'schema.sql');
const UPLOADS_DIR = path.join(DB_DIR, 'uploads');

if (!fs.existsSync(UPLOADS_DIR)) fs.mkdirSync(UPLOADS_DIR, { recursive: true });

function hashPassword(plain) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(String(plain), salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(plain, storedHash) {
  if (!storedHash || !storedHash.includes(':')) return false;
  const [salt, expectedHex] = storedHash.split(':');
  const actual = crypto.scryptSync(String(plain), salt, 64);
  const expected = Buffer.from(expectedHex, 'hex');
  if (actual.length !== expected.length) return false;
  return crypto.timingSafeEqual(actual, expected);
}

const ALLOWED_TABLES = [
  'users', 'client_profiles', 'emergency_contacts', 'therapist_profiles',
  'therapist_settings', 'therapist_leaves', 'profile_change_requests',
  'admin_messages', 'session_slots', 'appointments', 'availability_status',
  'video_rooms', 'session_recordings', 'files_vault', 'daily_tasks',
  'therapist_self_todos', 'daily_reports', 'clinical_records',
  'psychometric_tools', 'psychometric_permissions', 'psychometric_requests',
  'psychometric_assignments', 'psychometric_results', 'session_ratings',
  'sleep_logs', 'reminders', 'notifications', 'notification_preferences',
  'kv_sync_store', 'audit_log'
];

const db = new DatabaseSync(DB_PATH);
db.exec('PRAGMA foreign_keys = ON;');
db.exec('PRAGMA journal_mode = WAL;');

function initSchema() {
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  db.exec(schema);
}

function logAudit(actor, action, entity, entityId, detail) {
  db.prepare(`
    INSERT INTO audit_log (actor, action, entity, entity_id, detail)
    VALUES (?, ?, ?, ?, ?)
  `).run(actor || 'System', action, entity || null, entityId || null, detail || null);
}

function seedDatabase() {
  const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
  if (userCount === 0) {
    const insUser = db.prepare(`
      INSERT INTO users (id, name, email, phone, role, password_hash, dob, gender, status, registration_date)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    // Admin & Therapists (demo passwords hashed securely via salted scrypt)
    insUser.run('admin', 'Clinic Administrator', 'admin@healingmind.local', '+91 484-220-1122', 'admin', hashPassword('admin123'), '1985-04-12', 'Other', 'active', '2024-01-01');
    insUser.run('john123', 'Dr. John Sebastian', 'john@healingmind.local', '+91 98470 11223', 'therapist', hashPassword('therapist123'), '1987-07-19', 'Male', 'active', '2024-02-15');
    insUser.run('goodwin', 'Dr. Goodwin', 'goodwin@healingmind.local', '+91 98470 22334', 'therapist', hashPassword('therapist123'), '1983-11-02', 'Male', 'active', '2024-03-01');
    insUser.run('sara', 'Dr. Sara', 'sara@healingmind.local', '+91 98470 33445', 'therapist', hashPassword('therapist123'), '1990-02-24', 'Female', 'active', '2024-05-01');
    insUser.run('sneha', 'Dr. Sneha', 'sneha@healingmind.local', '+91 98470 44556', 'therapist', hashPassword('therapist123'), '1989-09-14', 'Female', 'active', '2023-08-10');

    // Clients
    insUser.run('9876543210', 'Anu', 'anu@example.com', '9876543210', 'client', hashPassword('client123'), '2000-05-10', 'Female', 'active', '2026-08-10');
    insUser.run('9895022311', 'Sarah J.', 'sarah.j@example.com', '+91 98950 22311', 'client', hashPassword('client123'), '1997-03-14', 'Female', 'active', '2025-11-04');
    insUser.run('9847044312', 'Michael R.', 'michael.r@example.com', '+91 98470 44312', 'client', hashPassword('client123'), '1995-08-22', 'Male', 'active', '2026-12-19');
    insUser.run('9745088771', 'Mark D.', 'mark.d@example.com', '+91 97450 88771', 'client', hashPassword('client123'), '1992-01-30', 'Male', 'active', '2026-04-18');
    insUser.run('9895266109', 'Olivia M.', 'olivia.m@example.com', '+91 98952 66109', 'client', hashPassword('client123'), '1999-10-08', 'Female', 'active', '2024-05-11');
    insUser.run('9447055321', 'David L.', 'david.l@example.com', '+91 94470 55321', 'client', hashPassword('client123'), '1984-06-18', 'Male', 'inactive', '2022-09-02');

    // Client Profiles
    const insCp = db.prepare(`
      INSERT INTO client_profiles (user_id, client_code, assigned_therapist_id, alt_phone, city, district, state, country, nearest_police_station, police_gps, first_session_date, last_session_date, total_sessions, retention_until)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insCp.run('9876543210', 'PT-1001', 'john123', '+91 94471 00221', 'Kochi', 'Ernakulam', 'Kerala', 'India', 'Thrikkakara Police Station', '10.0159, 76.3419', '2026-08-10', '2026-12-24', 9, '2031-08-10');
    insCp.run('9895022311', 'PT-1002', 'john123', '', 'Kochi', 'Ernakulam', 'Kerala', 'India', 'Ernakulam South PS', '9.9675, 76.2907', '2025-11-04', '2026-12-26', 14, '2030-11-04');
    insCp.run('9847044312', 'PT-1004', 'john123', '', 'Edappally', 'Ernakulam', 'Kerala', 'India', 'Elamakkara PS', '10.0185, 76.2981', '2026-12-19', '2026-12-27', 2, '2031-12-19');
    insCp.run('9745088771', 'PT-1003', 'goodwin', '', 'Kakkanad', 'Ernakulam', 'Kerala', 'India', 'Infopark Police Station', '10.0102, 76.3601', '2026-04-18', '2026-12-22', 11, '2031-04-18');
    insCp.run('9895266109', 'PT-1007', 'sara', '', 'Thiruvananthapuram', 'Thiruvananthapuram', 'Kerala', 'India', 'Museum Police Station', '8.5089, 76.9554', '2024-05-11', '2026-12-23', 26, '2029-05-11');
    insCp.run('9447055321', 'PT-1009', 'sneha', '', 'Kozhikode', 'Kozhikode', 'Kerala', 'India', 'Vellayil PS', '11.2683, 75.7704', '2022-09-02', '2025-11-18', 19, '2027-09-02');

    // Emergency Contacts (minimum 2 for Anu)
    const insEc = db.prepare('INSERT INTO emergency_contacts (client_user_id, contact_name, relation, phone, priority) VALUES (?, ?, ?, ?, ?)');
    insEc.run('9876543210', 'Sita Devi', 'Mother', '+91 98471 33445', 1);
    insEc.run('9876543210', 'Arun K.', 'Brother', '+91 98471 33446', 2);
    insEc.run('9895022311', 'Thomas J.', 'Father', '+91 94460 12345', 1);

    // Therapist Profiles & Settings
    const insTp = db.prepare('INSERT INTO therapist_profiles (user_id, rci_number, education, experience, therapy_skills_json, is_locked) VALUES (?, ?, ?, ?, ?, ?)');
    insTp.run('john123', 'RCI-A54892', 'M.Phil Clinical Psychology', '7 years', JSON.stringify(['CBT', 'REBT', 'Anxiety', 'Sleep Hygiene']), 1);
    insTp.run('goodwin', 'RCI-A41205', 'Ph.D Counseling Psychology', '10 years', JSON.stringify(['DBT', 'Burnout', 'Depression']), 1);
    insTp.run('sara', 'RCI-A60119', 'M.Sc Clinical Psychology', '5 years', JSON.stringify(['ERP', 'OCD', 'Couple Therapy']), 1);
    insTp.run('sneha', 'RCI-A39811', 'M.Phil Clinical Psychology', '8 years', JSON.stringify(['Depression', 'Grief', 'Trauma']), 1);

    const insTs = db.prepare('INSERT INTO therapist_settings (therapist_id, slots_per_day, annual_leave_quota) VALUES (?, ?, ?)');
    ['john123', 'goodwin', 'sara', 'sneha'].forEach(tid => insTs.run(tid, 5, 24));

    // Mutual Availability
    const insAv = db.prepare('INSERT INTO availability_status (user_id, role, status, note) VALUES (?, ?, ?, ?)');
    insAv.run('john123', 'therapist', 'free', 'Ready for sessions');
    insAv.run('9876543210', 'client', 'free', 'Available on app');
    insAv.run('9895022311', 'client', 'free', 'Ready for check-in');
    insAv.run('9847044312', 'client', 'offline', 'Offline right now');

    // Clinical Records
    const insCr = db.prepare('INSERT INTO clinical_records (id, client_code, client_user_id, therapist_id, diagnosis, chief_complaint, case_history, mse_json, retention_until) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)');
    insCr.run('CR-1001', 'PT-1001', '9876543210', 'john123', 'Generalized Anxiety & Sleep Disturbance', 'Persistent work stress and racing thoughts at bedtime.', 'Initiated JPMR daily morning audio, sleep hygiene log, and CBT thought records.', JSON.stringify({ appearance: 'Well-groomed', speech: 'Normal', mood: 'Mildly anxious', thought: 'Logical', perception: 'Intact', cognition: 'Oriented x3', insight: 'Good', risk: 'Low risk' }), '2031-08-10');
    insCr.run('CR-1002', 'PT-1002', '9895022311', 'john123', 'Panic Disorder (Improving)', 'Episodic palpitations and fear of crowded commutes.', 'CBT + graded exposure over 13 months with strong reduction in panic frequency.', JSON.stringify({ appearance: 'Neat', speech: 'Fluent', mood: 'Calm', thought: 'Goal-directed', perception: 'Intact', cognition: 'Oriented x3', insight: 'Excellent', risk: 'Low risk' }), '2030-11-04');

    // Default JPMR task
    db.prepare(`
      INSERT INTO daily_tasks (id, client_id, client_name, therapist_id, assigned_by, title, description, period, completion_type, media_type, required_seconds, is_default_jpmr, recurring, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('default-jpmr', '9876543210', 'Anu', 'john123', 'Default Daily Morning Plan', "JPMR (Jacobson's Progressive Muscle Relaxation)", 'Uninterrupted 15-minute daily morning relaxation audio.', 'Morning', 'media', 'audio', 900, 1, 1, 'pending');

    // Sample Rating
    db.prepare(`
      INSERT INTO session_ratings (id, client_name, therapist_name, overall_score, problem_addressed, listened_well, communication, video_experience, satisfaction, average_score, recommend, feedback)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run('RAT-1001', 'Anu', 'Dr. John Sebastian', 5, 5, 5, 5, 4, 5, 4.83, 1, 'Very supportive and clear CBT guidance.');

    // Sample Self Todos
    db.prepare('INSERT INTO therapist_self_todos (id, therapist_id, title, note, frequency, priority, done) VALUES (?, ?, ?, ?, ?, ?, ?)')
      .run('self-1', 'john123', 'Check daily assignments given to clients', 'Verify JPMR and homework uploads', 'Daily', 'High', 0);

    logAudit('System', 'DATABASE_INITIALIZED', 'users', null, 'Created Healing Mind SQLite database and seeded baseline records.');
  }

  // Always ensure all 12 directory therapists exist (idempotent INSERT OR IGNORE for upgraded DBs)
  const extraTherapistDefaultPw = process.env.DEMO_SEED_PASSWORD || 'therapist123';
  const extraTherapists = [
    ['anu_th', 'Dr. Anu', 'dr.anu@healingmind.local', '+91 98470 44004', '1993-04-11', 'Female', extraTherapistDefaultPw, 'RCI-A65004', 'M.Sc Counseling Psychology', '3 years', ['Addiction', 'OCD', 'Phobias', 'Panic Attacks']],
    ['arun', 'Dr. Arun', 'arun@healingmind.local', '+91 98470 44006', '1989-01-18', 'Male', extraTherapistDefaultPw, 'RCI-A65006', 'M.Sc Clinical Psychology', '6 years', ['Identity', 'Trauma', 'Anxiety']],
    ['abhi', 'Dr. Abhi', 'abhi@healingmind.local', '+91 98470 44007', '1990-06-22', 'Male', extraTherapistDefaultPw, 'RCI-A65007', 'M.Sc Applied Psychology', '5 years', ['Behavioral Therapy', 'Stress Management']],
    ['akhil', 'Dr. Akhil', 'akhil@healingmind.local', '+91 98470 44008', '1988-08-05', 'Male', extraTherapistDefaultPw, 'RCI-A65008', 'M.Sc Sports Psychology', '7 years', ['Sports Psychology', 'Performance']],
    ['alan', 'Dr. Alan', 'alan@healingmind.local', '+91 98470 44009', '1986-12-10', 'Male', extraTherapistDefaultPw, 'RCI-A65009', 'M.Phil Clinical Psychology', '9 years', ['Adolescent Therapy', 'Family Therapy']],
    ['paru', 'Dr. Paru', 'paru@healingmind.local', '+91 98470 44010', '1991-03-17', 'Female', extraTherapistDefaultPw, 'RCI-A65010', 'M.Sc Clinical Psychology', '6 years', ["Women's Mental Health", 'Anxiety']],
    ['reshma', 'Dr. Reshma', 'reshma@healingmind.local', '+91 98470 44011', '1984-05-29', 'Female', extraTherapistDefaultPw, 'RCI-A65011', 'M.Phil Clinical Psychology', '11 years', ['Geriatric Care', 'Chronic Illness']],
    ['akash', 'Dr. Akash', 'akash@healingmind.local', '+91 98470 44012', '1992-10-03', 'Male', extraTherapistDefaultPw, 'RCI-A65012', 'M.Sc Child Psychology', '5 years', ['Child Psychology', 'Neurodiversity', 'ADHD', 'Autism']]
  ];
  const insExU = db.prepare(`INSERT OR IGNORE INTO users (id, name, email, phone, role, password_hash, dob, gender, status) VALUES (?, ?, ?, ?, 'therapist', ?, ?, ?, 'active')`);
  const insExTp = db.prepare(`INSERT OR IGNORE INTO therapist_profiles (user_id, rci_number, education, experience, therapy_skills_json, is_locked) VALUES (?, ?, ?, ?, ?, 1)`);
  const insExTs = db.prepare(`INSERT OR IGNORE INTO therapist_settings (therapist_id, slots_per_day, annual_leave_quota) VALUES (?, 5, 24)`);
  const insExAv = db.prepare(`INSERT OR IGNORE INTO availability_status (user_id, role, status, note) VALUES (?, 'therapist', 'free', 'Ready')`);
  for (const [id, name, email, phone, dob, gender, pw, rci, edu, exp, skills] of extraTherapists) {
    insExU.run(id, name, email, phone, hashPassword(pw), dob, gender);
    insExTp.run(id, rci, edu, exp, JSON.stringify(skills));
    insExTs.run(id);
    insExAv.run(id);
  }

  // Always ensure all canonical psychometric tools exist (idempotent INSERT OR IGNORE)
  const toolCountBefore = db.prepare('SELECT COUNT(*) AS cnt FROM psychometric_tools').get().cnt;
  const tools = [
    ['phq9', 'PHQ-9 (Mood / Depression)', 'PHQ-9', 'Clinical & Mood', '9 items', '5–10 min', 'Depression screening scale.', '../psychometric_assessments_phq9/code.html', 1],
    ['epq_r', 'Eysenck Personality Questionnaire-Revised (EPQ-R)', 'EPQ-R', 'Personality', '100 items', '20–30 min', 'Extraversion, Neuroticism, Psychoticism, Lie scales.', '../psychometric_assessments_epq_r/code.html', 1],
    ['locus_of_control', 'Locus of Control (IPC)', 'LOC (IPC)', 'Personality', '24 items', '10 min', "Levenson's IPC scale.", '../psychometric_assessments_locus_of_control/code.html', 1],
    ['raven_spm', "Raven's Standard Progressive Matrices (SPM)", "Raven's SPM", 'Cognitive (IQ)', '60 items', '45 min', 'Non-verbal abstract reasoning.', '../psychometric_assessments_raven_spm/code.html', 1],
    ['youth_problem_inventory', 'Youth Problem Inventory (YPI-V)', 'YPI-V', 'Clinical & Mood', '80 items', '15–20 min', 'Youth problem screening.', '../psychometric_assessments_youth_problem_inventory/code.html', 1],
    ['aics', 'Adjustment Inventory for College Students (AICS)', 'AICS', 'Clinical & Mood', '102 items', '15–20 min', 'Five-area student adjustment scale.', '../psychometric_assessments_aics/code.html', 1],
    ['dst', 'Developmental Screening Test (DST)', 'DST', 'Developmental', '88 items', '15–20 min', 'Developmental milestones (3M–15Y) and DQ calculator.', '../psychometric_assessments_dst/code.html', 1],
    ['vanderbilt_teacher', 'Vanderbilt ADHD Teacher Rating Scale', 'Vanderbilt-T', 'Child & Adolescent', '35 + 8 items', '10–15 min', 'Teacher ADHD, ODD/CD, Anxiety/Depression, and performance scale.', '../psychometric_assessments_vanderbilt_teacher/code.html', 1],
    ['vanderbilt_parent', 'Vanderbilt ADHD Parent Rating Scale', 'Vanderbilt-P', 'Child & Adolescent', '47 + 8 items', '10–15 min', 'Parent past-6-month ADHD, ODD, CD, Anxiety/Depression, and performance scale.', '../psychometric_assessments_vanderbilt_parent/code.html', 1],
    ['cars2', 'CARS2 Licensed Score-Entry Sheet', 'CARS2', 'Developmental', '15 domains', 'Clinician entry', 'Copyright-safe WPS-licensed numeric score-entry sheet (1–4, step 0.5).', '../psychometric_assessments_cars2/code.html', 1],
    ['gad7', 'Anxiety Scale (GAD-7)', 'GAD-7', 'Clinical & Mood', '7 items', '5 min', 'Generalized anxiety screening.', '', 0],
    ['big5', 'Big Five Inventory (BFI)', 'Big 5', 'Personality', '44 items', '10–15 min', 'Five-Factor personality inventory.', '', 0],
    ['16pf', '16PF Questionnaire', '16PF', 'Personality', '185 items', '35–50 min', '16 Personality Factors.', '', 0],
    ['neo_pi_r', 'NEO PI-R', 'NEO PI-R', 'Personality', '240 items', '40–60 min', 'Revised Five-Factor inventory.', '', 0],
    ['wais', 'IQ Assessment (WAIS)', 'WAIS', 'Cognitive (IQ)', 'Varies', '60–90 min', 'Adult intelligence scale.', '', 0],
    ['pss', 'Perceived Stress Scale (PSS)', 'PSS', 'Clinical & Mood', '10 items', '10 min', 'Perceived stress measurement.', '', 0]
  ];
  const insTool = db.prepare(`
    INSERT OR IGNORE INTO psychometric_tools (id, name, short_name, category, items_label, est_duration, description, page_href, is_interactive, global_mode)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'available_on_request')
  `);
  tools.forEach(t => insTool.run(...t));

  if (toolCountBefore === 0) {
    // Seed Dr. John's grants, 1 pending multi-month request, and Anu's assigned EPQ-R
    const now = new Date();
    const exp30 = new Date(now.getTime() + 30 * 86400000).toISOString();
    const insPerm = db.prepare(`
      INSERT OR IGNORE INTO psychometric_permissions (therapist_id, tool_id, enabled, duration_type, months, uses_allowed, uses_used, expires_at, granted_by)
      VALUES (?, ?, 1, ?, ?, ?, ?, ?, 'Admin')
    `);
    insPerm.run('john123', 'epq_r', '1_month', 1, null, 1, exp30);
    insPerm.run('john123', 'phq9', 'one_time', 0, 1, 0, null);

    db.prepare(`
      INSERT OR IGNORE INTO psychometric_requests (id, therapist_id, tool_id, duration_type, months, reason, status)
      VALUES (?, ?, ?, ?, ?, ?, 'pending')
    `).run('PREQ-1001', 'john123', 'locus_of_control', 'multi_month', 3, 'Quarterly CBT cohort evaluating locus of control shifts.');

    const due = new Date(now.getTime() + 7 * 86400000).toISOString().slice(0, 10);
    db.prepare(`
      INSERT OR IGNORE INTO psychometric_assignments (id, tool_id, client_id, client_name, therapist_id, due_date, due_time, time_to_complete, note, status)
      VALUES (?, ?, ?, ?, ?, ?, '20:00', '25 min', ?, 'assigned')
    `).run('PASSN-1001', 'epq_r', '9876543210', 'Anu', 'john123', due, 'Complete honestly before next follow-up session.');
  }
}

function getTableStats() {
  const tables = {};
  let totalRows = 0;
  for (const t of ALLOWED_TABLES) {
    const cnt = db.prepare(`SELECT COUNT(*) AS cnt FROM ${t}`).get().cnt;
    tables[t] = cnt;
    totalRows += cnt;
  }
  const sizeBytes = fs.existsSync(DB_PATH) ? fs.statSync(DB_PATH).size : 0;
  return {
    dbPath: DB_PATH,
    engine: 'SQLite (node:sqlite WAL)',
    sizeBytes,
    tableCount: ALLOWED_TABLES.length,
    totalRows,
    tables
  };
}

function exportSnapshot() {
  const snapshot = { exportedAt: new Date().toISOString(), engine: 'SQLite', data: {} };
  for (const t of ALLOWED_TABLES) {
    if (t === 'users') {
      snapshot.data[t] = db.prepare('SELECT id, name, email, phone, role, dob, gender, sex, pronouns, status, registration_date, created_at FROM users').all();
    } else {
      snapshot.data[t] = db.prepare(`SELECT * FROM ${t}`).all();
    }
  }
  return snapshot;
}

initSchema();
seedDatabase();

if (require.main === module) {
  console.log(JSON.stringify(getTableStats(), null, 2));
}

module.exports = {
  db,
  DB_PATH,
  UPLOADS_DIR,
  ALLOWED_TABLES,
  hashPassword,
  verifyPassword,
  logAudit,
  getTableStats,
  exportSnapshot
};
