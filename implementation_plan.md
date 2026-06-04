# BuildWatch Implementation Plan

This document outlines the sequenced execution strategy for the BuildWatch PWA. It strictly follows the **BuildWatch Build Prompt (v1.2)** and the rules defined in `.agents/rules/`. We will execute this vertically, one complete unit at a time (schema → data access → route → UI → test).

## Tier 1 — Foundation

**Goal:** Establish the core infrastructure, role-split onboarding, 12-phase milestone system, offline-resilient photo pipeline, and trial-aware billing.
**Gate Verification:** Proxy can submit geotagged photos under 90s offline on a 3G connection; Owner receives them; 21-day trial + 3-day grace state tracked.

### 1. Project Initialization & Database Scaffolding
- **Initialize Next.js App Router** (Typescript, CSS Modules, no Tailwind).
- **Core Design System**: Wire `tokens/theme-tokens.css` with Forest Green `#0F6D4E` as primary and `4px` max border-radius.
- **Config & Core Utilities**: `src/lib/config.ts` (Env vars), `result.ts`, `logger.ts`.
- **Prisma Schema (Master Logic)**:
    - **Append-only**: `AuditEvents`, `AIReports`.
    - **Milestones**: Include `tranche` fields (Planned/Actual) and `paymentScheduleType`.
    - **Security**: Coordinates encrypted at rest in `Submissions`.
- **Singleton**: Initialize `src/lib/db.ts`.

### 2. Module: Auth & Invites (F-01)
- **Role-Split Onboarding**: 
    - Owner: Email/Pass → Project → Invite.
    - Proxy: Tap link → Name/Phone only → Camera (First submission < 60s).
- **Logic**: `generateInviteLink` (72h TTL) and atomic `$transaction` for `redeemInvite`.
- **UI**: Minimal layout for `/invite/[token]` (no global header/footer).
- **Security**: JWT in `httpOnly` cookie. No localStorage.

### 3. Module: Subscriptions & Trial (Flutterwave)
- **Trial Logic**: 
    - 21-day full access (no card).
    - Day 21–24: Read-only grace period (Proxy sync stays open; Owner actions locked).
    - Day 24: Hard paywall.
- **Flutterwave**: OAuth singleton with proactive refresh.
- **Webhook**: `crypto.timingSafeEqual` signature verification. Idempotency via `WebhookEvents` log.

### 4. Module: Projects & Milestones (F-02)
- **Template**: Inject the **12-phase Nigerian Residential template** (Land Clearing → Handover) on creation.
- **State Machine**: Pending → In Progress → Under Review → Approved → Locked.
- **Constraint**: Phase N must be Approved before N+1 can start.

### 5. Module: Submissions & Offline Pipeline (F-03)
- **Service Worker**: PWA logic in `src/sw.ts` → compiled to `public/sw.js`.
- **Client-side Compression**: Mandatory `canvas` compression to **≤ 400 KB**.
- **Offline Sync**: IndexedDB queue with Background Sync API.
- **Storage**: Presigned R2 URLs (5m write / 1h read). Key: `projects/{pid}/submissions/{sid}/{uuid}`.

---

## Tier 2 — Intelligence

**Goal:** Close the core loop with DeepSeek, owner approvals, and automated notifications.
**Gate Verification:** AI generates S1-S4 reports (no banned words). Owner can approve/query. Contractor notified in 2m.

### 6. Module: AI Analysis (F-09)
- **Pipeline**: Fire-and-forget on submission sync. DeepSeek Vision (Temp 0.2).
- **Mandatory Output**: S1 (Visible), S2 (Stage), S3 (Anomalies), S4 (Limitations).
- **Banned Phrases**: Zero tolerance for: *confirmed, verified, approved by AI, certified, guaranteed*.
- **Retry**: 3x exponential backoff.

### 7. Module: Approval Flow & Audit Trail (F-05, F-07)
- **Owner Review**: Approval generates a "Verification Receipt" (2s gen, 2m contractor push).
- **Actions**: Approve / Query (Annotations) / Request Evidence.
- **Audit Trace**: Immutable entry for every state transition + micro-feedback notification to proxy.

### 8. Module: Notifications & Heartbeat (F-06)
- **Digest**: Weekly Monday digest (zero-activity must be explicit).
- **Silence Alerts**: Configurable 3–14 day threshold. "Chase Proxy" one-tap action.
- **Integrations**: Resend (Email) + Web Push (PWA).

---

## Tier 3 — Trust and Retention

**Goal:** Compliance payloads (PDFs) and complete dashboard tracking.
**Gate Verification:** Audit trail readable by proxy, fully generated PDFs respect standard templates. Inspector CTA registers intent.

### 9. Module: Audit Exports
- **Format**: Milestone Dossier (Owner) and Submission Log (Proxy).
- **Legal**: Hardcoded AI Disclaimer on all views and PDF exports.

### 10. Module: Dashboard & Analytics (F-04)
- **Owner HUD**: 4 indicators above the fold: Activity Heartbeat, % Complete, Budget Strip, Action Items.
- **Inspector Stub**: Phase 1 Displacement Network (interest registration form).

---

## Technical Standards
- **Testing**: Co-located `*.test.ts`. Mandatory Vitest runs for Lib/API/Actions.
- **Error Handling**: `Result<T>` pattern. No programmer details leaked to UI.
- **Styling**: Sidebar-nav (Owner) vs Bottom-nav (Proxy). Field mode: 2px borders, 48px targets.

**Ready to proceed with Tier 1, Step 1.**
