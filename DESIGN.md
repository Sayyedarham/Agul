# DESIGN.md — Apex Visual Design System

## 1. Color Tokens (`src/styles/tokens.css`)
| Token | Value | Usage |
|---|---|---|
| Workspace Background | `#F5F7FA` | Main content area |
| Card / Surface | `#FFFFFF` | Cards, tables, modals |
| Border | `#E5EAF0` | Card/table/input borders |
| Sidebar | `#142338` | Fixed left navigation |
| Sidebar Hover | `#20344D` | Nav item hover |
| Sidebar Selected | `#263B53` | Active nav item |
| Primary Teal | `#0D9488` | Primary actions, active tabs |
| Secondary Blue | `#2563EB` | Secondary accents |
| Success | `#16A34A` | Healthy / completed |
| Warning | `#D97706` | Warning / pending |
| Critical | `#DC2626` | Critical / danger |
| Offline | `#64748B` | Offline / muted |
| Primary Text | `#172033` | Headings & body |
| Secondary Text | `#64748B` | Labels & metadata |

## 2. Typography
- **UI**: `Inter`
- **Technical**: `JetBrains Mono` (`.font-mono-tech`) for hostnames, device IDs, temperatures, percentages, timestamps.

## 3. Layout & Spacing
- Sidebar: `250px` expanded, `76px` collapsed, `fixed inset-y-0 left-0`, custom 4px slim `.nav-scroll`.
- Topbar: `64px` sticky header.
- Main workspace: `max-w-[1600px]`, `16px–24px` padding.
- Card radius: `12px`; Button/Input radius: `8px`.

## 4. Anti-Patterns to Avoid
- No card overload or unnecessary nested cards.
- No repeating the same 4 KPI cards + AI summary + table on every route.
- No color-only status indicators (always pair with icon + text label).
- No decorative gradients, glassmorphism, or fake metrics.
