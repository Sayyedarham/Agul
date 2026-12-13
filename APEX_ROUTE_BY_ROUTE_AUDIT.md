# APEX — Route-by-Route Audit (71 Routes)

## A. Computer Administrator (`/computer/*`)
- `/computer/overview`: Assigned workstation header, quick actions, embedded `Endpoint360`. Status: **Implemented**.
- `/computer/device`: Full 10-tab `Endpoint360`. Status: **Implemented**.
- `/computer/health`: System health via `Endpoint360`. Status: **Implemented**.
- `/computer/performance`: Scoped workstation performance table. Status: **Implemented**.
- `/computer/ai-diagnostics`: AI diagnostics (observed facts vs probable causes). Status: **Implemented**.
- `/computer/security`: Security Center (Defender, Firewall, BitLocker). Status: **Implemented**.
- `/computer/alerts`: Alerts & Event Timeline. Status: **Implemented**.
- `/computer/repairs`: Repair requests & AMC tracking (`AmcRepairView`). Status: **Implemented**.
- `/computer/maintenance-history`: Guided diagnostics & remediation (`MaintenanceView`). Status: **Implemented**.
- `/computer/profile` & `/computer/settings`: Personal profile & preferences. Status: **Implemented**.

## B. Lab Guardian (`/lab/*`)
- `/lab/overview`: 4 clickable KPIs, AI Lab Intelligence, workstation table. Status: **Implemented**.
- `/lab/my-labs`: Assigned lab breakdown cards. Status: **Implemented**.
- `/lab/workstations`: Sortable/searchable `DataTable` → `Endpoint360`. Status: **Implemented**.
- `/lab/health`: Lab health table. Status: **Implemented**.
- `/lab/diagnostics` & `/lab/maintenance-history`: `MaintenanceView`. Status: **Implemented**.
- `/lab/alerts`: Alerts & Event Timeline. Status: **Implemented**.
- `/lab/ai-insights`: AI Lab Intelligence. Status: **Implemented**.
- `/lab/security`: Lab Security Overview. Status: **Implemented**.
- `/lab/repair-concerns`, `/lab/amc-approvals`, `/lab/repairs`: `AmcRepairView`. Status: **Implemented**.
- `/lab/reports`: Scoped Report Library. Status: **Implemented**.
- `/lab/profile` & `/lab/settings`: Personal profile & settings. Status: **Implemented**.

## C. Department HOD (`/department/*`)
- `/department/overview`: Department KPIs, AI Insights, workstation table. Status: **Implemented**.
- `/department/labs`: Department labs breakdown cards. Status: **Implemented**.
- `/department/workstations`: Department `DataTable` → `Endpoint360`. Status: **Implemented**.
- `/department/health`, `/department/alerts`, `/department/ai-insights`, `/department/security`, `/department/diagnostics`, `/department/repairs`, `/department/maintenance`, `/department/reports`, `/department/profile`, `/department/settings`: All **Implemented**.

## D. Central IT Director (`/it/*`)
- `/it/overview`: IT Command Center with campus filter, KPIs, AI Fleet Intelligence, workstation table. Status: **Implemented**.
- `/it/campuses`, `/it/departments`, `/it/labs`: Hierarchy breakdown cards. Status: **Implemented**.
- `/it/workstations`, `/it/fleet-health`, `/it/performance`: Global `DataTable` → `Endpoint360`. Status: **Implemented**.
- `/it/diagnostics`, `/it/maintenance`: `MaintenanceView`. Status: **Implemented**.
- `/it/ai-intelligence`: AI Fleet Intelligence. Status: **Implemented**.
- `/it/security`, `/it/security-incidents`: Security Center & Incidents. Status: **Implemented**.
- `/it/repairs`, `/it/amc`: `AmcRepairView`. Status: **Implemented**.
- `/it/technicians`, `/it/organization`, `/it/users`, `/it/audit-logs`, `/it/reports`, `/it/profile`, `/it/settings`: All **Implemented**.

## E. Field Technician (`/technician/*`)
- `/technician/overview`: My Work KPIs + active repair queue (`AmcRepairView`). Status: **Implemented**.
- `/technician/assigned`, `/technician/in-progress`, `/technician/retesting`, `/technician/completed`: `AmcRepairView`. Status: **Implemented**.
- `/technician/diagnostics`: `MaintenanceView`. Status: **Implemented**.
- `/technician/ai-assistant`: AI Repair Assistant. Status: **Implemented**.
- `/technician/history`: Repair history table. Status: **Implemented**.
- `/technician/knowledge-base`: Troubleshooting Knowledge Base cards. Status: **Implemented**.
- `/technician/profile` & `/technician/settings`: Personal profile & settings. Status: **Implemented**.
