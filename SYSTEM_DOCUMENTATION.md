# Healing Mind Platform — Complete System Documentation

> **Document Version:** 2.0 (December 2026)  
> **Application Type:** Static Multi-Page Web Application Prototype (HTML5 + Tailwind CSS CDN + Vanilla ES6 JavaScript)  
> **Persistence Layer:** Browser `localStorage` + IndexedDB (`HealingMindFilesDB`)  
> **Roles Supported:** Client · Therapist · Administrator  
> **Repository Scale:** Root `index.html` · 50 named module directories (`code.html`) + 1 misc folder (`New folder/code.html`) · 6 shared JavaScript engines (`shared/`)

---

## 1. System Overview

**Healing Mind** is a role-based tele-psychology, psychometric assessment, daily therapeutic task adherence, and clinical practice management platform built for mental health clinics, psychologists, administrators, and clients.

It unifies workflows that are traditionally fragmented across disconnected tools:
- **Client Onboarding & Profile Safety:** Multi-step registration, clinical consent, immutable core demographics, 8-field structured address, minimum 2 emergency contacts, nearest police station GPS location, and automated front-face photo clarity validation.
- **Holiday-Aware Scheduling:** Kerala government holiday calendar (Sundays, 2nd Saturdays, public holidays) with color-coded slot availability, new-user therapist selection, and live cross-tab database synchronization.
- **Objective Therapeutic Task Verification:** Daily morning **JPMR (Jacobson's Progressive Muscle Relaxation)** task, uninterrupted audio/video playback verification (no manual done button for media), IndexedDB file upload auto-completion for homework, manual completion for physical wellness/diet tasks, and sleep-cycle bedtime/awake tracking.
- **Dedicated First-Party Video Conferencing & Mutual Availability:** Therapist-created single-session rooms (`HM-ROOM-XXXX` + 6-digit access code), **Start Meeting** hub gated on mutual availability (`therapist === 'free' && client === 'free'`), mandatory active camera & microphone enforcement, transparent consent-based visible `REC` recording saved to IndexedDB, and 5-minute wrap-up reminders.
- **Therapist Clinical Suite:** Welcome dashboard, live calendar & Today's Sessions, **Start Meeting** hub, **Clients & Records** directory (`Client ID`, `Name`, `Registration Date`, `First Session`, `Last Session`, `Age`, `Gender`, 5-tab record viewer), Practice Analytics (SVG graphs + client ratings), dual-tab Task Hub (Self To-Do + multi-task Client Assigner with voice notes & file attachments), Daily Clinical Report (500-word summary limit), locked Profile with Admin Update Requests, Settings (live themes, leaves, weekly offs, password update), and a 3-diamond vertical overflow menu (`◆◆◆`).
- **Executive Admin Oversight:** Dynamic top navigation, *Welcome to Healing Mind* hero with offline-safe fallback collage, app-wide KPIs, Client & Slot Analytics (Day/Week/Month/Year), Therapist Directory with **Blue/Red benchmark line graphs** (`⌈Slots ÷ 2⌉`), leave management, Admin Inbox (Approve/Reject), and Client Master File with 5-year archive retention and session recording playback.
- **Cross-Cutting Engines:** Clock alarms & reminders (snooze, Web Audio tones, vibration, `.ics` export), therapist daily morning digest notifications, and WhatsApp (`wa.me`) / Email (`mailto:`) / In-App multi-channel alerts matrix.

---

## 2. High-Level Architecture

```mermaid
flowchart TD
    Auth["index.html — Unified Role Authentication & RBAC"] --> Client["Client Portal<br/>(Dashboard, Schedule, Tasks, Health, Profile, Feedback)"]
    Auth --> Therapist["Therapist Portal<br/>(Schedule, Start Meeting, Clients, Analytics, Tasks, Daily Report, Profile, Settings)"]
    Auth --> Admin["Admin Portal<br/>(Executive Overview, Therapist Directory, Client Master File, QA & HR)"]

    Client --> Video["video_session/code.html<br/>(HD Room • Room Code • Mandatory A/V • Visible REC)"]
    Therapist --> Video
    Client --> Utils["Cross-Cutting Utilities<br/>(reminders/ · notification_center/ · psychometric_assessments*)"]
    Therapist --> Utils
    Admin --> Utils

    Client --> Shared["Shared JS Engines (shared/)<br/>files_db.js · notifications.js · notif_channels.js<br/>reminders_engine.js · therapist_nav.js · therapist_theme.js"]
    Therapist --> Shared
    Admin --> Shared

    Shared --> LS[("localStorage<br/>Structured Records & Cross-Tab Events")]
    Shared --> IDB[("IndexedDB: HealingMindFilesDB<br/>Homework, Voice Notes, Reference Files & Videos")]
```

### Technology Stack

| Layer | Technology / Browser API | Purpose |
| :--- | :--- | :--- |
| **Markup & Layout** | HTML5, Semantic Sections | Multi-page portal architecture (zero build pipeline required) |
| **Styling & Icons** | Tailwind CSS (CDN), Google Fonts (`Public Sans`), Material Symbols Outlined | Responsive desktop/mobile UI, color-coded status systems, live theming |
| **Application Logic** | Vanilla ES6+ JavaScript | Role navigation, validation, SVG charts, cross-tab `storage` sync |
| **Structured Persistence** | Web Storage API (`localStorage`) | Users, slots, tasks, availability, rooms, reports, ratings, leaves, settings |
| **Binary Persistence** | IndexedDB (`HealingMindFilesDB`) | Homework uploads, therapist reference files, voice notes, session video blobs |
| **Media & Audio** | `getUserMedia`, `getDisplayMedia`, `MediaRecorder`, Web Audio API | HD video capture, screen sharing, voice notes, alarm tones, session chimes |
| **Device & Calendar** | Notification API, Vibration API, Geolocation API, iCalendar (`.ics`) | Reminders, haptics, police station GPS, calendar export |
| **Static QA** | Node.js verification scripts | Inline JS syntax (`new Function`), local path/link, DOM ID, and logic checks |

---

## 3. Navigation & Role Portals

### 3.1 Client Portal
- **Entry / Onboarding:** `index.html` → `registration_personal_profile/` → `registration_health_history/` → `registration_family_context/` → `registration_clinical_consent/`.
- **New-User Routing:** Unbooked new users are routed to select a therapist (`book_an_appointment_therapist_select/`) before scheduling (`client_schedule/`).
- **Dashboard (`client_dashboard/code.html`):** Next session card, **Join Video (In-App)** button (highlights green automatically when therapist opens a room), live **Status: Free for Meeting / Busy** toggle synced with the therapist's **Start Meeting** tab, Action Center task summary, **Session Feedback** link, notifications bell, and reminders.
- **Schedule (`client_schedule/code.html`):** Split layout — searchable therapist list on the left, personalized calendar/slots on the right. Default view displays Kerala government holidays.
  - **Slot Status Colors:** Red = Holiday · Gray = All slots filled · Blue = Slots available · Green = Selected slot / Appointment date.
- **Daily Tasks (`daily_tasks_progress/code.html`):** Pending (**Green**), Completed (**Gray**), Expired/Missed (**Red**). Default daily morning task: **JPMR**. Displays therapist reference downloads and inline `<audio>` voice notes.
- **Health Tracking (`health_track/code.html`):** Sleep cycle bedtime/awake time markers, daily wellness tracking.
- **Profile (`client_profile/code.html`):** Read-only confidential fields (name, age, gender), editable 8-box address (house, street, city, post office, pin code, district, state, country), alternative phone number, minimum 2 mandatory emergency contacts, nearest police station location, and automatic front-face photo clarity check (unclear/masked images removed from dashboard while archived for reference).
- **Post-Session Feedback (`session_feedback/code.html`):** 6-question 5-star rating scale (overall, problem addressed, listened well, communication, video conference experience, satisfaction), anonymous toggle, recommendation, and feedback/suggestions text areas.

### 3.2 Therapist Portal
All **8 therapist portal pages** share the sticky dynamic top navigation bar (`shared/therapist_nav.js`) with scroll compaction, scroll progress bar, and the **3-diamond vertical overflow menu (`◆◆◆`)** (Settings, Leave Application `#secLeave`, Reminders with badge, Contact Admin modal, Logout).

| Top Nav Tab | File Path | Core Functionality |
| :--- | :--- | :--- |
| **Schedule** | `therapist_dashboard_home/code.html` | Welcome hero with therapist photo, quick **Start Meeting** CTA, monthly calendar synced with Kerala holidays & leaves, right-side clicked-date appointments, live DB-synced *Today's Sessions* (with **Video Room** launch button), daily/monthly session summaries |
| **Start Meeting** | `therapist_start_meeting/code.html` | Live mutual-availability hub: Therapist status (`Free` / `Busy` / `Away`), Client Availability Board with search/filters, **strict mutual-free gate** (`therapist === 'free' && client === 'free' && activeRooms === 0`), Ping Client, instant room launch (`HM-ROOM-XXXX`), Active Rooms & Recent Meetings Log |
| **Clients** | `therapist_clients/code.html` | Client directory (`My Clients` / `All Clinic Clients`) showing **Client ID, Name, Registration Date, First Session Date, Last Session Date, Age, Gender**, and **Read / View** button opening a 5-tab clinical record view (Overview, Case History & MSE, Sessions & Daily Reports, Documents & Tasks, Video Recordings) with Print support |
| **Analytics** | `practice_analytics/code.html` | Total clients, revisits/follow-ups, monthly cases, Day/Week/Month SVG line graph, and live client 5-star rating summaries |
| **Tasks** | `daily_task_assignment_cbt_plan/code.html` | Dual-tab hub: **To-Do for Self** (auto-updating uncompleted tasks, assignment checks, daily blog check, per-session case history check) & **Assign for Client** (client dropdown, multi-task batch builder, `MediaRecorder` voice notes, IndexedDB reference file uploads, notify date/time, due date/time, filterable review history) |
| **Daily Report** | `therapist_daily_report/code.html` | Check-in time, estimated check-out time, work mode, live New vs. Follow-Up counts, per-case brief history (Patient ID, name, symptoms, chief problem, MSE, follow-up date, tasks), **500-word enforced daily summary**, print view, and archive |
| **Profile** | `therapist_profile/code.html` | Full identity (name, pronouns, sex, gender, RCI), 8-box address, emergency contacts, police station GPS & history, education, experience, therapy skills (CBT, REBT, couple, anxiety, etc.), 250-word bio; **locked after submission** with **Request Admin Update** modal |
| **Settings** *(via `◆◆◆`)* | `therapist_settings/code.html` | 7 color presets + custom primary/accent/background pickers (live via `shared/therapist_theme.js`), single/range leave calendar, weekly off days & working hours, and **Update Password** form updating `healingMindUsers` |

### 3.3 Admin Portal
- **Executive Overview (`admin_dashboard_overview/code.html`):** Dynamic top tabs, *Welcome to Healing Mind* hero banner (team photo with offline-safe portrait collage fallback), 5 app KPIs (total therapists, online therapists, active sessions, total clients, satisfaction), Client Analytics Day/Week/Month/Year grouped bar chart, Slot Analytics (All/Individual Therapist × Day/Week/Month/Year highlighting *Major Bookings* and *Mostly Empty* slots), and live Admin Inbox with Approve/Reject controls for therapist messages and profile change requests.
- **Therapist Directory (`admin_therapist_directory/code.html`):** Master-detail view of all therapists showing booking history, new cases, active hours, **Blue/Red benchmark performance line graph**, leave balances (total/used/pending + approval controls), education, certificates, licenses, and contact details.
- **Clients Master File (`client_management/code.html`):** Searchable table (ID, Name, Therapist, Age, Sessions, Registration Date, Last Session). Clicking any client opens a 5-tab master archive: *Case History & MSE*, *Session Video Recordings* (`<video>` playback + upload), *Documents & Files*, *Updated Details & Audit*, and *5-Year Session History*.
- **Additional Admin Modules:** `admin_client_case_history_review/`, `client_management_session_privacy_assignment/`, `clinical_oversight_qa/`, `operations_hr_management/`, `therapist_presence_monitor/`, `therapist_presence_availability_monitor/`.

---

## 4. Shared JavaScript Engines (`shared/`)

| File | Responsibility |
| :--- | :--- |
| `shared/files_db.js` | IndexedDB wrapper (`HealingMindFilesDB`) for storing/retrieving binary blobs (homework submissions, reference PDFs/docs/images, therapist voice notes, consented session video recordings) with metadata mirrored to `healingMindFilesMeta_v1`. |
| `shared/therapist_nav.js` | Dynamic sticky header compaction on scroll, gradient scroll progress bar, smooth-scroll spy section pills (`[data-scroll-spy-bar]`), URL hash offset handling, and therapist-only **3-diamond vertical overflow menu (`◆◆◆`)** + **Contact Admin** modal. |
| `shared/therapist_theme.js` | Applies therapist-selected dashboard color presets or custom hex colors live across therapist pages via CSS variables. |
| `shared/reminders_engine.js` | Cross-role reminder & alarm polling engine (every 10 s), Web Audio alarm tones, volume control, Browser Notifications, `navigator.vibrate`, snooze options (5/10/15/30 min), deduplication (`healingMindRemindersFired_v1`), and header alarm badge. |
| `shared/notifications.js` | Role-aware notification bell panel, next-session/pending-task alerts, therapist **daily morning digest** (booked count/times, empty slots, pending tasks, next slot booked), and active-session reminders. |
| `shared/notif_channels.js` | Multi-channel alert dispatcher & preferences matrix supporting **WhatsApp** (`wa.me`), **Email** (`mailto:`), and **In-App** alerts by role/duty, with dispatch log (`healingMindNotifLog_v1`). |

---

## 5. Complete Module Directory

| Domain | Directories (`<dir>/code.html`) |
| :--- | :--- |
| **Root Entry** | `index.html` (Unified Sign-In & Role Routing) |
| **Auth & Onboarding** | `unified_secure_login`, `client_login_mfa`, `account_recovery`, `registration_personal_profile`, `registration_health_history`, `registration_family_context`, `registration_clinical_consent` |
| **Client Portal** | `client_dashboard`, `client_dashboard_appointment_states`, `client_dashboard_with_assessment_tab`, `client_schedule`, `book_an_appointment`, `book_an_appointment_therapist_select`, `monthly_booking_calendar`, `payment_gateway`, `daily_tasks_progress`, `health_track`, `client_profile`, `session_feedback` |
| **Psychometric Assessments** | `psychometric_assessment_portal`, `psychometric_assessments`, `psychometric_test_questionnaire_area`, `psychometric_assessments_phq9`, `psychometric_assessments_epq_r`, `psychometric_assessments_aics`, `psychometric_assessments_raven_spm`, `psychometric_assessments_locus_of_control`, `psychometric_assessments_youth_problem_inventory` |
| **Therapist Portal** | `therapist_dashboard_home`, `therapist_start_meeting`, `therapist_clients`, `practice_analytics`, `daily_task_assignment_cbt_plan`, `therapist_daily_report`, `therapist_profile`, `therapist_settings`, `therapist_schedule_grid`, `therapist_schedule_patient_details_notes` |
| **Admin Portal** | `admin_dashboard_overview`, `admin_therapist_directory`, `client_management`, `admin_client_case_history_review`, `client_management_session_privacy_assignment`, `clinical_oversight_qa`, `operations_hr_management`, `therapist_presence_monitor`, `therapist_presence_availability_monitor` |
| **Telehealth & Cross-Role** | `video_session`, `reminders`, `notification_center`, `serene_clinical` |

*(Plus `New folder/code.html` — legacy placeholder folder present in workspace.)*

---

## 6. Data Design & Persistence Schema

### 6.1 Primary `localStorage` Keys

| Storage Key | Scope / Purpose |
| :--- | :--- |
| `healingMindUsers` | User registry keyed by ID/phone (name, role, password, DOB, gender, address, emergency contacts, police station, `profilePhoto`, `profilePhotoStatus`, `passwordUpdatedAt`). |
| `loggedInUser` / `userRole` / `isNewUser` / `isFollowUpState` / `selectedTherapist` | Active session routing & onboarding state flags. |
| `healingMindSessionsDB_v1` | Per-date (`YYYY-MM-DD`) array of time slots (`time`, `state`, `clientName`, `sessionType`, `label`). |
| `upcomingAppointment` | Active booked appointment overlay (`therapist`, `date`, `dateISO`, `time`, `price`). |
| `healingMindAvailability_v1` | Live mutual availability map (`{ therapists: { [id]: { status, activeRoomId, updatedAt } }, clients: { [key]: { status, note, updatedAt } } }`). |
| `healingMindVideoRooms_v1` | Dedicated single-session rooms (`roomId`, 6-digit `passcode`, `therapistId`, `clientId`, `clientName`, `duration`, `sessionType`, `meetingMode`, `status`: `open` / `in_progress` / `ended`). |
| `healingMindSessionVideos_v1` | Metadata linking recorded IndexedDB video blobs to Admin & Therapist Client IDs (`PT-1001`, etc.) for 5-year archiving. |
| `healingMindDailyTasks_v2` | Assigned client tasks (including daily JPMR, media duration, `notifyDate/Time`, `dueDate/Time`, `referenceFileId`, `audioNoteId`, completion log, `fileId`). |
| `healingMindTherapistSelfTodos_v1` & `healingMindTherapistWorkflow_v1` | Therapist personal checklists, assignment verification, daily blog check, and session case-history completion states. |
| `healingMindDailyReports_v1` | Per-date therapist daily reports (check-in/out, work mode, cases, symptoms, chief problem, MSE, follow-up date, tasks, 500-word summary). |
| `healingMindTherapistProfile_v1_<id>` | Locked therapist credentials, education, experience, skills, police station GPS & history, 250-word bio. |
| `healingMindProfileChangeRequests_v1` | Change-request tickets submitted by therapists to unlock/update locked profile fields. |
| `healingMindTherapistSettings_v1` & `healingMindTherapistLeaves_v1` | Live color theme presets/custom hexes, weekly off days, clinic hours, and leave dates. |
| `healingMindSessionRatings_v1` | 6-question 5-star post-session feedback ratings, averages, recommendations, feedback, and suggestions. |
| `healingMindSleepLogs_v1` | Client sleep cycle bedtime & awake timestamps. |
| `healingMindReminders_v1` & `healingMindRemindersFired_v1` | User clock alarms, repeat rules, tones, vibration, snooze config, and fire-deduplication keys. |
| `healingMindNotifPrefs_v1`, `healingMindNotifLog_v1`, `healingMindTherapistUpdates`, `healingMindTherapistMorningDigest_v1` | Multi-channel WhatsApp/Email/App alert preferences, dispatch log, therapist updates, and once-per-day morning digest dedupe. |
| `healingMindAdminMessages_v1` | Messages sent from therapists to Clinic Admin via the `◆◆◆` overflow menu. |
| `healingMindFilesMeta_v1` & `healingMindPhotoArchive` | Metadata mirror for IndexedDB files and archived client profile photo references. |

### 6.2 IndexedDB Binary Vault
- **Database Name:** `HealingMindFilesDB` (store: `files`)
- **Stored Categories:** `homework_submission`, `reference_file`, `audio_note`, `session_video`
- **Access API:** `window.HealingMindFilesDB.saveFile(...)`, `.getFile(id)`, `.listFiles(...)`, `.deleteFile(id)`

---

## 7. Key Business Rules & Algorithms

1. **Mutual-Availability Gate (`therapist_start_meeting/code.html`):**
   - Starting an instant meeting is permitted **strictly when**:
     ```js
     therapistStatus === 'free' && activeRoomsForTherapist.length === 0 && clientStatus === 'free'
     ```
   - Launching creates `HM-ROOM-XXXX` + 6-digit code, flips therapist status to `busy`, sets matching slot today to `On Going`, and sends a notification. Ending the room returns therapist status to `free`.
2. **Therapist Daily Booking Benchmark (`admin_therapist_directory/code.html`):**
   $$\text{Benchmark} = \lceil \text{Slots per Day} \div 2 \rceil$$
   - Example: `5 slots/day` → `Benchmark = 3`.
   - Days with bookings `>= Benchmark` render in **blue** (*Good Performance*); days `< Benchmark` render in **red** (*Poor Performance*).
3. **Objective Task Completion (`daily_tasks_progress/code.html`):**
   - **Audio / Video (incl. JPMR):** Must play uninterrupted; pausing/seeking/switching tabs resets progress — no manual "Done" button.
   - **Homework:** Auto-completes upon valid image/DOC/DOCX/PDF upload saved to IndexedDB.
   - **Physical Wellness / Diet:** Manual completion permitted.
4. **Daily Report Word Limit (`therapist_daily_report/code.html`):** Enforced maximum of **500 words** for the daily clinical summary.
5. **Therapist Profile Immutability (`therapist_profile/code.html`):** Once submitted, fields are locked (`disabled = true`). Updates require a **Request Admin Update** ticket reviewed in the Admin Inbox.
6. **5-Year Archive Retention (`client_management/code.html`, `therapist_clients/code.html`):** Every client record computes and displays its retention expiry date as `Registration Date + 5 Years`.
7. **Dedicated First-Party Video Security (`video_session/code.html`):**
   - Authorized therapist creates the room near session time; clients wait on `#waitingRoomView` until open, then pass account authorization + 6-digit single-session passcode gate.
   - **Mandatory Video & Audio ON:** Locked active throughout the session; interruption pauses call timer & recording with reconnect overlay.
   - **Therapist Wrap-Up Chime:** Alerts 5 minutes before end of 50-minute session and again at `50:00`.

---

## 8. Ethical & Privacy Safeguards

- **No Covert / Secret Recording:** Recording therapy sessions without participant knowledge violates clinical ethics and privacy/consent law. Accordingly, `video_session/code.html` explicitly **rejects covert recording** and enforces:
  1. Pre-session disclosure notice & mandatory consent checkbox for participants.
  2. Persistent, visible pulsing **`REC`** indicator and banner during recording.
- **Role-Based Access Controls:** Clients cannot access therapist-only assignment or admin oversight workflows; video rooms restrict entry strictly to the owning therapist and concerned client.

---

## 9. How to Run Locally

Because the application is a pure static HTML/JS/CSS prototype with no build step:
1. Open `c:\Users\John\Desktop\stitch_healing_mind_platform\index.html` in Chrome or Edge — **or** serve the directory locally (recommended for camera/mic APIs & IndexedDB reliability):
   ```powershell
   npx serve c:\Users\John\Desktop\stitch_healing_mind_platform
   ```
   *(or Python: `python -m http.server 8080` inside the workspace folder, then open `http://localhost:8080/index.html`).*
2. Test cross-tab synchronization by opening two tabs in the same browser:
   - Tab 1: **Client Dashboard** (toggle `Status: Free / Busy`, watch `Join Video` turn green when a room opens).
   - Tab 2: **Therapist Portal → Start Meeting** (start session only when both show green `Free`).
3. **Note:** Live camera/microphone (`getUserMedia`) requires `localhost` or `https://`.

---

## 10. Known Prototype Limitations & Production Roadmap

| Area | Current Prototype Behavior | Production Target |
| :--- | :--- | :--- |
| **Persistence** | Client-side `localStorage` & IndexedDB (single browser/device) | Centralized REST/GraphQL backend + PostgreSQL / FHIR-compliant store |
| **Authentication** | Plaintext demo credentials in `healingMindUsers` | Salted cryptographic hashing (Argon2id/bcrypt), JWT/HTTP-only sessions, MFA |
| **Video Transport** | Real local HD capture & recording; simulated remote stage | WebRTC signaling server, `coturn` STUN/TURN relays, SFU server-side consented recording |
| **Presence & Sync** | Same-browser cross-tab `storage` events | WebSocket / real-time pub-sub presence service across devices |
| **Notifications & Alarms** | `wa.me` / `mailto:` user-triggered links; open-tab polling | WhatsApp Business Cloud API, SMTP/SES/SendGrid, Web Push Service Workers |
| **Storage Security** | Local browser storage (unencrypted blobs) | KMS-encrypted cloud object storage with automated 5-year lifecycle policies |
| **Automated QA** | Node.js static checks (syntax, links, IDs, logic) | Playwright/Cypress end-to-end visual, media, and WCAG 2.1 AA accessibility suites |

---

## 11. Related Project Documents

- [PROJECT_REPORT_APA.md](PROJECT_REPORT_APA.md) — APA 7th Edition Academic Project Report (Markdown source)
- [PROJECT_REPORT_APA.pdf](PROJECT_REPORT_APA.pdf) — Formatted 19-page APA 7th Edition PDF Report
- [README.md](README.md) — Short project overview
- [registration_login_spec.md](registration_login_spec.md) — Registration & login specification
