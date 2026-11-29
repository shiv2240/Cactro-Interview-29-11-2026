---
name: test-and-verify
description: >-
  Run automated Vitest unit and GraphQL API integration tests, verify Prisma
  migrations and database persistence, check production frontend build, and
  report observed pass/fail outputs without extrapolation.
---

# Test and Verify

## Trigger
Use after implementing backend logic, API endpoints, frontend views, Docker setup, or performance optimizations, and before marking any milestone complete.

## Required Inputs
- Target scope (`server`, `client`, `docker`, or `all`)
- Running database connection (`DATABASE_URL`) for integration/persistence checks

## Workflow
1. For backend changes: run Prisma validation/migration status and execute `npm test` (Vitest unit + API integration suite).
2. Verify all 7 mandatory business scenarios pass: planned (0 steps), ongoing (partial), done (all 8 steps), step toggle persistence, invalid step ID rejection, create/retrieve release, delete release.
3. For frontend changes: run `npm run build` (and unit tests if present) to confirm zero build/bundle errors.
4. For Docker changes: run `docker compose up --build` (when Docker is available) and probe `/health` and `/graphql`.
5. Report exact commands run, exit codes, and observed counts; never extrapolate skipped or unrun checks.

## Expected Outputs
- Observed command outputs and pass/fail summary suitable for `docs/PROGRESS.md`.

## Verification Criteria
- Every claimed test or build check ran **after** the final edit and exited with code `0`.
