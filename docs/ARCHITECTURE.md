# System Architecture — ReleaseCheck

> **Status Legend**:
> - **Proposed — awaiting implementation**: Planned design not yet implemented or verified on disk.
> - **Verified implementation**: Implemented and verified by running code/tests/commands.

## 1. Technology Stack (Proposed — awaiting implementation)
- **Frontend**: React, Vite, JavaScript, Tailwind CSS, Apollo Client (`@apollo/client`, `graphql`)
- **Backend**: Node.js (`v24.11.1` verified locally), Express, Apollo Server (`@apollo/server`), `graphql`
- **Database**: PostgreSQL (PostgreSQL 18 verified running locally on port `5432`), Prisma ORM + Prisma Migrations
- **Testing**: Vitest, Supertest / Apollo `executeOperation` integration tests, Grafana k6 (`GrafanaLabs.k6` available via winget)
- **Containerization**: Docker (`server/Dockerfile`, `docker-compose.yaml`)
- **Hosting Proposal**:
  - Frontend: **Vercel** (Hobby tier: 100 GB bandwidth/mo, 1M CDN requests/mo, SPA rewrite via `vercel.json`; strictly non-commercial/personal evaluation use)
  - Backend API: **Render** (Free Web Service: 512 MB RAM, 0.1 CPU, 750 hrs/mo; caveat: spins down after 15 min idle with ~1 min cold start)
  - Database: **Neon** (Free tier: 1 GB/project, up to 2 CU / 100 CU-hrs/mo, 5 GB egress/mo, Postgres 18 supported, scales to zero after 5 min idle; Neon MCP already authenticated in this environment — preferable to Render's free Postgres which expires after 30 days)
  - Source Control: **GitHub**

## 2. Frontend Architecture (Verified implementation — build & dev server HTTP 200)
- Location: `client/`
- Single-page React application bundled by Vite:
  - `src/apollo/client.js`: Configured `ApolloClient` with `HttpLink` pointing to `VITE_GRAPHQL_URL` and `InMemoryCache`.
  - `src/graphql/operations.js`: GraphQL fragments, queries (`GET_RELEASES`, `GET_RELEASE`, `GET_CHECKLIST_STEPS`), and mutations (`CREATE_RELEASE`, `SET_RELEASE_STEP_COMPLETION`, `UPDATE_RELEASE_ADDITIONAL_INFO`, `DELETE_RELEASE`).
  - `src/pages/ReleasesPage.jsx`: Release listing table (desktop) + responsive cards (mobile/tablet), "New release" trigger, status badges, progress indicators, view/delete actions.
  - `src/pages/ReleaseDetailPage.jsx`: Breadcrumb (`All releases > <name>`), Delete button, metadata header, automatic status badge & progress bar, interactive 8-step checklist, `Additional remarks / tasks` editor with Save button.
  - `src/components/CreateReleaseModal.jsx`: Form for `name`, `dueDate` (`datetime-local`), and optional `additionalInfo` with inline validation.
  - `src/components/StatusBadge.jsx` & `src/components/ConfirmDialog.jsx`: Reusable UI primitives.

## 3. Backend Architecture (Verified implementation — Vitest 11/11 passing)
- Location: `server/`
- Clean layered separation:
  1. **Transport / HTTP (`src/app.js`, `src/index.js`)**: Express app, CORS middleware (configured from `CORS_ORIGIN`), gzip compression, JSON body parser (`256kb` limit), `/health` endpoint (checks DB connectivity), `/graphql` Apollo Server middleware.
  2. **GraphQL Schema (`src/graphql/typeDefs.js`)**: SDL contract only.
  3. **Thin Resolvers (`src/graphql/resolvers.js`)**: Delegate directly to service layer.
  4. **Domain Layer (`src/domain/checklist.js`)**: Canonical 8-step definitions (`CHECKLIST_STEPS`), step lookup `Set`/`Map`, `normalizeCompletedSteps()`, and `calculateReleaseStatus()`.
  5. **Service Layer (`src/services/releaseService.js`)**: Input validation, business rules, status derivation, orchestration of repository calls, and `GraphQLError` (`BAD_USER_INPUT`, `NOT_FOUND`).
  6. **Repository / Database Layer (`src/db/prisma.js`, `src/repositories/releaseRepository.js`)**: Prisma Client singleton and single-table queries.

## 4. Database Schema & Prisma Model (Verified implementation — Neon Postgres 18)
Single table `releases` (`Release` model). No `Step` table and no persisted `status` column.

```prisma
model Release {
  id             String   @id @default(uuid()) @db.Uuid
  name           String   @db.VarChar(255)
  dueDate        DateTime @map("due_date") @db.Timestamptz(6)
  additionalInfo String?  @map("additional_info") @db.Text
  completedSteps Json     @default("[]") @map("completed_steps")
  createdAt      DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt      DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  @@map("releases")
}
```

- `completedSteps` is stored as PostgreSQL `JSONB` containing an array of canonical step ID strings.
- On read/write, `domain/checklist.js` filters against canonical IDs and derives `status`, `completedCount`, and `totalSteps` in O(1) memory with zero extra DB queries (avoiding N+1 patterns completely).

## 5. GraphQL Contract (Verified implementation)

```graphql
enum ReleaseStatus {
  PLANNED
  ONGOING
  DONE
}

type ChecklistStep {
  id: ID!
  title: String!
  order: Int!
}

type Release {
  id: ID!
  name: String!
  dueDate: String!
  status: ReleaseStatus!
  additionalInfo: String
  completedSteps: [String!]!
  completedCount: Int!
  totalSteps: Int!
  createdAt: String!
  updatedAt: String!
}

input CreateReleaseInput {
  name: String!
  dueDate: String!
  additionalInfo: String
}

type Query {
  checklistSteps: [ChecklistStep!]!
  releases: [Release!]!
  release(id: ID!): Release
}

type Mutation {
  createRelease(input: CreateReleaseInput!): Release!
  updateReleaseAdditionalInfo(id: ID!, additionalInfo: String): Release!
  setReleaseStepCompletion(releaseId: ID!, stepId: ID!, completed: Boolean!): Release!
  deleteRelease(id: ID!): Boolean!
}
```

### Error Handling Strategy
- Invalid UUID, empty/overlong `name` (>255 chars), invalid `dueDate`, or unknown `stepId` -> `GraphQLError` with `extensions.code = "BAD_USER_INPUT"`.
- Missing release ID on `updateReleaseAdditionalInfo`, `setReleaseStepCompletion`, or `deleteRelease` -> `GraphQLError` with `extensions.code = "NOT_FOUND"`.
- Unexpected DB/internal errors -> logged server-side; sanitized error returned to client without leaking stack traces or connection strings in production.

## 6. Docker Architecture (Authored — local Docker runtime unavailable)
- `server/Dockerfile`: Multi-stage or lean `node:24-alpine` image installing production deps, generating Prisma Client, running `npx prisma migrate deploy` on startup (or via entrypoint), and starting Express/Apollo.
- `docker-compose.yaml`:
  - `db`: `postgres:18-alpine` (or `16-alpine` / `18-alpine`) with `healthcheck: pg_isready`, named volume, and credentials from `.env`.
  - `api`: Builds `./server`, `depends_on: db (condition: service_healthy)`, runs Prisma migrations on boot, exposes port `4000`.

## 7. Environment Variables (Proposed — awaiting implementation)
- **Backend (`server/.env`)**:
  - `PORT=4000`
  - `NODE_ENV=development`
  - `DATABASE_URL=postgresql://...` (pooled connection string in Neon production, plus `DIRECT_URL` if needed by Prisma migrations)
  - `DIRECT_URL=postgresql://...`
  - `CORS_ORIGIN=http://localhost:5173`
- **Frontend (`client/.env`)**:
  - `VITE_GRAPHQL_URL=http://localhost:4000/graphql`

## 8. Performance Considerations (Proposed — awaiting implementation)
- Single-table read/write keeps queries simple, but under high concurrency, potential bottlenecks include:
  1. Prisma connection pool exhaustion (`connection_limit` vs Postgres `max_connections`).
  2. Two-round-trip read-then-write mutations (`findUnique` followed by `update`) creating extra DB latency and race conditions under load.
  3. Missing index on sort column (`created_at` / `due_date`) as dataset grows.
  4. Unbounded `releases` list payloads or missing HTTP compression / keep-alive tuning.
- Baseline k6 testing will measure actual behavior before applying targeted optimizations.
