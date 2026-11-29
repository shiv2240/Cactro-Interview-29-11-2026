# ReleaseCheck — Release Checklist Tool

A production-quality, responsive, single-page Release Checklist application built with **React, Vite, Tailwind CSS, Apollo Client, Node.js, Express, Apollo Server, GraphQL, Prisma, and PostgreSQL**.

Every software release is tracked against a fixed, canonical 8-step checklist maintained in backend source code. Release status (`PLANNED`, `ONGOING`, `DONE`) is calculated strictly on the server from completed steps—never manually supplied or stored as an editable column.

---

## Live Deployment & Links
- **Frontend (Vercel)**: https://cactro-interview-29-11-2026.vercel.app/
- **GraphQL API (Render)**: https://cactro-interview-29-11-2026.onrender.com/graphql
- **API Health Check (Render)**: https://cactro-interview-29-11-2026.onrender.com/health
- **Source Repository (GitHub)**: https://github.com/shiv2240/Cactro-Interview-29-11-2026
- **Database (Neon PostgreSQL 18)**: `ReleaseCheck` (`aws-ap-southeast-1`, `main` branch migrated & seeded)

*(Verified live smoke tests on `2026-11-29`: `/health` -> `200 ok`, `/graphql` CORS preflight & `Access-Control-Allow-Origin` -> `https://cactro-interview-29-11-2026.vercel.app`, live `createRelease` -> `PLANNED` -> `setReleaseStepCompletion` -> `ONGOING` -> `deleteRelease` -> `true`, and Vercel `/` -> `200 OK`.)*

---

## Features
- **Release Listing (`/`)**: View all releases with formatted due date/time, server-derived status badge (`Planned`, `Ongoing`, `Done`), checklist progress bar (`X/8`), View action, and Delete action.
- **Create Release**: Modal form validating required release name (`1–255` chars), required due date/time, and optional additional remarks.
- **Release Detail (`/releases/:id`)**: Breadcrumb back navigation (`All releases > <name>`), metadata header, automatic status & progress bar, and interactive 8-step checklist with optimistic UI updates + PostgreSQL persistence.
- **Additional Remarks Editor**: Update and save release-specific notes/tasks (`Additional remarks / tasks`).
- **Delete Release**: Delete releases from either the listing or detail view via confirmation dialog (`Escape` key supported).
- **Responsive Design**: Clean table on desktop (`>= md`) and stacked full-width touch-friendly cards (`min-h-[40px]` controls, zero horizontal overflow) on tablet/mobile (`< md`).

---

## Technology Stack
- **Frontend**: React `18.3.1`, Vite `6`, JavaScript (ESM), Tailwind CSS `4`, Apollo Client `3`, Lucide React
- **Backend**: Node.js `24`, Express `4`, Apollo Server `4`, GraphQL `16`, Compression, CORS
- **Database**: PostgreSQL `18` (Neon), Prisma ORM `6`, Prisma Migrations
- **Testing & Load Testing**: Vitest, Supertest, Grafana `k6 v2.4.0`
- **Infrastructure & Deployment**: Docker, Docker Compose, Render (`render.yaml`), Vercel (`client/vercel.json`)

---

## Canonical 8-Step Checklist & Status Rules
Maintained in backend source code at [server/src/domain/checklist.js](./server/src/domain/checklist.js) (no `Step` database table):

| Order | Step ID | Title |
|---|---|---|
| 1 | `prs-merged` | All relevant PRs have been merged. |
| 2 | `changelog-updated` | CHANGELOG.md has been updated. |
| 3 | `tests-passing` | All tests are passing. |
| 4 | `release-notes-prepared` | Release notes have been prepared. |
| 5 | `release-scheduled` | Release is scheduled. |
| 6 | `deployed-staging` | Deployed to staging. |
| 7 | `smoke-tests-passed` | Smoke tests have passed. |
| 8 | `deployed-production` | Deployed to production. |

**Server-Derived Status Rules** (`calculateReleaseStatus`):
- `0` completed steps -> `PLANNED`
- `1..7` completed steps -> `ONGOING`
- `8` completed steps -> `DONE`

---

## Key Architecture & Engineering Decisions
Full Architecture Decision Records (ADR-001 through ADR-010) are maintained in [docs/DECISIONS.md](./docs/DECISIONS.md):
1. **Single-Table PostgreSQL Schema**: Persist only `releases` (`Release` model); store `completedSteps` as a PostgreSQL `JSONB` array of canonical step IDs, eliminating N+1 queries and step-table joins.
2. **Server-Derived Status Only**: `status` is omitted from the database schema and all GraphQL input types so stored data and status can never drift out of sync.
3. **Clean Backend Layering**: GraphQL schema ([typeDefs.js](./server/src/graphql/typeDefs.js)) -> thin resolvers ([resolvers.js](./server/src/graphql/resolvers.js)) -> validation & domain logic ([releaseService.js](./server/src/services/releaseService.js), [checklist.js](./server/src/domain/checklist.js)) -> atomic SQL/Prisma repository ([releaseRepository.js](./server/src/repositories/releaseRepository.js)).
4. **Neon PostgreSQL over Render Free Postgres**: Neon Free Tier provides Postgres 18, `dev`/`main` branching, and persistent storage without Render Free Postgres's 30-day auto-expiry.
5. **Resilient GraphQL URL Resolution**: [client/src/apollo/client.js](./client/src/apollo/client.js) automatically appends `/graphql` if `VITE_GRAPHQL_URL` is configured as a bare origin URL.
6. **Non-Monotonic Release Naming**: Supports arbitrary release labels (`1–255` chars), including backports/older version numbers (`Version 1.0.0` alongside `Version 1.0.1`) and non-SemVer names (`Version 2 (beta)`).

---

## Repository Structure
```text
.
├── AGENTS.md                        # Antigravity engineering rules & invariants
├── README.md
├── package.json
├── docker-compose.yaml              # Local PostgreSQL 18 + API containers
├── render.yaml                      # Render Web Service blueprint
├── .env.example
├── .agents/skills/                  # Antigravity workspace skills (5 skills)
├── docs/
│   ├── ARCHITECTURE.md
│   ├── DECISIONS.md
│   ├── DEMO_SCRIPT.md
│   ├── DESIGN.md
│   ├── IMPLEMENTATION_PLAN.md
│   ├── PERFORMANCE_PLAN.md
│   ├── PRD.md
│   └── PROGRESS.md
├── client/                          # React + Vite + Tailwind + Apollo Client SPA
│   ├── vercel.json
│   ├── vite.config.js
│   └── src/
│       ├── apollo/client.js
│       ├── components/
│       ├── graphql/operations.js
│       └── pages/
├── server/                          # Express + Apollo Server + Prisma GraphQL API
│   ├── Dockerfile
│   ├── prisma/
│   │   ├── schema.prisma
│   │   ├── seed.js
│   │   └── migrations/
│   ├── src/
│   │   ├── app.js
│   │   ├── index.js
│   │   ├── db/prisma.js
│   │   ├── domain/checklist.js
│   │   ├── graphql/
│   │   ├── repositories/releaseRepository.js
│   │   └── services/releaseService.js
│   └── tests/
│       ├── checklist.test.js
│       └── releaseApi.test.js
└── tests/
    └── perf/load-test.js            # k6 concurrency load test script
```

---

## Prerequisites & Environment Variables
- **Node.js** `>= 20` (tested on `v24.11.1`) and **npm**
- **PostgreSQL** `>= 16` (tested on PostgreSQL `18` / Neon)
- **Docker & Docker Compose** (optional, for containerized run)
- **Grafana k6** (optional, for load testing)

Copy `.env.example` values into `server/.env` and `client/.env`:

**`server/.env`**:
```env
DATABASE_URL="postgresql://user:password@host:5432/releasecheck?sslmode=require"
DIRECT_URL="postgresql://user:password@host:5432/releasecheck?sslmode=require"
PORT=4000
NODE_ENV=development
CORS_ORIGIN="http://localhost:5173"
```

**`client/.env`**:
```env
VITE_GRAPHQL_URL="http://localhost:4000/graphql"
```

---

## Local Setup Instructions
```bash
# 1. Install dependencies
npm --prefix server install
npm --prefix client install

# 2. Apply Prisma migrations & generate client
cd server
npx prisma migrate deploy
npx prisma generate
cd ..

# 3. (Optional) Seed sample releases
node server/prisma/seed.js

# 4. Start backend & frontend in separate terminals
npm run dev:server
npm run dev:client
```
- Local GraphQL API: `http://localhost:4000/graphql` (`GET /health` -> `200 ok`)
- Local Frontend SPA: `http://localhost:5173`

---

## Docker Instructions
[server/Dockerfile](./server/Dockerfile) and [docker-compose.yaml](./docker-compose.yaml) orchestrate PostgreSQL 18 (`db` with `pg_isready` healthcheck) and the API (`api`, running `npx prisma migrate deploy && node src/index.js`):
```bash
docker compose up --build
```
- *(Note: Docker Desktop was not installed on this Windows evaluation machine, so `docker compose up --build` has not been executed locally.)*

---

## Database Schema
Single table `releases` defined in [server/prisma/schema.prisma](./server/prisma/schema.prisma):
- `id`: `UUID` (Primary Key, auto-generated)
- `name`: `VARCHAR(255)` (NOT NULL)
- `due_date`: `TIMESTAMPTZ(6)` (NOT NULL)
- `additional_info`: `TEXT` (nullable)
- `completed_steps`: `JSONB` (NOT NULL, default `[]`)
- `created_at`: `TIMESTAMPTZ(6)`
- `updated_at`: `TIMESTAMPTZ(6)`
- Composite Index: `idx_releases_due_created` on `(due_date ASC, created_at DESC)`

---

## GraphQL API Contract
- **Endpoint**: `POST /graphql` (Production: `https://cactro-interview-29-11-2026.onrender.com/graphql`)
- **Error Codes**: `BAD_USER_INPUT` (empty/overlong `name`, invalid `dueDate`, malformed UUID, unknown `stepId`) and `NOT_FOUND` (missing release on mutations).

### Queries
```graphql
query GetChecklistSteps {
  checklistSteps {
    id
    title
    order
  }
}

query GetReleases {
  releases {
    id
    name
    dueDate
    status
    additionalInfo
    completedSteps
    completedCount
    totalSteps
    createdAt
    updatedAt
  }
}

query GetRelease($id: ID!) {
  release(id: $id) {
    id
    name
    dueDate
    status
    additionalInfo
    completedSteps
    completedCount
    totalSteps
  }
}
```

### Mutations
```graphql
mutation CreateRelease($input: CreateReleaseInput!) {
  createRelease(input: $input) {
    id
    name
    dueDate
    status
    completedCount
    totalSteps
  }
}

mutation SetReleaseStepCompletion($releaseId: ID!, $stepId: ID!, $completed: Boolean!) {
  setReleaseStepCompletion(releaseId: $releaseId, stepId: $stepId, completed: $completed) {
    id
    status
    completedSteps
    completedCount
  }
}

mutation UpdateReleaseAdditionalInfo($id: ID!, $additionalInfo: String) {
  updateReleaseAdditionalInfo(id: $id, additionalInfo: $additionalInfo) {
    id
    additionalInfo
  }
}

mutation DeleteRelease($id: ID!) {
  deleteRelease(id: $id)
}
```

---

## Testing & Build Verification
```bash
# Run unit + PostgreSQL GraphQL integration tests
npm test

# Build frontend production bundle
npm run build:client
```
Observed results:
- **Backend Vitest (`npm --prefix server test`)**: `2` test files passed, **`11/11` tests passed** (`4.58s`) covering `PLANNED`/`ONGOING`/`DONE` transitions, step toggling persistence, invalid `stepId` rejection, invalid inputs, missing release `NOT_FOUND`, create/retrieve, and delete.
- **Frontend Production Build (`npm --prefix client run build`)**: `vite build` succeeded (`3.47s`, latest commit `487c76e`).

---

## Performance Testing & Optimization (k6)
Executed with Grafana `k6 v2.4.0` running [tests/perf/load-test.js](./tests/perf/load-test.js) (`releases` list + `release(id)` detail + `setReleaseStepCompletion` toggle per iteration) against the local Express/Apollo API connected to Neon PostgreSQL 18 (`dev` branch, `0.25 CU`). Complete stepped data (`10`–`300` VUs) is in [docs/PERFORMANCE_PLAN.md](./docs/PERFORMANCE_PLAN.md).

- **Baseline Bottlenecks (`ef131ac`)**:
  1. Two sequential DB round-trips (`findUnique` + `update`) on every mutation over WAN TLS.
  2. Default Prisma connection pool saturation queuing requests at `50`–`100` VUs.
  3. Missing composite sort index on `(due_date ASC, created_at DESC)`.
- **Targeted Optimizations (`375a625`)**:
  1. Single-round-trip atomic SQL mutations (`UPDATE ... RETURNING` with JSONB operators, `DELETE ... RETURNING`).
  2. Explicit Prisma pool tuning (`connection_limit=25`, `pool_timeout=15`) for Neon PgBouncer pooling.
  3. Composite index `idx_releases_due_created` migration.

| Metric | Baseline (`ef131ac`) | Optimized (`375a625`) | Improvement |
|---|---:|---:|---|
| Sustainable concurrency (`p95 < 500ms`) | 25 VUs | **200 VUs** | **8.0x concurrency** |
| Peak throughput | 84.95 req/s (@ 25 VUs) | **561.31 req/s** (@ 200 VUs) | **6.61x throughput** |
| Throughput @ 100 VUs | 58.67 req/s | **560.69 req/s** | **9.56x throughput** |
| p95 latency @ 50 VUs | 1,418.4 ms | **95.4 ms** | **14.87x lower latency** |
| p95 latency @ 100 VUs | 6,516.0 ms | **200.0 ms** | **32.58x lower latency** |
| Error rate (0–300 VUs) | 0.00% | **0.00%** | **0 failed requests** |

---

## Known Limitations
- Render Free Web Service spins down after 15 minutes of inactivity (~1 min cold start on first request).
- Neon Free Tier computes scale to zero after 5 minutes of inactivity (sub-second wake-up).
- Docker Compose runtime and automated Chrome DevTools browser session were not executed locally (Docker Desktop not installed; Chrome remote debugging port disabled on host).

## Demo Video
- Recording script & command checklist: [docs/DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md).
- *Record 3–4 minute English demo video (face visible) and add link before submitting `https://forms.gle/ER387znmXfN4MvzdA`.*
