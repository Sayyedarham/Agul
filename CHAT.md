# CHAT.md — AI Agent Development Rules for Apex

## 1. Project Understanding
- **Product**: Apex — Intelligent Endpoint Management, Diagnostics, Cybersecurity & AMC Platform (coexisting with **FamilyGuard**, which must remain isolated).
- **Stack**: React 19, TypeScript, Vite, Tailwind CSS v4, Express (`server.ts`), Supabase.
- **Key Directories**:
  - `src/layouts/AppShell.tsx`: Shared sidebar (`#142338`, fixed left, slim `.nav-scroll`), topbar (`64px`), breadcrumbs, search, notifications, profile menu.
  - `src/navigation/navigationConfig.ts`: Canonical 71-route registry for all 5 roles (`computer`, `lab`, `department`, `admin`, `field_technician`).
  - `src/components/ui/`: Canonical shared UI primitives (`Button`, `Input`, `SearchInput`, `Modal`, `Card`, `PageHeader`, `KPICard`, `KPIGrid`, `DataTable`, `HealthStatusBadge`, `EmptyState`, `LoadingSkeleton`).
  - `src/features/apex/ApexWorkspace.tsx`: Role-scoped workspace views.
  - `src/features/endpoints/Endpoint360.tsx`: Shared 10-tab workstation detail view.

## 2. Component-First Rules
1. **Build once, use everywhere**: Always check `src/components/ui/` before writing button, input, search, modal, card, or header markup.
2. **One source of truth**: Never duplicate `Button`, `SearchInput`, `Modal`, `PageHeader`, or `DataTable` inside feature pages.
3. **Composition over duplication**: Compose pages from shared primitives and feature components; never copy-paste entire dashboard layouts across roles.
4. **Honest data**: Never present mocked or static data as live telemetry. Use `EmptyState` when backend data is unavailable.

## 3. Coding & Verification Rules
- Use strict TypeScript; avoid `any` and `@ts-ignore`.
- After modifying any file, run `npm run lint` (`tsc --noEmit`) and `npm test`.
- Keep FamilyGuard (`Dashboard.tsx`, `DeviceDetail.tsx`, `AlertFeed.tsx`, `EnrollModal.tsx`) separate from Apex enterprise roles.
