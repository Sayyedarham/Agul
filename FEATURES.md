# Codebase Feature Inventory & Gap Analysis

> **Purpose**: A complete, file-verified inventory of every feature currently implemented across the repository, its runtime status (**Live**, **Simulated**, **Static/Mocked**, **Broken/Partial**, or **Orphaned/Unused**), and a prioritized list of missing features and gaps to build next.

---

## 1. What We Are Building (Big Picture)

This repository currently combines **two active product tracks** inside one React + Express + Supabase + Windows-agent workspace, alongside **two legacy/predecessor tracks** left over from earlier iterations:

| Track | Status | Description |
| :--- | :--- | :--- |
| **1. FamilyGuard (Primary Active Track)** | Active (Express Demo + Supabase Cloud + Windows Agents) | Consent-first Windows family laptop health monitoring, actionable alerting, one-time code device enrollment, and transparent parental controls (bedtime lock, app blocking, USB reporting/blocking). |
| **2. Enterprise Lab, AMC & AI Diagnostics (New Branch Track)** | Active UI + In-Memory Express Backend | University/lab 40-workstation fleet view (`Apex University`), RBAC role switcher, AMC repair ticket & thermal-retest workflow, guided tests, remediation commands, TF-IDF vector diagnostic KB, and Gemini AI summaries. |
| **3. SentinelOps Institutional Console (Predecessor Track)** | Backend Active (`server.ts`) / Frontend **Orphaned** | Institutional LAN surveillance, node quarantine to `VLAN-999`, live TCP/DNS probe, socket termination, audit CSV export, and 1 Hz SSE telemetry (`server/fleetStore.ts` + 12 unused `src/components/*.tsx` files). |
| **4. Go Observatory API + Docker Stack (Prototype Track)** | Standalone / **Orphaned** | Minimal `:8080` Go REST server (`backend/main.go`) + PostgreSQL (`migrations/001_initial.sql`) + `docker-compose.yml` + legacy `agent-enroll` / `agent-telemetry` Supabase Edge Functions. |

---

## 2. Complete Inventory of Current Features

### A. FamilyGuard Web Console (`src/App.tsx`, `src/components/`)

#### A1. Authentication & Mode Switching (`src/App.tsx`, `src/lib/supabase.ts`)
- **Automatic Local vs. Cloud Mode Detection**: Automatically runs in **Local Demo Mode** (Express REST + SSE) when `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY` are unset, and switches to **Supabase Cloud Mode** when configured.
- **Parent Sign-In / Sign-Out Gate (Cloud Mode)**: Email/password login form (`supabase.auth.signInWithPassword`) and `Sign Out` button.
- **Auto Family Provisioning**: Calls `ensure_family` Supabase RPC on sign-in to create or retrieve the parent's `family_accounts` row (`src/lib/api.ts`).
- **Toast Notifications**: Auto-dismissing (4.5s) banner notifications for enrollment codes, policy saves, alert resolution, and device revocation.

#### A2. Parent Overview Dashboard (`src/components/Dashboard.tsx`, `src/components/DeviceCard.tsx`)
- **KPI Summary Strip**: 4 cards — `Total Devices`, `Online Now`, `Needs Attention`, and `Unresolved Alerts`.
- **Live Device Search**: Filters devices by `nickname`, `deviceName`, `childProfile.name`, or `deviceModel` (`src/App.tsx`).
- **Device Cards (`DeviceCard.tsx`)**:
  - Child profile avatar initials & color, device nickname, model, online dot, and health badge (`Healthy`, `Needs Attention`, `Offline`).
  - Relative `Last sync` timestamp (`src/utils/format.ts`).
  - Battery percentage, charging icon, and color-coded status.
  - `C:` drive free-space meter bar.
  - Top unresolved alert preview pill on each card.
- **Real-Time & Polling Updates**:
  - Local mode: Server-Sent Events (`/api/telemetry/stream`) pushing `family-tick` every 15s + 30s fallback poll.
  - Cloud mode: 30s REST polling against Supabase (`fetchDevices`, `fetchAlerts`, `fetchPolicies`, `fetchEnrollmentCodes`).

#### A3. Device Health Inspector (`src/components/DeviceDetail.tsx`)
- **Device Header**: Avatar, nickname, health classification badge, model/child/hostname, agent version, last sync, enrollment date, online/offline indicator, and **Unenroll Device** (`DELETE /api/family/devices/:id` or Supabase `family_devices` delete) with confirmation dialog.
- **Health Tab (`HealthTab`)**:
  - **Battery**: Charge %, charging state, estimated runtime, battery health %, cycle count.
  - **Memory**: RAM used/total GB, usage %, sustained high-usage warning (`>85%`).
  - **Storage**: Per-drive free/total GB meter, BitLocker encryption status, SMART health status.
  - **Network**: Online/offline, link type (`wifi`/`ethernet`/`cellular`/`none`), Wi-Fi SSID, signal %, latency ms.
  - **Security**: Microsoft Defender on/off, Windows Firewall on/off, BitLocker enabled, TPM presence, Windows Update status (`up_to_date`/`pending`/`downloading`/`failed`), pending restart warning.
  - **System**: Uptime, Windows build, app crashes (24h), BSOD count (30d), unexpected shutdowns (30d).
  - **Performance (Conditional)**: CPU model, core count, CPU load %, RAM meter (shown when Python agent reports `cpu`).
  - **Top Processes (Conditional)**: Top 15 process names with RAM (MB) and CPU (%) (shown when Python agent reports `processes`).
- **Parental Controls Tab (`PolicyTab` in `DeviceDetail.tsx`)**:
  - Displays policy sync state (`active`, `pending`, `failed`, `not_applied`) and failure reason.
  - **Bedtime Schedule**: Enable toggle, 24h start/end time inputs, day-of-week selector (`Sun`–`Sat`).
  - **USB Policy**: Toggle between `Report only` and `Block new USB`.
  - **Blocked Apps**: Add/remove process executable names (e.g., `discord.exe`).
  - Save action transitions policy to `pending` via `PUT /api/family/policies/:deviceId` (Express) or `savePolicy()` (Supabase).
- **Events Tab (`EventsTab` in `DeviceDetail.tsx`)**: Per-device alert history sorted newest-first with severity badges and resolved indicator.

> **Note — Unused Detailed Health & Policy Components**: `src/components/health/` (`BatterySection.tsx`, `BootSection.tsx`, `ConnectivitySection.tsx`, `MemorySection.tsx`, `PeripheralsSection.tsx`, `ReliabilitySection.tsx`, `SecuritySection.tsx`, `StorageSection.tsx`) and `src/components/ParentalControls.tsx` exist with richer UI (e.g., USB/Bluetooth peripheral tables, failed service names, daily screen-time limit slider/minutes, styled toggle switches) **but are not imported anywhere**. `DeviceDetail.tsx` uses simpler inline tabs instead.

#### A4. Actionable Alert Feed (`src/components/AlertFeed.tsx`)
- **Filters**: `All` vs `Unresolved` filter, plus per-device dropdown filter.
- **Priority Sorting**: Unresolved alerts sorted above resolved alerts, then newest first.
- **Resolve Action**: Marks alert resolved (`resolvedAt`, `acknowledged: true`) via `POST /api/family/alerts/:id/resolve` or Supabase update.

#### A5. Device Enrollment & Privacy (`src/components/EnrollModal.tsx`, `src/App.tsx`)
- **Enrollment Modal & Dedicated Page**:
  - Generates 8-character uppercase enrollment codes (`ABCDEFGHJKLMNPQRSTUVWXYZ23456789`, avoiding ambiguous chars).
  - Copy-to-clipboard button, live countdown timer (`Expires in MM:SS`), and active vs used/expired code history.
  - Consent-first onboarding instructions and transparency notice.
- **Privacy & Trust Page (`src/App.tsx`)**: Static architectural commitment listing what telemetry is collected vs never collected (no keystrokes, camera/mic, screen capture, private files, browsing history, or covert GPS) plus unenrollment data-purge rules.

---

### B. Enterprise Lab, AMC Repairs, Maintenance & AI Diagnostics (`src/components/`, `server/`)

#### B1. Enterprise & University Fleet (`src/components/EnterpriseFleetView.tsx`, `server/enterpriseStore.ts`)
- **Role-Based View Switcher (RBAC Metadata)**: 4 roles (`Central IT Director`, `Department HOD`, `Lab Guardian`, `Field Technician`) with defined permissions (`canApproveAmc`, `canDispatchTech`, `canRunRemediation`) and scopes. *(Note: UI displays role scope and refreshes AI summary, but does not enforce permission gating on buttons.)*
- **Campus Filter**: Filter 40 lab workstations (`PC-001`–`PC-040`) by `All Campuses`, `North Campus` (20), or `South Campus` (20).
- **Workstation Status Grid**: Displays seat code, hostname, status badge (`healthy`, `warning`, `critical`, `offline`), CPU %, thermal °C, and RAM pressure %.
- **1-Click AMC Repair Booking**: Available on `warning`/`critical` seats; creates a repair order via `POST /api/enterprise/repairs` and navigates to the Repairs tab.

#### B2. AMC Quotation & Repair Dispatch (`src/components/AmcRepairView.tsx`, `server/enterpriseStore.ts`)
- **Repair Order Lifecycle**: Full workflow state machine (`quoted` → `approved` → `dispatched` → `retesting` → `completed`) via `PATCH /api/enterprise/repairs/:id`.
- **AMC Cost Calculation**: Automatic 100% AMC discount calculation (`estimatedCost`, `discountPercent`, `finalCost`), assigned technician name, and pre/post-repair thermal comparison (`beforeTempC` → `afterTempC`).
- **AI Technician Pre-Repair Brief**: Button on each repair order calls `POST /api/enterprise/ai/repair-brief`.

#### B3. Maintenance & Guided Diagnostics (`src/components/MaintenanceView.tsx`, `server/enterpriseStore.ts`)
- **Guided Diagnostic Tests**: 3 interactive test triggers (`Thermal & CPU Stress`, `Disk SMART & Free Space`, `Network Latency Probe`) calling `POST /api/enterprise/guided-test` (**currently returns a mocked pass result**).
- **Historical Scan Diffs**: Displays metric changes across scans (`improved` vs `degraded`, e.g., CPU temp `64°C → 89°C`, C: free space `8.2 GB → 24.6 GB`).
- **Safe Remediation Commands**: Library of 4 non-destructive Windows commands (`cleanmgr`, Defender signature update, DNS/Winsock flush, `sfc /verifyonly`) with one-click copy to clipboard.

#### B4. AI Summary & Diagnostics Agent (`src/components/AiAgentPanel.tsx`, `server/aiAgent.ts`, `server/vectorStore.ts`, `server/data/diagnostics-kb.json`)
- **Lightweight TF-IDF Vector Knowledge Base**: Tokenizes and indexes 7 hardware/OS fault categories (`thermal`, `memory`, `power`, `battery`, `storage`, `security`, `stability`) with cosine similarity ranking.
- **AI Fleet Summary (`POST /api/enterprise/ai/summary`)**: Computes fleet risks and recommended actions; uses **Gemini (`gemini-2.5-flash`)** via `@google/genai` when `GEMINI_API_KEY` is configured, falling back cleanly to deterministic local summary.
- **AI Repair Tech Brief (`POST /api/enterprise/ai/repair-brief`)**: Combines workstation telemetry, open repair order fault, scan diffs, vector KB causes/repair steps/parts, safety checklist, and optional Gemini rewrite.
- **Symptom Diagnosis Endpoint (`POST /api/enterprise/ai/diagnose`)**: Backend endpoint exposed (`diagnoseSymptoms`), tested in `aiAgent.test.ts`, **not yet wired to any UI input**.
- **Parental Control AI Summary Endpoint (`POST /api/family/ai/parental-summary`)**: Backend endpoint exposed (`generateParentalControlSummary`), tested in `aiAgent.test.ts`, **not yet wired to any UI panel**.

---

### C. Express Backend Engines (`server.ts`, `server/`)

- **Family Store (`server/familyStore.ts`)**:
  - Seeds 4 devices, policies, 24-point synthetic health histories, and initial alerts; persists to `.data/family-state.json`.
  - Runs 15s simulation tick loop emitting `family-tick` over SSE.
  - Exposes `GET/DELETE /api/family/devices`, `/health`, `/history`, `GET/POST /api/family/alerts`, `GET/PUT /api/family/policies/:deviceId`, `POST /api/family/enrollment/codes`, `POST /api/family/agent/enroll`, `POST /api/family/agent/checkin`.
- **Alert Engine (`server/alertEngine.ts` + duplicate in `server/familyStore.ts`)**:
  - Rules: `BAT-CRIT` (<5% not charging), `BAT-LOW` (<15% not charging), `STOR-LOW` (<10 GB free), `SEC-DEF` (Defender off), `SEC-FW` (Firewall off), `SEC-UPD` (updates pending/failed), `BSOD` (crash in last 7 days), `MEM-HIGH` (>90% RAM), `USB-NEW` (connected <5m — only in `familyStore.ts`), and `OFFLINE` (>24h since sync).
  - 4-hour deduplication window per `deviceId:ruleId` unless resolved.
- **Policy State Machine (`server/policyEngine.ts`)**:
  - Validates 24h `HH:MM` bedtime format, days `0–6`, non-empty days when enabled, `screenTimeLimitMinutes` (`1–1440`), `usbPolicy` (`report` | `block`), and mutual exclusion of non-empty `blockedApps` + `allowedApps`.
  - Transitions: `apply` → `pending`, `confirm` → `active`, `fail` → `failed`, `revoke` → `not_applied`.
- **Agent Adapter (`server/agentAdapter.ts`)**: Token registry/validator (`fg-tok-*` and `demo-token-*`) and `processCheckin()` handler (currently has broken internal calls—see Section 3).

---

### D. Supabase Cloud Backend (`supabase/`)

- **Database Schema & Migrations (`supabase/schema.sql`, `supabase/migrations/20261122120000_familyguard_mvp.sql`)**:
  - **FamilyGuard tables**: `family_accounts`, `family_devices`, `parental_policies`, `health_snapshots`, `family_alerts`, `family_enrollment_codes`.
  - **View**: `family_device_overview` (`security_invoker = true`) computing live `is_online` (<20 min since sync) and `effective_health_class`, joining latest snapshot without exposing `device_token_hash`.
  - **Security**: PostgreSQL Row-Level Security (RLS) scoping all reads/writes to `auth.uid() = parent_id`; append-only `health_snapshots` writable only by service role.
  - **RPCs**: `ensure_family()`, `create_enrollment_code()` (15-min expiry), `enroll_device()` (atomic row-locked claim + device/policy creation).
  - **Realtime & Retention**: `supabase_realtime` publication on `family_devices`, `family_alerts`, `parental_policies`; optional `pg_cron` nightly cleanup pruning snapshots older than 30 days.
  - **Legacy Institutional Tables**: `organizations`, `organization_members`, `devices`, `enrollment_tokens`, `telemetry`, `incidents`, `audit_events` (also in `supabase/schema.sql`).
- **Edge Functions (`supabase/functions/`)**:
  - `enroll` (`verify_jwt = false`): Validates 8-char code via `enroll_device` RPC, generates random 32-byte token, stores SHA-256 hash only.
  - `ingest` (`verify_jwt = false`): Authenticates Bearer token hash, enforces 60s rate limit (`429`), inserts snapshot, evaluates 8 alert rules with 4h dedup, updates `online`/`health_class`/OS/model metadata.
  - `agent-enroll` & `agent-telemetry`: Legacy institutional endpoints targeting `organizations`/`devices`/`telemetry`/`incidents`.

---

### E. Windows Endpoint Agents (`agent/`)

| Feature | Go Agent (`agent/main.go` + `FamilyGuardSetup.exe`) | Python Agent (`agent/familyguard_agent.py`) | PowerShell Agent (`agent/windows/FamilyGuardAgent.ps1`) |
| :--- | :--- | :--- | :--- |
| **Enrollment** | Interactive WinForms GUI wizard (`XXXX-XXXX` auto-format) + CLI flags + UAC self-elevation; tries both `/functions/v1/enroll` & `/api/family/agent/enroll` | CLI `enroll` subcommand (`/functions/v1/enroll`) | `install-agent.ps1` interactive/param installer (`/api/family/agent/enroll`) |
| **Background Execution** | Self-installs to `%ProgramData%\FamilyGuard\FamilyGuardAgent.exe` + `SYSTEM` Scheduled Task (`onstart`) running 5-min loop | `install-task` registers `SYSTEM` Scheduled Task running `once` every 5 min via `pythonw.exe` | `install-agent.ps1` registers `SYSTEM` Scheduled Task running continuous 60s loop; `uninstall-agent.ps1` removes it |
| **Uninstall / Stop** | `-stop` and `-uninstall` flags | `uninstall [--remove-config]` | `uninstall-agent.ps1` |
| **Telemetry Fidelity** | **Partial/Stubbed**: Real RAM, `C:` disk, battery %, uptime, Defender, firewall, TCP latency; **hardcoded** `charging: true`, `ssid: "Home-WiFi"`, `bitlockerEnabled: true`, `tpmPresent: true`, empty peripherals | **Rich & Real**: OS version/build, model, CPU model/cores/load %, top 15 processes (RAM+CPU), all fixed drives + BitLocker status, battery %/charging/est. min, real Wi-Fi SSID/signal/Ethernet + ICMP latency, Defender + sig date, firewall, pending reboot, 24h app crashes | **Rich & Real (except BitLocker)**: OS, RAM, battery, all fixed drives, Wi-Fi SSID/signal/Ethernet + ping, uptime, pending reboot, Defender, firewall, 24h app crashes, connected USB PnP devices (`Win32_PnPEntity`) |
| **Policy Enforcement** | Bedtime `LockWorkStation` + `taskkill` on `blockedApps` (**Express mode only**; missing day-of-week check!) | **None** (collect-and-ingest only) | Bedtime `LockWorkStation` (with day-of-week check) + `Stop-Process` on `blockedApps` (**Express mode only**) |

---

### F. Legacy / Orphaned Features in the Repo (Built, Not Wired to Active UI)

1. **SentinelOps Institutional Network Console (`server/fleetStore.ts` + 12 unused UI components in `src/components/`)**:
   - 12 simulated enterprise nodes across `VLAN-10`/`20`/`30`/`40`/`999`, live host OS telemetry (`os.cpus()`, `os.freemem()`, NICs), 1 Hz SSE throughput chart (`ThroughputChart.tsx`), node enrollment modal (`AddNodeModal.tsx`), node quarantine/restore (`VLAN-999`), active socket table & termination (`SocketsView.tsx`), security audit log & CSV export (`SecurityAuditsView.tsx`, `/api/audit/export`), and live server-side DNS + TCP socket probe (`DiagnosticsView.tsx`, `POST /api/diagnostics/probe`).
2. **Go Observatory Backend (`backend/main.go`, `migrations/001_initial.sql`, `docker-compose.yml`)**:
   - Standalone `:8080` API with `/24` CIDR ICMP ping discovery, one-time token enrollment, explicit admin device approval (`POST /api/devices/:id/approve`), and telemetry acceptance.

---

### G. Developer Tooling & Tests (`run.sh`, `package.json`, `src/tests/`, `backend/main_test.go`)

- **Unified Runner (`run.sh`)**: Subcommands `dev`, `web`, `prod`, `go`, `all`, `docker`, `build`, `test`, plus interactive menu and `.env` loading.
- **Automated Tests**:
  - `src/tests/family.test.ts` (17 tests): Alert thresholds, 4h dedup, offline detection, policy validation & transitions, enrollment/revocation.
  - `src/tests/api.test.ts` (5 tests): REST endpoints on a standalone Express test instance.
  - `src/tests/aiAgent.test.ts` (5 tests): Vector KB search, `diagnoseSymptoms`, `generateFleetSummary`, `generateRepairBrief`, `generateParentalControlSummary`. *(Currently omitted from `npm test` script in `package.json`.)*
  - `backend/main_test.go` (1 test): Go enrollment token + approval workflow.

---

## 3. Broken, Incomplete & Static Areas (Fix Before Expanding)

1. **Express Check-In Does Not Save Telemetry (`server/agentAdapter.ts` vs `server/familyStore.ts`)**:
   - `server.ts` calls `agentAdapter.processCheckin()`, which calls nonexistent `_injectAlerts` and `_updateSnapshot` methods via optional chaining (`?.`), silently discarding incoming snapshots and alerts.
   - `agentAdapter.ts` also maps `demo-token-d1..d4` to `device-emma-01` instead of `dev-emma-01`.
2. **Divergent Alert Engines**:
   - `server/alertEngine.ts` (and `supabase/functions/ingest/alerts.ts`) lacks the `pct >= 5` guard on `BAT-LOW` (firing both `BAT-CRIT` and `BAT-LOW` below 5%), lacks `USB-NEW`, and marks `MEM-HIGH` as `critical`, whereas `server/familyStore.ts` marks `MEM-HIGH` as `warning` and includes `USB-NEW`.
3. **Parental Policy Sync Missing in Supabase Cloud Mode**:
   - `supabase/functions/ingest/index.ts` does not return `policy` or `commands`, and neither the Python agent nor the Go agent fetches/enforces policies when connected to Supabase.
   - `DeviceDetail.tsx` (`PolicyTab`) omits `screenTimeLimitMinutes` editing, doesn't sync state when `policy` prop updates asynchronously, and uses `<span />` instead of `<span className="toggle-slider" />`.
4. **Go Agent Endpoint & Telemetry Gaps (`agent/main.go`)**:
   - `isSupabase` check (`!strings.Contains(server, ":3000")`) misroutes Express servers hosted on ports other than `:3000`.
   - `enforcePolicy()` ignores `bedtime.days` (locks on all days if enabled).
   - Battery charging, Wi-Fi SSID/signal, BitLocker, TPM, and peripherals are hardcoded rather than queried.
   - Config stores `deviceToken` in plaintext JSON (`0644`) rather than Windows DPAPI / Credential Manager as documented in `README.md`.
5. **Enterprise & Maintenance Data Is Static / Mocked (`server/enterpriseStore.ts`)**:
   - All 40 workstations have fixed metrics (no real agents or tick updates).
   - Repair orders live in RAM only (lost on restart) and use hardcoded costs/technician/temp values.
   - `Guided Diagnostic Tests` always return a hardcoded pass stub.
   - `EnterpriseFleetView`, `AmcRepairView`, and `MaintenanceView` fail in Supabase/Vercel static mode because `/api/enterprise/*` only exists on Express.
6. **Express Endpoints Lack Auth & Production Hygiene**:
   - All `/api/family/*`, `/api/enterprise/*`, and `/api/nodes/*` admin endpoints in `server.ts` have no authentication or RBAC enforcement.
   - `backend/main.go` uses Windows `ping -n 1 -w 350` inside an Alpine Linux container (`Dockerfile.api`).
   - `.data/family-state.json` and `.data/fleet-state.json` are tracked in git and mutated during runtime/tests.
   - `vite.config.ts` vs `src/App.tsx`: `src/App.tsx` mixes light CSS (`index.css`), dark inline cards (`DeviceCard.tsx`), and dark Tailwind views (`EnterpriseFleetView.tsx`).

---

## 4. Missing Features We Should Consider Adding

### A. FamilyGuard Missing Features
1. **Cloud Policy Delivery & Enforcement**:
   - Return `policy` + `commands` from `supabase/functions/ingest` (or a dedicated `policy` Edge Function) and wire enforcement + policy ack (`policy_applied` / `policy_failed`) into `familyguard_agent.py` and `agent/main.go`.
   - Add an `immediateEvents` / `usb_connected` / `bsod` collector in the Python/Go agents.
2. **Real Screen-Time Tracking & Daily Quota Enforcement**:
   - Currently `screenTimeLimitMinutes` exists in the schema/types/tests and `ParentalControls.tsx`, but:
     - `DeviceDetail.tsx` (`PolicyTab`) has **no UI** to set daily screen-time limits.
     - No agent tracks active screen-on / interactive session minutes or enforces the daily limit.
3. **App Allowlist Mode & Native AppLocker / Toast Notifications**:
   - `allowedApps` exists in `ParentalPolicy` and `policyEngine.ts` validation, but there is **no UI** to configure allowlists and **no agent enforcement** for it.
   - Agents currently just run `taskkill` / `Stop-Process` silently instead of showing the documented Windows notification (*"This app has been restricted by FamilyGuard policy."*).
4. **Historical Health Charts & Trends in the UI**:
   - `GET /api/family/devices/:id/history` and `api.fetchHistory(deviceId)` (last 24 snapshots) are already built on both Express and Supabase, **but no frontend component renders historical battery/RAM/CPU/latency charts**.
5. **Peripheral Trust Management & Unused Health Sections**:
   - Wire `src/components/health/*` (or bring `PeripheralsSection`, `BootSection`, `ReliabilitySection`, `SecuritySection` into `DeviceDetail.tsx`) and add a parent action to mark USB/Bluetooth devices as `trusted` vs `untrusted`.
6. **Parent Push / Email Notifications & Multi-Parent Invites**:
   - Critical alerts (`BAT-CRIT`, `SEC-DEF`, `BSOD`, `OFFLINE`) only appear when opening the dashboard—no email, webhook, or browser push notification exists.
   - `family_accounts` supports a single `parent_id`; there is no multi-guardian / co-parent invite flow.
7. **Server-Side Offline Sweeper (Cloud & Local)**:
   - `checkOffline()` exists in `alertEngine.ts`, and `family_device_overview` computes `is_online` (<20m), but Supabase Cloud has no scheduled job (`pg_cron` or Edge Function) generating `OFFLINE` alerts when a laptop stops checking in.
8. **True Windows DPAPI Credential Storage & Auto-Updater**:
   - Protect `deviceToken` with Windows DPAPI (`CryptProtectData`) instead of plaintext `config.json`, and add agent self-update / version-check support.

### B. Enterprise Lab, AMC & AI Missing Features
1. **Live Workstation Agent Ingestion & Persistence**:
   - Persist `enterpriseStore.ts` (SQLite/Postgres/Supabase) and feed `LabWorkstation` CPU, thermal (WMI `MSAcpi_ThermalZoneTemperature` / OpenHardwareMonitor), and RAM telemetry from real enrolled lab agents instead of static 40-PC arrays.
2. **UI for AI Symptom Diagnosis & Parental AI Summary**:
   - Wire `POST /api/enterprise/ai/diagnose` into an interactive troubleshooting search bar in `MaintenanceView.tsx` or `AmcRepairView.tsx`.
   - Wire `POST /api/family/ai/parental-summary` into `Dashboard.tsx` or `DeviceDetail.tsx` (`PolicyTab`).
3. **Real RBAC Enforcement & Authentication**:
   - Enforce `canApproveAmc`, `canDispatchTech`, and `canRunRemediation` from `ROLES` on both frontend buttons and Express API routes (backed by real user sessions instead of a client-side dropdown).
4. **Real Guided Diagnostic Execution & Remote Remediation Queue**:
   - Replace the hardcoded `runGuidedTest()` stub with real agent command queuing + stdout/stderr result reporting, and allow safe remediation commands to be dispatched to a selected workstation rather than only copied to clipboard.
5. **Unified UI & Re-Connecting Useful SentinelOps Features**:
   - Unify the light/dark visual styling across `App.tsx`, `DeviceCard.tsx`, and the Enterprise views.
   - Optionally integrate SentinelOps' real `POST /api/diagnostics/probe` (live DNS/TCP probe) and `/api/audit/export` (CSV export) into the active Maintenance / Alerts views, and clean up unused legacy components (`src/components/*`) and prototype files (`backend/main.go` vs `server.ts`).
