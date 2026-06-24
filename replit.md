# Sistem Donasi Transparan Solana

Platform donasi Web3 berbasis Solana blockchain — setiap transaksi tercatat on-chain dan dapat diverifikasi publik oleh siapa saja.

## Run & Operate

- `pnpm --filter @workspace/api-server run dev` — run the API server (port 5000)
- `pnpm run typecheck` — full typecheck across all packages
- `pnpm run build` — typecheck + build all packages
- `pnpm --filter @workspace/api-spec run codegen` — regenerate API hooks and Zod schemas from the OpenAPI spec
- `pnpm --filter @workspace/db run push` — push DB schema changes (dev only)
- Required env: `DATABASE_URL` — Postgres connection string

## Stack

- pnpm workspaces, Node.js 24, TypeScript 5.9
- Frontend: React + Vite, wouter, TanStack Query, Tailwind CSS v4, shadcn/ui, recharts
- API: Express 5
- DB: PostgreSQL + Drizzle ORM
- Auth: JWT (jsonwebtoken) for admin panel
- Blockchain: Solana Devnet (transaction simulation + Solana Explorer links)
- Validation: Zod (`zod/v4`), `drizzle-zod`
- API codegen: Orval (from OpenAPI spec)
- Build: esbuild (CJS bundle)

## Where things live

- `lib/api-spec/openapi.yaml` — source of truth for all API contracts
- `lib/db/src/schema/` — Drizzle schema: `programs.ts`, `donations.ts`
- `artifacts/api-server/src/routes/` — Express route handlers: programs, donations, stats, admin
- `artifacts/solana-donasi/src/` — React frontend (pages, components, layouts)

## Architecture decisions

- Contract-first: OpenAPI spec → Orval codegen → typed React Query hooks + Zod validators
- Admin auth: JWT stored in localStorage, verified via `/api/admin/verify` on every admin page load
- Donation recording: simulated Solana tx (random base58 hash) recorded via `/api/donations` — real wallet adapter can be wired in later
- Transparent blockchain history: every donation links to `https://explorer.solana.com/tx/{txHash}?cluster=devnet`
- Dark-mode-first UI with Solana purple/violet accent color system

## Product

- **Landing page** — hero stats, recent donations, featured programs
- **Programs** — browse/filter donation programs by category (Pendidikan, Bencana Alam, Kesehatan, Rumah Ibadah, UMKM)
- **Program detail** — progress bar, donation list, donation form with wallet simulation
- **Transparansi** — public dashboard with charts (daily/monthly) and full donations table
- **Riwayat Blockchain** — full on-chain donation history, tx hashes link to Solana Explorer
- **Leaderboard** — top donors ranked by total SOL donated
- **Admin** — CRUD program management, stats, JWT login (default: admin / admin123)

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Admin default credentials: username `admin`, password `admin123` (set `ADMIN_USERNAME` and `ADMIN_PASSWORD` env vars to change)
- Donation tx hashes are simulated (random base58) — wire in real Solana wallet adapter when ready
- After any OpenAPI spec change, run `pnpm --filter @workspace/api-spec run codegen` before building

## Pointers

- See the `pnpm-workspace` skill for workspace structure, TypeScript setup, and package details
