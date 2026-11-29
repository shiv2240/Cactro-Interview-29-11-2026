# ReleaseCheck — Release Checklist Tool

A responsive, single-page Release Checklist application built with **React, Vite, Tailwind CSS, Apollo Client, Node.js, Express, Apollo Server, GraphQL, Prisma, and PostgreSQL**.

Every software release is tracked against a fixed, canonical 8-step checklist maintained in backend source code. Release status (`PLANNED`, `ONGOING`, `DONE`) is computed strictly on the server from completed steps.

---

## Features
- **Release Listing**: View all releases with formatted due date/time, server-derived status badge (`Planned`, `Ongoing`, `Done`), checklist progress bar (`X / 8`), View, and Delete actions.
- **Create Release**: Modal form validating required release name (`1–255` chars), required due date/time, and optional additional remarks.
- **Interactive 8-Step Checklist**: Check/uncheck canonical steps with optimistic UI updates, PostgreSQL persistence, and automatic server-side status transitions (`0` -> `PLANNED`, `1..7` -> `ONGOING`, `8` -> `DONE`).
- **Additional Remarks Editor**: Update and save release-specific notes/tasks persisted in PostgreSQL.
- **Delete Release**: Delete releases from either the listing or detail view with confirmation dialog.
- **Responsive UI**: Structured table on desktop (`>= md`) and touch-friendly stacked cards on mobile/tablet (`< md`).

---

## Technology Stack
- **Frontend**: React 18, Vite 6, JavaScript (ESM), Tailwind CSS 4, Apollo Client 3, Lucide Icons
- **Backend**: Node.js 24, Express 4, Apollo Server 4, GraphQL 16, Compression, CORS
- **Database**: PostgreSQL 18 (Neon), Prisma ORM 6, Prisma Migrations
- **Testing & Performance**: Vitest, Supertest, Grafana k6 (`v2.4.0`)
- **Infrastructure & Deployment**: Docker, Docker Compose, Render (`render.yaml`), Vercel (`client/vercel.json`)

---

## Architecture Decisions
Key technical decisions (documented in full in [docs/DECISIONS.md](./docs/DECISIONS.md)):
1. **Single-Table PostgreSQL Schema**: Persist only `releases` (`Release` model); keep the 8 canonical steps in [server/src/domain/checklist.js](./server/src/domain/checklist.js) with no separate `Step` table.
2. **Server-Derived Status Only**: `status` is never persisted in PostgreSQL or accepted in GraphQL inputs; `calculateReleaseStatus()` derives it deterministically from `completedSteps`.
3. **Layered Backend**: Thin GraphQL resolvers (`server/src/graphql/resolvers.js`) -> validation & domain orchestration (`server/src/services/releaseService.js`) -> single-query atomic PostgreSQL operations (`server/src/repositories/releaseRepository.js`).
4. **Neon over Render Free Postgres**: Neon Free Tier provides Postgres 18 with instant branching (`main` + `dev`) and no 30-day expiration (unlike Render's free Postgres).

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
├── .agents/skills/                  # Antigravity workspace skills
├── docs/                            # PRD, Architecture, Design, Plan, Progress, ADRs, Perf
├── client/                          # React + Vite + Tailwind + Apollo Client SPA
│   ├── vercel.json
│   └── src/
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

## Prerequisites
- **Node.js** `>= 20` (tested on `v24.11.1`) and **npm**
- **PostgreSQL** (`>= 16`, tested on PostgreSQL `18` / Neon)
- **Docker & Docker Compose** (optional, for containerized local run)
- **Grafana k6** (optional, for load testing)

---

## Environment Variables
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

1. **Install dependencies**:
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. **Apply Prisma migrations & generate client**:
   ```bash
   cd server
   npx prisma migrate deploy
   npx prisma generate
   ```
3. **(Optional) Seed sample releases**:
   ```bash
   node server/prisma/seed.js
   ```
4. **Start backend & frontend in separate terminals**:
   ```bash
   npm run dev:server
   npm run dev:client
   ```
   - Backend API: `http://localhost:4000/graphql` (health check: `http://localhost:4000/health`)
   - Frontend SPA: `http://localhost:5173`

---

## Docker Instructions
`server/Dockerfile` and `docker-compose.yaml` configure a local PostgreSQL 18 container (`db`) with healthchecks and the Express/Apollo API container (`api`) that runs `npx prisma migrate deploy` on startup:

```bash
docker compose up --build
```
- API will be exposed on `http://localhost:4000/graphql` and PostgreSQL on `localhost:5432`.
- *(Note: Docker Desktop was not installed in this Windows test environment, so `docker compose up --build` has not been executed locally.)*

---

## Database Schema
Single table `releases` defined in [server/prisma/schema.prisma](./server/prisma/schema.prisma):
- `id`: `UUID` (PK, auto-generated)
- `name`: `VARCHAR(255)` (NOT NULL)
- `due_date`: `TIMESTAMPTZ(6)` (NOT NULL)
- `additional_info`: `TEXT` (nullable)
- `completed_steps`: `JSONB` (NOT NULL, default `[]`)
- `created_at`: `TIMESTAMPTZ(6)`
- `updated_at`: `TIMESTAMPTZ(6)`
- Composite index: `idx_releases_due_created` on `(due_date ASC, created_at DESC)`

---

## GraphQL API Reference
- **Endpoint**: `POST /graphql` (Health endpoint: `GET /health`)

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

## Testing Instructions
Run unit tests (checklist domain + status transitions) and GraphQL API integration tests (against PostgreSQL):
```bash
npm test
```
Latest verified run (`2026-11-29`, after final optimization edits):
- **Test Files**: `2 passed (2)` (`tests/checklist.test.js`, `tests/releaseApi.test.js`)
- **Tests**: `11 passed (11)` (`4.58s`)
- **Frontend Production Build** (`npm run build:client`): `vite build` succeeded in `3.64s`.

---

## Deployment URLs (Verified Live)
- **Live Frontend (Vercel)**: https://cactro-interview-29-11-2026.vercel.app/
- **Live GraphQL API (Render)**: https://cactro-interview-29-11-2026.onrender.com/graphql
- **API Health Check (Render)**: https://cactro-interview-29-11-2026.onrender.com/health
- **Database (Neon PostgreSQL 18)**: `ReleaseCheck` (`aws-ap-southeast-1`, `main` branch migrated & seeded)
- **GitHub Repository**: https://github.com/shiv2240/Cactro-Interview-29-11-2026

*(Verified live smoke tests on `2026-11-29`: `/health` -> `200 ok`, `/graphql` CORS preflight & `Access-Control-Allow-Origin` -> `https://cactro-interview-29-11-2026.vercel.app`, live `createRelease` -> `PLANNED` -> `setReleaseStepCompletion` -> `ONGOING` -> `deleteRelease` -> `true`, and Vercel `/` -> `200 OK`.)*

---

## Performance Comparison (k6 Load Testing)
Executed with Grafana `k6 v2.4.0` running [tests/perf/load-test.js](./tests/perf/load-test.js) (`releases` list + `release(id)` detail + `setReleaseStepCompletion` toggle per iteration) against the Express/Apollo server connected to Neon PostgreSQL 18 (`dev` branch, `0.25 CU`). Full stepped tables (`10`–`300` VUs) are recorded in [docs/PERFORMANCE_PLAN.md](./docs/PERFORMANCE_PLAN.md).

- **Root Cause Found**: Baseline (`ef131ac`) performed 2 sequential DB round-trips (`findUnique` + `update`) per mutation over WAN TLS, lacked a composite sort index, and used Prisma's default connection pool size—causing severe queuing at `50 VUs` (`p95 = 1,418.4 ms`) and `100 VUs` (`p95 = 6,516.0 ms`).
- **Optimizations Applied (`375a625`)**: Single-round-trip atomic `UPDATE ... RETURNING` / `DELETE ... RETURNING` SQL queries, Prisma `connection_limit=25` pool tuning, and composite index `idx_releases_due_created`.

| Metric | Baseline (`ef131ac`) | Optimized (`375a625`) |
|---|---|---|
| Sustainable concurrency (`p95 < 500ms`) | 25 VUs | **200 VUs** |
| Peak throughput | 84.95 req/s (@ 25 VUs) | **561.31 req/s** (@ 200 VUs) |
| Throughput @ 100 VUs | 58.67 req/s | **560.69 req/s** |
| p95 latency @ 50 VUs | 1,418.4 ms | **95.4 ms** |
| p95 latency @ 100 VUs | 6,516.0 ms | **200.0 ms** |
| Error rate | 0.00% | **0.00%** |

---

## Known Limitations
- Render Free Web Service spins down after 15 minutes of inactivity (~1 min cold start).
- Neon Free Tier computes scale to zero after 5 minutes of inactivity (sub-second wake-up).
- Docker Compose runtime and Chrome DevTools automated UI session were not run locally due to missing Docker Desktop and disabled Chrome remote debugging port on the host machine.

## Demo Video
- Script & recording checklist prepared in [docs/DEMO_SCRIPT.md](./docs/DEMO_SCRIPT.md) *(record 3–4 min English video and attach link before submitting).*
