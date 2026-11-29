# Product Requirements Document (PRD) — ReleaseCheck

## 1. Product Overview
**ReleaseCheck** is a single-page web application that enables software engineering teams to track software releases against a standardized, predefined 8-step release checklist. Each release automatically reflects its lifecycle status (`PLANNED`, `ONGOING`, `DONE`) based solely on checklist completion.

## 2. Target User
Software developers, release engineers, and engineering leads coordinating software releases who need a simple, zero-setup, reliable checklist tracker without complex multi-tenant workflows or custom template builders.

## 3. Functional Requirements

### 3.1 Release Data Model
Every Release consists of:
- `id`: Unique UUID identifier (server-generated).
- `name`: Required string (1–255 characters, trimmed).
- `dueDate`: Required ISO-8601 datetime (`DateTime`).
- `status`: Derived enum (`PLANNED` | `ONGOING` | `DONE`) — read-only, never user-supplied.
- `additionalInfo`: Optional free-form text (remarks / notes / tasks).
- `completedSteps`: Array of completed canonical step IDs (default `[]`).
- `createdAt`: Server-generated creation timestamp.
- `updatedAt`: Server-updated modification timestamp.

### 3.2 Canonical Checklist Model
Every release shares the exact same 8 predefined steps maintained in backend source code (no `Step` database table):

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

### 3.3 Automatic Status Calculation
Status is strictly computed on the server from `completedSteps` against the canonical 8-step list:
- `completedSteps.length === 0` -> `PLANNED`
- `0 < completedSteps.length < 8` -> `ONGOING`
- `completedSteps.length === 8` -> `DONE`

### 3.4 Mandatory User Workflows
1. **View all releases**: Display release name, formatted due date/time, calculated status badge, checklist progress (`X / 8`), View action, and Delete action.
2. **Create a release**: Submit required `name`, required `dueDate`, and optional `additionalInfo`; validate inputs before saving.
3. **View release checklist**: Open release detail view showing release metadata, calculated status, progress bar/count, and all 8 checklist steps.
4. **Check / uncheck steps**: Toggle individual steps; backend persists change, recalculates status, and returns updated release.
5. **Update additional information**: Edit `additionalInfo` textarea and save changes.
6. **Delete a release**: Delete a release from either the list view or detail view (with confirmation).
7. **Cross-device responsiveness**: Usable across desktop, tablet, and mobile viewports without horizontal overflow.

## 4. Business Rules & Invariants
- Unknown or invalid `stepId` values must be rejected (`BAD_USER_INPUT`).
- Duplicate step IDs in `completedSteps` must be deduplicated/normalized against canonical step IDs.
- Requests targeting a missing release ID must return a clear `NOT_FOUND` error.
- Clients cannot pass `status` in any create or update mutation.

## 5. Acceptance Criteria
- [ ] All 7 mandatory workflows operate end-to-end against PostgreSQL via GraphQL.
- [ ] Automated backend tests verify `PLANNED`, `ONGOING`, `DONE` transitions, step persistence, invalid step rejection, create/get, and delete.
- [ ] Application builds cleanly for production and runs locally via Docker Compose (config verified).
- [ ] Application is deployed (Frontend + API + Hosted Postgres) and smoke-tested.
- [ ] k6 load tests capture baseline breaking point and verified post-optimization improvement.

## 6. Non-Functional Requirements
- **Reliability**: Persistent SQL storage in PostgreSQL with Prisma migrations.
- **Usability**: Clean, responsive UI closely matching `releasecheck.png`.
- **Observability**: Health check endpoint (`/health`) and structured server error handling.
- **Performance**: Repeatable k6 concurrency benchmark measuring RPS, p50/p95/p99, error rate, and dropped iterations.

## 7. Out of Scope
- User authentication, login, roles, or multi-tenancy.
- Custom checklist creation, editing, reordering, or deletion.
- Separate `Step` database table.
- Manual status override.
- LLM/AI features inside the product itself.
