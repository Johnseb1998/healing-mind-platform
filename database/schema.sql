-- Healing Mind Platform — Complete Relational Database Schema
-- Compatible with SQLite 3.35+ (node:sqlite / Python sqlite3)
-- Annotated for clean migration to PostgreSQL (replace INTEGER PRIMARY KEY AUTOINCREMENT -> BIGSERIAL PRIMARY KEY, DATETIME -> TIMESTAMPTZ)

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- ============================================================
-- 1. USERS, AUTHENTICATION & PROFILES
-- ============================================================

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE,
  phone TEXT,
  role TEXT NOT NULL CHECK (role IN ('client', 'therapist', 'admin')),
  password_hash TEXT NOT NULL,          -- salted scrypt hash ("salt:derivedKeyHex")
  dob TEXT,
  gender TEXT,
  sex TEXT,
  pronouns TEXT,
  status TEXT NOT NULL DEFAULT 'active',
  registration_date TEXT NOT NULL DEFAULT (date('now')),
  password_updated_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS client_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  client_code TEXT UNIQUE NOT NULL,     -- e.g. PT-1001
  assigned_therapist_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  alt_phone TEXT,
  house_name TEXT,
  street_name TEXT,
  city TEXT,
  post_office TEXT,
  pin_code TEXT,
  district TEXT,
  state TEXT,
  country TEXT DEFAULT 'India',
  nearest_police_station TEXT,
  police_gps TEXT,
  profile_photo_file_id TEXT,
  profile_photo_status TEXT DEFAULT 'pending' CHECK (profile_photo_status IN ('pending', 'approved', 'rejected')),
  first_session_date TEXT,
  last_session_date TEXT,
  total_sessions INTEGER NOT NULL DEFAULT 0,
  retention_until TEXT,                 -- registration_date + 5 years
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS emergency_contacts (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  client_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  contact_name TEXT NOT NULL,
  relation TEXT,
  phone TEXT NOT NULL,
  priority INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS therapist_profiles (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rci_number TEXT,
  address_json TEXT,                    -- 8-box structured address JSON
  emergency_contacts_json TEXT,
  police_station TEXT,
  police_gps TEXT,
  police_history_json TEXT,
  education TEXT,
  experience TEXT,
  certificates_json TEXT,
  therapy_skills_json TEXT,             -- CBT, REBT, Couple, Anxiety, etc.
  bio_250w TEXT,
  is_locked INTEGER NOT NULL DEFAULT 0, -- once submitted, locked until admin unlocks
  submitted_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS therapist_settings (
  therapist_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  theme_preset TEXT DEFAULT 'clinical-blue',
  primary_hex TEXT DEFAULT '#003d7e',
  accent_hex TEXT DEFAULT '#0d54a5',
  bg_hex TEXT DEFAULT '#fff7fb',
  weekly_off_days_json TEXT DEFAULT '[0]',
  clinic_start_time TEXT DEFAULT '09:00',
  clinic_end_time TEXT DEFAULT '18:00',
  slots_per_day INTEGER NOT NULL DEFAULT 5,
  annual_leave_quota INTEGER NOT NULL DEFAULT 24,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS therapist_leaves (
  id TEXT PRIMARY KEY,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  leave_date TEXT NOT NULL,
  end_date TEXT,
  leave_type TEXT NOT NULL DEFAULT 'Casual Leave',
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS profile_change_requests (
  id TEXT PRIMARY KEY,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  requested_fields TEXT NOT NULL,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  admin_note TEXT,
  reviewed_by TEXT REFERENCES users(id) ON DELETE SET NULL,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS admin_messages (
  id TEXT PRIMARY KEY,
  sender_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  sender_name TEXT NOT NULL,
  category TEXT NOT NULL,
  priority TEXT NOT NULL DEFAULT 'Normal',
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'Pending Admin Review',
  admin_reply TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 2. SCHEDULING, AVAILABILITY & DEDICATED VIDEO SESSIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS session_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  slot_date TEXT NOT NULL,              -- YYYY-MM-DD
  slot_time TEXT NOT NULL,              -- e.g. 10:00 AM
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_name TEXT,
  session_type TEXT DEFAULT 'Available for booking',
  slot_state TEXT NOT NULL DEFAULT 'empty' CHECK (slot_state IN ('empty', 'booked', 'new_booking', 'holiday', 'leave')),
  status_label TEXT NOT NULL DEFAULT 'Empty Slot',
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (therapist_id, slot_date, slot_time)
);

CREATE TABLE IF NOT EXISTS appointments (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_date TEXT NOT NULL,
  session_time TEXT NOT NULL,
  price REAL DEFAULT 0,
  payment_status TEXT DEFAULT 'paid',
  status TEXT NOT NULL DEFAULT 'upcoming' CHECK (status IN ('upcoming', 'completed', 'cancelled', 'no_show')),
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS availability_status (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  role TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'free' CHECK (status IN ('free', 'busy', 'away', 'offline')),
  note TEXT,
  active_room_id TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS video_rooms (
  room_id TEXT PRIMARY KEY,             -- HM-ROOM-XXXX
  passcode TEXT NOT NULL,               -- 6-digit single-session code
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  session_date TEXT NOT NULL,
  session_time TEXT NOT NULL,
  duration TEXT DEFAULT '50 min',
  session_type TEXT,
  meeting_mode TEXT DEFAULT 'scheduled',
  note TEXT,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open', 'in_progress', 'ended')),
  dedicated_app_only INTEGER NOT NULL DEFAULT 1,
  consent_confirmed INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  ended_at TEXT
);

CREATE TABLE IF NOT EXISTS session_recordings (
  id TEXT PRIMARY KEY,
  room_id TEXT REFERENCES video_rooms(room_id) ON DELETE SET NULL,
  client_code TEXT NOT NULL,
  client_name TEXT NOT NULL,
  therapist_name TEXT NOT NULL,
  file_id TEXT REFERENCES files_vault(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  session_date TEXT NOT NULL,
  duration TEXT,
  consent_visible_rec INTEGER NOT NULL DEFAULT 1,
  retention_until TEXT NOT NULL,        -- session_date + 5 years
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 3. FILES VAULT (BINARY BLOB METADATA)
-- ============================================================

CREATE TABLE IF NOT EXISTS files_vault (
  id TEXT PRIMARY KEY,
  file_name TEXT NOT NULL,
  mime_type TEXT NOT NULL,
  size_bytes INTEGER NOT NULL DEFAULT 0,
  category TEXT NOT NULL,               -- homework_submission, reference_file, audio_note, session_video, profile_photo
  client_name TEXT,
  uploaded_by TEXT,
  disk_path TEXT,                       -- relative path inside database/uploads/
  date_iso TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 4. DAILY TASKS, THERAPIST WORKFLOW, CLINICAL RECORDS & REPORTS
-- ============================================================

CREATE TABLE IF NOT EXISTS daily_tasks (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_name TEXT,
  therapist_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  assigned_by TEXT,
  title TEXT NOT NULL,
  description TEXT,
  period TEXT DEFAULT 'Morning',
  completion_type TEXT DEFAULT 'daily_check' CHECK (completion_type IN ('media', 'homework', 'daily_check', 'psychometric')),
  media_type TEXT DEFAULT 'none',
  required_seconds INTEGER DEFAULT 0,
  due_date TEXT,
  due_time TEXT,
  time_to_complete TEXT,
  notify_at TEXT,
  is_default_jpmr INTEGER NOT NULL DEFAULT 0,
  recurring INTEGER NOT NULL DEFAULT 0,
  tool_id TEXT,
  reference_file_id TEXT REFERENCES files_vault(id) ON DELETE SET NULL,
  audio_note_file_id TEXT REFERENCES files_vault(id) ON DELETE SET NULL,
  submission_file_id TEXT REFERENCES files_vault(id) ON DELETE SET NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'expired')),
  completed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS therapist_self_todos (
  id TEXT PRIMARY KEY,
  therapist_id TEXT REFERENCES users(id) ON DELETE CASCADE,
  title TEXT NOT NULL,
  note TEXT,
  frequency TEXT DEFAULT 'Daily',
  priority TEXT DEFAULT 'Normal',
  done INTEGER NOT NULL DEFAULT 0,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS daily_reports (
  id TEXT PRIMARY KEY,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  report_date TEXT NOT NULL,
  check_in_time TEXT,
  check_out_time TEXT,
  work_mode TEXT DEFAULT 'Online',
  new_cases INTEGER NOT NULL DEFAULT 0,
  follow_up_cases INTEGER NOT NULL DEFAULT 0,
  summary_text TEXT,                    -- enforced <= 500 words
  cases_json TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now')),
  updated_at TEXT NOT NULL DEFAULT (datetime('now')),
  UNIQUE (therapist_id, report_date)
);

CREATE TABLE IF NOT EXISTS clinical_records (
  id TEXT PRIMARY KEY,
  client_code TEXT NOT NULL,
  client_user_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  therapist_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  diagnosis TEXT,
  chief_complaint TEXT,
  case_history TEXT,
  mse_json TEXT,                        -- 8-domain Mental Status Examination
  session_history_json TEXT,
  retention_until TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 5. PSYCHOMETRIC TOOLS, PERMISSIONS, REQUESTS & ASSIGNMENTS
-- ============================================================

CREATE TABLE IF NOT EXISTS psychometric_tools (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  short_name TEXT NOT NULL,
  category TEXT NOT NULL,
  items_label TEXT,
  est_duration TEXT,
  description TEXT,
  page_href TEXT,
  is_interactive INTEGER NOT NULL DEFAULT 1,
  global_mode TEXT NOT NULL DEFAULT 'available_on_request'
    CHECK (global_mode IN ('available_on_request', 'enabled_all', 'disabled')),
  updated_by TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS psychometric_permissions (
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_id TEXT NOT NULL REFERENCES psychometric_tools(id) ON DELETE CASCADE,
  enabled INTEGER NOT NULL DEFAULT 1,
  duration_type TEXT NOT NULL CHECK (duration_type IN ('one_time', '1_week', '1_month', 'multi_month', '1_year', 'unlimited')),
  months INTEGER DEFAULT 0,
  uses_allowed INTEGER,                 -- NULL = unlimited within duration
  uses_used INTEGER NOT NULL DEFAULT 0,
  granted_at TEXT NOT NULL DEFAULT (datetime('now')),
  expires_at TEXT,                      -- NULL = no expiry (e.g. one_time / unlimited)
  granted_by TEXT,
  note TEXT,
  PRIMARY KEY (therapist_id, tool_id)
);

CREATE TABLE IF NOT EXISTS psychometric_requests (
  id TEXT PRIMARY KEY,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  tool_id TEXT NOT NULL REFERENCES psychometric_tools(id) ON DELETE CASCADE,
  duration_type TEXT NOT NULL,
  months INTEGER DEFAULT 0,
  reason TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  approved_duration TEXT,
  admin_note TEXT,
  reviewed_by TEXT,
  reviewed_at TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS psychometric_assignments (
  id TEXT PRIMARY KEY,
  tool_id TEXT NOT NULL REFERENCES psychometric_tools(id) ON DELETE CASCADE,
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  client_name TEXT NOT NULL,
  therapist_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  assigned_at TEXT NOT NULL DEFAULT (date('now')),
  due_date TEXT NOT NULL,
  due_time TEXT DEFAULT '20:00',
  time_to_complete TEXT DEFAULT '20 min',
  note TEXT,
  status TEXT NOT NULL DEFAULT 'assigned' CHECK (status IN ('assigned', 'completed', 'revoked')),
  completed_at TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS psychometric_results (
  id TEXT PRIMARY KEY,
  assignment_id TEXT REFERENCES psychometric_assignments(id) ON DELETE SET NULL,
  tool_id TEXT NOT NULL REFERENCES psychometric_tools(id) ON DELETE CASCADE,
  client_name TEXT NOT NULL,
  score_summary TEXT,
  scores_json TEXT,
  submitted_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 6. FEEDBACK, SLEEP LOGS, REMINDERS & NOTIFICATIONS
-- ============================================================

CREATE TABLE IF NOT EXISTS session_ratings (
  id TEXT PRIMARY KEY,
  client_name TEXT,
  therapist_name TEXT NOT NULL,
  overall_score INTEGER NOT NULL CHECK (overall_score BETWEEN 1 AND 5),
  problem_addressed INTEGER CHECK (problem_addressed BETWEEN 1 AND 5),
  listened_well INTEGER CHECK (listened_well BETWEEN 1 AND 5),
  communication INTEGER CHECK (communication BETWEEN 1 AND 5),
  video_experience INTEGER CHECK (video_experience BETWEEN 1 AND 5),
  satisfaction INTEGER CHECK (satisfaction BETWEEN 1 AND 5),
  average_score REAL,
  recommend INTEGER,
  anonymous INTEGER NOT NULL DEFAULT 0,
  feedback TEXT,
  suggestions TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sleep_logs (
  id TEXT PRIMARY KEY,
  client_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  log_date TEXT NOT NULL,
  bed_time TEXT,
  awake_time TEXT,
  duration_minutes INTEGER,
  notes TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS reminders (
  id TEXT PRIMARY KEY,
  owner_id TEXT NOT NULL,
  title TEXT NOT NULL,
  remind_time TEXT NOT NULL,
  repeat_rule TEXT DEFAULT 'daily',
  tone TEXT DEFAULT 'chime',
  snooze_minutes INTEGER DEFAULT 10,
  vibrate INTEGER NOT NULL DEFAULT 1,
  enabled INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notifications (
  id TEXT PRIMARY KEY,
  recipient_id TEXT,
  recipient_role TEXT,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  channel TEXT DEFAULT 'in_app',
  is_read INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS notification_preferences (
  user_id TEXT PRIMARY KEY,
  role TEXT NOT NULL,
  in_app INTEGER NOT NULL DEFAULT 1,
  whatsapp INTEGER NOT NULL DEFAULT 1,
  email INTEGER NOT NULL DEFAULT 1,
  whatsapp_number TEXT,
  email_address TEXT,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- ============================================================
-- 7. UNIVERSAL KEY-VALUE SYNC BRIDGE & AUDIT LOG
-- ============================================================

CREATE TABLE IF NOT EXISTS kv_sync_store (
  sync_key TEXT PRIMARY KEY,
  value_json TEXT NOT NULL,
  updated_at TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  actor TEXT NOT NULL,
  action TEXT NOT NULL,
  entity TEXT,
  entity_id TEXT,
  detail TEXT,
  created_at TEXT NOT NULL DEFAULT (datetime('now'))
);

-- Helpful Indexes for fast analytics & 5-year history queries
CREATE INDEX IF NOT EXISTS idx_slots_date ON session_slots(slot_date, therapist_id);
CREATE INDEX IF NOT EXISTS idx_tasks_client ON daily_tasks(client_name, status);
CREATE INDEX IF NOT EXISTS idx_psych_assign_client ON psychometric_assignments(client_name, status);
CREATE INDEX IF NOT EXISTS idx_psych_req_status ON psychometric_requests(status);
CREATE INDEX IF NOT EXISTS idx_recordings_client ON session_recordings(client_code, session_date);
CREATE INDEX IF NOT EXISTS idx_audit_created ON audit_log(created_at DESC);
