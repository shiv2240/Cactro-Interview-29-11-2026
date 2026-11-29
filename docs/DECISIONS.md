# Architecture Decision Records (ADRs) — ReleaseCheck

---

## ADR-001: Antigravity Configuration Conventions
- **Context**: The prompt suggested `.agent/rules/project-conventions.md` and `.agent/skills/...`, while instructing us to verify Antigravity's actual official discovery conventions and avoid duplicate rules.
- **Decision**: Use root `AGENTS.md` (plain Markdown, no frontmatter) for always-on project rules and `.agents/skills/<skill-name>/SKILL.md` (with `name` and `description` YAML frontmatter) for the 5 project skills.
- **Alternatives Considered**: Placing rules in both `AGENTS.md` and `.agent/rules/project-conventions.md`, or using `.agent/skills/`.
- **Consequences**: Zero rule duplication; 100% aligned with Antigravity's documented discovery paths in built-in `agy-customizations` (`docs/rules.md` and `docs/skills.md`).
- **Evidence**: Inspected `C:\Users\Acer\.gemini\antigravity\builtin\skills\agy-customizations\SKILL.md`, `docs/rules.md`, and `docs/skills.md`.

---

## ADR-002: Fixed Technology Stack
- **Context**: Interview assignment fixes React + Vite + JS + CSS/Tailwind + Apollo Client on frontend; Node.js + Express + Apollo Server + GraphQL on backend; PostgreSQL + Prisma ORM on database; Vitest + k6 for testing; Docker for containerization.
- **Decision**: Adopt the fixed stack unchanged (`Tailwind CSS` for styling; ES Modules across `client/` and `server/`).
- **Alternatives Considered**: Plain CSS or TypeScript (rejected to avoid stack drift and extra build complexity under tight deadline).
- **Consequences**: Fast development, minimal boilerplate, full alignment with assignment constraints.
- **Evidence**: Node `v24.11.1`, npm `11.4.2`, PostgreSQL 18 verified locally.

---

## ADR-003: Single-Table Schema & JSONB Checklist Storage
- **Context**: Every release shares the exact same predefined 8-step checklist. A separate `Step` table adds joins and maintenance overhead without adding value.
- **Decision**: Use a single `releases` table (`Release` Prisma model) storing `completedSteps` as a PostgreSQL `JSONB` array of canonical step IDs, while keeping canonical step definitions in `server/src/domain/checklist.js`.
- **Alternatives Considered**: Normalized `steps` + `release_steps` join tables; boolean columns per step.
- **Consequences**: Eliminates N+1 queries and schema migrations if step wording is refined; requires backend validation against canonical step IDs on writes and normalization on reads.
- **Evidence**: Proposed — awaiting Phase 2 implementation.

---

## ADR-004: Server-Derived Release Status
- **Context**: Release status (`PLANNED`, `ONGOING`, `DONE`) must never be manually editable or trust client-supplied values.
- **Decision**: Omit `status` from the database table and all GraphQL input types. Compute `status`, `completedCount`, and `totalSteps` deterministically in `server/src/domain/checklist.js` from `completedSteps.length` vs `CHECKLIST_STEPS.length` (`0` = `PLANNED`, `1..7` = `ONGOING`, `8` = `DONE`).
- **Alternatives Considered**: Storing `status` column updated by triggers or service code.
- **Consequences**: Impossible for DB status and `completedSteps` to drift out of sync.
- **Evidence**: Proposed — awaiting Phase 2 implementation.

---

## ADR-005: GraphQL Schema & Error Contract
- **Context**: Frontend uses Apollo Client; backend needs explicit validation and clean error semantics.
- **Decision**: Expose `checklistSteps`, `releases`, `release(id)` queries and `createRelease`, `updateReleaseAdditionalInfo`, `setReleaseStepCompletion`, `deleteRelease` mutations on `/graphql`, returning structured `GraphQLError` codes (`BAD_USER_INPUT`, `NOT_FOUND`).
- **Alternatives Considered**: Returning union error payloads on every mutation.
- **Consequences**: Idiomatic Apollo Server/Client integration with standard `extensions.code` handling.
- **Evidence**: Proposed — awaiting Phase 2 implementation.

---

## ADR-006: Hosting Provider Verification (Vercel + Render + Neon)
- **Context**: Prompt requires verifying current provider capabilities, limits, and compatibility before committing.
- **Decision**: Commit to **Vercel** (Frontend), **Render** (Backend Web Service), and **Neon** (PostgreSQL 18) — replacing Render's free PostgreSQL with Neon.
- **Alternatives Considered**: Render Free PostgreSQL (rejected because Render Free Postgres expires and deletes data after 30 days and lacks pooling/backups).
- **Consequences**:
  - **Neon Free Tier**: 1 GB storage/project, 100 CU-hours/mo, scales to zero after 5 min idle (sub-second cold wake), Postgres 18, no 30-day expiry; Neon MCP is already authenticated.
  - **Render Free Web Service**: 512 MB RAM, 0.1 CPU, 750 hrs/mo; caveat: spins down after 15 min idle (~1 min cold start) — acceptable for assignment demo if warmed up beforehand.
  - **Vercel Hobby Tier**: 100 GB bandwidth/mo, 1M CDN requests/mo, SPA rewrite via `vercel.json` (non-commercial evaluation use).
- **Evidence**: Web search verification against Render, Neon, and Vercel limits + active `Neon:list_projects` MCP check on 2026-11-29.

---

## ADR-007: Performance Optimization (Atomic SQL Mutations, Pool Tuning, Composite Index)
- **Context**: Baseline `k6` concurrency testing (`ef131ac`) against Neon Postgres 18 (`0.25 CU`) showed peak throughput of `84.95 req/s` at `25 VUs` and breaking-point degradation at `50 VUs` (`p95 = 1,418.4 ms`) and `100 VUs` (`p95 = 6,516.0 ms`, `58.67 req/s`).
- **Decision**:
  1. Replace 2-query `findById` + `update` mutations with single-round-trip atomic `UPDATE ... RETURNING` PostgreSQL JSONB queries (`toggleStepAtomic`, `updateAdditionalInfo`) and `DELETE ... RETURNING` (`deleteById`).
  2. Configure Prisma `connection_limit=25` and `pool_timeout=15` to leverage Neon PgBouncer pooling.
  3. Add composite index `idx_releases_due_created` on `(due_date, created_at DESC)`.
- **Alternatives Considered**: In-memory read caching (rejected as primary fix because it introduces multi-instance cache invalidation complexity on horizontal scaling; stateless SQL/pool fixes scale across instances).
- **Consequences**: Sustainable concurrency increased `8x` (`25 VUs` -> `200 VUs`), peak throughput rose `6.61x` (`84.95` -> `561.31 req/s`), and `100 VU` `p95` latency dropped `32.58x` (`6,516.0 ms` -> `200.0 ms`) with `0.00%` error rate.
- **Evidence**: Captured `k6 v2.4.0` JSON summaries (`baseline-*.json` vs `opt1-*.json`) documented in `docs/PERFORMANCE_PLAN.md`.

