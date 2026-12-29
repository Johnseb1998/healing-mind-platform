# Healing Mind Platform — Relational Database & REST API

A **zero-dependency SQLite relational database** (`database/healing_mind.db`) and **Node.js REST API + Static Server** (`database/server.js`) using Node.js 24's built-in `node:sqlite` (`DatabaseSync`) and `node:http`.

## Quick Start

```powershell
# 1. Initialize & seed the database (creates database/healing_mind.db)
npm run db:init

# 2. Print live row counts across all 30 tables
npm run db:stats

# 3. Start the web app + REST API server on http://localhost:8080
npm start
```

Open **`http://localhost:8080/index.html`** in your browser, or inspect the database visually in the **Admin Database Console** at **`http://localhost:8080/admin_database_console/code.html`**.

## Files
- `database/schema.sql` — 30 normalized tables with foreign keys, CHECK constraints, WAL mode, indexes, and 5-year archive retention columns.
- `database/db.js` — Idempotent initializer, **salted `scrypt`** password hashing (`crypto.scryptSync` + `timingSafeEqual`), realistic demo seeding, stats, and JSON backup exporter.
- `database/server.js` — REST API (`/api/...`), disk-backed binary file vault (`database/uploads/`), universal `localStorage` ↔ SQLite sync bridge, and static frontend server.
- `database/healing_mind.db` — Live SQLite database file (created automatically).
- `database/uploads/` — Binary storage for homework submissions, voice notes, profile photos, and session video recordings.
- `shared/db_client.js` — Browser sync client that connects all 51+ HTML pages to SQLite seamlessly when the server is running and falls back cleanly offline.

## Security Notes
- Demo seed passwords are stored as **salted `scrypt` hashes** (never plaintext):
  - Admin: `admin` / `admin123`
  - Therapist: `john123` / `therapist123`
  - Client: `9876543210` / `client123`
- Direct HTTP access to `.db`, `.db-wal`, and `.db-shm` files is blocked (`403 Forbidden`).
- For production deployment, migrate `schema.sql` to **PostgreSQL** (`BIGSERIAL`, `TIMESTAMPTZ`), add HTTPS/JWT sessions, KMS encryption for uploads, and automated encrypted daily backups.
