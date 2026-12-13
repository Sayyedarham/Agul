# APEX — Component Audit

| Component | File Path | Usage | Status | Issues / Action |
|---|---|---|---|---|
| `AppShell` | `src/layouts/AppShell.tsx` | All 5 enterprise roles | Active | Consistent; responsive drawer + collapsible sidebar |
| `Endpoint360` | `src/features/endpoints/Endpoint360.tsx` | All 5 roles (10 tabs) | Active | `performance` & `diagnostics` tabs show honest unavailable/empty states |
| `KPIGrid` / `KPICard` | `src/components/ui/KPICard.tsx` | Role overviews & Security | Active | Supports click-to-filter |
| `DataTable` | `src/components/ui/DataTable.tsx` | Inventories & admin tables | Active | Sortable, searchable, empty state |
| `HealthStatusBadge` | `src/components/ui/HealthStatusBadge.tsx` | Tables, headers, timelines | Active | Icon + label + color |
| `EmptyState` | `src/components/ui/EmptyState.tsx` | Empty/unavailable states | Active | Consistent |
| `LoadingSkeleton` | `src/components/ui/LoadingSkeleton.tsx` | Initial data fetch | Active | Consistent |
| `AmcRepairView` | `src/components/AmcRepairView.tsx` | Repairs & AMC routes | Active | Dark theme mismatch with light `AppShell` |
| `MaintenanceView` | `src/components/MaintenanceView.tsx` | Diagnostics & maintenance | Active | Dark theme mismatch with light `AppShell` |
| `ComputerDashboard` | `src/components/ComputerDashboard.tsx` | Superseded by `ApexWorkspace` | Legacy | Has 1 TS error (`WorkstationHealthAssessment`) |
