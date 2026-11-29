# ReleaseCheck — Engineering Rules & AI Instructions (`AGENTS.md`)

## 1. Project Objective
Build **ReleaseCheck**, a production-quality, single-page Release Checklist application that helps developers track software releases through a fixed, canonical 8-step checklist with server-derived release status (`PLANNED`, `ONGOING`, `DONE`), PostgreSQL persistence, GraphQL API, Docker support, automated tests, deployment, and k6 load-test optimization.

## 2. Fixed Technology Stack
Do not change this stack without explicit user approval:
- **Frontend**: React, Vite, JavaScript, Tailwind CSS, Apollo Client (`@apollo/client`)
- **Backend**: Node.js, Express, Apollo Server (`@apollo/server`), GraphQL
- **Database**: PostgreSQL, Prisma ORM, Prisma Migrations
- **Testing**: Vitest, Supertest / GraphQL API integration tests, k6 (load testing)
- **Infrastructure**: Docker, Dockerfile, Docker Compose
- **Deployment Target**: Vercel (Frontend), Render (Backend API), Neon (PostgreSQL), GitHub (Source Control)

## 3. Architecture Boundaries & Invariants
1. **Single Database Table**: Persist only the `Release` model (`releases` table). Do **not** create a `Step` database table.
2. **Canonical Checklist in Code**: Maintain the 8 checklist steps in backend source code (`server/src/domain/checklist.js`) with stable IDs and titles. Do **not** add custom checklist CRUD.
3. **Server-Derived Status Only**:
   - `0` completed steps -> `PLANNED`
   - `1..7` completed steps -> `ONGOING`
   - `8` (all) completed steps -> `DONE`
   - Never accept `status` from any GraphQL input or persist a manually editable status column.
4. **Input Validation**: Reject empty/invalid `name`, invalid `dueDate`, unknown `stepId`, malformed `id`, or missing releases with structured GraphQL errors (`BAD_USER_INPUT`, `NOT_FOUND`).
5. **Thin Resolvers**: Keep GraphQL resolvers thin; place validation, checklist rules, and status calculation in `server/src/services/` and `server/src/domain/`, and database access in Prisma helpers/repositories.
6. **Out of Scope**: Do not add authentication, multi-user accounts, custom checklists, or LLM features.

## 4. Coding Conventions
- Use modern ES Modules (`"type": "module"`) consistently in both `client/` and `server/` where appropriate.
- Keep functions small, single-purpose, and free of duplicated logic.
- Preserve existing comments and docstrings unrelated to a change.
- Never hardcode secrets, database URLs, or credentials in source files; load via environment variables and document placeholders in `.env.example`.

## 5. Testing & Performance Requirements
- Automated Vitest tests must verify all status calculation transitions (`PLANNED`, `ONGOING`, `DONE`), step toggling persistence, invalid step ID rejection, release creation/retrieval, and release deletion.
- Performance testing with **k6** must establish a repeatable baseline, identify the real bottleneck under concurrent load, apply targeted optimization, and re-run the exact same k6 scenario to verify improvements.
- Never run uncontrolled load tests against shared production infrastructure.

## 6. Documentation & Anti-Hallucination Rules
1. Read `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, and `docs/PROGRESS.md` before coding any phase.
2. Never invent file paths, APIs, schemas, test results, performance numbers, or deployment URLs.
3. Distinguish **Proposed — awaiting implementation** from **Verified implementation**.
4. Never mark an unverified task as complete. Run verification commands and record observed outputs.
5. Update `docs/PROGRESS.md` after every milestone.
6. Update `docs/DECISIONS.md` whenever a material technical decision or trade-off is made.
7. Keep `README.md` strictly synchronized with the actual implemented codebase.
