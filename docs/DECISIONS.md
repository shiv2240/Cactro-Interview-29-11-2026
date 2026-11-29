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
