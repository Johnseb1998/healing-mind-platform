/* Healing Mind Platform — Zero-Dependency REST API + Static File Server
 * Uses Node.js built-in http, fs, path, crypto, and node:sqlite (database/db.js).
 * Run: node database/server.js   (serves app + API on http://localhost:8080)
 */
'use strict';

const http = require('node:http');
const https = require('node:https');
const os = require('node:os');
const fs = require('node:fs');
const path = require('node:path');
const crypto = require('node:crypto');
const {
  db,
  UPLOADS_DIR,
  ALLOWED_TABLES,
  hashPassword,
  verifyPassword,
  logAudit,
  getTableStats,
  exportSnapshot
} = require('./db');

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.HOST || '0.0.0.0';
const ROOT_DIR = path.resolve(__dirname, '..');

// In-memory WebRTC SDP / ICE / Live Chat Signaling Relay (zero extra dependencies)
const rtcRooms = new Map();
function getRtcRoom(roomId) {
  let rm = rtcRooms.get(roomId);
  if (!rm) {
    rm = { seq: 0, messages: [], updatedAt: Date.now() };
    rtcRooms.set(roomId, rm);
  }
  rm.updatedAt = Date.now();
  // Prune stale rooms older than 12 hours
  const cutoff = Date.now() - 12 * 3600 * 1000;
  for (const [k, v] of rtcRooms.entries()) {
    if (v.updatedAt < cutoff) rtcRooms.delete(k);
  }
  return rm;
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
  '.ttf': 'font/ttf',
  '.pdf': 'application/pdf',
  '.webm': 'video/webm',
  '.mp4': 'video/mp4',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.md': 'text/markdown; charset=utf-8',
  '.ics': 'text/calendar; charset=utf-8'
};

function sendJSON(res, code, data) {
  const payload = JSON.stringify(data);
  res.writeHead(code, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization'
  });
  res.end(payload);
}

function readBody(req, maxBytes = 25 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let size = 0;
    req.on('data', chunk => {
      size += chunk.length;
      if (size > maxBytes) { reject(new Error('Payload too large')); req.destroy(); return; }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJSONBody(req) {
  const raw = await readBody(req);
  return raw ? JSON.parse(raw) : {};
}

function wordCount(text) {
  return String(text || '').trim().split(/\s+/).filter(Boolean).length;
}

function mirrorSyncToRelational(key, rawValue) {
  let val;
  try { val = typeof rawValue === 'string' ? JSON.parse(rawValue) : rawValue; } catch { return; }
  if (!val || typeof val !== 'object') return;
  try {
    if (key === 'healingMindPsychToolsConfig_v1') {
      const stmt = db.prepare("UPDATE psychometric_tools SET global_mode=?, updated_by=?, updated_at=datetime('now') WHERE id=?");
      for (const [toolId, cfg] of Object.entries(val)) {
        if (cfg && ['available_on_request', 'enabled_all', 'disabled'].includes(cfg.mode)) {
          stmt.run(cfg.mode, cfg.updatedBy || 'Admin', toolId);
        }
      }
    } else if (key === 'healingMindPsychPermissions_v1') {
      const stmt = db.prepare(`
        INSERT INTO psychometric_permissions (therapist_id, tool_id, enabled, duration_type, months, uses_allowed, uses_used, granted_at, expires_at, granted_by, note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(therapist_id, tool_id) DO UPDATE SET
          enabled=excluded.enabled, duration_type=excluded.duration_type, months=excluded.months,
          uses_allowed=excluded.uses_allowed, uses_used=excluded.uses_used, expires_at=excluded.expires_at,
          granted_by=excluded.granted_by, note=excluded.note
      `);
      for (const [tid, toolsMap] of Object.entries(val)) {
        if (!toolsMap || typeof toolsMap !== 'object') continue;
        if (!db.prepare('SELECT id FROM users WHERE id=?').get(tid)) continue;
        for (const [toolId, g] of Object.entries(toolsMap)) {
          if (!g || !db.prepare('SELECT id FROM psychometric_tools WHERE id=?').get(toolId)) continue;
          stmt.run(tid, toolId, g.enabled ? 1 : 0, g.durationType || '1_month', g.months || 0, g.usesAllowed ?? null, g.usesUsed || 0, g.grantedAt || new Date().toISOString(), g.expiresAt || null, g.grantedBy || 'Admin', g.note || '');
        }
      }
    } else if (key === 'healingMindPsychRequests_v1' && Array.isArray(val)) {
      const stmt = db.prepare(`
        INSERT INTO psychometric_requests (id, therapist_id, tool_id, duration_type, months, reason, status, approved_duration, admin_note, reviewed_by, reviewed_at, created_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET status=excluded.status, approved_duration=excluded.approved_duration, admin_note=excluded.admin_note, reviewed_by=excluded.reviewed_by, reviewed_at=excluded.reviewed_at
      `);
      for (const r of val) {
        if (!r || !r.id) continue;
        if (!db.prepare('SELECT id FROM users WHERE id=?').get(r.therapistId)) continue;
        if (!db.prepare('SELECT id FROM psychometric_tools WHERE id=?').get(r.toolId)) continue;
        stmt.run(r.id, r.therapistId, r.toolId, r.durationType || '1_month', r.months || 0, r.reason || '', r.status || 'pending', r.approvedDuration || null, r.adminNote || null, r.reviewedBy || null, r.reviewedAt || null, r.createdAt || new Date().toISOString());
      }
    } else if (key === 'healingMindPsychAssignments_v1' && Array.isArray(val)) {
      const stmt = db.prepare(`
        INSERT INTO psychometric_assignments (id, tool_id, client_id, client_name, therapist_id, assigned_at, due_date, due_time, time_to_complete, note, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET status=excluded.status, due_date=excluded.due_date, due_time=excluded.due_time, time_to_complete=excluded.time_to_complete, updated_at=datetime('now')
      `);
      for (const a of val) {
        if (!a || !a.id) continue;
        if (!db.prepare('SELECT id FROM users WHERE id=?').get(a.therapistId)) continue;
        if (!db.prepare('SELECT id FROM psychometric_tools WHERE id=?').get(a.toolId)) continue;
        const cid = a.clientId && db.prepare('SELECT id FROM users WHERE id=?').get(a.clientId) ? a.clientId : null;
        stmt.run(a.id, a.toolId, cid, a.clientName || 'Client', a.therapistId, a.assignedAt || new Date().toISOString().slice(0, 10), a.dueDate || new Date().toISOString().slice(0, 10), a.dueTime || '20:00', a.timeToComplete || '20 min', a.note || '', a.status || 'assigned');
      }
    } else if (key === 'healingMindAvailability_v1') {
      const stmt = db.prepare(`
        INSERT INTO availability_status (user_id, role, status, note, active_room_id, updated_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(user_id) DO UPDATE SET status=excluded.status, note=excluded.note, active_room_id=excluded.active_room_id, updated_at=datetime('now')
      `);
      for (const [uid, info] of Object.entries(val.therapists || {})) {
        if (info && db.prepare('SELECT id FROM users WHERE id=?').get(uid)) stmt.run(uid, 'therapist', info.status || 'free', info.note || '', info.activeRoomId || null);
      }
      for (const [uid, info] of Object.entries(val.clients || {})) {
        if (info && db.prepare('SELECT id FROM users WHERE id=?').get(uid)) stmt.run(uid, 'client', info.status || 'free', info.note || '', null);
      }
    } else if (key === 'healingMindVideoRooms_v1') {
      const stmt = db.prepare(`
        INSERT INTO video_rooms (room_id, passcode, therapist_id, client_id, client_name, session_date, session_time, duration, session_type, meeting_mode, note, status, ended_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(room_id) DO UPDATE SET status=excluded.status, ended_at=excluded.ended_at
      `);
      for (const r of Object.values(val)) {
        if (!r || !r.roomId || !db.prepare('SELECT id FROM users WHERE id=?').get(r.therapistId)) continue;
        const cid = r.clientId && db.prepare('SELECT id FROM users WHERE id=?').get(r.clientId) ? r.clientId : null;
        stmt.run(r.roomId, String(r.passcode || '000000'), r.therapistId, cid, r.clientName || 'Client', r.sessionDate || new Date().toISOString().slice(0, 10), r.sessionTime || '', r.duration || '50 min', r.sessionType || 'Video Session', r.meetingMode || 'scheduled', r.note || '', r.status || 'open', r.endedAt || null);
      }
    } else if (key === 'healingMindSessionRatings_v1' && Array.isArray(val)) {
      const stmt = db.prepare(`
        INSERT OR IGNORE INTO session_ratings (id, client_name, therapist_name, overall_score, problem_addressed, listened_well, communication, video_experience, satisfaction, average_score, recommend, anonymous, feedback, suggestions)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      for (const rt of val) {
        if (!rt || !rt.id) continue;
        const sc = rt.ratings || rt;
        stmt.run(rt.id, rt.anonymous ? 'Anonymous' : (rt.clientName || 'Client'), rt.therapist || rt.therapistName || 'Therapist', sc.overall || 5, sc.problemAddressed || 5, sc.listenedWell || 5, sc.communication || 5, sc.videoExperience || 5, sc.satisfaction || 5, rt.average || 5, rt.recommend ? 1 : 0, rt.anonymous ? 1 : 0, rt.feedback || '', rt.suggestions || '');
      }
    } else if (key === 'healingMindAdminMessages_v1' && Array.isArray(val)) {
      const stmt = db.prepare(`
        INSERT INTO admin_messages (id, sender_id, sender_name, category, priority, subject, message, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET status=excluded.status, updated_at=datetime('now')
      `);
      for (const msg of val) {
        if (!msg || !msg.id) continue;
        const sid = msg.senderId && db.prepare('SELECT id FROM users WHERE id=?').get(msg.senderId) ? msg.senderId : null;
        stmt.run(msg.id, sid, msg.senderName || 'Therapist', msg.category || 'General', msg.priority || 'Normal', msg.subject || '(No subject)', msg.message || '', msg.status || 'Pending Admin Review');
      }
    } else if (Array.isArray(val) && ({
      healingMindDstResults_v1: 'dst',
      healingMindPhq9Results_v1: 'phq9',
      healingMindVanderbiltTeacherResults_v1: 'vanderbilt_teacher',
      healingMindVanderbiltParentResults_v1: 'vanderbilt_parent',
      healingMindEpqResults_v1: 'epq_r',
      healingMindCars2Scores_v1: 'cars2'
    })[key]) {
      const toolId = ({
        healingMindDstResults_v1: 'dst',
        healingMindPhq9Results_v1: 'phq9',
        healingMindVanderbiltTeacherResults_v1: 'vanderbilt_teacher',
        healingMindVanderbiltParentResults_v1: 'vanderbilt_parent',
        healingMindEpqResults_v1: 'epq_r',
        healingMindCars2Scores_v1: 'cars2'
      })[key];
      if (!db.prepare('SELECT id FROM psychometric_tools WHERE id=?').get(toolId)) return;
      const stmt = db.prepare(`
        INSERT OR REPLACE INTO psychometric_results (id, tool_id, client_name, score_summary, scores_json, submitted_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `);
      for (const r of val) {
        if (!r || !r.id) continue;
        const name = r.name || r.childName || r.clientName || 'Client';
        const summary = r.dq !== undefined ? `DA: ${r.daFormatted || r.daMonths || ''} | DQ: ${r.dq}` :
          (r.total !== undefined ? `Total: ${r.total}/27 | ${r.severity || ''}` :
          (r.P !== undefined ? `P:${r.P} E:${r.E} N:${r.N} L:${r.L}` :
          (r.rawTotal !== undefined ? `CARS2-${r.formMode || 'ST'} Raw: ${r.rawTotal}` :
          (r.scoring ? `Sum 1-18: ${r.scoring.sum1_18 || 0}` : ''))));
        stmt.run(r.id, toolId, name, summary, JSON.stringify(r), r.savedAt || r.submittedAt || new Date().toISOString());
      }
    }
  } catch (e) {
    // Non-fatal mirror error; kv_sync_store still preserves full JSON payload
  }
}

function handleAPI(req, res, url) {
  const p = url.pathname;
  const m = req.method;

  // Health & Stats
  if (m === 'GET' && p === '/api/health') {
    return sendJSON(res, 200, { ok: true, ...getTableStats() });
  }
  if (m === 'GET' && p === '/api/stats') {
    return sendJSON(res, 200, getTableStats());
  }
  if (m === 'GET' && p === '/api/export') {
    logAudit('Admin', 'BACKUP_EXPORTED', 'database', null, 'Full JSON database backup downloaded.');
    return sendJSON(res, 200, exportSnapshot());
  }

  // Generic read-only table browser (strict allowlist prevents SQL injection)
  const tblMatch = p.match(/^\/api\/tables\/([a-z_]+)$/);
  if (m === 'GET' && tblMatch) {
    const name = tblMatch[1];
    if (!ALLOWED_TABLES.includes(name)) return sendJSON(res, 404, { error: 'Unknown table' });
    const limit = Math.min(500, Math.max(1, parseInt(url.searchParams.get('limit') || '100', 10)));
    const rows = name === 'users'
      ? db.prepare('SELECT id, name, email, phone, role, dob, gender, status, registration_date, created_at FROM users LIMIT ?').all(limit)
      : db.prepare(`SELECT * FROM ${name} LIMIT ?`).all(limit);
    return sendJSON(res, 200, { table: name, count: rows.length, rows });
  }

  // Auth: Register & Login (salted scrypt)
  if (m === 'POST' && p === '/api/auth/register') {
    return readJSONBody(req).then(body => {
      if (!body.id || !body.name || !body.password) return sendJSON(res, 400, { error: 'id, name, and password are required' });
      const role = ['client', 'therapist', 'admin'].includes(body.role) ? body.role : 'client';
      const pwHash = hashPassword(body.password);
      db.prepare(`
        INSERT INTO users (id, name, email, phone, role, password_hash, dob, gender, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'active')
        ON CONFLICT(id) DO UPDATE SET name=excluded.name, email=excluded.email, phone=excluded.phone, dob=excluded.dob, gender=excluded.gender, updated_at=datetime('now')
      `).run(body.id, body.name, body.email || null, body.phone || body.id, role, pwHash, body.dob || null, body.gender || null);
      logAudit(body.id, 'USER_REGISTERED', 'users', body.id, `Registered ${role}: ${body.name}`);
      return sendJSON(res, 201, { ok: true, id: body.id, role });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  if (m === 'POST' && p === '/api/auth/login') {
    return readJSONBody(req).then(body => {
      const user = db.prepare('SELECT * FROM users WHERE id = ? OR email = ?').get(body.id || '', body.id || '');
      if (!user || !verifyPassword(body.password || '', user.password_hash)) {
        return sendJSON(res, 401, { error: 'Invalid credentials' });
      }
      logAudit(user.id, 'USER_LOGIN', 'users', user.id, `Signed in (${user.role})`);
      const { password_hash, ...safeUser } = user;
      return sendJSON(res, 200, { ok: true, user: safeUser });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Strict Per-Therapist Client Isolation Endpoint (A only sees A's clients, never B or C)
  const thClientsMatch = p.match(/^\/api\/therapists\/([A-Za-z0-9_-]+)\/clients$/);
  if (m === 'GET' && thClientsMatch) {
    const tid = thClientsMatch[1];
    const rows = db.prepare(`
      SELECT u.id, cp.client_code, u.name, u.email, u.phone, u.dob, u.gender, u.status,
             u.registration_date, cp.first_session_date, cp.last_session_date, cp.total_sessions,
             cp.assigned_therapist_id, cp.retention_until
      FROM client_profiles cp
      JOIN users u ON u.id = cp.user_id
      WHERE cp.assigned_therapist_id = ?
      ORDER BY u.name ASC
    `).all(tid);
    return sendJSON(res, 200, { therapist_id: tid, count: rows.length, rows });
  }

  // Users & Clients
  if (m === 'GET' && p === '/api/users') {
    const role = url.searchParams.get('role');
    const rows = role
      ? db.prepare('SELECT id, name, email, phone, role, dob, gender, status, registration_date FROM users WHERE role = ?').all(role)
      : db.prepare('SELECT id, name, email, phone, role, dob, gender, status, registration_date FROM users').all();
    return sendJSON(res, 200, { rows });
  }

  // Mutual Availability
  if (m === 'GET' && p === '/api/availability') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM availability_status').all() });
  }
  if (m === 'POST' && p === '/api/availability') {
    return readJSONBody(req).then(b => {
      if (!b.user_id || !b.status) return sendJSON(res, 400, { error: 'user_id and status required' });
      db.prepare(`
        INSERT INTO availability_status (user_id, role, status, note, active_room_id, updated_at)
        VALUES (?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(user_id) DO UPDATE SET status=excluded.status, note=excluded.note, active_room_id=excluded.active_room_id, updated_at=datetime('now')
      `).run(b.user_id, b.role || 'client', b.status, b.note || '', b.active_room_id || null);
      return sendJSON(res, 200, { ok: true });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Dedicated Video Rooms
  if (m === 'GET' && p === '/api/video-rooms') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM video_rooms ORDER BY created_at DESC LIMIT 100').all() });
  }
  if (m === 'POST' && p === '/api/video-rooms') {
    return readJSONBody(req).then(b => {
      const roomId = b.room_id || ('HM-ROOM-' + Math.floor(1000 + Math.random() * 8999));
      const passcode = b.passcode || String(Math.floor(100000 + Math.random() * 900000));
      db.prepare(`
        INSERT INTO video_rooms (room_id, passcode, therapist_id, client_id, client_name, session_date, session_time, duration, session_type, meeting_mode, note, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'open')
      `).run(roomId, passcode, b.therapist_id, b.client_id || null, b.client_name || 'Client', b.session_date || new Date().toISOString().slice(0, 10), b.session_time || '', b.duration || '50 min', b.session_type || 'Video Session', b.meeting_mode || 'both_free_instant', b.note || '');
      logAudit(b.therapist_id, 'VIDEO_ROOM_CREATED', 'video_rooms', roomId, `Opened dedicated room for ${b.client_name}`);
      return sendJSON(res, 201, { ok: true, room_id: roomId, passcode });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Daily Clinical Reports (enforces <= 500 words!)
  if (m === 'GET' && p === '/api/reports') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM daily_reports ORDER BY report_date DESC LIMIT 100').all() });
  }
  if (m === 'POST' && p === '/api/reports') {
    return readJSONBody(req).then(b => {
      if (wordCount(b.summary_text) > 500) return sendJSON(res, 400, { error: 'Daily report summary exceeds 500-word limit.' });
      const id = b.id || `REP-${b.therapist_id}-${b.report_date}`;
      db.prepare(`
        INSERT INTO daily_reports (id, therapist_id, report_date, check_in_time, check_out_time, work_mode, new_cases, follow_up_cases, summary_text, cases_json, updated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
        ON CONFLICT(therapist_id, report_date) DO UPDATE SET
          check_in_time=excluded.check_in_time, check_out_time=excluded.check_out_time,
          work_mode=excluded.work_mode, new_cases=excluded.new_cases, follow_up_cases=excluded.follow_up_cases,
          summary_text=excluded.summary_text, cases_json=excluded.cases_json, updated_at=datetime('now')
      `).run(id, b.therapist_id, b.report_date, b.check_in_time || '', b.check_out_time || '', b.work_mode || 'Online', b.new_cases || 0, b.follow_up_cases || 0, b.summary_text || '', JSON.stringify(b.cases || []));
      logAudit(b.therapist_id, 'DAILY_REPORT_SAVED', 'daily_reports', id, `Report for ${b.report_date}`);
      return sendJSON(res, 201, { ok: true, id });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Daily Tasks
  if (m === 'GET' && p === '/api/tasks') {
    const client = url.searchParams.get('client');
    const rows = client
      ? db.prepare('SELECT * FROM daily_tasks WHERE lower(client_name) = lower(?) ORDER BY created_at DESC').all(client)
      : db.prepare('SELECT * FROM daily_tasks ORDER BY created_at DESC LIMIT 200').all();
    return sendJSON(res, 200, { rows });
  }
  if (m === 'POST' && p === '/api/tasks') {
    return readJSONBody(req).then(b => {
      const id = b.id || ('TSK-' + Date.now() + '-' + Math.floor(Math.random() * 999));
      db.prepare(`
        INSERT INTO daily_tasks (id, client_id, client_name, therapist_id, assigned_by, title, description, period, completion_type, due_date, due_time, time_to_complete, status)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, b.client_id || null, b.client_name || 'All', b.therapist_id || null, b.assigned_by || 'Therapist', b.title, b.description || '', b.period || 'Morning', b.completion_type || 'daily_check', b.due_date || null, b.due_time || '23:59', b.time_to_complete || null, b.status || 'pending');
      return sendJSON(res, 201, { ok: true, id });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Psychometric Tools, Permissions, Requests & Assignments
  if (m === 'GET' && p === '/api/psychometric/tools') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM psychometric_tools').all() });
  }
  const toolModeMatch = p.match(/^\/api\/psychometric\/tools\/([a-z0-9_]+)\/mode$/);
  if (m === 'PUT' && toolModeMatch) {
    return readJSONBody(req).then(b => {
      if (!['available_on_request', 'enabled_all', 'disabled'].includes(b.global_mode)) return sendJSON(res, 400, { error: 'Invalid mode' });
      db.prepare("UPDATE psychometric_tools SET global_mode = ?, updated_by = ?, updated_at = datetime('now') WHERE id = ?")
        .run(b.global_mode, b.actor || 'Admin', toolModeMatch[1]);
      logAudit(b.actor || 'Admin', 'TOOL_MODE_CHANGED', 'psychometric_tools', toolModeMatch[1], b.global_mode);
      return sendJSON(res, 200, { ok: true });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }
  if (m === 'GET' && p === '/api/psychometric/permissions') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM psychometric_permissions').all() });
  }
  if (m === 'POST' && p === '/api/psychometric/permissions') {
    return readJSONBody(req).then(b => {
      db.prepare(`
        INSERT INTO psychometric_permissions (therapist_id, tool_id, enabled, duration_type, months, uses_allowed, uses_used, expires_at, granted_by, note)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(therapist_id, tool_id) DO UPDATE SET
          enabled=excluded.enabled, duration_type=excluded.duration_type, months=excluded.months,
          uses_allowed=excluded.uses_allowed, uses_used=excluded.uses_used, expires_at=excluded.expires_at,
          granted_by=excluded.granted_by, note=excluded.note, granted_at=datetime('now')
      `).run(b.therapist_id, b.tool_id, b.enabled ? 1 : 0, b.duration_type || '1_month', b.months || 0, b.uses_allowed ?? null, b.uses_used || 0, b.expires_at || null, b.granted_by || 'Admin', b.note || '');
      logAudit(b.granted_by || 'Admin', 'PSYCH_PERMISSION_SAVED', 'psychometric_permissions', `${b.therapist_id}:${b.tool_id}`, `${b.duration_type}`);
      return sendJSON(res, 200, { ok: true });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }
  if (m === 'GET' && p === '/api/psychometric/requests') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM psychometric_requests ORDER BY created_at DESC').all() });
  }
  if (m === 'GET' && p === '/api/psychometric/assignments') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM psychometric_assignments ORDER BY assigned_at DESC').all() });
  }
  if (m === 'GET' && p === '/api/psychometric/results') {
    const toolId = url.searchParams.get('tool_id');
    const rows = toolId
      ? db.prepare('SELECT * FROM psychometric_results WHERE tool_id = ? ORDER BY submitted_at DESC LIMIT 200').all(toolId)
      : db.prepare('SELECT * FROM psychometric_results ORDER BY submitted_at DESC LIMIT 200').all();
    return sendJSON(res, 200, { rows });
  }
  if (m === 'POST' && p === '/api/psychometric/results') {
    return readJSONBody(req, 5 * 1024 * 1024).then(b => {
      if (!b.tool_id || !db.prepare('SELECT id FROM psychometric_tools WHERE id = ?').get(b.tool_id)) {
        return sendJSON(res, 400, { error: 'Valid tool_id required' });
      }
      const id = b.id || ('PRES-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex'));
      const assignmentId = (b.assignment_id && db.prepare('SELECT id FROM psychometric_assignments WHERE id = ?').get(b.assignment_id)) ? b.assignment_id : null;
      db.prepare(`
        INSERT OR REPLACE INTO psychometric_results (id, assignment_id, tool_id, client_name, score_summary, scores_json)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, assignmentId, b.tool_id, b.client_name || 'Client', b.score_summary || '', typeof b.scores_json === 'string' ? b.scores_json : JSON.stringify(b.scores_json || {}));
      logAudit(b.actor || b.client_name || 'Clinician', 'PSYCH_RESULT_SAVED', 'psychometric_results', id, `${b.tool_id}: ${b.score_summary || ''}`);
      return sendJSON(res, 201, { ok: true, id });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Ratings, Sleep Logs, Reminders, Audit
  if (m === 'GET' && p === '/api/ratings') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM session_ratings ORDER BY created_at DESC LIMIT 200').all() });
  }
  if (m === 'POST' && p === '/api/ratings') {
    return readJSONBody(req).then(b => {
      const id = b.id || ('RAT-' + Date.now());
      db.prepare(`
        INSERT INTO session_ratings (id, client_name, therapist_name, overall_score, problem_addressed, listened_well, communication, video_experience, satisfaction, average_score, recommend, anonymous, feedback, suggestions)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, b.anonymous ? 'Anonymous' : (b.client_name || 'Client'), b.therapist_name || 'Therapist', b.overall_score || 5, b.problem_addressed || 5, b.listened_well || 5, b.communication || 5, b.video_experience || 5, b.satisfaction || 5, b.average_score || 5, b.recommend ? 1 : 0, b.anonymous ? 1 : 0, b.feedback || '', b.suggestions || '');
      return sendJSON(res, 201, { ok: true, id });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }
  if (m === 'GET' && p === '/api/audit') {
    return sendJSON(res, 200, { rows: db.prepare('SELECT * FROM audit_log ORDER BY id DESC LIMIT 200').all() });
  }

  // WebRTC Signaling & Real-Time In-Call Chat Relay (SDP offer/answer, ICE, chat, join, hangup)
  const rtcMatch = p.match(/^\/api\/rtc\/([A-Za-z0-9_-]+)\/(signal|poll|reset)$/);
  if (rtcMatch) {
    const [, roomId, action] = rtcMatch;
    if (m === 'POST' && action === 'reset') {
      rtcRooms.delete(roomId);
      return sendJSON(res, 200, { ok: true, roomId });
    }
    if (m === 'POST' && action === 'signal') {
      return readJSONBody(req, 512 * 1024).then(b => {
        if (!b.from || !b.type) return sendJSON(res, 400, { error: 'from and type required' });
        const allowed = ['join', 'offer', 'answer', 'ice', 'chat', 'hangup'];
        if (!allowed.includes(b.type)) return sendJSON(res, 400, { error: 'Unsupported signal type' });
        const rm = getRtcRoom(roomId);
        rm.seq += 1;
        const msg = {
          seq: rm.seq,
          from: String(b.from),
          role: String(b.role || 'client'),
          senderName: String(b.senderName || ''),
          type: b.type,
          payload: b.payload ?? null,
          at: new Date().toISOString()
        };
        rm.messages.push(msg);
        if (rm.messages.length > 500) rm.messages.splice(0, rm.messages.length - 500);
        return sendJSON(res, 200, { ok: true, seq: rm.seq });
      }).catch(e => sendJSON(res, 400, { error: e.message }));
    }
    if (m === 'GET' && action === 'poll') {
      const since = Math.max(0, parseInt(url.searchParams.get('since') || '0', 10) || 0);
      const peerId = url.searchParams.get('peerId') || '';
      const rm = getRtcRoom(roomId);
      const messages = rm.messages.filter(x => x.seq > since && (!peerId || x.from !== peerId));
      return sendJSON(res, 200, { ok: true, roomId, seq: rm.seq, messages });
    }
  }

  // Save Session Recording Metadata into SQLite (linked to uploaded file_id)
  if (m === 'POST' && p === '/api/recordings') {
    return readJSONBody(req).then(b => {
      const id = b.id || ('REC-' + Date.now() + '-' + crypto.randomBytes(2).toString('hex'));
      const sessionDate = b.session_date || new Date().toISOString().slice(0, 10);
      const d = new Date(sessionDate);
      const ret = isNaN(d) ? '2031-12-31' : `${d.getFullYear() + 5}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
      const roomId = (b.room_id && db.prepare('SELECT room_id FROM video_rooms WHERE room_id = ?').get(b.room_id)) ? b.room_id : null;
      const fileId = (b.file_id && db.prepare('SELECT id FROM files_vault WHERE id = ?').get(b.file_id)) ? b.file_id : null;
      db.prepare(`
        INSERT OR REPLACE INTO session_recordings (id, room_id, client_code, client_name, therapist_name, file_id, title, session_date, duration, consent_visible_rec, retention_until)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?)
      `).run(id, roomId, b.client_code || 'PT-1001', b.client_name || 'Client', b.therapist_name || 'Therapist', fileId, b.title || `Video Session (${sessionDate})`, sessionDate, b.duration || '00:00', ret);
      logAudit(b.therapist_name || 'Therapist', 'RECORDING_ARCHIVED', 'session_recordings', id, `${b.client_name || 'Client'} (${b.duration || '00:00'})`);
      return sendJSON(res, 201, { ok: true, id, retention_until: ret });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  // Real File Vault Uploads (base64 JSON -> stored safely on disk in database/uploads/)
  if (m === 'POST' && p === '/api/files') {
    return readJSONBody(req, 50 * 1024 * 1024).then(b => {
      if (!b.name || !b.base64) return sendJSON(res, 400, { error: 'name and base64 required' });
      const id = b.id || ('FILE-' + Date.now() + '-' + crypto.randomBytes(3).toString('hex'));
      const safeName = String(b.name).replace(/[^a-zA-Z0-9._-]/g, '_');
      const diskName = `${id}_${safeName}`;
      const fullPath = path.join(UPLOADS_DIR, diskName);
      const buf = Buffer.from(b.base64, 'base64');
      fs.writeFileSync(fullPath, buf);
      db.prepare(`
        INSERT INTO files_vault (id, file_name, mime_type, size_bytes, category, client_name, uploaded_by, disk_path, date_iso)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).run(id, b.name, b.mime_type || 'application/octet-stream', buf.length, b.category || 'general', b.client_name || null, b.uploaded_by || null, diskName, new Date().toISOString().slice(0, 10));
      logAudit(b.uploaded_by || 'User', 'FILE_UPLOADED', 'files_vault', id, `${b.name} (${buf.length} bytes)`);
      return sendJSON(res, 201, { ok: true, id, size_bytes: buf.length });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }
  const fileMatch = p.match(/^\/api\/files\/([A-Za-z0-9_-]+)$/);
  if (m === 'GET' && fileMatch) {
    const meta = db.prepare('SELECT * FROM files_vault WHERE id = ?').get(fileMatch[1]);
    if (!meta || !meta.disk_path) return sendJSON(res, 404, { error: 'File not found' });
    const full = path.join(UPLOADS_DIR, path.basename(meta.disk_path));
    if (!fs.existsSync(full)) return sendJSON(res, 404, { error: 'Stored blob missing on disk' });
    res.writeHead(200, { 'Content-Type': meta.mime_type, 'Content-Disposition': `inline; filename="${meta.file_name.replace(/"/g, '')}"`, 'Access-Control-Allow-Origin': '*' });
    return fs.createReadStream(full).pipe(res);
  }

  // Universal Key-Value Sync Bridge (1-to-1 sync of ALL localStorage keys across browsers)
  if (m === 'GET' && p === '/api/sync/pull') {
    const rows = db.prepare('SELECT sync_key, value_json, updated_at FROM kv_sync_store').all();
    const map = {};
    rows.forEach(r => { map[r.sync_key] = r.value_json; });
    return sendJSON(res, 200, { ok: true, count: rows.length, data: map });
  }
  if (m === 'POST' && p === '/api/sync/push') {
    return readJSONBody(req).then(b => {
      const entries = b.entries || (b.key ? { [b.key]: b.value } : null);
      if (!entries || typeof entries !== 'object') return sendJSON(res, 400, { error: 'key/value or entries required' });
      const stmt = db.prepare(`
        INSERT INTO kv_sync_store (sync_key, value_json, updated_at)
        VALUES (?, ?, datetime('now'))
        ON CONFLICT(sync_key) DO UPDATE SET value_json=excluded.value_json, updated_at=datetime('now')
      `);
      let saved = 0;
      for (const [k, v] of Object.entries(entries)) {
        if (!k || k.length > 120) continue;
        const valStr = typeof v === 'string' ? v : JSON.stringify(v);
        stmt.run(k, valStr);
        mirrorSyncToRelational(k, valStr);
        saved++;
      }
      return sendJSON(res, 200, { ok: true, saved });
    }).catch(e => sendJSON(res, 400, { error: e.message }));
  }

  return sendJSON(res, 404, { error: 'API endpoint not found', path: p });
}

function serveStatic(req, res, url) {
  let reqPath = decodeURIComponent(url.pathname);
  if (reqPath === '/') reqPath = '/index.html';
  const resolved = path.normalize(path.join(ROOT_DIR, reqPath));
  // Security: prevent path traversal outside workspace root and block direct download of raw DB/key files
  if (!resolved.startsWith(ROOT_DIR) || /\.(db|db-wal|db-shm|key|pem)$/i.test(resolved)) {
    res.writeHead(403); return res.end('Forbidden');
  }
  fs.stat(resolved, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('Not found'); }
    const ext = path.extname(resolved).toLowerCase();
    const base = path.basename(resolved).toLowerCase();
    const headers = { 'Content-Type': MIME[ext] || 'application/octet-stream' };
    if (base === 'sw.js') {
      headers['Service-Worker-Allowed'] = '/';
      headers['Cache-Control'] = 'no-cache, no-store, must-revalidate';
    } else if (base === 'manifest.json' || ext === '.webmanifest') {
      headers['Cache-Control'] = 'no-cache';
    } else if (ext === '.png' || ext === '.svg' || ext === '.ico') {
      headers['Cache-Control'] = 'public, max-age=86400';
    }
    res.writeHead(200, headers);
    fs.createReadStream(resolved).pipe(res);
  });
}

function requestHandler(req, res) {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization'
    });
    return res.end();
  }
  const url = new URL(req.url, `http://localhost:${PORT}`);
  if (url.pathname.startsWith('/api/')) return handleAPI(req, res, url);
  return serveStatic(req, res, url);
}

const useHttps = process.env.SSL_CERT && process.env.SSL_KEY && fs.existsSync(process.env.SSL_CERT) && fs.existsSync(process.env.SSL_KEY);
const protocol = useHttps ? 'https' : 'http';
const server = useHttps
  ? https.createServer({ cert: fs.readFileSync(process.env.SSL_CERT), key: fs.readFileSync(process.env.SSL_KEY) }, requestHandler)
  : http.createServer(requestHandler);

function getLanUrls() {
  const urls = [];
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) urls.push(`${protocol}://${net.address}:${PORT}`);
    }
  }
  return urls;
}

server.listen(PORT, HOST, () => {
  const stats = getTableStats();
  console.log(`Healing Mind Server (${protocol.toUpperCase()}) running on ${HOST}:${PORT}`);
  console.log(`  PC / Mac (Local): ${protocol}://localhost:${PORT}`);
  const lans = getLanUrls();
  if (lans.length) {
    console.log(`  Android / iOS / Wi-Fi LAN: ${lans.join('  |  ')}`);
  }
  console.log(`  SQLite DB: ${stats.dbPath} (${stats.tableCount} tables, ${stats.totalRows} rows)`);
});
