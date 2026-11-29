# Implementation Plan — ReleaseCheck

**Assignment Deadline**: 29 November 2026, 17:00 IST  
**Priority Order**: P0 (Core working app, SQL, GraphQL, Docker, Tests, README, GitHub) -> P1 (Deployment, Baseline k6, Optimization, Final k6, Demo video) -> P2 (Optional polish only if time permits).

---

## Phase 1: Inspect and Plan *(Current)*
- **Objective**: Inspect environment, verify Antigravity conventions, inspect mockup, define architecture/contracts, and create required Markdown docs & skills.
- **Deliverables**: `AGENTS.md`, `.agents/skills/*`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/DESIGN.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/PERFORMANCE_PLAN.md`, initial `README.md`.
- **Acceptance Criteria**: All docs aligned, no application code written prematurely, user approves Phase 2.

## Phase 2: Backend, Database & Automated Tests
*(Combines roadmap steps: 1. Repo setup, 2. Backend setup, 3. Database & Prisma, 4. GraphQL API, 5. Backend tests)*
- **Objective**: Initialize root/server workspace, configure PostgreSQL + Prisma `Release` model & migration, implement canonical 8-step checklist, server-side status calculation, GraphQL schema + thin resolvers + service layer, and Vitest unit + API integration tests.
- **Dependencies**: Phase 1 approval; local PostgreSQL running on port 5432.
- **Deliverables**: `package.json`, `.gitignore`, `.env.example`, `server/package.json`, `server/prisma/schema.prisma`, `server/prisma/migrations/*`, `server/src/domain/checklist.js`, `server/src/services/releaseService.js`, `server/src/repositories/releaseRepository.js`, `server/src/graphql/*`, `server/src/app.js`, `server/tests/*.test.js`.
- **Acceptance Criteria**: All 7 mandatory test cases + validation/error cases pass against PostgreSQL.
- **Verification**: `cd server && npx prisma migrate status && npm test`

## Phase 3: Frontend SPA
*(Combines roadmap steps: 6. Frontend setup, 7. Release listing, 8. Release creation, 9. Checklist, 10. Additional info editing, 11. Delete, 12. Responsive design)*
- **Objective**: Scaffold React + Vite + Tailwind CSS + Apollo Client SPA in `client/`, implement listing, create modal, detail view with live checklist toggling, additional info saving, deletion, error/loading/empty states, and mobile/tablet/desktop responsiveness.
- **Dependencies**: Phase 2 GraphQL API running locally.
- **Deliverables**: `client/package.json`, `client/src/*`, `client/vercel.json`.
- **Acceptance Criteria**: Production Vite build succeeds; all 11 mandatory user workflows verified in real browser against live GraphQL API + PostgreSQL across desktop & mobile viewports.
- **Verification**: `cd client && npm run build` + live browser verification.

## Phase 4: Docker & End-to-End Integration Verification
*(Combines roadmap steps: 13. Docker configuration, 14. Integration testing)*
- **Objective**: Add `server/Dockerfile`, `.dockerignore`, and `docker-compose.yaml` (Postgres + API with healthchecks and Prisma migration startup); verify local integration and Docker config.
- **Dependencies**: Phases 2 & 3 complete.
- **Deliverables**: `server/Dockerfile`, `docker-compose.yaml`, `tests/` integration verification.
- **Acceptance Criteria**: Backend + frontend integration tests pass; Docker config validated (and `docker compose up --build` run if Docker Desktop is installed, otherwise documented clearly as a blocker/risk).
- **Verification**: `npm test`, `docker compose config` / `docker compose up --build`.

## Phase 5: Cloud Deployment & Smoke Testing
*(Roadmap step: 15. Deployment)*
- **Objective**: Provision Neon PostgreSQL project via Neon MCP, run `prisma migrate deploy`, deploy Express/Apollo backend to Render, deploy React/Vite frontend to Vercel, configure CORS & env vars, push repo to GitHub, and smoke-test live URLs.
- **Dependencies**: Phase 4 complete; GitHub/Render/Vercel account access.
- **Deliverables**: Live Neon DB, live Render HTTPS `/graphql` & `/health`, live Vercel HTTPS SPA, updated `README.md` with verified URLs.
- **Acceptance Criteria**: Deployed frontend creates, views, checks/unchecks steps, saves notes, and deletes releases persisted in Neon Postgres.
- **Verification**: Live curl/GraphQL smoke checks + browser check on Vercel URL.

## Phase 6: Performance Testing & Optimization (k6)
*(Combines roadmap steps: 16. Baseline performance testing, 17. Performance optimization, 18. Final performance testing)*
- **Objective**: Install `k6` (`winget install GrafanaLabs.k6`), create repeatable k6 workload in `tests/perf/load-test.js`, execute progressive concurrency stages (10, 25, 50, 100, 200 VUs) against a controlled environment to find the breaking point, diagnose real bottlenecks, implement targeted optimizations, and re-run the exact same k6 scenario.
- **Dependencies**: Phase 4/5 complete; `k6` installed.
- **Deliverables**: `tests/perf/load-test.js`, `tests/perf/seed.js`, raw baseline & optimized results in `docs/PERFORMANCE_PLAN.md` and `README.md`.
- **Acceptance Criteria**: Real, reproducible baseline-vs-optimized table with RPS, p50/p95/p99, error rate, and bottleneck explanation.
- **Verification**: `k6 run tests/perf/load-test.js`

## Phase 7: Final Documentation & Submission Readiness
*(Combines roadmap steps: 19. README completion, 20. Demo video and submission)*
- **Objective**: Finalize `README.md`, `PROGRESS.md`, `DECISIONS.md`, prepare demo script & commands for the 3–4 min English video, verify GitHub push and submission checklist before 17:00 IST.
- **Dependencies**: Phases 1–6 complete.
- **Deliverables**: Complete GitHub repo, synced `README.md`, demo checklist.
- **Acceptance Criteria**: All P0 and P1 items verified and documented accurately.
