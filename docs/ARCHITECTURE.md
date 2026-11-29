# System Architecture — ReleaseCheck

> **Status Legend**:
> - **Verified implementation**: Implemented, committed, and verified against running code/tests/deployments.
> - **Authored — runtime gap noted**: Configuration file authored and reviewed, but runtime execution unavailable in local test environment.

## 1. Technology Stack (Verified implementation)
- **Frontend**: React `18.3.1`, Vite `6.x`, JavaScript (ESM), Tailwind CSS `4.1.0` (`@tailwindcss/vite`), Apollo Client `3.13.6`, `graphql` `16.9.0`, `lucide-react`
- **Backend**: Node.js `v24.11.1`, Express `4.21.2`, Apollo Server `4.11.3`, `graphql` `16.9.0`, `compression`, `cors`, `dotenv`
- **Database**: PostgreSQL `18` (Neon), Prisma ORM `6.16.2` (`@prisma/client` / `prisma` CLI `6.19.3`), Prisma Migrations
- **Testing & Performance**: Vitest `3.0.9` (`v3.2.7` runner), Supertest `7.1.0`, Grafana `k6 v2.4.0`
- **Containerization**: Docker (`server/Dockerfile`), Docker Compose (`docker-compose.yaml`)
- **Live Hosting (Verified)**:
  - **Frontend (Vercel Hobby)**: `https://cactro-interview-29-11-2026.vercel.app/` (SPA rewrite in `client/vercel.json`)
  - **Backend API (Render Free Web Service)**: `https://cactro-interview-29-11-2026.onrender.com` (`/graphql` & `/health`; 512 MB RAM, 0.1 CPU; spins down after 15 min idle)
  - **PostgreSQL (Neon Free Tier)**: Project `ReleaseCheck` (`flat-firefly-26944311`, `aws-ap-southeast-1`, Postgres `18`, `main` branch for production, `dev` branch for testing/load testing)
  - **Source Control (GitHub)**: `https://github.com/shiv2240/Cactro-Interview-29-11-2026`

## 2. Frontend Architecture (Verified implementation)
- Location: `client/`
- Single-page React application with History API client routing (`/` and `/releases/:id`):
  - `src/apollo/client.js`: Configures `ApolloClient` with `HttpLink` and `InMemoryCache`. `resolveGraphqlUri()` normalizes `VITE_GRAPHQL_URL` by trimming trailing slashes and appending `/graphql` if omitted.
  - `src/graphql/operations.js`: Shared `RELEASE_FIELDS` fragment, queries (`GET_CHECKLIST_STEPS`, `GET_RELEASES`, `GET_RELEASE`), and mutations (`CREATE_RELEASE`, `SET_RELEASE_STEP_COMPLETION`, `UPDATE_RELEASE_ADDITIONAL_INFO`, `DELETE_RELEASE`).
  - `src/pages/ReleasesPage.jsx`: Listing view with `New release` trigger, loading skeletons, retryable error banner, empty state, desktop table (`>= md`), mobile/tablet cards (`< md`), and delete confirmation.
  - `src/pages/ReleaseDetailPage.jsx`: Breadcrumb (`All releases > <name>`), Delete button, metadata header, derived `StatusBadge`, progress bar, 8-step interactive checklist with optimistic UI updates, and `Additional remarks / tasks` editor with `Save`.
  - `src/components/CreateReleaseModal.jsx`: Validated creation modal (`name`, `datetime-local` `dueDate`, optional `additionalInfo`).
  - `src/components/StatusBadge.jsx` & `src/components/ConfirmDialog.jsx`: Reusable UI primitives (`formatDueDate` + Escape-key modal handling).
  - `src/index.css`: Tailwind v4 stylesheet with explicit `cursor: pointer` on enabled interactive buttons/links and `cursor: not-allowed` on disabled buttons.

## 3. Backend Architecture (Verified implementation)
- Location: `server/`
- Clean 4-layer separation:
  1. **Transport / HTTP (`src/app.js`, `src/index.js`)**: Express app with `x-powered-by` disabled, gzip `compression()`, origin-restricted `cors()`, `express.json({ limit: '256kb' })`, `GET /health` (`SELECT 1` DB probe returning `200` or `503`), `POST /graphql` Apollo middleware, and graceful `SIGINT`/`SIGTERM` shutdown.
  2. **GraphQL Contract & Thin Resolvers (`src/graphql/typeDefs.js`, `src/graphql/resolvers.js`)**: Pure SDL schema and thin resolvers delegating directly to `releaseService`.
  3. **Domain & Service Layer (`src/domain/checklist.js`, `src/services/releaseService.js`)**:
     - `CHECKLIST_STEPS`: Immutable 8-step canonical definition with `Set`/`Map` lookups.
     - `normalizeCompletedSteps()` and `calculateReleaseStatus()` (`0` -> `PLANNED`, `1..7` -> `ONGOING`, `8` -> `DONE`).
     - Input validation (`UUID_REGEX`, `name` 1–255 chars, valid ISO `dueDate`, canonical `stepId`, boolean `completed`).
  4. **Database & Repository Layer (`src/db/prisma.js`, `src/repositories/releaseRepository.js`)**:
     - Pooled `PrismaClient` singleton appending `connection_limit=25` and `pool_timeout=15` to `DATABASE_URL` when unset.
     - Single-round-trip atomic PostgreSQL mutations via parameterized `$queryRaw` (`UPDATE ... RETURNING` with JSONB `jsonb_build_array` / `-` operators and `DELETE ... RETURNING`).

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

  @@index([dueDate, createdAt(sort: Desc)], map: "idx_releases_due_created")
  @@map("releases")
}
```

Applied migrations:
- `20261129101003_init` — Creates `releases` table (`UUID` PK, `TIMESTAMPTZ`, `JSONB` default `[]`).
- `20261129101932_add_sort_index` — Adds `idx_releases_due_created` for list sorting.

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
- Invalid UUID, empty/overlong `name`, invalid `dueDate`, non-boolean `completed`, or unknown `stepId` -> `GraphQLError` with `extensions.code = "BAD_USER_INPUT"`.
- Missing release ID on mutations -> `GraphQLError` with `extensions.code = "NOT_FOUND"`.
- Stack traces disabled in production (`includeStacktraceInErrorResponses: !isProd`).

## 6. Docker & Render Infrastructure (Authored — local Docker runtime unavailable)
- `server/Dockerfile`: `node:24-alpine` with `openssl` installed (`apk add --no-cache openssl`), `npm ci`, `npx prisma generate`, and boot command `npx prisma migrate deploy && node src/index.js`.
- `docker-compose.yaml`: `postgres:18-alpine` (`db` with `pg_isready` healthcheck and persistent volume) + `api` (`depends_on: db` healthy, `/health` check).
- `render.yaml`: Node Web Service blueprint (`rootDir: server`, `buildCommand: npm ci && npx prisma generate`, `startCommand: npx prisma migrate deploy && node src/index.js`, `healthCheckPath: /health`).

## 7. Environment Variables (Verified implementation)
- **Backend (`server/.env` / Render)**:
  - `DATABASE_URL` — Pooled PostgreSQL connection string
  - `DIRECT_URL` — Direct PostgreSQL connection string (for Prisma migrations)
  - `PORT` — HTTP port (`4000`)
  - `NODE_ENV` — `development` | `production`
  - `CORS_ORIGIN` — Allowed origin(s), e.g. `https://cactro-interview-29-11-2026.vercel.app`
- **Frontend (`client/.env` / Vercel)**:
  - `VITE_GRAPHQL_URL` — Backend `/graphql` URL (automatically normalized if `/graphql` is omitted)

## 8. Performance Architecture (Verified via k6)
- Replacing 2-round-trip read-modify-write mutations with single-query atomic `UPDATE ... RETURNING`, tuning Prisma `connection_limit=25`, and adding `idx_releases_due_created` raised sustainable concurrency (`p95 < 500ms`) from **25 VUs (`84.95 req/s`)** to **200 VUs (`561.31 req/s`)** with `0.00%` errors. See [PERFORMANCE_PLAN.md](./PERFORMANCE_PLAN.md).
