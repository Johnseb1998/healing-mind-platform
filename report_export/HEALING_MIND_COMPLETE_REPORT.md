# Healing Mind: An Integrated Tele-Psychology, Psychometric Assessment, and Clinical Practice Management Platform

**Author:** [Student / Author Name]  
**Institution:** [Department / University Name]  
**Course / Program:** [Course Code & Name]  
**Faculty Advisor / Supervisor:** [Supervisor Name]  
**Submission Date:** December 27, 2026  

---

## Acknowledgement

I express my sincere gratitude to my faculty advisor and project supervisor, [Supervisor Name], for continuous guidance, constructive feedback, and academic encouragement throughout the design and development of the *Healing Mind* platform. Their insights into clinical usability, ethical software engineering, and structured documentation shaped the direction of this work.

I also extend my appreciation to the faculty members and staff of [Department / University Name] for providing the academic foundation and technical resources required to complete this project. Special thanks are due to the clinicians and peers whose workflow observations informed the scheduling, psychometric assessment, daily therapeutic task verification, and administrative oversight modules.

Finally, I thank my family and friends for their patience, support, and motivation throughout every iteration of this project.

---

## Abstract

*Healing Mind* is a role-based web application prototype integrating tele-psychology, psychometric assessment, daily therapeutic task adherence, and clinical practice administration for clients, therapists, and clinic administrators. Existing mental healthcare workflows are frequently fragmented across disconnected calendar tools, external video conferencing services, manual paperwork, and unstructured messaging channels, reducing continuity of care and obscuring clinical compliance. To address these challenges, *Healing Mind* was built using an iterative prototyping methodology as a multi-page frontend architecture comprising 48 functional HTML module pages (plus the root authentication entry point) and six shared JavaScript engine modules, styled with Tailwind CSS and backed by client-side `localStorage` and browser IndexedDB storage (`HealingMindFilesDB`). Key implemented capabilities include a Kerala government holiday-aware scheduling calendar, uninterrupted media and file-upload task verification centered on daily Jacobson's Progressive Muscle Relaxation (JPMR), an HD first-party video consultation room featuring room-token access control, mandatory camera/microphone enforcement, and transparent consent-based recording, a therapist daily clinical report with 500-word summary limits, once-submitted locked therapist profiles with admin update requests, a 5-star post-session feedback module, an executive admin portal with benchmark performance graphing and a 5-year client archive, customizable theme/leave/password settings, a global clock-alarm/snooze reminder engine, and multi-channel WhatsApp, email, and in-app notification configuration. Static structural verification confirmed valid JavaScript syntax, resolved links, and consistent DOM references across audited modules. The report concludes with a roadmap for migrating the prototype to a production backend with encrypted storage, WebRTC signaling, and automated messaging APIs.

*Keywords:* tele-psychology, clinical practice management, psychometric assessment, role-based access control, IndexedDB, therapeutic task adherence, WebRTC video consultation, mental health informatics

---

## 1. Introduction

### 1.1 Background

Global demand for accessible, structured, and confidential mental health services has expanded significantly in recent years (World Health Organization, 2022). Digital health platforms play a vital role in bridging treatment gaps by connecting clients with qualified psychologists, standardizing clinical documentation, and supporting between-session therapeutic practices such as Cognitive Behavioral Therapy (CBT) worksheets and Progressive Muscle Relaxation (Beck, 2021; Jacobson, 1938).

Despite widespread adoption of general-purpose scheduling and video tools, clinical practices require domain-specific workflows that preserve confidentiality, document mental status examinations (MSE), verify client homework completion, track clinician performance benchmarks, and maintain multi-year record retention. *Healing Mind* was conceptualized to unify these interdependent functions inside a single role-separated web interface.

### 1.2 Problem Statement

Many mental health clinics operate with fragmented digital tools: appointments are tracked on standalone calendars, therapy sessions occur on third-party video apps, psychometric tests such as the Patient Health Questionnaire-9 (PHQ-9; Kroenke et al., 2001) are administered manually, homework follow-ups occur over informal messaging apps, and clinical reports remain scattered across local documents. This fragmentation produces several operational and clinical problems:

1. **Weak continuity between sessions:** Therapists lack structured verification for between-session exercises, relaxation audio adherence, and uploaded homework.
2. **Confidentiality and access-control risks:** Relying on external third-party video conferencing links exposes sessions to unauthorized link sharing and lacks integrated consent and clinical archiving.
3. **Inefficient clinical administration:** Administrators lack real-time consolidated views of therapist utilization benchmarks, active sessions, pending leave requests, client registrations, and 5-year clinical record archives.
4. **Delayed stakeholder communication:** Clients, therapists, and administrators require role-specific alerts for upcoming sessions, pending tasks, daily morning slot digests, and end-of-session wrap-up reminders.

### 1.3 Objectives

The primary objectives of the *Healing Mind* platform prototype are to:

1. Provide a unified, role-based platform supporting **Clients**, **Therapists**, and **Administrators** with distinct navigation and privileges.
2. Integrate **holiday-aware appointment scheduling** aligned with Kerala government holidays and personalized therapist availability.
3. Enforce **objective daily therapeutic task tracking** (uninterrupted audio/video playback, file-upload homework verification stored in IndexedDB, and manual daily wellness checks) with **JPMR** configured as the default daily morning task.
4. Deliver a **dedicated, first-party HD video consultation room** enforcing participant authorization, single-session room codes, mandatory active audio/video, and transparent consent-based recording connected to a 5-year client archive design.
5. Equip therapists with a **dual-tab Task Hub**, a **Daily Clinical Report** (check-in/check-out, case counts, brief case history, MSE, 500-word summary), **Practice Analytics**, a **locked Profile with Admin update requests**, and customizable **Settings** (dashboard color themes, leave days, working hours, password updates).
6. Equip administrators with an **Executive Overview**, **Client & Slot Analytics** filterable by day/week/month/year, a **Therapist Directory** with benchmark performance graphing, a **Clients Master File** featuring MSE, documents, and video playback, and an **Admin Inbox**.
7. Provide cross-role **Reminders (clock alarms, snooze, vibration, `.ics` export)** and **Multi-Channel Notification configuration** (WhatsApp, Email, and In-App alerts).

### 1.4 Scope of the Project

This project delivers a **functional, interactive frontend web prototype** designed for desktop and mobile browsers without requiring a live backend server during evaluation. Persistent state is managed locally through browser `localStorage` and IndexedDB (`HealingMindFilesDB`) to demonstrate complete end-to-end user journeys, UI logic, validation rules, and inter-module data synchronization across tabs. Production backend concerns—such as server-side authentication hashing, distributed databases, live multi-peer WebRTC signaling/TURN relays, encrypted object storage, and automated WhatsApp Business/SMTP dispatch—are documented within the system architecture limitations and future scope.

---

## 2. System Study

### 2.1 Existing System

In conventional small-to-medium psychological clinics, practice operations rely on disconnected manual and generic digital tools:

- **Appointment booking:** Conducted via phone calls, messaging apps, or spreadsheets without automatic synchronization against regional public holidays or therapist leave schedules.
- **Psychometric assessments:** Paper questionnaires scored manually after sessions, increasing administrative burden and transcription error risk.
- **Homework and self-care tracking:** Verbal instructions or ad hoc messages with no automatic verification that audio/video relaxation exercises were completed uninterrupted.
- **Remote sessions:** Hosted on external third-party conferencing tools requiring separate invitations and manual post-session recording management.
- **Administrative oversight:** Periodic manual compilation of therapist session counts, leave balances, client satisfaction ratings, and clinical audits.

### 2.2 Limitations of Existing Systems

The existing fragmented approach exhibits five critical limitations:

- **Poor adherence visibility:** Self-reported completion of mindfulness or JPMR audio exercises cannot distinguish partial playback from uninterrupted completion.
- **Fragmented security posture:** Sharing third-party meeting URLs outside a controlled application creates access leakage risks and bypasses integrated session consent workflows.
- **Delayed reporting and missed benchmarks:** Without daily automated case summaries or slot-occupancy benchmarks, administrators struggle to detect underutilized schedules early.
- **Lack of unified record retention:** Consent forms, psychometric reports, homework uploads, MSE entries, and recorded sessions are difficult to organize under a 5-year retention schedule.
- **Inconsistent alerting:** Clients and clinicians miss appointments, daily reports, or pending tasks when reminders lack configurable alarm, snooze, and multi-channel preferences.

### 2.3 Proposed System

*Healing Mind* consolidates clinical, therapeutic, and administrative workflows into one browser-based platform organized around three strictly differentiated roles:

- **Client Portal:** Onboarding and clinical consent, therapist selection, Kerala holiday-aware scheduling, daily task center (Green = pending, Gray = completed, Red = expired/missed), sleep-cycle health tracking, psychometric assessments, profile management with face-visibility photo checks and mandatory emergency contacts, authorized HD video room joining, and 5-star post-session rating/feedback.
- **Therapist Portal:** Welcome dashboard synced with live sessions and leave days, practice analytics with day/week/month SVG line graphs and live client ratings, dual-tab Task Hub (Self To-Do + multi-task batch client assignment with audio notes and IndexedDB file storage), Daily Report & Case Log (500-word summary), locked Profile with Admin update requests, Settings (color themes, leave calendar, working hours, password update), dedicated video room creation, morning schedule/task digests, and a 3-diamond vertical overflow menu.
- **Admin Portal:** Executive dashboard with a *Welcome to Healing Mind* team hero, dynamic sticky scroll-spy tabs, live app KPIs, client registration/follow-up and slot utilization analytics (filterable by therapist and day/week/month/year), Therapist Directory with Blue/Red benchmark performance line graphs, Client Master File displaying MSE, documents, video recordings, and 5-year retention dates, plus an Admin Inbox for approving therapist requests.

### 2.4 Feasibility Study

- **Technical Feasibility:** The prototype uses standard web technologies (HTML5, Tailwind CSS CDN, ES6+ JavaScript, Web Audio API, MediaRecorder API, Geolocation API, Vibration API, Web Notifications API, `localStorage`, and IndexedDB) supported natively in modern browsers with zero build pipeline overhead (Mozilla Developer Network [MDN], n.d.-a, n.d.-b).
- **Operational Feasibility:** Role-specific navigation bars, dynamic sticky scroll-spy section tabs, color-coded calendar/task statuses, and instant visual feedback minimize onboarding effort for clinicians, clients, and administrators.
- **Economic Feasibility:** As a client-side prototype leveraging open web standards and browser storage, development and demonstration costs are negligible. Production deployment costs scale predictably with cloud hosting, TURN bandwidth, encrypted storage, and messaging API usage.
- **Legal and Ethical Feasibility:** Telehealth and clinical software require strict respect for privacy, informed consent, and record confidentiality. Accordingly, the video conferencing module enforces **visible recording indicators (`REC`) and explicit pre-session consent**—rejecting covert or secret recording—and tracks 5-year retention expiry dates on archived client records.

---

## 3. Development Methodology

### 3.1 Methodology Model

The platform was developed using an **Iterative and Incremental Prototyping Methodology** aligned with Agile feature delivery. Each functional module was scoped from user requirements, implemented as an independent modular page connected to shared JavaScript engines, statically verified for syntax and reference integrity, and refined immediately based on stakeholder feedback. This approach enabled rapid expansion across Client, Therapist, Admin, and Cross-Role utilities without destabilizing previously completed workflows.

### 3.2 Technology Stack

**Table 1**  
*Technology Stack and Browser APIs Used in Healing Mind*

| Layer / Capability | Technology / API | Purpose in Platform |
|---|---|---|
| Markup & Layout | HTML5, Semantic Sections | Multi-page portal views (48 module directories + `index.html`) |
| Styling & Icons | Tailwind CSS (CDN), Google Fonts (*Public Sans*), Material Symbols Outlined | Responsive mobile/desktop UI, color-coded status systems, custom theming |
| Application Logic | Vanilla JavaScript (ES6+) | Client-side routing, state sync, validation, SVG charting |
| Structured Data Store | Web Storage API (`localStorage`) | Users, sessions, tasks, reports, reminders, ratings, leave days, theme settings |
| Binary File Store | IndexedDB API (`HealingMindFilesDB`) | Real binary storage for homework uploads, reference files, audio notes, and video recordings |
| Audio & Media | Web Audio API, `MediaRecorder`, `getUserMedia`, `getDisplayMedia` | Uninterrupted relaxation tones, voice-note recording, alarm chimes, HD video capture |
| Device & Calendar | Notification API, Vibration API, Geolocation API, iCalendar (`.ics`) | Push alerts, mobile haptic alarms, nearest police station GPS, calendar export |
| Cross-Tab Sync | Window `storage` event | Real-time dashboard, booking, leave, and room updates across open tabs |
| Static Verification | Node.js verification scripts | Automated JS syntax checks, DOM ID lookup, relative link/script validation |

### 3.3 Development Phases

1. **Requirement Elicitation & Onboarding Flows:** Designed role authentication (`index.html`), multi-step client registration, therapist selection, and payment handoff.
2. **Client Experience Modules:** Implemented Kerala holiday-aware scheduling, daily task completion logic (JPMR audio, homework upload, daily checks), sleep-cycle tracking, and client profile validation.
3. **Therapist Operational Suite:** Built welcome dashboard, live session calendar, practice analytics, dual-tab Task Hub with multi-task batching and IndexedDB storage, Daily Clinical Report (500-word limit), locked Profile with Admin update requests, customizable Settings, and the 3-diamond vertical overflow menu.
4. **Admin Governance & Analytics:** Created executive landing page (*Welcome to Healing Mind*), app-wide KPIs, filterable client/slot analytics, Therapist Directory with benchmark line graphs, and Client Master File with MSE, documents, video playback, and 5-year retention indicators.
5. **Cross-Cutting Engagement & Telehealth:** Added dedicated first-party HD video room with access tokens and mandatory audio/video enforcement, global clock-alarm/snooze reminder engine, post-session 5-star ratings, therapist morning digests, end-session wrap-up alerts, and WhatsApp/Email/App notification channels.
6. **Static Quality Verification:** Executed automated Node.js scripts after every major increment to validate script syntax, DOM element bindings, path resolution, and business-rule markers.

### 3.4 Quality Assurance and Verification Strategy

Because the prototype executes entirely in the browser without a compiled build toolchain, each module change was verified using inline Node.js static checks executed via PowerShell-safe here-strings. Checks verified:

- Syntactic validity of every standalone `.js` file and inline `<script>` block using `new Function(...)`.
- Existence on disk of all local `<script src="...">` imports and `<a href="...">` navigation targets.
- Consistency between JavaScript `document.getElementById(...)` lookups, scroll-spy `data-spy-target` attributes, and HTML `id` declarations.
- Mathematical correctness of key rules (e.g., benchmark calculation `Math.ceil(5 / 2) === 3`, classification of 2 vs. 4 bookings/day, and 5-year retention date computation).

---

## 4. System Design

### 4.1 High-Level Architecture

*Healing Mind* follows a **modular client-side architecture** composed of role-specific presentation pages supported by six reusable shared JavaScript engines inside `shared/`.

```mermaid
flowchart TD
    Auth["index.html — Unified Role Authentication"]
    Auth -->|"role: client"| ClientPortal["Client Portal (Dashboard, Schedule, Tasks, Health Track, Profile, Feedback)"]
    Auth -->|"role: therapist"| TherapistPortal["Therapist Portal (Dashboard, Analytics, Task Hub, Daily Report, Profile, Settings)"]
    Auth -->|"role: admin"| AdminPortal["Admin Portal (Overview, Therapists Directory, Clients Archive, QA, HR)"]

    ClientPortal --> VideoRoom["Dedicated HD Video Room (video_session/code.html)"]
    TherapistPortal --> VideoRoom
    ClientPortal --> SharedHub["Cross-Role Hubs (reminders/code.html, notification_center/code.html)"]
    TherapistPortal --> SharedHub
    AdminPortal --> SharedHub

    subgraph SharedEngines["Shared JavaScript Engines (shared/)"]
        FilesDB["files_db.js — IndexedDB Binary Vault"]
        Notif["notifications.js — Bell & Morning Digest"]
        Channels["notif_channels.js — WhatsApp / Email / App"]
        Reminders["reminders_engine.js — Clock Alarm & Snooze"]
        Nav["therapist_nav.js — Sticky Header, Scroll-Spy & 3-Diamond Menu"]
        Theme["therapist_theme.js — Live Dashboard Theme Engine"]
    end

    ClientPortal --> SharedEngines
    TherapistPortal --> SharedEngines
    AdminPortal --> SharedEngines
    VideoRoom --> FilesDB

    SharedEngines --> Storage["Browser Persistence (localStorage + IndexedDB)"]
```

### 4.2 Module Inventory

Across the repository, there are **48 functional module directories** containing `code.html` (plus `index.html` at the root and six shared scripts in `shared/`). **Table 2** summarizes the core operational modules implemented across each domain.

**Table 2**  
*Core Module Inventory of the Healing Mind Platform*

| Domain | Key Modules / Paths | Primary Responsibilities |
|---|---|---|
| Entry & Onboarding | `index.html`, `registration_*`, `book_an_appointment_therapist_select/`, `payment_gateway/` | Role-based sign-in, multi-step registration, consent, new-user therapist selection flow |
| Client Portal | `client_dashboard/`, `client_schedule/`, `daily_tasks_progress/`, `health_track/`, `client_profile/`, `session_feedback/` | Kerala holiday calendar & slot booking, JPMR/homework/daily-check tasks, sleep cycle tracking, validated profile & photo archive, 5-star post-session feedback |
| Psychometric Suite | `psychometric_assessments*` (9 module pages) | Digital administration and scoring views for PHQ-9, EPQ-R, AICS, Raven's SPM, Locus of Control, and Youth Problem Inventory |
| Therapist Portal | `therapist_dashboard_home/`, `practice_analytics/`, `daily_task_assignment_cbt_plan/`, `therapist_daily_report/`, `therapist_profile/`, `therapist_settings/` | Live calendar & session DB, day/week/month SVG analytics & client ratings, dual-tab Self To-Do & batch client task hub, 500-word daily clinical report, locked profile + Admin update requests, color theme, leave calendar & password settings |
| Admin Portal | `admin_dashboard_overview/`, `admin_therapist_directory/`, `client_management/`, `admin_client_case_history_review/`, `clinical_oversight_qa/`, `operations_hr_management/`, `therapist_presence_monitor/` | *Welcome to Healing Mind* hero, dynamic top tabs, app KPIs, client/slot analytics, therapist Blue/Red benchmark graphs, 5-year client archive with MSE, documents & video recordings, Admin Inbox |
| Telehealth & Utilities | `video_session/`, `reminders/`, `notification_center/` | First-party HD video room with access control, mandatory audio/video & consent recording, clock alarms/snooze/`.ics` export, WhatsApp/Email/App alert matrix |
| Shared Engines | `shared/files_db.js`, `shared/notifications.js`, `shared/notif_channels.js`, `shared/reminders_engine.js`, `shared/therapist_nav.js`, `shared/therapist_theme.js` | Binary storage, notification panels & digests, multi-channel dispatchers, background alarm polling, sticky scroll-spy & 3-diamond overflow menu, live theming |

### 4.3 Data Design and Persistence Schema

The platform separates lightweight structured records (`localStorage`) from large binary payloads (IndexedDB). **Table 3** catalogs the primary persistence stores.

**Table 3**  
*Primary Client-Side Persistence Stores*

| Storage Key / DB | Storage Medium | Purpose & Contents |
|---|---|---|
| `healingMindUsers` | `localStorage` | User registry keyed by ID/phone (name, role, password, updated profile fields, `passwordUpdatedAt`) |
| `healingMindSessionsDB_v1` | `localStorage` | Per-date therapist slot arrays (time, state, client name, session type, status label) |
| `upcomingAppointment` | `localStorage` | Currently booked next client session (`therapist`, `date`, `dateISO`, `time`, `price`) |
| `healingMindDailyTasks_v2` | `localStorage` | Assigned tasks (including JPMR, `notifyDate/Time`, `dueDate/Time`, `referenceFileId`, `audioNoteId`) and completion logs (`fileId`) |
| `healingMindTherapistSelfTodos_v1` & `healingMindTherapistWorkflow_v1` | `localStorage` | Therapist personal daily/monthly checklists, patient assignment checks, daily blog, and per-session case history completion |
| `healingMindDailyReports_v1` | `localStorage` | Per-date therapist daily reports (check-in/out, work mode, cases, symptoms, chief problem, MSE/history, follow-ups, 500-word summary) |
| `healingMindTherapistProfile_v1_<id>` & `healingMindProfileChangeRequests_v1` | `localStorage` | Locked therapist profile records (identity, education, experience, skills, GPS history) and Admin update request tickets |
| `healingMindTherapistSettings_v1` & `healingMindTherapistLeaves_v1` | `localStorage` | Dashboard color theme presets/custom hexes, weekly off days, clinic hours, and leave dates |
| `healingMindVideoRooms_v1` & `healingMindSessionVideos_v1` | `localStorage` | Dedicated single-session video room tokens (`HM-ROOM-XXXX`, 6-digit passcode, status) and archived recording metadata |
| `healingMindSessionRatings_v1` | `localStorage` | 6-question 5-star post-session ratings, averages, recommendations, feedback, and suggestions |
| `healingMindReminders_v1` & `healingMindRemindersFired_v1` | `localStorage` | Per-user clock alarms, repeat rules, tones, vibration patterns, snooze settings, and deduplication keys |
| `healingMindNotifPrefs_v1`, `healingMindNotifLog_v1`, `healingMindAdminMessages_v1` | `localStorage` | Multi-channel WhatsApp/Email/App duty preferences, dispatch log, and therapist-to-admin messages |
| `HealingMindFilesDB` (`files` store) + `healingMindFilesMeta_v1` | IndexedDB + `localStorage` | Binary blobs for reference files, recorded audio notes, client homework uploads, and session video recordings |

### 4.4 Core Workflow and Security Design

1. **Therapist-First Dedicated Video Room Flow:** Near session time, the therapist clicks **Video Room** on a booked slot in `therapist_dashboard_home/code.html`, generating a unique room ID (`HM-ROOM-XXXX`) and 6-digit single-session passcode inside `healingMindVideoRooms_v1`. Clients visiting `video_session/code.html` before the room opens wait on `#waitingRoomView`. Unauthorized users are blocked at `#accessDeniedView`. Authorized clients must verify the 6-digit code, confirm live camera and microphone tracks (locked ON during the entire call), and check the visible recording consent box before joining. Ending the call marks the room `ended`, preventing token reuse.
2. **Objective Task Completion Rules:** Audio/video tasks (including the default 15-minute morning JPMR task) run uninterrupted with Web Audio tones or media elements; pausing, seeking, or switching tabs resets the timer to `00:00` with no manual completion button. Homework tasks auto-complete strictly upon uploading a valid image, DOC/DOCX, or PDF file (stored as binary in IndexedDB). Only physical wellness items (walking/exercise/daily food) permit manual completion.
3. **Benchmark Performance Formula:** On `admin_therapist_directory/code.html`, daily booking performance is evaluated against half of available daily slots rounded up:

$$\text{Benchmark} = \left\lceil \frac{\text{Slots per Day}}{2} \right\rceil$$

   For example, with 5 slots/day, the benchmark equals **3**. Days with bookings `>= 3` (e.g., 4 bookings) render in **blue** (*Good Performance*), whereas days with `< 3` bookings (e.g., 2 bookings) render in **red** (*Poor Performance*) relative to a dashed amber benchmark line.
4. **Profile Immutability & Admin Approval Workflow:** Once submitted, therapist identity, contact, emergency/GPS, education, and experience fields are disabled (`disabled = true`). Subsequent changes must be submitted via the **Request Admin Update** modal to `healingMindProfileChangeRequests_v1` for administrative review.
5. **Five-Year Record Retention:** All client records, uploaded documents, and session video entries compute and display explicit retention expiration dates (`Registration/Session Date + 5 Years`).

---

## 5. Implementation

### 5.1 Client Portal Implementation

- **Scheduling (`client_schedule/code.html`):** Split-panel layout featuring the default Kerala government holiday calendar (2026–2027), Sundays, and 2nd Saturdays alongside a searchable list of 12 therapists with color-coded slots (Red = holiday/off, Green = appointment/selected, Blue = available, Gray = filled).
- **Daily Task Center (`daily_tasks_progress/code.html`):** Displays tasks grouped by time of day using strict status colors (**Green** = Pending, **Gray** = Completed, **Red** = Expired/Missed). Integrates `shared/files_db.js` to persist homework uploads as binary blobs, render therapist-attached reference file downloads, and lazily load therapist voice notes inside inline `<audio>` controls.
- **Health Tracking & Profile (`health_track/code.html`, `client_profile/code.html`):** Records in-app bedtime/awake timestamps for sleep-cycle monitoring and enforces locked core demographics, 8-box address inputs, minimum two mandatory emergency contacts, nearest police station GPS, and automatic profile photo clarity/occlusion verification with archival.
- **Post-Session Feedback (`session_feedback/code.html`):** Interactive hover/click 5-star rating matrix covering six questions (*Overall Session*, *Problem Addressed Well*, *Therapist Listened Well*, *Overall Communication*, *Video Conference Experience*, *Satisfaction & Guidance*), live average calculation, anonymous toggle, recommendation check, and separate *Feedback* and *Suggestions* text areas synced to therapist analytics and admin KPIs.

### 5.2 Therapist Portal Implementation

- **Unified Dynamic Top Navigation (`shared/therapist_nav.js`):** Replaces legacy left sidebars across all therapist pages with sticky frosted-glass top tabs (`Schedule`, `Analytics`, `Tasks`, `Daily Report`, `Profile`), dynamic height compaction on scroll, gradient scroll-progress bar, scroll-spy section pills, and a **3-diamond vertical SVG overflow menu (`◆◆◆`)** housing *Settings*, *Leave Application*, *Reminders* (with active count badge), *Contact Admin* modal, and *Logout*.
- **Dashboard & Leave Sync (`therapist_dashboard_home/code.html`):** Welcome hero, live monthly calendar integrating `healingMindTherapistLeaves_v1` and `weeklyOffDays`, Today's Sessions panel with **Video Room** creation button, and real-time right-hand session summaries synced across tabs.
- **Task Hub (`daily_task_assignment_cbt_plan/code.html`):** Dual-tab interface with a pinned switcher. The *To-Do for Self* tab tracks auto-updating uncompleted tasks, patient assignment checklists, daily blog completion, and per-session case history checks. The *Assign for Client* tab features a dynamic client dropdown, a **multi-task batch builder** with live `MediaRecorder` voice notes, reference file uploads, notification date/time, and due date/time, single batch submit persisting all blobs into IndexedDB, and a filterable history viewer with inline image/PDF/audio previews.
- **Daily Clinical Report (`therapist_daily_report/code.html`):** Tracks check-in time (`Now` stamp), possible check-out time (`Auto` estimator), work mode, live Total/New/Follow-Up case counts, per-case brief histories (Patient ID, Name, quick symptom tags, chief problem, MSE/history, follow-up schedule, and inline/pulled task checklists), a **500-word enforced daily summary**, print styles, and a saved reports archive.
- **Profile & Settings (`therapist_profile/code.html`, `therapist_settings/code.html`):** Provides complete locked therapist credentials (pronouns, sex, gender, RCI ID, 8-box address, emergency contacts, police station GPS history, education, experience, therapy skills including CBT/REBT/couple/anxiety, 250-word bio) with an Admin update request workflow; Settings provides 7 curated color presets + custom pickers via `shared/therapist_theme.js`, single/range leave days calendar, weekly off days, clinic hours, and password updates verified against `healingMindUsers`.

### 5.3 Admin Portal Implementation

- **Executive Overview (`admin_dashboard_overview/code.html`):** Features dynamic sticky top tabs, a *Welcome to Healing Mind* hero with a clinical team visual and offline-safe portrait-collage fallback, live KPIs (*Total Therapists*, *Online Therapists*, *Active Sessions*, *Total Clients*, *Client Satisfaction*), **Client Analytics** (SVG grouped bar chart for new registrations vs. follow-ups filtered by *Day/Week/Month/Year*), **Slot & Booking Analytics** (filterable by *All/Individual Therapist* and *Day/Week/Month/Year* highlighting *Major Bookings* and *Mostly Empty* slots), and an **Admin Inbox** with Approve/Reject controls for therapist requests.
- **Therapist Directory (`admin_therapist_directory/code.html`):** Master-detail view listing all 12 therapists. Clicking a therapist displays KPIs, active hours, the dynamic **Blue/Red benchmark line graph** (default 5 slots/day, benchmark = 3), leave balance (*Total, Used, Pending, Remaining*) with Approve/Reject buttons, contact details, education, licenses, certificates, and assigned clients.
- **Clients Master File (`client_management/code.html`):** Searchable, filterable table of all clients displaying *ID, Name, Assigned Therapist, Age, No. of Sessions, Registration Date,* and *Last Session*. Selecting any client opens a 5-tab master archive (*Case History & MSE*, *Session Video Recordings* with `<video>` playback and IndexedDB upload, *Documents & Files*, *Updated Details & Audit*, and *5-Year Session History*).

### 5.4 Cross-Cutting Shared Engines

- **Reminders & Clock Alarm Hub (`reminders/code.html`, `shared/reminders_engine.js`):** Runs across 12 client and therapist pages, polling every 10 seconds to trigger a ringing alarm overlay featuring looping Web Audio tones, customizable volume, `navigator.vibrate(...)` haptic patterns, Browser `Notification` popups, snooze options (`5/10/15/30 min`), task-linking, integrated monthly calendar, and standard `.ics` calendar export.
- **Therapist & Multi-Channel Notifications (`shared/notifications.js`, `shared/notif_channels.js`, `notification_center/code.html`):** Delivers automatic daily morning therapist digests (booked count/times, empty slots, pending tasks, next slot booked), 5-minute end-session wrap-up chimes inside `video_session/code.html`, and a role-based matrix enabling **WhatsApp (`wa.me`)**, **Email (`mailto:`)**, and **In-App** alerts for Clients, Therapists, and Admins with a dispatch log.

---

## 6. Results and Analysis

### 6.1 Static Structural Verification Results

Automated Node.js verification scripts were run across modified modules after each implementation milestone. **Table 4** summarizes verified outcomes.

**Table 4**  
*Static Structural Verification Summary*

| Verified Area | Files Audited | Checks Executed | Errors |
|---|---|---|---:|
| Task Hub, Files DB & Client Tasks | `shared/files_db.js`, `daily_task_assignment_cbt_plan/code.html`, `daily_tasks_progress/code.html` | JS syntax, DOM IDs, relative links/scripts, IndexedDB & batch markers | 0 |
| Daily Clinical Report (500-word limit) | `therapist_daily_report/code.html`, `therapist_dashboard_home/code.html` | JS syntax, DOM IDs, links, 500-word check, legacy limit removal | 0 |
| Dynamic Top Tabs & 3-Diamond Menu | `shared/therapist_nav.js`, `shared/therapist_theme.js`, 6 therapist pages + `reminders/code.html` | JS syntax, 3-polygon SVG check, spy targets, role guard | 0 |
| Therapist Profile & Settings (Theme, Leaves, Password) | `therapist_profile/code.html`, `therapist_settings/code.html` | JS syntax, duplicate block cleanup, DOM IDs, leave & password hooks | 0 |
| Reminders & Clock Alarms | `shared/reminders_engine.js`, `reminders/code.html`, 12 portal pages | JS syntax, feature markers, cross-page script inclusion | 0 |
| Post-Session Ratings & Admin Portal | `session_feedback/code.html`, `client_dashboard/code.html`, `practice_analytics/code.html`, `admin_dashboard_overview/code.html`, `admin_therapist_directory/code.html`, `client_management/code.html` | JS syntax, benchmark formula (`Math.ceil(5/2) === 3`), links, IDs, 5-year markers | 0 |
| Dedicated Video Room & Multi-Channel Alerts | `video_session/code.html`, `shared/notifications.js`, `shared/notif_channels.js`, `notification_center/code.html` | JS syntax, access gate order, mandatory audio/video locks, digest & wrap-up timers | 0 |

### 6.2 Feature Coverage Analysis

The implemented prototype satisfies all core functional domains across all three user roles: unified onboarding and scheduling, objective task adherence verification, multi-file IndexedDB persistence, clinician daily reporting and theming, administrative KPI/benchmark analytics, 5-year archival UI structures, clock alarms with snooze/vibration/`.ics` export, first-party video room access control with mandatory active devices, 5-star feedback loops, and multi-channel notification configuration.

### 6.3 Prototype Constraints and Limitations

For scientific rigor and transparent reporting, the following limitations apply to the current frontend prototype:

1. **Client-side persistence only:** All data resides in browser `localStorage` and IndexedDB. Separate browsers or devices cannot share live bookings, uploaded files, profile locks, or recorded videos without a centralized backend API and database.
2. **Authentication & password storage:** Passwords in `healingMindUsers` are stored in plaintext within `localStorage` solely for demonstration. Production deployment requires salted cryptographic hashing (e.g., Argon2id or bcrypt), server-side sessions, and true multi-factor authentication (MFA).
3. **Video conferencing transport:** `video_session/code.html` captures genuine local HD video/audio and records to IndexedDB, while displaying a simulated remote stage. Live two-way peer video requires a WebRTC signaling server and STUN/TURN infrastructure (World Wide Web Consortium [W3C], 2023).
4. **Messaging & alarm background execution:** WhatsApp (`wa.me`) and email (`mailto:`) open pre-filled user-triggered clients, and web alarms fire while a browser tab remains open. Fully automated background dispatch requires WhatsApp Business API, SMTP/email services, and native push workers.
5. **Testing scope:** Verification was performed via static Node.js syntax, link, DOM ID, and formula checks. Interactive cross-browser visual QA, live microphone/camera disconnect tests, GPS permission flows, and screen-reader accessibility audits have not yet been executed.
6. **External image fallback:** The Admin landing page references an external Unsplash team photo with an automatic offline fallback collage of existing workspace portraits after local AI image generation returned a transient HTTP 503 capacity error.

### 6.4 Ethical and Privacy Safeguards

In clinical telehealth applications, covert recording of therapy sessions without participant knowledge violates medical ethics and privacy/consent statutes. Accordingly, the platform **explicitly rejects secret recording** and enforces informed, pre-session consent checkboxes alongside persistent, visible on-screen `REC` badges for both therapist and client.

---

## 7. Conclusion and Future Scope

### 7.1 Conclusion

The *Healing Mind* platform successfully demonstrates how a unified, role-based web application can streamline mental health care delivery across clients, therapists, and administrators. By bringing together holiday-aware scheduling, objective daily task adherence (anchored by JPMR), indexed binary document/audio/video archiving, locked clinician credential management, customizable theming and leave tracking, benchmark-driven administrative analytics, clock-alarm reminders, multi-channel alert configuration, and consent-verified first-party video consultation workflows, the prototype addresses the core fragmentation issues identified in the system study. Static verification across all audited modules confirms structural consistency with zero syntax or broken-reference errors.

### 7.2 Future Scope

Transitioning *Healing Mind* from an interactive frontend prototype to a production-grade clinical platform involves the following enhancements:

1. **Secure Backend & Database Migration:** Replace `localStorage` with a REST/GraphQL backend (e.g., Node.js/PostgreSQL or FHIR-compliant health store) with server-enforced RBAC, field-level encryption, immutable audit trails, and password hashing (Argon2id/bcrypt) plus real MFA.
2. **Production WebRTC Telehealth Infrastructure:** Deploy a signaling server, coturn STUN/TURN relays, server-side SFU media recording (consent-verified), and encrypted cloud object storage with automated 5-year lifecycle retention policies.
3. **Automated Multi-Channel Messaging:** Integrate the official WhatsApp Business Cloud API, transactional email (SMTP/SendGrid/SES), SMS gateways, and Web Push / native mobile notifications (Service Workers) to deliver scheduled digests and alarms even when browsers are closed.
4. **Live Analytics & Real-Time Presence:** Replace deterministic demo baselines in the Admin and Therapist dashboards with SQL aggregations over live booking, attendance, cancellation, psychometric score trends, and therapist active-hour telemetry.
5. **End-to-End Automated Testing & Accessibility:** Add Playwright/Cypress browser tests covering camera/mic enforcement, recording workflows, multi-tab state sync, mobile responsiveness, and WCAG 2.1 AA accessibility compliance.
6. **Clinical Decision Support:** Expand psychometric scoring integrations with longitudinal severity charts, automated risk-flag escalation rules, and structured PDF/HL7 export for clinical handovers.

---

## References

American Psychological Association. (2020). *Publication manual of the American Psychological Association* (7th ed.). https://doi.org/10.1037/0000165-000

Beck, J. S. (2021). *Cognitive behavior therapy: Basics and beyond* (3rd ed.). Guilford Press.

Jacobson, E. (1938). *Progressive relaxation*. University of Chicago Press.

Kroenke, K., Spitzer, R. L., & Williams, J. B. W. (2001). The PHQ-9: Validity of a brief depression severity measure. *Journal of General Internal Medicine*, *16*(9), 606–613. https://doi.org/10.1046/j.1525-1497.2001.016009606.x

Mozilla Developer Network. (n.d.-a). *IndexedDB API*. MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/API/IndexedDB_API

Mozilla Developer Network. (n.d.-b). *MediaStream Recording API*. MDN Web Docs. https://developer.mozilla.org/en-US/docs/Web/API/MediaStream_Recording_API

World Health Organization. (2022). *World mental health report: Transforming mental health for all*. World Health Organization.

World Wide Web Consortium. (2023). *WebRTC: Real-time communication in browsers*. https://www.w3.org/TR/webrtc/

---

## Appendix A: Relational Database Architecture & Complete ER Diagram (SQLite v2)

> **Note:** The original prototype narrative above references browser `localStorage` / IndexedDB. The current version of *Healing Mind* additionally integrates a full **30-table SQLite relational database** (`database/healing_mind.db`, Node.js built-in `node:sqlite`, WAL mode, foreign keys, salted `scrypt` password hashing) connected via `shared/db_client.js` and `database/server.js`. The complete schema is included in [DATABASE_SCHEMA.sql](DATABASE_SCHEMA.sql) and standalone diagram source in [ER_DIAGRAM.mmd](ER_DIAGRAM.mmd).

### A.1 System Architecture Flowchart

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

### A.2 Complete Entity–Relationship (ER) Diagram (30 Tables)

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

### A.3 Database Table Dictionary (30 SQLite Tables)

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

---

## Appendix B: Live Platform Screenshots & Interface Gallery

All screenshots below were captured directly from the live *Healing Mind* application running on `http://127.0.0.1:8080` using headless Chrome (`1440×900`). The green **`● DB Synced`** pill visible in the bottom-left corner confirms live synchronization with `database/healing_mind.db`.

### B.1 Unified Login Page

The single entry point (`index.html`) authenticates **Clients**, **Therapists**, and **Administrators** by Login ID / Phone Number and password, routing each role to its isolated portal dashboard while offering password recovery and new-client registration links.

![Healing Mind Unified Login Page](screenshots/01_login.png)  
*Figure 1.* Unified Login Page (`index.html`) with live SQLite connection badge (`● DB Synced`).

---

### B.2 Client Registration Page

New clients complete a **4-step clinical registration wizard** beginning with Personal Profile details (`registration_personal_profile/code.html`): Full Name, Date of Birth, Sex, Gender, Email Address, and OTP-verified Phone Number, before proceeding through family context, health history, and clinical consent.

![Healing Mind Client Registration Page](screenshots/02_client_registration.png)  
*Figure 2.* Client Registration Page — Step 2 of 4: Personal Profile (`registration_personal_profile/code.html`).

---

### B.3 Client Landing Page & Dashboard

The Client Dashboard (`client_dashboard/code.html`) welcomes the client, surfaces quick appointment onboarding, summarizes pending/completed daily tasks in the **Action Center**, provides access to **Health Track**, and displays the **Assessment & Tests** panel—which remains strictly empty unless a therapist assigns a specific psychometric tool.

![Healing Mind Client Dashboard](screenshots/03_client_dashboard.png)  
*Figure 3.* Client Landing Page & Dashboard (`client_dashboard/code.html`) displaying top navigation, Action Center, Health Track, and assigned-only Assessment & Tests panel.

---

### B.4 List of Therapists (Client Selection)

Before scheduling a first session, clients browse the searchable **Select a Therapist** directory (`book_an_appointment_therapist_select/code.html`) showing each clinician's qualification, experience, and therapy specialties (Anxiety, Depression, CBT, PTSD, Child Psychology, Addiction, etc.).

![List of Therapists for Client Selection](screenshots/05_therapist_list_select.png)  
*Figure 4.* Client Therapist Selection List (`book_an_appointment_therapist_select/code.html`) with specialty tags and search/filter controls.

---

### B.5 Appointment & Time-Slot Booking Page

After selecting a therapist, clients pick a date and time slot on the appointment booking screen (`book_an_appointment/code.html`). Color-coded pills clearly distinguish **Available**, **Booked**, and **Break** slots, enforcing structured 45-minute sessions with 15-minute buffers.

![Appointment Booking and Time Slot Page](screenshots/04_appointment_booking.png)  
*Figure 5.* Appointment & Time-Slot Booking Page (`book_an_appointment/code.html`).

---

### B.6 Therapist Landing Page & Dashboard

The Therapist Dashboard (`therapist_dashboard_home/code.html`) features the top navigation bar (including **Start Meeting**, **Clients**, **Analytics**, **Tasks**, **`Psychometric Tools`**, **Daily Report**, and **Profile**), a personalized welcome banner with session KPIs, quick action buttons, and the **Monthly Calendar** integrated with **Kerala government holidays**, color-coded slot load indicators (`4B · 3E`, `Busy 7/7`, `Second Saturday`, `Christmas`), and the right-hand daily appointment list.

![Therapist Landing Page and Dashboard](screenshots/06_therapist_dashboard.png)  
*Figure 6.* Therapist Landing Page & Calendar Dashboard (`therapist_dashboard_home/code.html`) showing Kerala government holidays, session counts, and the `Psychometric Tools` tab.

---

### B.7 Admin Landing Page & Executive Dashboard

The Admin Overview (`admin_dashboard_overview/code.html`) features sticky top tabs (including **`Tools List`** and **`Psychometrics`**), a scroll-spy subbar, the *Welcome to Healing Mind* clinical team hero banner, real-time operational KPI cards (`12` Total Therapists, `10` Online Therapists, `3` Active Sessions, `185` Total Clients, `4.8/5` Satisfaction), and period-filtered **Client Analytics** (`Day`, `Week`, `Month`, `Year`).

![Admin Landing Page and Executive Dashboard](screenshots/07_admin_dashboard.png)  
*Figure 7.* Admin Executive Dashboard (`admin_dashboard_overview/code.html`) displaying team hero, live KPIs, and registration/follow-up analytics.

---

### B.8 Admin Therapist Directory & Benchmark Performance

The **Admin Therapist Directory** (`admin_therapist_directory/code.html`) lists all registered clinicians on the left and displays detailed credentials, bookings, new/follow-up counts, active hours, and a **Daily Booking Performance vs. Benchmark** line graph on the right (where benchmark = half of daily slots rounded up; blue ≥ benchmark, red < benchmark).

![Admin Therapist Directory and Performance Graph](screenshots/08_admin_therapist_directory.png)  
*Figure 8.* Admin Therapist Directory (`admin_therapist_directory/code.html`) showing Dr. John Sebastian's benchmark performance graph and complete therapist roster.

---

### B.9 Video Conferencing & Mutual-Free Start Meeting Hub

*Healing Mind* enforces a **dedicated in-app video workflow** with no third-party meeting links:

1. **Client Security Gate (`video_session/code.html`):** Blocks entry until the assigned therapist opens the room and verifies identity, enforcing HD `1080p`, dedicated-app-only access, and visible recording consent.
2. **Therapist Start Meeting Hub (`therapist_start_meeting/code.html`):** Enables instant meeting creation only when **both therapist and client are marked `Free`** (`● Both Free — Ready to Start`).

![Video Conferencing Waiting Gate](screenshots/09_video_conferencing.png)  
*Figure 9.* Dedicated HD Video Consultation Security Gate (`video_session/code.html`) preventing unauthorized or premature entry.

![Therapist Start Meeting Mutual-Free Hub](screenshots/15_therapist_start_meeting.png)  
*Figure 10.* Start Meeting Video Hub (`therapist_start_meeting/code.html`) verifying mutual-free readiness before opening a secure session room. *(Captured under an admin test session; displays the active therapist name during clinician sign-in.)*

---

### B.10 Psychometric Tools Library, Permissions & Live Questionnaires

The platform integrates **16 psychometric tools** (`10` interactive forms with built-in scoring guides + `6` catalog-planned scales), synchronized across `shared/psychometric_permissions.js`, SQLite `psychometric_tools`, and `POST /api/psychometric/results`.

#### Full Catalog & Role-Based Views

![Psychometric Tools Library Admin View](screenshots/10b_psychometric_tools_admin.png)  
*Figure 11.* Unified Psychometric Tools Library (`psychometric_assessments/code.html`, Admin view) showing all **16 tools**, `Developmental` / `Child & Adolescent` / `Personality` / `Cognitive (IQ)` / `Clinical & Mood` filters, and **`Form + Scoring`** badges.

![Admin Psychometric Permissions Console](screenshots/16_admin_psychometric_permissions.png)  
*Figure 12.* Admin Psychometric Tool Permissions & Availability Console (`admin_psychometric_permissions/code.html`) managing pending therapist access requests (`PREQ-1001`), duration grants (`One-Time`, `1 Week`, `1 Month`, `Multi-Month`, `1 Year`, `Unlimited`), and revocations.

![Client Assessment & Tests View](screenshots/10_psychometric_tools_library.png)  
*Figure 13.* Client **Assessment & Tests** view (`psychometric_assessments/code.html`), enforcing assigned-only visibility (shows only `EPQ-R` because it is actively assigned to the client).

#### Interactive Questionnaires & Built-In Scoring Manuals

![PHQ-9 Questionnaire](screenshots/11_psychometric_phq9.png)  
*Figure 14.* Exact line-by-line **Patient Health Questionnaire-9 (PHQ-9)** (`psychometric_assessments_phq9/code.html`) with live *For Office Coding* totals, `0–27` severity guide, Item 9 safety notice, CSV/JSON download, and SQLite export.

![Developmental Screening Test DST](screenshots/12_psychometric_dst.png)  
*Figure 15.* Exact 88-milestone **Developmental Screening Test (DST)** (`psychometric_assessments_dst/code.html`) with auto Chronological Age, credit-based Developmental Age, `DQ = (DA / CA) × 100`, inline Scoring Manual card, and CSV/JSON/SQLite export.

![EPQ-R 100-Item Questionnaire](screenshots/14_psychometric_epqr.png)  
*Figure 16.* Exact **100-item Eysenck Personality Questionnaire-Revised (EPQ-R)** (`psychometric_assessments_epq_r/code.html`) featuring exact P/E/N/L scoring keys (`32 / 23 / 24 / 21`), references, CSV/JSON download, and SQLite export.

*(Additional live interactive tools not pictured: **Vanderbilt ADHD Teacher Rating Scale** [35+8 items], **Vanderbilt ADHD Parent Rating Scale** [47+8 items], **CARS2 Licensed Score-Entry Sheet** [copyright-safe WPS companion: 15 ST/HF domains + 7 unscored intake areas], **Locus of Control (IPC)**, **Raven's SPM**, **YPI-V**, and **AICS**.)*

---

### B.11 SQLite Database Console

The **Admin Database Console** (`admin_database_console/code.html`) provides live inspection across all **30 SQLite tables**, displaying real-time row counts, DB file size (`296.0 KB`), Push/Pull browser-to-SQLite sync controls, and full JSON database backup export.

![Admin SQLite Database Console](screenshots/13_admin_database_console.png)  
*Figure 17.* Admin SQLite Database Console (`admin_database_console/code.html`) connected live to `database/healing_mind.db` (`30` tables, `63` baseline rows, `296.0 KB`).

---

---

## Appendix C: Integrated Psychometric Tool Suite (16 Tools)

| Tool ID | Tool Name | Category | Items | Status |
|---|---|---|---|---|
| `dst` | Developmental Screening Test (DST) | Developmental | 88 milestones (3M–15Y) | Interactive Form + Scoring Manual + CSV/JSON/SQLite Export |
| `cars2` | CARS2 Licensed Score-Entry Sheet *(WPS copyright-safe companion)* | Developmental | 15 ST/HF domains + 7 QPC intake areas | Interactive Companion + CSV/JSON/SQLite Export |
| `vanderbilt_teacher` | Vanderbilt ADHD Teacher Rating Scale | Child & Adolescent | 35 symptoms + 8 performance | Interactive Form + Scoring Summary + CSV/JSON/SQLite Export |
| `vanderbilt_parent` | Vanderbilt ADHD Parent Rating Scale | Child & Adolescent | 47 symptoms + 8 performance | Interactive Form + Scoring Summary + CSV/JSON/SQLite Export |
| `phq9` | Patient Health Questionnaire-9 (PHQ-9) | Clinical & Mood | 9 items + impairment | Interactive Form + Severity Guide + CSV/JSON/SQLite Export |
| `epq_r` | Eysenck Personality Questionnaire-Revised (EPQ-R) | Personality | 100 Yes/No items (P/E/N/L) | Interactive Form + Scoring Key + CSV/JSON/SQLite Export |
| `locus_of_control` | Locus of Control (IPC) | Personality | 24 items | Interactive Form |
| `raven_spm` | Raven's Standard Progressive Matrices (SPM) | Cognitive (IQ) | 60 items | Interactive Form |
| `youth_problem_inventory` | Youth Problem Inventory (YPI-V) | Clinical & Mood | 80 items | Interactive Form |
| `aics` | Adjustment Inventory for College Students (AICS) | Clinical & Mood | 102 items | Interactive Form |
| `gad7` | Anxiety Scale (GAD-7) | Clinical & Mood | 7 items | Catalog Planned |
| `big5` | Big Five Inventory (BFI) | Personality | 44 items | Catalog Planned |
| `16pf` | 16PF Questionnaire | Personality | 185 items | Catalog Planned |
| `neo_pi_r` | NEO PI-R | Personality | 240 items | Catalog Planned |
| `wais` | IQ Assessment (WAIS) | Cognitive (IQ) | Varies | Catalog Planned |
| `pss` | Perceived Stress Scale (PSS) | Clinical & Mood | 10 items | Catalog Planned |

*Note:* Verbatim copyrighted content from the CARS2 Manual (`© 2010 Western Psychological Services`) is intentionally excluded; the CARS2 page serves as a WPS-licensed numeric score-entry companion.

---

*Exported cleanly from the Healing Mind Platform workspace on December 29, 2026. Keep the `screenshots/` folder alongside this `.md` file so all embedded images render properly in VS Code, Typora, GitHub, and Markdown-to-PDF tools.*
