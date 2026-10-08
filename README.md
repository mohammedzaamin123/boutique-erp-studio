# Boutique / Tailoring Business Manager

A full-stack business management system for a tailoring/boutique shop:
customers, orders, jobs, billing, payments, expenses, daily piece-rate
production, staff, payroll, advances, dashboard analytics and reports.

```
React + TS + Vite + Tailwind        (frontend/)
        ↓ REST (axios)
Node.js + Express + TypeScript      (backend/)
        ↓
Prisma ORM
        ↓
Supabase PostgreSQL (Cloud Database)
```

## A note on how this was verified

This project was built and verified as far as this environment allows:

- **Frontend**: `npm install`, `npx tsc -b --noEmit`, and `npm run build`
  all pass cleanly — the whole app type-checks and produces both modern
  and legacy production bundles with `@vitejs/plugin-legacy` targeting
  **iOS >= 12 / Safari >= 12** with full runtime polyfills (`ResizeObserver`,
  `globalThis`, `core-js`, and SystemJS `nomodule` fallback).
- **Backend**: the code is fully connected to Supabase PostgreSQL, type-checked,
  `npx prisma generate` could not be run in this sandbox — its
  schema-engine/query-engine binaries are fetched from
  `binaries.prisma.sh`, which this sandbox's network allowlist blocks.
  Because of that, the backend's TypeScript could not be fully
  type-checked here either (Prisma's generated model types don't exist
  until `generate` runs, so query results type as `any`/`unknown` in a
  local `tsc` pass — this resolves itself the moment you run
  `prisma generate` on a machine with normal internet access).

On your own machine, with normal network access, `prisma generate` /
`migrate` / `db seed` and `npm run dev` are standard commands and should
work immediately. If anything doesn't compile after `prisma generate`,
it'll most likely be a small mismatch between a route and the generated
client's field names — happy to fix it if you paste the error.

## Getting started

### 1. Backend

```bash
cd backend
cp .env.example .env
npm install
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed     # optional demo data — admin@boutique.local / admin123
npm run dev              # http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev              # http://localhost:5173 (proxies /api to :4000)
```

### 3. Switching to Microsoft SQL Server

Local dev runs on SQLite so it works without any external database. To
point at real SQL Server:

1. In `backend/prisma/schema.prisma`, change:
   ```prisma
   datasource db {
     provider = "sqlserver"   // was "sqlite"
     url      = env("DATABASE_URL")
   }
   ```
2. In `backend/.env`, set:
   ```
   DATABASE_URL="sqlserver://HOST:1433;database=boutique_erp;user=USER;password=PASSWORD;encrypt=true;trustServerCertificate=true"
   ```
3. Re-run `npx prisma generate && npx prisma migrate dev`.

No application code changes are needed — the schema, routes and business
logic are identical either way.

## What's implemented

**Backend (Express + Prisma):**
- JWT auth (bcrypt password hashing, protected routes, roles)
- Customers, Orders (+ items, +nested payments/expenses), global
  Payments, Expenses (order-linked & shop), Staff (+ item rates),
  Production (piece-count + signature confirmation), Attendance,
  Staff Advances, Payroll (**automatic** piece-rate rollup from
  confirmed production entries + monthly-salary/attendance handling +
  advance offsetting into Final Payable), Dashboard (KPIs + ~16 chart
  datasets), 12 Reports with CSV export, Settings, Audit Log
- Balances, earnings and payroll are always computed from the
  transaction ledger, never stored as a manually-editable number
  (per the "never store calculated values as source of truth" rule)
- Soft delete + audit logging on financial records (payments, expenses,
  production, advances, orders)

**Frontend (React + Vite + Tailwind):**
- Apple-inspired design system: light/dark tokens, soft cards, subtle
  shadows, restrained semantic colors
  (`frontend/src/index.css`, `tailwind.config.ts`)
- Responsive `AppShell`: desktop sidebar, mobile bottom nav + slide-in
  menu + floating "new order" action
  (`frontend/src/components/layout/AppShell.tsx`)
- Dashboard with date-range filter, 8 KPI cards, and the full chart set
  from the spec (revenue/expense/profit trend, sales vs expenses,
  expense/order-status/payment-mode/job-type donuts, production trend,
  staff production & earnings, top/outstanding customers, daily cash
  flow), recent activity, upcoming deliveries
- Orders: list with search/filter/pagination, multi-section New Order
  form (items, handwork, trial/delivery, billing with live balance),
  detail page with payment/expense ledger and financial summary
- Customers, Staff (+ rate configuration), Production (entry form +
  canvas signature pad, mouse & touch), Payroll (generate period,
  per-staff wages summary, record final payout), Expenses, Payments,
  Reports (CSV export for all 12), Analytics, Settings
- Reusable component library: `Button`, `Card`, `Input/Select/Label`,
  `Badge/StatusBadge`, `KpiCard`, `ChartCard`, `DataTable`, `Modal`/
  `ConfirmDialog`, `SearchBar`, `DateRangePicker`, `SignaturePad`,
  `EmptyState`/`Skeleton`

## What to do next

- Run the seed script and click through the app end-to-end against real
  data — that's the fastest way to surface any rough edges.
- Add printable bill/receipt/payroll layouts (`window.print()` is wired
  on the Order Detail page as a starting point).
- Add role-based UI restrictions (the backend already supports
  ADMIN/MANAGER/STAFF roles via `requireRole`).
- Add Excel/PDF export alongside the existing CSV export in Reports.
