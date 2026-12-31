# OpenGRC Frontend Architecture Compliance Review

**Review Date:** 30 December 2026  
**Reviewed Prototype:** OpenGRC Static Frontend UI Prototype (React 19 + TypeScript + Vite 8 + Tailwind CSS 4)  
**Primary Source of Truth:** `openGRC – Frontend Architecture v2.4.2` (Last Updated: 23 December 2026)  
**GitHub Repository (Prompt Reference):** `https://github.com/harshal-patil-dev/opengrc-ui-prototype-design.git` (HEAD commit `80b1ebf`)  
**Workspace Remote (`origin`):** `https://github.com/theharshflick/opengrc-ui-prototype-design.git` (base `eb07f4d` + uncommitted working tree matching `80b1ebf` across all `src/`, `index.html`, and `public/favicon.svg`)  
**Live Deployment:** `https://opengrc-ui-prototype.vercel.app/` (verified reachable via HTTP 200 and live headless Chromium audit)  
**Prepared For:** Keith Sir & OpenGRC Engineering Team (Pre-review Baseline)  
**Audit Type:** Read-only compliance audit and reporting (zero source files modified, zero Git commits or pushes)

---

## 1. Executive Summary

The OpenGRC static frontend prototype is a **polished, cohesive, and well-structured interactive UI demonstration** of core GRC workflows (Dashboard, My Work, Projects, Risk Register, Risk Assessment, Controls, Risk Control Matrix, Control Testing, Evidence, Issues & Actions, Reports & Analytics, Team Management, Project Types & Settings, Global Search, Login, Accept Invitation, and Business User My Actions). On the live Vercel deployment (`https://opengrc-ui-prototype.vercel.app/`), all 13 Admin views render with **zero console errors**, **zero horizontal overflow** across desktop, tablet, and mobile viewports (`1440×900`, `1280×800`, `1024×768`, `768×1024`, `375×812`), smooth 140–200ms CSS transitions, and working presentation-level role switching across all five roles.

However, when evaluated strictly against **`openGRC – Frontend Architecture v2.4.2`**, the prototype is **partially aligned** with the approved target architecture and has **major expected stack differences plus several concrete Phase 1–3 frontend UI gaps** that must be explicitly framed before presenting to Keith Sir and the team:

1. **Fundamental Stack Mismatch (Strategic / Expected Prototype Reality):** The prototype is built as a **React 19 + Vite 8 + Tailwind CSS 4 SPA** with client-side hash/state routing (`src/App.tsx`), whereas v2.4.2 mandates **Django 5.2 + Django Templates + HTMX + Bootstrap 5 with zero JavaScript build step** inside the existing root-level Django repository (`accounts/`, `controls/`, `core/`, `notifications/`, `opengrc/`, `static/`, `templates/`). As a UI/UX prototype for team sign-off, this is understandable, but the team must explicitly confirm that this React codebase serves as a **visual/interaction reference**, not the production frontend foundation.
2. **Missing Phase 2 & Phase 3 Module UIs:** Several v2.4.2-specified screens have **no UI implementation** in the prototype:
   - **CSV Data Checks** (`/data-checks/`) — including CSV upload, column mapping, loading states, six rule result views, flagged-row display, sample promotion, and CSV export.
   - **Organization-level Change History** (`/history/`) and **Per-record History tabs** across projects, objectives, risks, controls, tests, issues, actions, and project types.
   - **Admin Restore Deleted Records** (`/admin/restore/`, namespace pending KAN-66).
   - **AI-Assisted Screens (Phase 3):** AI Not Set Up / AI Unavailable banners, plain-text Drafter's tick-box list, Accept/Edit/Discard panels, attribution labels (`"AI-drafted, accepted by [name]"`), Evidence Checker (Check All progress bar, `Can't tell`/`Unsupported` states, truncation warning), **Auditor-only Action Checker**, Similar Issues panel, and **AI Run Log** (`/ai/runs/`).
3. **Key Workflow UI Gaps Within Existing Modules:**
   - **Authentication:** Missing simulated 5-failed-attempts / 15-minute lockout feedback state; no on-screen generated invitation link display/copy flow in `TeamManagementView`.
   - **Projects:** No forward one-step status transition control, backward status written-reason modal, closure restriction messaging (unreviewed tests / draft issues), closed-project read-only enforcement banner, or manager reopening modal.
   - **Control Testing:** No bulk test creation for key controls, no frequency-based default sample size auto-fill, no per-sample attributes grid, no post-publish sample size/due date written-reason modal, no explicit preparer/reviewer sign-off & review-note gating UI, and no "Effective with exceptions" mandatory justification state.
   - **Evidence:** File input (`src/components/EvidenceView.tsx:492-497`) lacks an `accept` filter (`.pdf,.txt,.eml,.csv,.xlsx,.png,.jpg,.jpeg`), 10 MB size-limit feedback, and inline document preview.
   - **Reports & Exports:** Prototype uses CSV exports and `window.print()` only; Word (`.docx`) full report export button and Excel (`.xlsx`) issues/actions export button are not represented on Reports (only a simulated Excel export button exists on RCM).
   - **Project Types & Settings:** Missing testing rounds, issue severity labels, configurable terminology/labels, and a preview-before-publishing screen.
   - **Semantic Breadcrumbs & 404 Page:** Header renders visual text (`Workspace / Dashboard`) instead of a semantic `<nav aria-label="Breadcrumb">` with clickable links; no styled `404 Not Found` view exists for missing/cross-organization records.

**Important Framing:** Because this is a **static frontend prototype**, backend responsibilities (real auth/sessions, lockout persistence, database models, server-side authorization, Business User URL blocking, cross-org HTTP 404, real Excel/CSV parsing/generation, malware scanning, text extraction, six CSV Data Checks rule execution, AI execution, local test inbox mailers, and `pytest`) are classified as **Backend-Owned** or **Not Verifiable in Static Prototype** — **not** as frontend failures.

---

## 2. Review Scope and Methodology

### Reference Sources Checked
1. **Approved Architecture Document:** `openGRC – Frontend Architecture v2.4.2` (full pasted text provided by user, Sections 1–17).
2. **GitHub Source Code:**
   - Compared `https://github.com/harshal-patil-dev/opengrc-ui-prototype-design.git` (`80b1ebf`, cloned read-only to `/tmp/audit-ref-repo` and deleted after comparison) against the active workspace.
   - `diff -rq` (excluding `.git`, `node_modules`, `.aistudio`, `bun.lock`, `public/assets/aistudio`, `dist`) returned **zero differences**, confirming the workspace source code and `harshal-patil-dev` HEAD (`80b1ebf`) are identical.
   - Inspected `package.json`, `src/config/roles.ts`, `src/types/grc.ts`, `src/utils/testing.ts`, `src/App.tsx`, `src/components/LoginView.tsx`, `src/components/AcceptInvitationView.tsx`, `src/components/ProjectsView.tsx`, `src/components/RiskControlMatrixView.tsx`, `src/components/RcmImportModal.tsx`, `src/components/ControlTestingView.tsx`, `src/components/EvidenceView.tsx`, `src/components/IssuesActionsView.tsx`, `src/components/ReportsAnalyticsView.tsx`, `src/components/TeamManagementView.tsx`, `src/components/ProjectSettingsView.tsx`, `src/components/MyWorkView.tsx`, `src/components/MyAssignedTasksView.tsx`, `src/components/GlobalSearchView.tsx`, and `src/components/ui/DesignSystem.tsx`.
3. **Live Deployed Frontend:** `https://opengrc-ui-prototype.vercel.app/` tested via headless Chromium (Chrome DevTools Protocol) for:
   - Reachability, page title, favicon, demo login flow.
   - All 5 role views and sidebar navigation items.
   - All 13 Admin views at `1440×900` (overflow, animations, heading hierarchy, unlabeled buttons, missing `alt`, console/runtime errors).
   - Responsive overflow spot-checks at `1280×800`, `1024×768`, `768×1024`, and `375×812`.
   - Evidence `EVD-804` pending date cell clipping check.
   - Basic accessibility attributes (`lang`, landmarks, skip link, breadcrumb nav, `aria-live`, `focus-visible`, `prefers-reduced-motion`).

### Limitations & Items Not Accessible / Not Verifiable
- **Original `.docx` binary:** Not uploaded directly; review used the user-provided full pasted text of `openGRC – Frontend Architecture v2.4.2`.
- **Existing Django backend repo (`openGRC/` with `accounts/`, `controls/`, `core/`, `notifications/`, `opengrc/`, `static/`, `templates/`):** Not present in this workspace; cannot verify Ravi's server-side views, KAN-63 guards, or KAN-66 `/admin/` namespace decisions.
- **Visual screenshot capture:** This audit used programmatic DOM, computed-style, bounding-box, and layout measurements in headless Chromium rather than embedding PNG screenshots in the markdown file.
- **Classification Standard:** Every requirement uses exactly one of:
  - `Compliant`
  - `Partially Compliant`
  - `Missing / Frontend Gap`
  - `Not Verifiable in Static Prototype`
  - `Backend-Owned`

---

## 3. Architecture Requirement-by-Requirement Compliance Matrix

| Ref | Requirement (v2.4.2) | Classification | Evidence / Notes |
|---|---|---|---|
| **§1, §2** | Django 5.2, Django Templates, HTMX, Bootstrap 5, **no JS build step** | `Missing / Frontend Gap` *(Expected for React prototype)* | `package.json` uses React 19, Vite 8, Tailwind CSS 4, TypeScript 7, Lucide React. Zero Django/HTMX/Bootstrap files exist in this repo. Must be treated as a UI design reference, not production architecture. |
| **§2** | Django Models, PostgreSQL + pgvector, `django-q2` background tasks | `Backend-Owned` | Out of scope for static frontend prototype. |
| **§2, §13** | `pytest` verification of roles, org isolation, cross-org 404 | `Not Verifiable in Static Prototype` | No Python/Django backend or `pytest` suite exists in this repo. |
| **§4.1** | Authentication layout: Sign In & Invite Acceptance views | `Compliant` | `LoginView.tsx` and `AcceptInvitationView.tsx` (with valid/expired/invalid state preview switcher). |
| **§4.1, §6.1** | Admin generates invitation and displays link **directly on screen** | `Missing / Frontend Gap` | `TeamManagementView.tsx` has an invite modal and Resend/Revoke actions, but does not render an on-screen copyable invitation URL after inviting a member. (`AcceptInvitationView` is only reachable via `#invite` hash.) |
| **§4.1, §6.1** | Local test inbox email delivery (no production email) | `Backend-Owned` | Simulated in prototype; UI properly states no emails are sent. |
| **§4.2** | Main layout: role-filtered sidebar, top header with single global search box, profile menu, flash/banner notifications | `Compliant` | `Sidebar.tsx`, `ProfileRoleMenu.tsx`, `App.tsx`, `DesignSystem.tsx` (`Toast` with `role="status"` and `aria-live="polite"`). |
| **§4.2** | Breadcrumb navigation | `Partially Compliant` | `DesignSystem.tsx:200-208` renders static visual text (`Workspace / Dashboard`) hidden below `lg`, not a semantic `<nav aria-label="Breadcrumb">` with clickable hierarchy links. |
| **§4.2, §7** | Business User restricted strictly to My Actions (navigation visibility) | `Compliant` *(Presentation only)* | Live verified: Business User sidebar shows only `My Actions`, header global search is hidden (`canUseGlobalSearch = false`). See minor quick-action note in Section 5. |
| **§4.2, §7** | Business User direct URL blocking outside `/my-actions/` | `Backend-Owned` | Presentation-only fallback exists in `App.tsx:350-353`; real server-side enforcement belongs to Ravi (KAN-63). |
| **§5** | Django URL patterns (`/login/`, `/projects/<id>/...`, `/data-checks/`, `/history/`, `/ai/runs/`, `/admin/...`) | `Partially Compliant` | Prototype uses React state (`activeView`) and `#login`/`#invite` hashes (`App.tsx:165-206`), not real multi-page URLs. Expected for SPA prototype; `/admin/` namespace resolution remains pending KAN-66. |
| **§5, §12** | Cross-organization / missing record **Not Found (404)** UI page | `Missing / Frontend Gap` | No dedicated `404 Not Found` view template/component exists in `src/`. (HTTP 404 enforcement itself is `Backend-Owned`.) |
| **§5.1, §6.8** | Organization-level change history (`/history/`) | `Missing / Frontend Gap` | Only a small `SettingsAuditEntry` list exists inside `ProjectSettingsView.tsx` (`Organization & AI Governance` tab). No standalone `/history/` view with Project History, Organization History, and AI Run Log exists. |
| **§5.1, §6.3, §6.7** | Per-record **History tab** on projects, objectives, risks, controls, tests, issues, actions, project types | `Missing / Frontend Gap` | Detail modals/drawers in `ProjectsView`, `RiskRegisterView`, `ControlsView`, `ControlTestingView`, `IssuesActionsView`, and `ProjectSettingsView` have no `History` tab. |
| **§6.1** | Sign-in form + validation feedback + **5 failed attempts in 15 min → 15-min lockout UI state** | `Partially Compliant` | `LoginView.tsx` has clean form validation, password toggle, forgot-password preview, and demo notice — **but zero lockout warning/countdown UI state** (server-side tracking is `Backend-Owned`). |
| **§6.1** | User activation, deactivation, and organization role assignment | `Compliant` | `TeamManagementView.tsx` supports Active/Pending/Deactivated statuses, role changes, project assignments, resend/revoke invite, and detail modal. |
| **§6.1, §7** | Admin **Restore Deleted Records** view (`/admin/restore/`) | `Missing / Frontend Gap` | Project objectives support soft-delete flags (`deleted?: boolean` in `src/types/grc.ts:188`), and Project Types support archive/restore toggles (`ProjectSettingsView.tsx:1140-1143`), but there is no centralized Admin Restore Deleted Records screen. |
| **§6.2** | Dashboard widgets (open issues by severity/project, overdue actions, testing progress, risk distribution, uncovered risks, unmapped controls) | `Partially Compliant` | `DashboardView.tsx` and `RoleDashboardView.tsx` provide strong executive/role KPIs, Open Risk Trajectory, Treatment Status donut, progress bars, and activity. Specific v2.4.2 breakdowns (open issues by severity × project matrix, explicit uncovered risks & unmapped controls widget on dashboard) are split across RCM/Reports rather than consolidated as dashboard widgets. |
| **§6.2** | My Work view (assigned tests, pending reviews, open review notes) | `Compliant` | `MyWorkView.tsx` has all 3 tabs (`Assigned Tests`, `Reviews Waiting`, `Open Review Notes`) with smooth transitions and status toggle previews. |
| **§6.2** | Global Search across projects, risks, controls, tests, issues, actions | `Compliant` | `GlobalSearchView.tsx` searches accessible records with category tabs, counts, loading skeleton, empty states, and desktop/mobile layouts. |
| **§6.3** | Project listing, search, creation from project types, team assignment, overview | `Compliant` | `ProjectsView.tsx` + `DashboardDemoModals.tsx` support create/edit, dynamic project-type linkage, filtering, progress bars, and objectives CRUD. |
| **§6.3** | 1-step forward status transitions, **backward transition mandatory written reason**, closure checks, closed read-only mode, manager reopening with written reason | `Missing / Frontend Gap` | `ProjectsView.tsx` uses 3 statuses (`Active`, `In Review`, `Completed`) without a status-transition modal (`status_transition_modal.html`), backward-reason capture, closure validation banners (unreviewed tests/draft issues), closed-project read-only lock, or manager reopening workflow. |
| **§6.3** | Post-publish sample size / due date change mandatory written reason | `Missing / Frontend Gap` | No `reason_prompt_modal.html` equivalent exists in `ControlTestingView.tsx`. |
| **§6.3, §6.6** | **Bulk test creation** for all key controls + **default sample size from control frequency** | `Missing / Frontend Gap` | `ControlTestingView.tsx` supports single-test creation with hardcoded default `sampleSize = 10` (`line 136`). No "Create tests for all key controls" bulk action or frequency-to-sample-size mapping exists. |
| **§6.4** | Project Types: create, edit, archive | `Compliant` | `ProjectSettingsView.tsx` implements create, edit, archive/restore toggle, and delete guard for in-use types. |
| **§6.4** | Project Types: impact & likelihood rating scales applied across screens | `Compliant` | Global & per-project-type risk scale overrides apply dynamically across Risk Assessment, RCM, and Reports (`ReportsAnalyticsView.tsx:996-1015`, `RiskControlMatrixView.tsx:622-625`). |
| **§6.4** | Project Types: custom fields configuration | `Compliant` | `ProjectSettingsView.tsx` has full Custom Fields tab (`Text`, `Number`, `Select`, `Date`, `Boolean` for Project/Risk/Control). Note: custom field inputs are defined in settings but not yet rendered dynamically inside entity create/edit forms. |
| **§6.4** | Project Types: **testing rounds, issue severity labels, labels/terminology, preview before publishing** | `Missing / Frontend Gap` | `ProjectSettingsView.tsx` has zero matches for `testing rounds`, `severity labels`, `terminology`, or `preview before publishing`. |
| **§6.5** | Planning (objectives, risks, controls, risk-control links) & Risk Control Matrix | `Compliant` | `ProjectsView.tsx` (objectives), `RiskRegisterView.tsx`, `RiskAssessmentView.tsx`, `ControlsView.tsx`, and `RiskControlMatrixView.tsx` (risks as rows, controls as columns, link/unlink, project-type scales). |
| **§6.5** | RCM Excel (`.xlsx`) export button | `Compliant` *(Simulated)* | `RiskControlMatrixView.tsx:645-674` renders `Export Excel` button with clear prototype simulation tooltip/toast. Actual `.xlsx` generation is `Backend-Owned`. |
| **§6.5** | Excel import: template download preview, row-by-row errors, all-or-nothing rule | `Compliant` *(Simulated)* | `RcmImportModal.tsx` demonstrates template columns, valid/errors/empty demo scenarios, row numbers & column validation, and blocks commit unless `invalidCount === 0 && validCount > 0`. Real file parsing is `Backend-Owned`. |
| **§6.6** | Control Testing: **samples grid** for per-sample attribute outcomes | `Missing / Frontend Gap` | `ControlTestingView.tsx` only provides a `sampleSize` numeric input and free-text `sampleDetails` textarea (`lines 498-552`). No interactive per-sample rows/grid exists. |
| **§6.6** | Control Testing: review notes gating sign-off, **clearing both preparer/reviewer sign-offs on post-sign-off edit**, **Effective-with-exceptions written justification** | `Missing / Frontend Gap` | `ControlTestingView.tsx` tracks `reviewNotes` (toggle Open/Resolved in `MyWorkView`) and requires exception notes for `Fail`/`Partial` (`line 307`), **not** for `Pass`/`Effective` with exceptions. No explicit preparer/reviewer sign-off workflow, open-note blocker, or post-edit sign-off reset UI exists. |
| **§6.6** | Evidence upload UI: **file-type restriction (`PDF, TXT, EML, CSV, XLSX, PNG, JPG`), 10 MB max indicator, content-based validation message, inline preview** | `Partially Compliant` | `EvidenceView.tsx` implements the upload/submit flow, lifecycle transitions (`Pending → Submitted → Under Review → Accepted / Rejected`), and honest simulated-metadata notice, **but `<input id="evd-file-picker" type="file">` (`line 492-497`) has no `accept` attribute, no 10 MB client-side check/helper text, and no inline preview pane**. Real content validation & text extraction (no OCR) are `Backend-Owned`. |
| **§6.6** | Dedicated **CSV Data Checks** screen (`/data-checks/`) with upload, column mapping, loading states, 6 checks display, flagged rows, sample promotion, CSV export | `Missing / Frontend Gap` | Zero files or UI references exist for Data Checks anywhere in `src/`. Rule execution is `Backend-Owned`; UI workflow is a frontend gap. |
| **§6.7** | Org-wide issues (`/issues/`), project issues, review comments, owner assignment | `Compliant` | `IssuesActionsView.tsx` provides org-wide + project-filtered issues, create/edit modal, right-side detail drawer, auditor review toggles, resolution notes, and task sync (`TSK-102`). |
| **§6.7** | Issue **Draft → Publish** workflow & **linked remediation action sub-records** | `Partially Compliant` | Issues support `Open`, `Overdue`, and `Resolved` only — no `Draft` status or publish step, and actions are modeled 1:1 with issues rather than a separate one-to-many remediation action list per issue. |
| **§6.8** | Reports & Analytics summary views | `Compliant` | `ReportsAnalyticsView.tsx` covers 5 well-organized tabs (`Executive Summary`, `Risk Posture`, `Control Testing`, `Evidence Readiness`, `Issues & Remediation`). |
| **§6.8** | **Word (`.docx`) full report export** & **Excel (`.xlsx`) issues/actions export** buttons | `Missing / Frontend Gap` | `ReportsAnalyticsView.tsx` only offers CSV exports (`Export Summary/Risk/Tests/Evidence/Issues CSV`) and browser `Print`. Actual file generation is `Backend-Owned`. |
| **§6.9** | AI Not Set Up banner, AI Unavailable + retry banner, Plain-text escaping rule, `"AI-drafted, accepted by [name]"` badge, Drafter tick-box list, Accept/Edit/Discard | `Missing / Frontend Gap` | Only governance toggle preferences (`aiHumanReviewRequired`, `aiDraftApprovalRequired`, `aiDraftScope`) exist inside `ProjectSettingsView.tsx:1836-1869`. None of the Phase 3 AI interaction screens/states are mocked in the prototype. |
| **§6.9** | **AI Evidence Checker** (Check All progress bar, batch Accept, `Can't tell`/`Unsupported`, truncation warning) | `Missing / Frontend Gap` | No UI exists inside `EvidenceView.tsx` or `ControlTestingView.tsx`. |
| **§6.9** | **Auditor-only Action Checker** | `Missing / Frontend Gap` | No UI exists inside `IssuesActionsView.tsx`. (Backend restriction belongs to KAN-63.) |
| **§6.9** | **Similar Issues panel** | `Missing / Frontend Gap` | No UI exists inside `IssuesActionsView.tsx`. |
| **§6.9** | **AI Run Log** screen (`/ai/runs/`, Viewer read-only: who ran what on assigned projects) | `Missing / Frontend Gap` | No screen or sidebar item exists. |
| **§8** | Alignment with existing root-level Django repository structure | `Missing / Frontend Gap` *(Expected for React prototype)* | Standalone Vite project root (`src/`, `index.html`, `vite.config.ts`) rather than `openGRC/{accounts,controls,core,notifications,opengrc,static,templates}/`. |
| **§9** | Reusable UI partials/components (sidebar, header search, table, empty/loading states, modals) | `Partially Compliant` | Prototype implements clean reusable React equivalents (`Sidebar.tsx`, `DesignSystem.tsx`, `CompactFilterToolbar.tsx`, `EmptyState`, `StatusBadge`, `ConfirmDialog`). Missing architecture-specific partials: `breadcrumbs.html`, `status_transition_modal.html`, `reason_prompt_modal.html`, `history_tab.html`, `evidence_preview.html`, `similar_issues_panel.html`, and all AI partials. |
| **§10, §11** | Server-side sessions, HttpOnly cookies, lockout tracking, cross-org 404 enforcement, `HX-Redirect` | `Backend-Owned` | Intentionally simulated/excluded in static frontend prototype. |
| **§12** | Desktop-first layout, clean tabular alignment, loading/empty/validation states | `Compliant` | Verified live across 13 pages and 5 viewports with crisp tables, skeletons, empty states, and inline form validation. |
| **§16** | Unresolved items flagged in UI where applicable | `Compliant` | Prototype honestly notes pending backend confirmation on `RcmImportModal.tsx:480` ("Final production column headers are subject to backend confirmation") and marks simulated features transparently. |

---

## 4. Module and Page-wise Review

| Module / Page | Primary File(s) | Live Check (`1440×900`) | Compliance Notes |
|---|---|---|---|
| **Sign In** | `src/components/LoginView.tsx` | Pass (0 overflow, clear demo notice, forgot password preview) | Needs a previewable 5-failed-attempts / 15-min lockout alert state to align with §6.1. |
| **Accept Invitation** | `src/components/AcceptInvitationView.tsx` | Reachable via `#invite` (`valid`, `expired`, `invalid`) | Strong UX with live password rules and preview state switcher. Not linked directly from `TeamManagementView`. |
| **Dashboard** | `src/components/DashboardView.tsx`, `RoleDashboardView.tsx` | Pass (1 `<h1>`, 0 overflow, `panelEnter`) | Strong visual hierarchy and role-specific views. H1 summary strip balances the trajectory card cleanly. Missing explicit open-issues-by-severity-per-project widget (§6.2). |
| **My Work** | `src/components/MyWorkView.tsx` | Pass (3 smooth tabs, 1 `<h1>`, 0 overflow) | Matches §6.2 scope well (assigned tests, reviews waiting, open review notes). |
| **My Actions (Business User)** | `src/components/MyAssignedTasksView.tsx` | Pass (sole nav item, search hidden, 0 overflow) | Matches §6.7 contributor submission flow cleanly. |
| **Projects & Details** | `src/components/ProjectsView.tsx`, `DashboardDemoModals.tsx` | Pass (card grid, 0 overflow, modal animation) | Objectives CRUD works well. Missing §6.3 lifecycle transitions (1-step forward, backward written reason, closure blockers, closed read-only mode, manager reopen) and per-record History tab. |
| **Risk Register** | `src/components/RiskRegisterView.tsx`, `AddRiskModal.tsx` | Pass (1 `<h1>`, 0 overflow, modal animation) | Clean register with filters, CSV export, and detail modal. Missing per-record History tab. |
| **Risk Assessment** | `src/components/RiskAssessmentView.tsx` | Pass (1 `<h1>`, 0 overflow) | Interactive 5×5 matrix respecting project-type risk scale overrides. Missing per-record History tab. |
| **Controls** | `src/components/ControlsView.tsx`, `AddControlModal.tsx` | Pass (1 `<h1>`, 0 overflow, modal animation) | Clean library with framework parsing and detail modal. Missing per-record History tab. |
| **Risk Control Matrix & Excel Import** | `src/components/RiskControlMatrixView.tsx`, `RcmImportModal.tsx` | Pass (1 `<h1>`, 0 overflow) | Strong matrix + link/unlink + project-type scale badges + simulated `Export Excel` + all-or-nothing import preview with row/column errors. |
| **Control Testing** | `src/components/ControlTestingView.tsx` | Pass (1 `<h1>`, 0 overflow, compact filters) | Clean table & detail modal. Missing bulk key-control test creation, frequency default sample size, per-sample grid, post-publish change reason modal, explicit sign-off gating/clearing, and Effective-with-exceptions justification. |
| **Evidence** | `src/components/EvidenceView.tsx` | Pass (`EVD-804` `"Due Jan 10, 2027"` unclipped, 20px right gap) | Clean workflow (`Pending → Submitted → Under Review → Accepted/Rejected`). File picker lacks `accept` filter, 10 MB guidance, and inline preview pane. |
| **Issues & Actions** | `src/components/IssuesActionsView.tsx` | Pass (1 `<h1>`, 0 overflow, right-side drawer) | Clean CRUD, auditor review toggles, CSV export, and task sync. Missing Draft/Publish state, one-to-many actions list, per-record History tab, Similar Issues panel, and Auditor-only Action Checker. |
| **Reports & Analytics** | `src/components/ReportsAnalyticsView.tsx` | Pass (5 smooth tabs, 0 overflow) — **2 `<h1>` tags in DOM** | Strong 5-tab layout using dynamic risk scales. Missing Word (`.docx`) and Excel (`.xlsx`) export action buttons; uses CSV + `Print`. Hidden print header uses `<h1>` (`line 662`), causing duplicate `<h1>` in DOM. |
| **Team Management** | `src/components/TeamManagementView.tsx` | Pass (1 `<h1>`, 0 overflow, modal animations) | Full member directory, role editing, activation/deactivation, invite/resend/revoke. Missing on-screen copyable invite link generation after creating an invite (§4.1, §6.1). |
| **Project Types & Settings** | `src/components/ProjectSettingsView.tsx` | Pass (5 smooth tabs, 0 overflow) | Strong Project Types CRUD + archive + risk scale overrides + custom fields + AI governance toggles. Missing testing rounds, issue severity labels, terminology labels, and preview-before-publish (§6.4). |
| **Global Search** | `src/components/GlobalSearchView.tsx` | Pass (6 category tabs, smooth transitions) | Clean cross-module search with role scoping. |
| **Missing Modules** | *None in `src/`* | N/A | **CSV Data Checks** (`/data-checks/`), **Organization History** (`/history/`), **Admin Restore** (`/admin/restore/`), **AI Run Log** (`/ai/runs/`), and **404 Not Found** page are not yet present. |

---

## 5. Five-Role UI Visibility and Permission Review

Verified against both `src/config/roles.ts` and live role switching on `https://opengrc-ui-prototype.vercel.app/`.

| Feature / Page (v2.4.2 §7) | Admin | Project Manager | Auditor | Viewer | Business User | Architecture Alignment |
|---|---|---|---|---|---|---|
| **Dashboard** | Visible | Visible | Visible | Visible | Hidden | `Compliant` |
| **Global Search** | Visible | Visible | Visible | Visible | Hidden | `Compliant` |
| **My Work** | Visible | Visible | Visible | Hidden | Hidden | `Compliant` |
| **My Actions** | Hidden | Hidden | Hidden | Hidden | Visible *(sole nav)* | `Compliant` *(Note below)* |
| **Projects** | All (5) | Assigned (4) | Assigned (3) | Assigned (3, read-only) | Hidden | `Compliant` |
| **Planning & RCM** | Full | Full | Read/Link | Read-only | Hidden | `Compliant` *(Check Auditor write scope)* |
| **Control Testing** | Full | Full | Create/Edit | Read-only | Hidden | `Compliant` |
| **Evidence** | Full | Full | Review only | **Hidden (`visibleEvidenceIds: []`)** | Hidden *(nav)* | `Partially Compliant` — v2.4.2 gives Viewer read-only access to Testing/Evidence inside assigned projects; prototype hides Evidence entirely from Viewer (`roles.ts:385, 392-402`). |
| **Data Checks** | Missing UI | Missing UI | Missing UI | Missing UI | Hidden | `Missing / Frontend Gap` |
| **Issues & Actions** | Manage (All) | Manage (Assigned) | Review (Assigned) | Read-only | Hidden *(nav)* | `Compliant` *(Action Checker missing for Auditor)* |
| **Action Checker Results** | Missing UI | Missing UI | Missing UI | Missing UI | Hidden | `Missing / Frontend Gap` (Auditor-only in §7) |
| **Reports & Analytics** | Yes (CSV) | Yes (CSV) | Yes (CSV) | Yes (no export) | Hidden | `Partially Compliant` — Word/Excel export buttons absent; Viewer CSV export is disabled (`canExportRiskCsv: false`). Confirm with Keith Sir whether Viewer should export reports. |
| **Team Management & Invites** | Visible | Hidden | Hidden | Hidden | Hidden | `Compliant` |
| **Project Types & Settings** | Visible | Hidden | Hidden | Hidden | Hidden | `Compliant` |
| **Restore Deleted Records** | Missing UI | Hidden | Hidden | Hidden | Hidden | `Missing / Frontend Gap` |
| **History (`/history/` & tab)** | Missing UI | Missing UI | Missing UI | Missing UI | Hidden | `Missing / Frontend Gap` |
| **AI Run Log (`/ai/runs/`)** | Missing UI | Missing UI | Missing UI | Missing UI | Hidden | `Missing / Frontend Gap` |

### Subtle Role Configuration Inconsistencies Found in `src/config/roles.ts`
1. **Business User dashboard/quick-action dead targets (`roles.ts:476-502`):** Although Business User navigation is strictly locked to `['my-tasks']` (which works properly in live UI), the unused `metrics`, `quickActions`, and `recentActivity` entries in `roles.ts` still reference `targetView: 'evidence'`, `'controls'`, and `'issues-actions'`. Clean up during Django integration so role configs reflect sole `/my-actions/` access.
2. **Viewer Evidence visibility (`roles.ts:385, 392-402`):** Confirm with Keith Sir / Ravi whether Viewers should have read-only Evidence visibility inside assigned projects (aligned with v2.4.2 Control Testing read-only) or keep it hidden.
3. **Auditor write permissions on RCM (`App.tsx:2423`):** `canEditMappings={!roleConfig.readOnly && previewRole !== 'business_user'}` allows Auditors to link/unlink RCM mappings — confirm against v2.4.2 whether Auditors should edit Planning/RCM or keep edits scoped to Testing/Review notes.
4. **Presentation-only reminder:** All checks above operate in client-side React state. Server-side authorization, Business User URL blocking outside `/my-actions/`, Auditor-only Action Checker gating, and cross-org HTTP 404 remain **Backend-Owned (Ravi / KAN-63)**.

---

## 6. Responsive UI and Accessibility Review

### Responsive Behavior (Live Verified on Vercel)
Checked live across **`1440×900`**, **`1280×800`**, **`1024×768`**, **`768×1024`**, and **`375×812`**:
- **Horizontal Overflow:** `0` overflow detected across all 13 Admin desktop views and all tested tablet/mobile viewports (`Dashboard`, `Evidence`, `Reports & Analytics`, `Project Types & Settings`).
- **Evidence `EVD-804` Date Clipping:** Verified fixed live (`"Due Jan 10, 2027"`, `clipped: false`, `20px` right clearance).
- **Mobile Navigation:** Collapsible drawer (`< lg`) with smooth slide/backdrop animations works reliably.
- **Filter Toolbars:** Compact popover on desktop/tablet and expandable panel on mobile (`CompactFilterToolbar.tsx`, `EvidenceView.tsx`).
- **Note on Priority:** v2.4.2 §12 marks desktop as the primary target and mobile as low priority — the prototype **exceeds** the architecture's responsive bar.

### Accessibility Audit (Live + Source Verified)
**Strengths:**
- `<html lang="en">` set correctly.
- Semantic `<main>` and `<nav>` landmarks present.
- `0` unlabeled buttons and `0` images missing `alt` across all 13 Admin views.
- Consistent `focus-visible` outline styles across interactive controls.
- `Toast` uses `role="status"` and `aria-live="polite"` (`DesignSystem.tsx:641-642`).
- Global `@media (prefers-reduced-motion: reduce)` rule present in `src/index.css` (clamps animation duration and `transform: none`).
- Modals and drawers use `role="dialog"`, `aria-modal="true"`, `aria-labelledby`, and Escape key close handlers.

**Findings to Improve:**
- **Duplicate `<h1>` on `Reports & Analytics` (`src/components/ReportsAnalyticsView.tsx:662`):** The hidden print-only header renders a second `<h1>` in the DOM alongside the visible header `<h1>`. Change it to `<p>` or `<div className="...">` for clean document outline / screen-reader semantics.
- **No Skip Link:** No `"Skip to main content"` anchor at the top of the shell for keyboard-only users.
- **Non-Semantic Breadcrumb:** `DesignSystem.tsx:200-208` renders `Workspace / Dashboard` as plain `<span>` text rather than `<nav aria-label="Breadcrumb"><ol>...</ol></nav>`.
- **File Input Missing `accept` & Constraint Helper:** `EvidenceView.tsx:492-497` `<input type="file">` does not announce allowed file types or the 10 MB limit to assistive tech or users.
- **Dialog Focus Trapping:** Modals close on Escape and return focus on some views (`EvidenceView.tsx:190-194`), but full keyboard Tab focus trapping is not uniformly applied across all dialogs.

---

## 7. Confirmed Frontend Gaps

| ID | Gap Title | Architecture Ref | Current Implementation | Exact Mismatch | Why It Matters | Suggested Correction | Priority |
|---|---|---|---|---|---|---|---|
| **G-01** | Stack Mismatch: React/Vite/Tailwind SPA vs Django Templates/HTMX/Bootstrap 5 | §1, §2, §3, §8 | React 19, Vite 8, Tailwind CSS 4 SPA (`package.json`, `src/`) | Not using Django 5.2 Templates, HTMX, Bootstrap 5, or zero-build-step policy | Directly governs implementation handoff; building production on React would violate approved architecture | Confirm explicitly with Keith Sir & Ravi that this repo is a **UI/UX design prototype reference only** to be translated into Django Templates + HTMX + Bootstrap 5 | **P0** |
| **G-02** | Missing **CSV Data Checks** UI (`/data-checks/`) | §5, §6.6, §7 | Zero files/UI references in `src/` | Entire Phase 2 module absent (CSV upload, column mapping, loading state, 6 rule views, flagged rows, sample promotion, CSV export) | Core Phase 2 workflow required for audit analytics and team sign-off | Add a clickable prototype screen (or static wireframe approval note) covering upload → column mapping → 6 check results → promote to sample → CSV export | **P1** |
| **G-03** | Missing **Project Lifecycle Status Rules UI** | §6.3, §9 | `ProjectsView.tsx` shows static `Active` / `In Review` / `Completed` status | No 1-step forward transition control, backward written-reason modal, closure restriction message (unreviewed tests/draft issues), closed read-only banner, or manager reopen modal | Core audit governance rules; reviewers need to verify modal copy & UX before backend wiring | Add `status_transition_modal` UX flow and closed-project read-only visual state to `ProjectsView` | **P1** |
| **G-04** | Missing **Control Testing Samples Grid, Sign-off Gating & Bulk Creation** | §6.3, §6.6, §9 | `ControlTestingView.tsx` has single test modal with default `sampleSize = 10`, free-text `sampleDetails`, exception note only for `Fail`/`Partial` | Missing: bulk test creation for key controls, frequency-based default sample sizes, per-sample grid, post-publish change written-reason modal, preparer/reviewer sign-off & open-note blocker, sign-off clearing notice on edit, and Effective-with-exceptions justification | High-risk audit workflow where UI states directly guide backend HTMX contracts | Prototype the samples grid table, bulk action confirmation, sign-off bar with open-note blocker, and written-reason prompt modal | **P1** |
| **G-05** | Missing **Organization History (`/history/`) & Per-Record History Tabs** | §5.1, §6.3, §6.7, §9 | Small `SettingsAuditEntry` list inside `ProjectSettingsView.tsx` only | No standalone `/history/` page and no `History` tab inside project/risk/control/test/issue/type detail modals | Auditability requirement across every domain record | Add reusable `History` tab mockup inside record modals and a `/history/` prototype view | **P1** |
| **G-06** | Missing **Phase 3 AI Screens & Auditor-Only Action Checker** | §6.9, §7, §9 | Only 3 governance toggles in `ProjectSettingsView.tsx:1836-1869` | Missing AI Not Set Up / AI Unavailable banners, plain-text Drafter tick-box list, Accept/Edit/Discard, attribution label, Evidence Checker (Check All progress, `Can't tell`/`Unsupported`, truncation warning), Auditor-only Action Checker, Similar Issues panel, and `/ai/runs/` (Viewer: who ran what) | Entire Phase 3 surface area is unreviewed visually with Keith Sir / Rehan | Schedule dedicated Phase 3 wireframe/UI pass once AI contracts are confirmed with Rehan | **P1** *(Phase 3)* |
| **G-07** | Missing **Evidence File-Type Filter, 10 MB Hint & Inline Preview** | §6.6, §9 | `EvidenceView.tsx:492-497` `<input type="file">` with no `accept` attribute or preview pane | Does not list/restrict `PDF, TXT, EML, CSV, XLSX, PNG, JPG`, lacks 10 MB max guidance & validation message, lacks inline preview & text-extraction notice ("no OCR") | Directly affects user upload expectations and validation error UX | Add `accept=".pdf,.txt,.eml,.csv,.xlsx,.png,.jpg,.jpeg"`, 10 MB client-side prototype warning, and simulated inline preview block in modal | **P1** |
| **G-08** | Missing **On-Screen Invitation Link Copy Flow & Lockout State** | §4.1, §6.1 | `TeamManagementView.tsx` invites without showing generated link; `LoginView.tsx` has no lockout state | Admins cannot see/copy the on-screen invite URL after inviting; no visual preview for 5-failed-attempts / 15-min lockout | Explicitly required by v2.4.2 because email uses local test inbox only | Show a copyable simulated `/invite/accept/<token>/` banner after invite submission, and document/preview the lockout alert state | **P1** |
| **G-09** | Missing **Admin Restore Deleted Records View** | §5, §6.1, §7 | Objectives have `deleted?: boolean` (`types/grc.ts:188`); Project Types have archive toggle | No dedicated Admin Restore screen (`/admin/restore/`, namespace pending KAN-66) | Required Admin recovery workflow | Add prototype view showing soft-deleted records with Restore action (coordinate URL with Ravi per KAN-66) | **P2** |
| **G-10** | Missing **Project Types Advanced Fields** | §6.4 | `ProjectSettingsView.tsx` covers name, framework, SLA, evidence req, risk scale overrides, archive, custom fields | Missing testing rounds, issue severity labels, configurable terminology/labels, and preview-before-publishing | Required so configured labels propagate to screens, exports, and AI prompts | Confirm current env-var backend status first (per §6.4 & §16), then add missing configuration UI fields | **P2** |
| **G-11** | Missing **Word (`.docx`) & Excel (`.xlsx`) Report Export Buttons** | §6.8 | `ReportsAnalyticsView.tsx` exports CSV + `window.print()` only | No `Export Word Report (.docx)` or `Export Issues & Actions (.xlsx)` action buttons on Reports | Team expects explicit button placements for backend-generated exports | Add simulated Word/Excel export buttons with honest prototype toast alongside/replacing CSV | **P2** |
| **G-12** | Missing **Issue Draft/Publish State & Multi-Action List** | §6.7 | `IssuesActionsView.tsx` models `Open`/`Overdue`/`Resolved` with 1:1 action fields | No `Draft` → `Publish` step (needed for project closure check!) and no one-to-many remediation actions sub-table | Directly connects to §6.3 closure rule ("no draft issues remain") | Add `Draft` status + `Publish` action button and an Actions list inside the Issue detail drawer | **P2** |
| **G-13** | Missing **Dedicated 404 Not Found View** & **Semantic Breadcrumbs** | §4.2, §5, §12 | Visual breadcrumb text only (`DesignSystem.tsx:200-208`); no 404 component | No `<nav aria-label="Breadcrumb">` and no styled 404 page for missing/cross-org records | Required for UX polish and Django base template handoff | Create a clean 404 template state and upgrade header breadcrumbs to semantic `<nav>` | **P2** |
| **G-14** | **Viewer Evidence Access & Custom Field Rendering** | §6.4, §7 | `roles.ts:385` hides Evidence from Viewer; custom fields aren't rendered in entity forms | Viewer cannot inspect read-only Evidence in assigned projects; defined custom fields don't appear in Project/Risk/Control forms | Creates minor mismatch with v2.4.2 expectation | Confirm Viewer Evidence read-only policy with Keith Sir and render custom fields preview inside forms when integrating Django | **P2** |

---

## 8. Backend-Owned and Not-Verifiable Requirements

Per the review ground rules, the following are **not** frontend failures and belong to backend/integration or are unverifiable in a static client-only prototype:

### Backend-Owned (Ravi / Sodiq / Rehan)
- Django 5.2 `models.py`, database schema, migrations, PostgreSQL + pgvector persistence, `django-q2` background jobs.
- Real authentication, HttpOnly server-side session cookies, session expiry + `HX-Redirect`, password hashing, and 5-in-15-min lockout tracking/enforcement.
- Server-side authorization (**KAN-63**): view decorators/mixins, blocking Business Users from direct URL access outside `/my-actions/`, Auditor-only Action Checker enforcement, Viewer read-only AI Run Log scoping (`who ran what`), organization isolation, and returning **HTTP 404** (never 403) on cross-organization lookups.
- `/admin/` URL namespace conflict resolution (**KAN-66**) with Django's built-in admin site.
- Real Excel (`.xlsx`) workbook parsing & all-or-nothing DB transaction rollback; real Word (`.docx`) and Excel (`.xlsx`) file generation.
- Content-based file validation, malware scanning, 10 MB server upload limit, PDF/TXT/EML/CSV text extraction (no OCR/image reading).
- Execution and scoring of the **six automated CSV Data Checks** rules.
- Server-side AI orchestration, token truncation metadata, prompt injection safety, and persistent AI Run Log.
- Local test inbox email delivery and environment variables.

### Not Verifiable in Static Prototype
- `pytest` test coverage for role permissions, org isolation, and cross-org 404 behavior.
- Existing Django repository layout (`accounts/`, `controls/`, `core/`, `notifications/`, `opengrc/`) and current env-var Project Types implementation (§6.4, §16).
- Real multi-user concurrency, cross-tab session expiry, and network latency/error handling.

---

## 9. Independent Senior Frontend Engineer Recommendations

*Note: These recommendations are **separate from mandatory architecture compliance gaps** and represent optional engineering/UX improvements worth considering before or during the team review with Keith Sir.*

> **"If you were reviewing this frontend as a senior frontend engineer, what improvements or missing elements would you recommend before team review?"**

1. **Clearly label the demo scope on the title/README before Keith Sir opens it:** Add a concise 1-page "Prototype vs Production Django Map" slide/README explaining that this React app validates **visual design, layout density, table ergonomics, role navigation, and UX flow**, while Django Templates + HTMX + Bootstrap 5 will be the production stack. That prevents confusion about build tooling or missing backend modules.
2. **Fix the duplicate `<h1>` in `ReportsAnalyticsView.tsx:662`:** It's a 1-line semantic fix (change the hidden print header `<h1>` to `<p>` or `<div>`) that keeps the DOM outline clean across all 13 views.
3. **Add a keyboard `"Skip to main content"` link and focus trapping in modals:** Quick accessibility wins that align with enterprise GRC expectations.
4. **Clean up unused dead `targetView` links in `src/config/roles.ts` for Business User:** Even though navigation hides them properly, aligning the config removes confusion when Ravi reads `roles.ts` as the permission reference.
5. **Reconcile the two GitHub remotes (`theharshflick` vs `harshal-patil-dev`):** Both match at commit `80b1ebf` in source files right now, but keeping a single canonical repo reference avoids presenting stale links during team review.
6. **Add a tiny `print` stylesheet polish check:** Verify that `Reports & Analytics` print preview outputs cleanly without clipping charts or table columns in Chrome Print-to-PDF.
7. **Capture 5–6 static visual screenshots for the team deck:** Especially Desktop Dashboard, Evidence (fixed date), Reports & Analytics, Risk Control Matrix, Mobile view, and Business User My Actions — makes Keith Sir's visual sign-off faster.
8. **Design the HTMX-friendly Django partial boundaries *now*:** Before Harshal starts porting templates, map each polished React component (`CompactFilterToolbar`, `StatusBadge`, `EmptyState`, detail modals, right-side drawer) 1:1 to a Bootstrap 5 + HTMX partial (`templates/partials/*.html`) so the clean white-and-green visual identity carries over faithfully without fighting Tailwind vs Bootstrap spacing differences.
9. **Remove unused template dependency `@google/genai` (and `express`/`dotenv` if unused for Vercel static deploy) when preparing the clean handoff repo:** Notice `package.json` still lists AI Studio template packages (`@google/genai`, `express`, `dotenv`) — purely hygiene, harmless for the static preview, but worth flagging if anyone audits `package.json`.

---

## 10. Priority Classification (P0 / P1 / P2)

### P0 — Strategic Alignment (Before Production Coding Begins)
- **G-01:** Confirm formally with Keith Sir & Ravi that the React/Vite/Tailwind prototype is a **visual/UX reference only** and that production development proceeds in **Django 5.2 + Django Templates + HTMX + Bootstrap 5** (zero JS build step) inside the existing `openGRC/` repo.

### P1 — High Priority (Resolve in UI Prototypes / Django Template Spec Before Integration)
- **G-02:** CSV Data Checks UI workflow (`/data-checks/`)
- **G-03:** Project lifecycle transitions (1-step forward, backward written reason, closure restrictions, closed read-only, manager reopen)
- **G-04:** Control Testing samples grid, bulk key-control test creation, frequency default sample size, post-publish change reason modal, sign-off gating/clearing, and Effective-with-exceptions justification
- **G-05:** Organization History (`/history/`) & reusable per-record `History` tab
- **G-06:** Phase 3 AI screens & Auditor-only Action Checker (once Rehan confirms AI contracts)
- **G-07:** Evidence file picker `accept` filter, 10 MB limit guidance, and inline preview pane
- **G-08:** On-screen copyable invitation link in Team Management & lockout preview state on Login

### P2 — Medium / Low Priority (Polish & Confirmation During Porting)
- **G-09:** Admin Restore Deleted Records screen (`/admin/restore/`, pending KAN-66)
- **G-10:** Project Types testing rounds, issue severity labels, terminology labels, and preview-before-publish (verify existing env-var behavior first)
- **G-11:** Word (`.docx`) & Excel (`.xlsx`) export action buttons on Reports
- **G-12:** Issue `Draft → Publish` step & one-to-many remediation actions sub-table
- **G-13:** Dedicated `404 Not Found` view & semantic `<nav aria-label="Breadcrumb">`
- **G-14:** Confirm Viewer read-only Evidence access & dynamic custom field rendering in entity forms

---

## 11. Final Readiness Assessment for Team Review

**Verdict: Ready for *Visual & Phase 1/Core-UI Direction Review* — NOT yet complete as a full v2.4.2 screen inventory.**

- **What is ready to showcase to Keith Sir right now:** The core visual system, white-and-green enterprise branding, responsive polish (desktop, tablet, mobile with zero horizontal overflow), smooth micro-interactions, Dashboard, My Work, My Actions (Business User isolation preview), Projects & Objectives, Risk Register, Risk Assessment, Controls, Risk Control Matrix & all-or-nothing Excel import preview, Evidence workflow (with the `EVD-804` date clipping fixed), Issues & Actions, Reports & Analytics, Team Management, Project Types & Settings (including risk scale overrides), Global Search, Login, and Accept Invitation. All verified live with zero runtime/console errors.
- **What to state transparently during the meeting:**
  1. This React/Vite/Tailwind app is the **static UI prototype**; production remains **Django 5.2 + HTMX + Bootstrap 5** (zero JS build step).
  2. **Phase 2 gaps still to design/wire:** CSV Data Checks (`/data-checks/`), History (`/history/` + per-record tabs), Project/Testing governance modals (status transitions, written reasons, samples grid, sign-off gating), Evidence inline preview/type filter, on-screen invite link, and Admin Restore (`/admin/restore/`).
  3. **Phase 3 (AI screens)** and **pending team confirmations** (§16: KAN-66 `/admin/` routes, Project Types env-var check, Excel column payload, AI contracts with Rehan, local test inbox with Sodiq) remain intentionally scheduled for the next pass.
  4. All security boundaries (real auth, lockout, Business User URL blocking, Auditor-only Action Checker, org isolation, cross-org HTTP 404) are owned by **Ravi (KAN-63)** in Django.

---

*End of Compliance Review Report. No frontend source files, architecture documents, or Git commits were modified during this audit.*
