# Engineering Progress Log — ReleaseCheck

**Last Updated**: 2026-11-29 16:43 IST  
**Deadline**: 2026-11-29 17:00 IST  
**Current Phase**: Phase 7 — All Code, Tests, Performance Benchmarks, Deployments & Docs Complete (Ready for Demo Video & Submission)

## Completed Tasks
- [x] **Phase 1 — Inspect & Plan**: Verified empty workspace, Node `v24.11.1`, PostgreSQL `18`, Antigravity rules/skills conventions (`AGENTS.md` + `.agents/skills/*/SKILL.md`), `releasecheck.png` mockup, hosting limits (Vercel, Render, Neon), and active Neon MCP session (`org-small-mode-60921688`).
- [x] **Phase 2 — Backend, Prisma & Tests (`ef131ac`)**: Created Neon `ReleaseCheck` project (`flat-firefly-26944311`) with `dev` (`br-winter-block-binhghbt`) and `main` (`br-dark-cloud-biy9g1mk`) branches; implemented `Release` Prisma schema + initial migration (`20261129101003_init`), 8-step canonical checklist (`server/src/domain/checklist.js`), server-derived status, GraphQL schema/resolvers/service/repository, seed script, and `11/11` passing Vitest tests.
- [x] **Phase 3 — Frontend SPA (`ef131ac`, `0bf01af`, `487c76e`)**: Built React 18 + Vite 6 + Tailwind CSS 4 + Apollo Client 3 SPA (`ReleasesPage`, `ReleaseDetailPage`, `CreateReleaseModal`, `StatusBadge`, `ConfirmDialog`, responsive table/card UI, resilient `resolveGraphqlUri()`, and `cursor: pointer` button base styles). Verified `vite build` (`3.47s`).
- [x] **Phase 4 — Docker & Render Config (`ef131ac`, `1ff63be`)**: Authored `server/Dockerfile` (`node:24-alpine` + `openssl` + `npm ci` + `prisma migrate deploy`), `server/.dockerignore`, `docker-compose.yaml`, and `render.yaml`.
- [x] **Phase 5 — Cloud Deployment & Live Smoke Tests (`c361307`, `e297493`)**:
  - GitHub: Pushed `main` to `https://github.com/shiv2240/Cactro-Interview-29-11-2026`.
  - Neon (`main`): Applied `2` migrations and seeded `3` releases.
  - Render API: Deployed `https://cactro-interview-29-11-2026.onrender.com` and verified `/health` (`200 ok`), `/graphql` CORS headers, and live CRUD + status transitions (`PLANNED` -> `ONGOING` -> deleted).
  - Vercel Frontend: Deployed `https://cactro-interview-29-11-2026.vercel.app/` and verified HTTP `200`.
- [x] **Phase 6 — k6 Performance Baseline & Optimization (`375a625`)**: Installed Grafana `k6 v2.4.0`; profiled `10`–`300` VUs against Neon `dev` (`0.25 CU`); resolved 2-round-trip mutation bottleneck, Prisma default pool saturation, and missing sort index (`idx_releases_due_created`). Increased sustainable concurrency (`p95 < 500ms`) **8x** (`25` -> `200` VUs), peak RPS **6.61x** (`84.95` -> `561.31 req/s`), and reduced `100 VU` `p95` latency **32.58x** (`6,516.0 ms` -> `200.0 ms`) with `0.00%` error rate.
- [x] **Phase 7 — Detailed Documentation Sync**: Updated `README.md` and all `docs/*.md` files to reflect final verified implementation, commit history (`487c76e`), test outputs, live URLs, and `DEMO_SCRIPT.md`.

## In-Progress Tasks
- Recording 3–4 minute English demo video and submitting the assignment form.

## Pending Tasks
- [ ] Record 3–4 minute English demo video (face visible) using [docs/DEMO_SCRIPT.md](./DEMO_SCRIPT.md).
- [ ] Submit assignment form: `https://forms.gle/ER387znmXfN4MvzdA` before 17:00 IST.

## Known Bugs
- None observed after latest commits (`0bf01af` resolved initial Vercel `VITE_GRAPHQL_URL` trailing-path 404; `487c76e` added pointer cursor on buttons).

## Blockers & Verification Gaps
- **Docker runtime not executed locally**: Docker Desktop is not installed on this Windows machine, so `docker compose up --build` was not run locally (config reviewed and `openssl`/CLI fix applied in `1ff63be`).
- **Automated Chrome DevTools subagent**: Chrome remote debugging (`DevToolsActivePort`) was disabled on the host Chrome instance; UI was tested manually by the user on the live Vercel URL and via `vite build` + HTTP checks.

## Verified Commands & Results
- `npm --prefix server test`: **2 test files passed, 11/11 tests passed** (`4.58s`, executed after `375a625` backend edits).
- `npm --prefix client run build`: **Succeeded (`3.47s`)** on latest frontend commit `487c76e`.
- Live HTTP/GraphQL smoke test against Render + Vercel + Neon: **All checks passed (`200 OK`, CORS verified, CRUD verified)**.
- `k6` stepped concurrency runs (`10`–`300` VUs): Recorded in [docs/PERFORMANCE_PLAN.md](./PERFORMANCE_PLAN.md).

## Deployment Status
- **GitHub**: `https://github.com/shiv2240/Cactro-Interview-29-11-2026`
- **Neon PostgreSQL (`main`)**: Provisioned, migrated (`2` migrations), seeded (`3` releases)
- **Render API**: `https://cactro-interview-29-11-2026.onrender.com` (`/health`, `/graphql`)
- **Vercel Frontend**: `https://cactro-interview-29-11-2026.vercel.app/`

## Next Recommended Action
Hard-refresh `https://cactro-interview-29-11-2026.vercel.app/`, record the 3–4 minute demo video per [docs/DEMO_SCRIPT.md](./DEMO_SCRIPT.md), and submit `https://forms.gle/ER387znmXfN4MvzdA` before 17:00 IST.
