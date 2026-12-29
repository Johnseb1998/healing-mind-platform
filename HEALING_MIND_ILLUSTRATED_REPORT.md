# Healing Mind: Illustrated System Report, Interface Gallery, and Entity–Relationship Architecture

**Platform:** Healing Mind — Integrated Tele-Psychology, Psychometric Assessment & Clinical Practice Management Platform  
**Version:** 2.0 (SQLite-Backed Multi-Portal Architecture + 16-Tool Psychometric Suite)  
**Author:** [Student / Author Name]  
**Institution:** [Department / University Name]  
**Faculty Advisor / Supervisor:** [Supervisor Name]  
**Date:** December 29, 2026  

---

## Table of Contents

- [Acknowledgement](#acknowledgement)
- [Abstract](#abstract)
- [1. Introduction](#1-introduction)
- [2. System Study](#2-system-study)
- [3. Development Methodology](#3-development-methodology)
- [4. System Design & Entity–Relationship (ER) Diagram](#4-system-design--entityrelationship-er-diagram)
  - [4.1 High-Level Architecture](#41-high-level-architecture)
  - [4.2 Complete Relational ER Diagram (Mermaid)](#42-complete-relational-er-diagram-mermaid)
  - [4.3 Database Table Dictionary (30 SQLite Tables)](#43-database-table-dictionary-30-sqlite-tables)
- [5. Implementation & Illustrated Interface Gallery](#5-implementation--illustrated-interface-gallery)
  - [5.1 Unified Login Page](#51-unified-login-page)
  - [5.2 Client Registration Page](#52-client-registration-page)
  - [5.3 Client Landing Page & Dashboard](#53-client-landing-page--dashboard)
  - [5.4 List of Therapists (Client Selection)](#54-list-of-therapists-client-selection)
  - [5.5 Appointment & Time-Slot Booking Page](#55-appointment--time-slot-booking-page)
  - [5.6 Therapist Landing Page & Dashboard](#56-therapist-landing-page--dashboard)
  - [5.7 Admin Landing Page & Executive Dashboard](#57-admin-landing-page--executive-dashboard)
  - [5.8 Admin Therapist Directory & Benchmark Performance](#58-admin-therapist-directory--benchmark-performance)
  - [5.9 Video Conferencing & Mutual-Free Start Meeting Hub](#59-video-conferencing--mutual-free-start-meeting-hub)
  - [5.10 Psychometric Tools Library, Permissions & Live Questionnaires](#510-psychometric-tools-library-permissions--live-questionnaires)
  - [5.11 SQLite Database Console](#511-sqlite-database-console)
- [6. Results and Analysis](#6-results-and-analysis)
- [7. Conclusion and Future Scope](#7-conclusion-and-future-scope)
- [References](#references)

---

## Acknowledgement

I express my sincere gratitude to my faculty advisor and project supervisor, [Supervisor Name], for continuous guidance, technical critique, and encouragement throughout the design and implementation of the *Healing Mind* platform. I also thank the faculty members of [Department / University Name] for providing the academic foundation and review feedback that strengthened the system's clinical usability, ethical safeguards, and database design.

---

## Abstract

*Healing Mind* is a full-stack local-first tele-psychology, psychometric assessment, and clinical practice management platform designed for **Clients**, **Therapists**, and **Administrators**. Unlike fragmented clinic workflows that scatter scheduling, questionnaires, homework tracking, video consultations, and case records across disconnected third-party tools, *Healing Mind* consolidates all operations behind a unified authentication portal backed by a **30-table SQLite relational database** (`database/healing_mind.db`, Node.js built-in `node:sqlite`, WAL mode, foreign-key enforcement, and salted `scrypt` password hashing). This illustrated report documents the complete platform architecture, presents a **Mermaid Entity–Relationship (ER) diagram** derived directly from `database/schema.sql`, and showcases live rendered screenshots captured from the running local application (`http://127.0.0.1:8080`) covering login, client registration, client dashboard, therapist selection, appointment booking, therapist dashboard with Kerala government holidays, admin dashboard, admin therapist directory with benchmark graphing, video conferencing hub and security gate, the 16-tool psychometric library (including PHQ-9, DST, EPQ-R, Vanderbilt Teacher & Parent, and copyright-safe CARS2), and the live SQLite database console.

*Keywords:* tele-psychology, mental health informatics, SQLite ER diagram, psychometric assessment, role-based access control, WebRTC video hub, PHQ-9, DST, EPQ-R, Vanderbilt ADHD

---

## 1. Introduction

Digital mental health clinics must balance clinical rigor, privacy, and seamless usability across three distinct user roles:

1. **Clients** seeking therapist discovery, holiday-aware booking, daily therapeutic tasks (including Jacobson's Progressive Muscle Relaxation, JPMR), assigned psychometric tests, sleep tracking, and secure in-app video sessions.
2. **Therapists** requiring strict per-therapist client isolation (Therapist A views only A's clients), Kerala government holiday-integrated schedules, mutual-free session launching, daily clinical reports (500-word summary limit), practice analytics, locked credentials profiles, and request-based psychometric tool access.
3. **Administrators** overseeing live clinic KPIs, slot utilization benchmarks, therapist directories, 5-year client archives, psychometric tool permissions (One-Time, 1 Week, 1 Month, Multiple Months, 1 Year, Unlimited), and centralized SQLite database integrity.

This document complements [PROJECT_REPORT_APA.md](PROJECT_REPORT_APA.md) by providing **live captured interface figures** and the **complete relational Entity–Relationship (ER) diagram** of the current SQLite-backed implementation.

---

## 2. System Study

| Operational Area | Conventional Fragmented Clinic | Healing Mind Platform |
|---|---|---|
| **Authentication & Profiles** | Separate accounts per tool; editable credentials | Unified login, multi-step registration, salted `scrypt` hashes, locked therapist credentials |
| **Scheduling & Leave** | Manual phone/spreadsheet booking | Kerala government holiday calendar, therapist leave sync, color-coded slot availability |
| **Psychometric Testing** | Paper forms & manual scoring | **16-tool library** (10 interactive forms + built-in scoring guides + CSV/JSON/SQLite export), assigned-only client visibility |
| **Data Isolation** | Shared folders risk cross-client leakage | Strict server & UI per-therapist client scoping (`GET /api/therapists/:id/clients`) |
| **Video Sessions** | External third-party links | First-party dedicated consultation room with single-session passcode, mutual-free launch gate, and visible consent-based recording indicator |
| **Persistence & Audit** | Scattered local files | Centralized **30-table SQLite DB** (`database/healing_mind.db`) + disk uploads (`database/uploads/`) + `audit_log` |

---

## 3. Development Methodology

The platform was built using an **Iterative and Incremental Prototyping** approach across four core layers:

- **Presentation Layer:** Semantic HTML5, Tailwind CSS, *Public Sans* typography, and Material Symbols Outlined icons across responsive desktop and mobile portal views.
- **Shared Client Engines (`shared/`):**
  - `shared/db_client.js` — Transparent SQLite sync bridge with live `● DB Synced` indicator pill.
  - `shared/psychometric_permissions.js` — 16-tool catalog, therapist duration grants, admin approval workflow, and strict client assigned-only guards.
  - `shared/therapist_scope.js` — Per-therapist client roster isolation across all therapist portal views.
  - `shared/therapist_theme.js` — Customizable dashboard color themes synced across therapist views.
- **Backend & Storage Layer (`database/`):** Node.js `v24` HTTP REST server (`database/server.js`) powered by built-in `node:sqlite` (`DatabaseSync`), WAL journaling, foreign keys, salted `scrypt` password hashing, and base64-to-disk uploads.
- **Verification Layer:** Automated Node.js static checks, scoring-key bijection tests, live REST API tests (`POST`/`GET /api/psychometric/results`), and headless Chrome visual screenshot capture.

---

## 4. System Design & Entity–Relationship (ER) Diagram

### 4.1 High-Level Architecture

```mermaid
flowchart LR
    C["Client Portal\n(Dashboard, Tasks, Schedule,\nAssigned Tests, Video)"]
    T["Therapist Portal\n(Calendar, Own Clients, Start Meeting,\nTools, Daily Report, Settings)"]
    A["Admin Portal\n(KPIs, Therapist Benchmarks,\nClient Archive, Permissions, DB Console)"]

    subgraph Bridge["Shared Client Engines (shared/)"]
        DBJS["db_client.js\n(Live Sync Bridge)"]
        PERM["psychometric_permissions.js\n(16-Tool Access Control)"]
        SCOPE["therapist_scope.js\n(A/B/C Client Isolation)"]
    end

    subgraph Backend["Node.js REST & Static Server (:8080)"]
        API["database/server.js\n(/api/auth, /api/therapists,\n/api/psychometric/*, /api/files)"]
        SQLITE[("SQLite WAL Database\ndatabase/healing_mind.db\n30 Tables")]
        VAULT[("Disk File Vault\ndatabase/uploads/")]
    end

    C --> Bridge
    T --> Bridge
    A --> Bridge
    Bridge <--> API
    API <--> SQLITE
    API <--> VAULT
```

### 4.2 Complete Relational ER Diagram (Mermaid)

Derived directly from [database/schema.sql](database/schema.sql) (all **30 tables** and foreign-key relationships):

```mermaid
erDiagram
    USERS {
        TEXT id PK
        TEXT name
        TEXT email UK
        TEXT phone
        TEXT role
        TEXT password_hash
        TEXT dob
        TEXT gender
        TEXT status
        TEXT registration_date
    }

    CLIENT_PROFILES {
        TEXT user_id PK,FK
        TEXT client_code UK
        TEXT assigned_therapist_id FK
        TEXT alt_phone
        TEXT city
        TEXT district
        TEXT state
        TEXT country
        TEXT nearest_police_station
        TEXT police_gps
        TEXT profile_photo_status
        INTEGER total_sessions
        TEXT retention_until
    }

    EMERGENCY_CONTACTS {
        INTEGER id PK
        TEXT client_user_id FK
        TEXT contact_name
        TEXT relation
        TEXT phone
        INTEGER priority
    }

    THERAPIST_PROFILES {
        TEXT user_id PK,FK
        TEXT rci_number
        TEXT education
        TEXT experience
        TEXT therapy_skills_json
        TEXT bio_250w
        INTEGER is_locked
    }

    THERAPIST_SETTINGS {
        TEXT therapist_id PK,FK
        TEXT theme_preset
        TEXT primary_hex
        TEXT clinic_start_time
        TEXT clinic_end_time
        INTEGER slots_per_day
        INTEGER annual_leave_quota
    }

    THERAPIST_LEAVES {
        TEXT id PK
        TEXT therapist_id FK
        TEXT leave_date
        TEXT end_date
        TEXT leave_type
        TEXT status
        TEXT reviewed_by FK
    }

    PROFILE_CHANGE_REQUESTS {
        TEXT id PK
        TEXT therapist_id FK
        TEXT requested_fields
        TEXT status
        TEXT reviewed_by FK
    }

    ADMIN_MESSAGES {
        TEXT id PK
        TEXT sender_id FK
        TEXT sender_name
        TEXT category
        TEXT priority
        TEXT subject
        TEXT status
    }

    SESSION_SLOTS {
        INTEGER id PK
        TEXT therapist_id FK
        TEXT slot_date
        TEXT slot_time
        TEXT client_id FK
        TEXT slot_state
        TEXT status_label
    }

    APPOINTMENTS {
        TEXT id PK
        TEXT client_id FK
        TEXT therapist_id FK
        TEXT session_date
        TEXT session_time
        REAL price
        TEXT payment_status
        TEXT status
    }

    AVAILABILITY_STATUS {
        TEXT user_id PK,FK
        TEXT role
        TEXT status
        TEXT active_room_id
    }

    VIDEO_ROOMS {
        TEXT room_id PK
        TEXT passcode
        TEXT therapist_id FK
        TEXT client_id FK
        TEXT session_date
        TEXT session_time
        TEXT status
        INTEGER dedicated_app_only
        INTEGER consent_confirmed
    }

    SESSION_RECORDINGS {
        TEXT id PK
        TEXT room_id FK
        TEXT client_code
        TEXT file_id FK
        TEXT session_date
        INTEGER consent_visible_rec
        TEXT retention_until
    }

    FILES_VAULT {
        TEXT id PK
        TEXT file_name
        TEXT mime_type
        INTEGER size_bytes
        TEXT category
        TEXT client_name
        TEXT disk_path
    }

    DAILY_TASKS {
        TEXT id PK
        TEXT client_id FK
        TEXT therapist_id FK
        TEXT title
        TEXT completion_type
        TEXT due_date
        TEXT due_time
        TEXT tool_id
        TEXT reference_file_id FK
        TEXT audio_note_file_id FK
        TEXT submission_file_id FK
        INTEGER is_default_jpmr
        TEXT status
    }

    THERAPIST_SELF_TODOS {
        TEXT id PK
        TEXT therapist_id FK
        TEXT title
        TEXT frequency
        TEXT priority
        INTEGER done
    }

    DAILY_REPORTS {
        TEXT id PK
        TEXT therapist_id FK
        TEXT report_date
        TEXT check_in_time
        TEXT check_out_time
        INTEGER new_cases
        INTEGER follow_up_cases
        TEXT summary_text
    }

    CLINICAL_RECORDS {
        TEXT id PK
        TEXT client_code
        TEXT client_user_id FK
        TEXT therapist_id FK
        TEXT diagnosis
        TEXT mse_json
        TEXT retention_until
    }

    PSYCHOMETRIC_TOOLS {
        TEXT id PK
        TEXT name
        TEXT short_name
        TEXT category
        TEXT items_label
        TEXT page_href
        INTEGER is_interactive
        TEXT global_mode
    }

    PSYCHOMETRIC_PERMISSIONS {
        TEXT therapist_id PK,FK
        TEXT tool_id PK,FK
        INTEGER enabled
        TEXT duration_type
        INTEGER months
        INTEGER uses_allowed
        INTEGER uses_used
        TEXT expires_at
    }

    PSYCHOMETRIC_REQUESTS {
        TEXT id PK
        TEXT therapist_id FK
        TEXT tool_id FK
        TEXT duration_type
        INTEGER months
        TEXT status
    }

    PSYCHOMETRIC_ASSIGNMENTS {
        TEXT id PK
        TEXT tool_id FK
        TEXT client_id FK
        TEXT therapist_id FK
        TEXT due_date
        TEXT due_time
        TEXT time_to_complete
        TEXT status
    }

    PSYCHOMETRIC_RESULTS {
        TEXT id PK
        TEXT assignment_id FK
        TEXT tool_id FK
        TEXT client_name
        TEXT score_summary
        TEXT scores_json
        TEXT submitted_at
    }

    SESSION_RATINGS {
        TEXT id PK
        TEXT client_name
        TEXT therapist_name
        INTEGER overall_score
        REAL average_score
        INTEGER recommend
    }

    SLEEP_LOGS {
        TEXT id PK
        TEXT client_id FK
        TEXT log_date
        TEXT bed_time
        TEXT awake_time
        INTEGER duration_minutes
    }

    REMINDERS {
        TEXT id PK
        TEXT owner_id
        TEXT title
        TEXT remind_time
        TEXT repeat_rule
        INTEGER snooze_minutes
    }

    NOTIFICATIONS {
        TEXT id PK
        TEXT recipient_id
        TEXT recipient_role
        TEXT title
        TEXT channel
        INTEGER is_read
    }

    NOTIFICATION_PREFERENCES {
        TEXT user_id PK
        TEXT role
        INTEGER in_app
        INTEGER whatsapp
        INTEGER email
    }

    KV_SYNC_STORE {
        TEXT sync_key PK
        TEXT value_json
        TEXT updated_at
    }

    AUDIT_LOG {
        INTEGER id PK
        TEXT actor
        TEXT action
        TEXT entity
        TEXT entity_id
        TEXT created_at
    }

    USERS ||--o| CLIENT_PROFILES : "has client profile"
    USERS ||--o{ CLIENT_PROFILES : "assigned therapist"
    USERS ||--o{ EMERGENCY_CONTACTS : "lists contacts"
    USERS ||--o| THERAPIST_PROFILES : "has therapist profile"
    USERS ||--o| THERAPIST_SETTINGS : "configures settings"
    USERS ||--o{ THERAPIST_LEAVES : "requests leave"
    USERS ||--o{ THERAPIST_LEAVES : "reviews leave"
    USERS ||--o{ PROFILE_CHANGE_REQUESTS : "requests unlock"
    USERS ||--o{ PROFILE_CHANGE_REQUESTS : "reviews unlock"
    USERS ||--o{ ADMIN_MESSAGES : "sends inbox msg"

    USERS ||--o{ SESSION_SLOTS : "owns slot"
    USERS ||--o{ APPOINTMENTS : "books / conducts"
    USERS ||--o| AVAILABILITY_STATUS : "tracks live status"
    USERS ||--o{ VIDEO_ROOMS : "hosts / joins"
    VIDEO_ROOMS ||--o{ SESSION_RECORDINGS : "produces recording"
    FILES_VAULT ||--o{ SESSION_RECORDINGS : "stores video"

    USERS ||--o{ DAILY_TASKS : "assigned / assigns"
    FILES_VAULT ||--o{ DAILY_TASKS : "attachments"
    USERS ||--o{ THERAPIST_SELF_TODOS : "tracks self todos"
    USERS ||--o{ DAILY_REPORTS : "submits report"
    USERS ||--o{ CLINICAL_RECORDS : "owns / documents"

    USERS ||--o{ PSYCHOMETRIC_PERMISSIONS : "granted access"
    PSYCHOMETRIC_TOOLS ||--o{ PSYCHOMETRIC_PERMISSIONS : "governed tool"
    USERS ||--o{ PSYCHOMETRIC_REQUESTS : "requests tool"
    PSYCHOMETRIC_TOOLS ||--o{ PSYCHOMETRIC_REQUESTS : "requested tool"
    PSYCHOMETRIC_TOOLS ||--o{ PSYCHOMETRIC_ASSIGNMENTS : "assigned tool"
    USERS ||--o{ PSYCHOMETRIC_ASSIGNMENTS : "therapist / client"
    PSYCHOMETRIC_ASSIGNMENTS ||--o{ PSYCHOMETRIC_RESULTS : "yields result"
    PSYCHOMETRIC_TOOLS ||--o{ PSYCHOMETRIC_RESULTS : "result for tool"
    USERS ||--o{ SLEEP_LOGS : "logs sleep"
```

### 4.3 Database Table Dictionary (30 SQLite Tables)

| Domain Group | Tables | Purpose |
|---|---|---|
| **1. Users & Profiles (8)** | `users`, `client_profiles`, `emergency_contacts`, `therapist_profiles`, `therapist_settings`, `therapist_leaves`, `profile_change_requests`, `admin_messages` | Auth credentials (`scrypt`), structured addresses, mandatory emergency contacts, locked therapist credentials, theme/leave settings, and admin requests |
| **2. Scheduling & Video (5)** | `session_slots`, `appointments`, `availability_status`, `video_rooms`, `session_recordings` | Calendar slots, bookings, mutual-free availability state, passcode-gated rooms, and 5-year recording archive metadata |
| **3. Binary File Vault (1)** | `files_vault` | Disk-backed file metadata (`database/uploads/`) for homework uploads, audio notes, reference PDFs, and session videos |
| **4. Tasks & Clinical Records (4)** | `daily_tasks`, `therapist_self_todos`, `daily_reports`, `clinical_records` | JPMR/media/homework tasks, therapist self-checklists, daily check-in/out reports (500-word cap), and 8-domain MSE records |
| **5. Psychometrics (5)** | `psychometric_tools`, `psychometric_permissions`, `psychometric_requests`, `psychometric_assignments`, `psychometric_results` | 16-tool catalog, time-bounded therapist grants, approval workflow, client assigned-only visibility, and exported assessment scores |
| **6. Engagement & Alerts (5)** | `session_ratings`, `sleep_logs`, `reminders`, `notifications`, `notification_preferences` | 5-star post-session feedback, bedtime/awake logs, snooze/alarm reminders, and WhatsApp/Email/In-App preferences |
| **7. Sync & Audit (2)** | `kv_sync_store`, `audit_log` | Universal browser-to-SQLite key-value mirror and immutable timestamped operational audit trail |

---

## 5. Implementation & Illustrated Interface Gallery

All screenshots below were captured directly from the live *Healing Mind* application running on `http://127.0.0.1:8080` using headless Chrome (`1440×900`). The green **`● DB Synced`** pill visible in the bottom-left corner confirms live synchronization with `database/healing_mind.db`.

### 5.1 Unified Login Page

The single entry point (`index.html`) authenticates **Clients**, **Therapists**, and **Administrators** by Login ID / Phone Number and password, routing each role to its isolated portal dashboard while offering password recovery and new-client registration links.

![Healing Mind Unified Login Page](report_assets/screenshots/01_login.png)  
*Figure 1.* Unified Login Page (`index.html`) with live SQLite connection badge (`● DB Synced`).

---

### 5.2 Client Registration Page

New clients complete a **4-step clinical registration wizard** beginning with Personal Profile details (`registration_personal_profile/code.html`): Full Name, Date of Birth, Sex, Gender, Email Address, and OTP-verified Phone Number, before proceeding through family context, health history, and clinical consent.

![Healing Mind Client Registration Page](report_assets/screenshots/02_client_registration.png)  
*Figure 2.* Client Registration Page — Step 2 of 4: Personal Profile (`registration_personal_profile/code.html`).

---

### 5.3 Client Landing Page & Dashboard

The Client Dashboard (`client_dashboard/code.html`) welcomes the client, surfaces quick appointment onboarding, summarizes pending/completed daily tasks in the **Action Center**, provides access to **Health Track**, and displays the **Assessment & Tests** panel—which remains strictly empty unless a therapist assigns a specific psychometric tool.

![Healing Mind Client Dashboard](report_assets/screenshots/03_client_dashboard.png)  
*Figure 3.* Client Landing Page & Dashboard (`client_dashboard/code.html`) displaying top navigation, Action Center, Health Track, and assigned-only Assessment & Tests panel.

---

### 5.4 List of Therapists (Client Selection)

Before scheduling a first session, clients browse the searchable **Select a Therapist** directory (`book_an_appointment_therapist_select/code.html`) showing each clinician's qualification, experience, and therapy specialties (Anxiety, Depression, CBT, PTSD, Child Psychology, Addiction, etc.).

![List of Therapists for Client Selection](report_assets/screenshots/05_therapist_list_select.png)  
*Figure 4.* Client Therapist Selection List (`book_an_appointment_therapist_select/code.html`) with specialty tags and search/filter controls.

---

### 5.5 Appointment & Time-Slot Booking Page

After selecting a therapist, clients pick a date and time slot on the appointment booking screen (`book_an_appointment/code.html`). Color-coded pills clearly distinguish **Available**, **Booked**, and **Break** slots, enforcing structured 45-minute sessions with 15-minute buffers.

![Appointment Booking and Time Slot Page](report_assets/screenshots/04_appointment_booking.png)  
*Figure 5.* Appointment & Time-Slot Booking Page (`book_an_appointment/code.html`).

---

### 5.6 Therapist Landing Page & Dashboard

The Therapist Dashboard (`therapist_dashboard_home/code.html`) features the top navigation bar (including **Start Meeting**, **Clients**, **Analytics**, **Tasks**, **`Psychometric Tools`**, **Daily Report**, and **Profile**), a personalized welcome banner with session KPIs, quick action buttons, and the **Monthly Calendar** integrated with **Kerala government holidays**, color-coded slot load indicators (`4B · 3E`, `Busy 7/7`, `Second Saturday`, `Christmas`), and the right-hand daily appointment list.

![Therapist Landing Page and Dashboard](report_assets/screenshots/06_therapist_dashboard.png)  
*Figure 6.* Therapist Landing Page & Calendar Dashboard (`therapist_dashboard_home/code.html`) showing Kerala government holidays, session counts, and the `Psychometric Tools` tab.

---

### 5.7 Admin Landing Page & Executive Dashboard

The Admin Overview (`admin_dashboard_overview/code.html`) features sticky top tabs (including **`Tools List`** and **`Psychometrics`**), a scroll-spy subbar, the *Welcome to Healing Mind* clinical team hero banner, real-time operational KPI cards (`12` Total Therapists, `10` Online Therapists, `3` Active Sessions, `185` Total Clients, `4.8/5` Satisfaction), and period-filtered **Client Analytics** (`Day`, `Week`, `Month`, `Year`).

![Admin Landing Page and Executive Dashboard](report_assets/screenshots/07_admin_dashboard.png)  
*Figure 7.* Admin Executive Dashboard (`admin_dashboard_overview/code.html`) displaying team hero, live KPIs, and registration/follow-up analytics.

---

### 5.8 Admin Therapist Directory & Benchmark Performance

The **Admin Therapist Directory** (`admin_therapist_directory/code.html`) lists all registered clinicians on the left and displays detailed credentials, bookings, new/follow-up counts, active hours, and a **Daily Booking Performance vs. Benchmark** line graph on the right (where benchmark = half of daily slots rounded up; blue ≥ benchmark, red < benchmark).

![Admin Therapist Directory and Performance Graph](report_assets/screenshots/08_admin_therapist_directory.png)  
*Figure 8.* Admin Therapist Directory (`admin_therapist_directory/code.html`) showing Dr. John Sebastian's benchmark performance graph and complete therapist roster.

---

### 5.9 Video Conferencing & Mutual-Free Start Meeting Hub

*Healing Mind* enforces a **dedicated in-app video workflow** with no third-party meeting links:

1. **Client Security Gate (`video_session/code.html`):** Blocks entry until the assigned therapist opens the room and verifies identity, enforcing HD `1080p`, dedicated-app-only access, and visible recording consent.
2. **Therapist Start Meeting Hub (`therapist_start_meeting/code.html`):** Enables instant meeting creation only when **both therapist and client are marked `Free`** (`● Both Free — Ready to Start`).

![Video Conferencing Waiting Gate](report_assets/screenshots/09_video_conferencing.png)  
*Figure 9.* Dedicated HD Video Consultation Security Gate (`video_session/code.html`) preventing unauthorized or premature entry.

![Therapist Start Meeting Mutual-Free Hub](report_assets/screenshots/15_therapist_start_meeting.png)  
*Figure 10.* Start Meeting Video Hub (`therapist_start_meeting/code.html`) verifying mutual-free readiness before opening a secure session room. *(Captured under an admin test session; displays the active therapist name during clinician sign-in.)*

---

### 5.10 Psychometric Tools Library, Permissions & Live Questionnaires

The platform integrates **16 psychometric tools** (`10` interactive forms with built-in scoring guides + `6` catalog-planned scales), synchronized across `shared/psychometric_permissions.js`, SQLite `psychometric_tools`, and `POST /api/psychometric/results`.

#### Full Catalog & Role-Based Views

![Psychometric Tools Library Admin View](report_assets/screenshots/10b_psychometric_tools_admin.png)  
*Figure 11.* Unified Psychometric Tools Library (`psychometric_assessments/code.html`, Admin view) showing all **16 tools**, `Developmental` / `Child & Adolescent` / `Personality` / `Cognitive (IQ)` / `Clinical & Mood` filters, and **`Form + Scoring`** badges.

![Admin Psychometric Permissions Console](report_assets/screenshots/16_admin_psychometric_permissions.png)  
*Figure 12.* Admin Psychometric Tool Permissions & Availability Console (`admin_psychometric_permissions/code.html`) managing pending therapist access requests (`PREQ-1001`), duration grants (`One-Time`, `1 Week`, `1 Month`, `Multi-Month`, `1 Year`, `Unlimited`), and revocations.

![Client Assessment & Tests View](report_assets/screenshots/10_psychometric_tools_library.png)  
*Figure 13.* Client **Assessment & Tests** view (`psychometric_assessments/code.html`), enforcing assigned-only visibility (shows only `EPQ-R` because it is actively assigned to the client).

#### Interactive Questionnaires & Built-In Scoring Manuals

![PHQ-9 Questionnaire](report_assets/screenshots/11_psychometric_phq9.png)  
*Figure 14.* Exact line-by-line **Patient Health Questionnaire-9 (PHQ-9)** (`psychometric_assessments_phq9/code.html`) with live *For Office Coding* totals, `0–27` severity guide, Item 9 safety notice, CSV/JSON download, and SQLite export.

![Developmental Screening Test DST](report_assets/screenshots/12_psychometric_dst.png)  
*Figure 15.* Exact 88-milestone **Developmental Screening Test (DST)** (`psychometric_assessments_dst/code.html`) with auto Chronological Age, credit-based Developmental Age, `DQ = (DA / CA) × 100`, inline Scoring Manual card, and CSV/JSON/SQLite export.

![EPQ-R 100-Item Questionnaire](report_assets/screenshots/14_psychometric_epqr.png)  
*Figure 16.* Exact **100-item Eysenck Personality Questionnaire-Revised (EPQ-R)** (`psychometric_assessments_epq_r/code.html`) featuring exact P/E/N/L scoring keys (`32 / 23 / 24 / 21`), references, CSV/JSON download, and SQLite export.

*(Additional live interactive tools not pictured: **Vanderbilt ADHD Teacher Rating Scale** [35+8 items], **Vanderbilt ADHD Parent Rating Scale** [47+8 items], **CARS2 Licensed Score-Entry Sheet** [copyright-safe WPS companion: 15 ST/HF domains + 7 unscored intake areas], **Locus of Control (IPC)**, **Raven's SPM**, **YPI-V**, and **AICS**.)*

---

### 5.11 SQLite Database Console

The **Admin Database Console** (`admin_database_console/code.html`) provides live inspection across all **30 SQLite tables**, displaying real-time row counts, DB file size (`296.0 KB`), Push/Pull browser-to-SQLite sync controls, and full JSON database backup export.

![Admin SQLite Database Console](report_assets/screenshots/13_admin_database_console.png)  
*Figure 17.* Admin SQLite Database Console (`admin_database_console/code.html`) connected live to `database/healing_mind.db` (`30` tables, `63` baseline rows, `296.0 KB`).

---

## 6. Results and Analysis

- **End-to-End Psychometric Tool Verification:** All **6** recently built/audited questionnaires (`DST`, `PHQ-9`, `Vanderbilt Teacher`, `Vanderbilt Parent`, `EPQ-R`, `CARS2`) passed automated Node.js verification for inline JS syntax, exact item counts (`88`, `9`, `35+8`, `47+8`, `100`, `15+15`), exact EPQ-R 1–100 scoring bijection, CSV/JSON export controls, inline scoring guides, permissions registration, and live SQLite persistence via `POST /api/psychometric/results` (`201 Created`) and `GET /api/psychometric/results` (`200 OK`).
- **Role-Based Access & Copyright Compliance:**
  - Clients are blocked from opening unassigned questionnaires (verified via live restriction screen in headless Chrome before admin seeding).
  - Therapists only see their own assigned clients (`GET /api/therapists/:id/clients`) and locked psychometric tools display a gray hover prompt (*"Not Available — Request to Admin for access"*).
  - **CARS2 Copyright Safeguard:** Verbatim copyrighted Western Psychological Services (`© 2010 WPS`) anchor paragraphs, norm conversion tables, and QPC questionnaire sentences are intentionally excluded; the app ships a copyright-safe licensed companion score-entry sheet instead.
- **Visual Screenshot Audit:** All **17 embedded screenshots** in `report_assets/screenshots/` were captured from the live local server with full Tailwind CSS, Google Fonts, Material Symbols icons, and images loaded, and visually inspected to confirm layout integrity and live `● DB Synced` status.

---

## 7. Conclusion and Future Scope

*Healing Mind* demonstrates a cohesive, role-separated tele-psychology and psychometric assessment platform backed by a real 30-table SQLite database, complete inter-portal navigation, Kerala holiday-aware scheduling, mutual-free dedicated video conferencing workflows, and 10 interactive psychometric tools with built-in scoring guides and export pipelines.

### Future Scope

1. **Production WebRTC Media Signaling:** Add a WebSocket signaling server with STUN/TURN relays for multi-network HD peer-to-peer consultations and encrypted server-side recording storage.
2. **Server-Side RBAC & JWT Sessions:** Enforce server-issued HTTP-only session tokens on every REST API route (including `POST /api/psychometric/results` and `/api/tables/*`) alongside existing salted `scrypt` password hashing.
3. **Automated Multi-Channel Messaging:** Connect WhatsApp Business API, SMTP/SendGrid, and Web Push services to dispatch automated appointment alerts, morning schedule digests, and end-of-session reminders.
4. **Remaining Catalog Scales:** Digitize the remaining 6 catalog-planned scales (`GAD-7`, `Big 5`, `16PF`, `NEO PI-R`, `WAIS`, `PSS`) under appropriate licensing agreements, plus add an optional client-side JSON/CSV norm-table importer for licensed WPS CARS2 deployments.
5. **Cloud Database Migration:** Migrate `database/schema.sql` to PostgreSQL with encrypted object storage (S3/GCS) and automated 5-year clinical archive retention policies.

---

## References

Beck, J. S. (2021). *Cognitive behavior therapy: Basics and beyond* (3rd ed.). Guilford Press.

Eysenck, S. B. G., Eysenck, H. J., & Barrett, P. (1985). A revised version of the psychoticism scale. *Personality and Individual Differences*, *6*(1), 21–29. https://doi.org/10.1016/0191-8869(85)90026-1

Jacobson, E. (1938). *Progressive relaxation*. University of Chicago Press.

Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. *Journal of General Internal Medicine*, *16*(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x

Scheibe, V. M., Menegol, R., Brenner, A. M., Souza, G. R. de, Almiro, P. A., & Rocha, N. S. da. (2021). The Eysenck Personality Questionnaire Revised – Abbreviated (EPQR-A): Psychometric properties of the Brazilian Portuguese version. *Trends in Psychiatry and Psychotherapy*, *45*. https://doi.org/10.47626/2237-6089-2021-0342

Schopler, E., Van Bourgondien, M. E., Wellman, G. J., & Love, S. R. (2010). *Childhood Autism Rating Scale, Second Edition (CARS2) manual*. Western Psychological Services.

Wolraich, M. L., Lambert, W., Doffing, M. A., Bickman, L., Simmons, T., & Worley, K. (2003). Psychometric properties of the Vanderbilt ADHD Diagnostic Parent Rating Scale in a referred population. *Journal of Pediatric Psychology*, *28*(8), 559–568. https://doi.org/10.1093/jpepsy/jsg046

World Health Organization. (2022). *World mental health report: Transforming mental health for all*. World Health Organization.
