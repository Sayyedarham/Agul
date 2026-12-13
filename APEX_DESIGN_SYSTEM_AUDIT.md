# APEX — Design System Audit

## 1. Color Tokens (`src/styles/tokens.css`)
| Token | Value | Status |
|---|---|---|
| Workspace Background | `#F5F7FA` | Applied in `AppShell` |
| Card Background | `#FFFFFF` | Applied in `ui/` & `ApexWorkspace` |
| Border | `#E5EAF0` | Applied consistently |
| Sidebar | `#142338` (hover `#20344D`, selected `#263B53`) | Applied in `AppShell` |
| Primary Teal | `#0D9488` | Applied |
| Secondary Blue | `#2563EB` | Applied |
| Statuses | Success `#16A34A`, Warning `#D97706`, Critical `#DC2626`, Offline `#64748B` | Paired with icon + label in `HealthStatusBadge` |

## 2. Typography (`index.html`, `tokens.css`)
- **UI**: `Inter`
- **Technical**: `JetBrains Mono` (`.font-mono-tech`)

## 3. Inconsistencies Found
1. `AmcRepairView.tsx` and `MaintenanceView.tsx` still use dark `bg-slate-900` / `border-slate-800` styling inside the light `#F5F7FA` `AppShell`.
2. `ComputerDashboard.tsx` has a pre-existing TypeScript error (`WorkstationHealthAssessment` missing import).
