# رصد (Rasad) — School Attendance & Grading Management System

**Rasad (رصد)** is a responsive, Arabic-first (`dir="rtl"`) web application that replaces paper attendance sheets and manual grade ledgers with rapid daily classroom tracking, live weighted grade calculations, role-scoped oversight, and A4 print-ready reports—built entirely with pure HTML5, modern CSS3, and Vanilla ES6+ JavaScript.

---

## User Review & Critical Decisions

> [!IMPORTANT]
> The following product and design choices were confirmed during clarification and govern this architecture:

- **Confirmed Decision 1 — Preparatory School Stage & Core Subjects**: Preloaded demo data models the Preparatory stage (`المرحلة الإعدادية`), featuring two classes (`الصف الأول الإعدادي - فصل 1/1` and `فصل 1/2`, 14 students each) across core subjects (`اللغة العربية`، `الرياضيات`، `العلوم`، `الدراسات الاجتماعية`، `اللغة الإنجليزية`) and Egyptian-style assessment components (`تقييم أسبوعي`، `مواظبة`، `نشاط`، `اختبار شهري`، `أعمال السنة`).
- **Confirmed Decision 2 — Calm Slate & Academic Teal Aesthetic**: The visual system uses a calm, high-contrast academic teal accent paired with cool slate neutrals, supporting both Light and Dark themes via CSS Custom Properties without split-brain contrast issues.
- **Confirmed Decision 3 — Same-Day Editable Attendance with Audit Trail**: Teachers can update attendance statuses throughout the day with one tap; every modification (initial entry or change) saves immediately to `localStorage` and appends an immutable entry to the Audit Log (`سجل العمليات`), while preserving non-destructive history.

---

## 1. Overview & Core Concept

- **What It Does**: Provides an end-to-end daily attendance logging and academic grading workspace tailored to classroom speed, administrative governance, and parent transparency.
- **Target Audience & Personas**:
  1. **المعلم (Teacher)**: Marks a 14–30 student class in under 60 seconds via large touch-friendly toggles, enters numeric scores with live validation, views automatic weighted totals/ratings, and prints class reports.
  2. **مسؤول النظام (System Admin)**: Manages classes, student rosters with seat numbers (`رقم الجلوس`), user accounts, parent access codes, subject assessment weights, grading scale thresholds, audit logs, and JSON backup/restore—strictly blocked from altering student grades.
  3. **الوكيل (Vice Principal)**: Monitors school-wide attendance compliance, spots delayed daily entry per class, reviews chronic absence alerts (`> 15%`), compares class averages, and reviews/approves assessment weights and monthly grade sheets (read-only on grades).
  4. **المدير (School Principal)**: Views strategic school-wide KPIs, grade-level performance comparisons, and official printable executive summaries (read-only).
  5. **ولي الأمر (Parent)**: Authenticates via a dedicated lookup card using the student's **Seat Number (`رقم الجلوس`) + Access Code (`كود الدخول`)** (with one-click demo credentials) to view read-only attendance logs, absence percentage warnings, subject grades, and ratings.
- **Key Value**: Eliminates manual arithmetic errors, speeds up in-class roll call on mobile or desktop, surfaces at-risk students early (`> 15%` absence), and maintains complete accountability through an immutable audit trail.

---

## 2. User Experience & Visual Design

### Key User Flows
1. **Instant Role Switching & Parent Login**: A clean top bar displays the **رصد** wordmark, primary navigation links for the active role, and a primary action trigger, while a dedicated workspace switcher strip lets evaluators switch seamlessly between Teacher, Admin, Vice Principal, Principal, and Parent Portal. Choosing Parent Portal presents a focused Seat Number + Access Code verification card with quick-fill demo buttons.
2. **Fast Daily Attendance (`شاشة الرصد اليومي`)**: Teacher picks their assigned class and date (defaults to today). Each student row offers four large (`>= 44px` touch target) one-tap status buttons (`حاضر`, `غائب`, `متأخر`, `بعذر`) plus an inline absence reason input when absent/excused. Every tap auto-saves immediately, updates the class summary counters, highlights students exceeding `15%` term absence with an explicit text warning, and flashes a subtle non-intrusive save confirmation.
3. **Live Grade Sheet (`شاشة الدرجات`)**: Teacher selects class and subject. Numeric inputs for each configured assessment type enforce `[0, maxScore]` validation. Weighted totals, percentage averages, and Arabic ratings (`ممتاز`, `جيد جداً`, `جيد`, `مقبول`, `ضعيف`) recalculate dynamically on every input event and persist immediately.
4. **Oversight, Settings & Audit Governance**: Vice Principal and Principal switch between KPI summary views, chronic absence watchlists, and grade sheet approvals. Admin manages rosters, customizable grading scales, subject weights (enforcing 100% total validation), JSON export/import, and the searchable Audit Log.
5. **Printable A4 Reports (`@media print`)**: Clicking print from any report view hides navigation, role switchers, and interactive controls, rendering an A4 RTL document with school header, class/subject metadata, tabular numerals, and official signature lines.

### Visual Identity & Theme
- **Aesthetic Direction**: Calm, utilitarian academic precision inspired by clean institutional ledgers and modern SaaS data tables. Strictly avoids decorative pills, pulsing dots, thick left accent stripes, or nested card-within-card clutter.
- **Color Palette & Tokens (`60-30-10` Discipline)**:
  - *Light Theme*: `--bg-canvas: #F8FAFC` (60% neutral canvas), `--bg-surface: #FFFFFF` & `--border-hairline: #E2E8F0` (30% structural surfaces), `--accent-primary: #0F766E` / `--accent-hover: #115E59` (10% academic teal focal actions), `--text-primary: #0F172A`, `--text-muted: #475569`.
  - *Dark Theme*: `--bg-canvas: #0B1120`, `--bg-surface: #131C31`, `--border-hairline: #23304A`, `--accent-primary: #14B8A6`, `--text-primary: #F1F5F9`, `--text-muted: #94A3B8`.
  - *Dual-Coded Semantic States (Color + Explicit Label/Icon)*: Present (`#15803D` / `حاضر`), Absent (`#B91C1C` / `غائب`), Late (`#B45309` / `متأخر`), Excused (`#0369A1` / `بعذر`).
- **Typography & Tabular Discipline**:
  - *Arabic Display & UI*: `Cairo` (weights 600, 700 for headings and controls).
  - *Arabic Body & Tables*: `Tajawal` (weights 400, 500 for dense legibility).
  - *Tabular Numerals*: `IBM Plex Mono` / `font-variant-numeric: tabular-nums` enforced on all seat numbers, scores, percentages, and timestamps so columns align cleanly in RTL tables.
- **Layout & Responsiveness**:
  - Desktop (`>= 1024px`): Collapsible/persistent RTL right-side navigation rail (`250px`) paired with a clean 3-zone top bar and full-width sticky-header data workspace.
  - Mobile (`< 1024px`): Slide-out RTL navigation drawer, compact sticky header (`<= 15%` viewport height), and horizontally scrollable / stacked touch-friendly attendance rows (`min-height: 44px`).
- **Interactive Feedback**: Micro-transitions (`<= 180ms`, `cubic-bezier(0.16, 1, 0.3, 1)`) using `transform` and `opacity` only, inline validation messages on out-of-range grades, and subtle toast confirmations on auto-save.

---

## 3. Key Product Decisions & Trade-Offs

- **Decision 1 — Pure Vanilla HTML5 / CSS3 / ES6+ Modules**:
  - *Chosen Approach*: Single-page architecture powered strictly by semantic HTML5, CSS Custom Properties + Flexbox/Grid + `@media print`, and modular Vanilla JS (`ES6+`) without React, Tailwind, or external UI frameworks.
  - *Why*: Meets strict zero-framework constraints, loads near-instantly, keeps DOM updates deterministic, and makes print stylesheet control exact.
  - *Alternatives Considered*: React or Tailwind templates (explicitly excluded by project requirements).

- **Decision 2 — Normalized 3NF State in `localStorage` with Non-Destructive Audit Trail**:
  - *Chosen Approach*: Store normalized entity collections (`classes`, `students`, `enrollments`, `users`, `subjects`, `parents`, `parentStudents`, `assessmentTypes`, `assessmentWeights`, `grades`, `attendance`, `auditLogs`, plus configurable `gradeScale`, `termConfig`, `sheetApprovals`) under a versioned `localStorage` key, paired with a one-click reset-to-demo-data button.
  - *Why*: Prevents duplicate attendance entries per student/date and duplicate grades per student/subject/assessment type, mirrors relational integrity in pure JS, and guarantees every mutation leaves a traceable audit record without hard deletions.
  - *Alternatives Considered*: Denormalized nested student objects (rejected because cross-subject averages, parent multi-student links, and per-field audit diffs become error-prone).

- **Decision 3 — Dynamic On-Render Calculation Engine**:
  - *Chosen Approach*: Never store pre-computed totals, averages, ratings, or absence percentages in `localStorage`. Compute them dynamically from raw `grades`, `assessmentWeights`, `assessmentTypes`, `attendance`, `termConfig`, and `gradeScale` on every render.
  - *Why*: When an Admin adjusts a subject weight or grading scale threshold, every teacher sheet, Vice Principal average, Principal KPI, and Parent report reflects the new rule immediately without stale data.

---

## 4. Technical Architecture & Data Strategy

### System Architecture Diagram

```
┌───────────────────────────────────────────────────────────────────────────┐
│                        Browser Storage (localStorage)                     │
│  3NF Collections: classes, students, enrollments, users, subjects,        │
│  parents, parentStudents, assessmentTypes, assessmentWeights, grades,     │
│  attendance, auditLogs, gradeScale, termConfig, sheetApprovals            │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │ Load / Auto-Save / JSON Export-Import
                                      ▼
┌───────────────────────────────────────────────────────────────────────────┐
│                    Core State & Calculation Engine                        │
│  • Store & Mutation Guards (no duplicate date/subject-type, no grade del) │
│  • Audit Logger (records userId, table, field, oldValue, newValue, time)  │
│  • Live Calc: Weighted Subject Total, Student Avg, Arabic Rating,         │
│    Absence % (absentDays / termDays), Chronic Alert (> 15%)               │
└─────────────────────────────────────┬─────────────────────────────────────┘
                                      │ Role-Scoped Views & Event Delegation
         ┌──────────────┬─────────────┼─────────────┬──────────────┐
         ▼              ▼             ▼             ▼              ▼
┌──────────────┐ ┌────────────┐ ┌───────────┐ ┌───────────┐ ┌─────────────┐
│   Teacher    │ │   Admin    │ │   Vice    │ │ Principal │ │   Parent    │
│  Attendance  │ │  Rosters,  │ │ Principal │ │ Strategic │ │ Seat No. +  │
│  Grades &    │ │  Weights,  │ │ Oversight │ │ School    │ │ Access Code │
│  Class Print │ │  Scale &   │ │ & Sheet   │ │ KPIs &    │ │ Read-Only   │
│  Reports     │ │  Audit Log │ │ Approvals │ │ Summaries │ │ Child View  │
└──────────────┘ └────────────┘ └───────────┘ └───────────┘ └─────────────┘
```

### Dynamic Calculation Formulas & Business Rules
- **Weighted Subject Score**:
  - For each assessment type $t$ configured on subject $s$ with `weightPercentage` $w_t$ and `maxScore` $m_t$:
    $$\text{Weighted Contribution}_t = \left(\frac{\text{score}_{student,s,t}}{m_t}\right) \times w_t$$
  - Total Subject Score (out of 100 when weights sum to 100%) = $\sum_t \text{Weighted Contribution}_t$, rounded cleanly to 1 decimal place.
- **Dynamic Rating Scale** (editable by Admin, default thresholds):
  - `ممتاز`: $\ge 90$ | `جيد جداً`: $80\text{--}89.9$ | `جيد`: $65\text{--}79.9$ | `مقبول`: $50\text{--}64.9$ | `ضعيف`: $< 50$.
- **Absence Rate & Chronic Alert**:
  - $\text{Absence \%} = \left(\frac{\text{Unexcused Absent Days} + 0.5 \times \text{Late? (or strict Absent count per school rule)}}{\text{Configured Term Days}}\right)$ — specifically tracking unexcused absent days (`غائب`) vs total logged/term days so students exceeding `15%` automatically trigger the `تجاوز حد الغياب (15%)` alert across Teacher, Vice Principal, Principal, and Parent views.

### Interactive Component & State Mapping
- **Role & View Router**: Switching role in the workspace switcher updates `activeRoleId` / `activeUserId`, resets the active sub-tab to that role's primary screen, and re-renders the RTL navigation rail and workspace without page reload.
- **Attendance Row Controls**: Delegated click/input handlers immediately upsert the `(studentId, date)` record, log `oldStatus -> newStatus` in `auditLogs`, refresh row highlight if `absenceRate > 15%`, and update KPI counters.
- **Grade Cell Controls**: Delegated `input`/`change` handlers validate `0 <= val <= type.maxScore`, prevent invalid submission with inline error highlighting, upsert `(studentId, typeId, subjectId)`, append to `auditLogs`, and patch the row's live Total and Rating cells in-place without losing input focus!
- **Admin Governance Forms**: Modals/inline editors for adding/editing students & seat numbers, generating unique Parent Access Codes, editing subject weights (showing live sum badge `100%`), customizing rating scale thresholds, filtering `auditLogs` by user/table/search, and downloading/restoring JSON state backups.
- **Parent Auth Gate**: Validates `seatNumber` + `accessCode` against `enrollments` + `parents` + `parentStudents`; supports quick-fill demo chips and switching between linked children if a parent has multiple children enrolled.
- **Print Pipeline**: Dedicated print preview/trigger populates a structured A4 header (School Name, Term, Class, Subject, Date, Official Signatures) and invokes `window.print()` cleanly under `@media print` rules.
