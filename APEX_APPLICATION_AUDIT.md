# APEX — Complete Application Audit

## 1. Architecture Overview
Apex is an enterprise endpoint intelligence, diagnostics, cybersecurity, and AMC maintenance platform built inside a React 19 + TypeScript + Vite + Tailwind CSS v4 + Express + Supabase monorepo. It coexists with **FamilyGuard** (a separate parent-child monitoring product) and two legacy/orphaned tracks (**SentinelOps** and **Go Observatory**).

## 2. Repository Inventory
- **Entry & Shell**: `src/App.tsx`, `src/layouts/AppShell.tsx`, `src/navigation/navigationConfig.ts`, `src/context/AuthContext.tsx`
- **Apex Features**: `src/features/apex/ApexWorkspace.tsx`, `src/features/endpoints/Endpoint360.tsx`
- **Shared UI Primitives**: `src/components/ui/KPICard.tsx`, `src/components/ui/DataTable.tsx`, `src/components/ui/HealthStatusBadge.tsx`, `src/components/ui/EmptyState.tsx`, `src/components/ui/LoadingSkeleton.tsx`
- **Legacy/Shared Enterprise Views**: `src/components/AmcRepairView.tsx`, `src/components/MaintenanceView.tsx`, `src/components/AiAgentPanel.tsx`, `src/components/EnterpriseFleetView.tsx`, `src/components/ComputerDashboard.tsx`
- **Design Tokens**: `src/styles/tokens.css`, `src/index.css`, `index.html`

## 3. Existing Route Inventory (71 Total Role Routes)
- **Computer Administrator (`/computer/*`)**: 11 routes
- **Lab Guardian (`/lab/*`)**: 15 routes
- **Department HOD (`/department/*`)**: 13 routes
- **Central IT Director (`/it/*`)**: 21 routes
- **Field Technician (`/technician/*`)**: 11 routes

## 4. Duplicate Route & Content Analysis
- **URL Paths**: 0 duplicate URL paths in `navigationConfig.ts`.
- **Content Fallthroughs**: `audit-logs`, `users`, `organization`, `technicians`, `history`, `health`, `fleet-health`, and `performance` currently render a generic workstation `DataTable` in `ApexWorkspace.tsx` rather than purpose-built views.
- **Repair Views**: `repairs`, `amc-approvals`, `amc`, `repair-concerns`, `assigned`, `in-progress`, `retesting`, and `completed` all render `<AmcRepairView />` without stage-specific pre-filtering.

## 5. Authorization & Data Source Audit
- **Auth**: `AuthContext.tsx` authenticates via `/api/auth/login` and `/api/auth/me` with Bearer tokens. `isPathAuthorizedForRole()` enforces role-prefix routing.
- **Data Sources**: `server/enterpriseStore.ts` serves static/in-memory 40-PC fixtures and mocked `guided-test` results. `AiAgentPanel` / `/api/enterprise/ai/summary` uses Gemini 2.5 Flash with local TF-IDF fallback.
