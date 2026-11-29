# ReleaseCheck — Release Checklist Tool

> **Current Status**: Phase 1 (Inspect and Plan) complete. Documentation and Antigravity configuration are in place; application code implementation begins in Phase 2 upon approval.

## Project Overview
**ReleaseCheck** is a single-page web application for managing software releases through a standardized 8-step release checklist. Release status (`PLANNED`, `ONGOING`, `DONE`) is calculated automatically on the backend from completed checklist steps—never set manually by users or clients.

## Features (Planned — Phases 2–3)
- View all releases with name, due date/time, derived status badge, and checklist progress (`X / 8`).
- Create a release with required name, required due date/time, and optional additional information.
- View a release's 8-step predefined checklist and toggle steps on/off with live PostgreSQL persistence and automatic status updates.
- Edit and save additional remarks/information for any release.
- Delete releases from the listing or detail view.
- Responsive layout across desktop, tablet, and mobile viewports.

## Technology Stack
- **Frontend**: React, Vite, JavaScript, Tailwind CSS, Apollo Client
- **Backend**: Node.js, Express, Apollo Server, GraphQL
- **Database**: PostgreSQL, Prisma ORM, Prisma Migrations
- **Testing**: Vitest (unit & API integration), Grafana k6 (load testing)
- **Infrastructure**: Docker, Docker Compose
- **Deployment Target**: Vercel (Frontend), Render (API), Neon (PostgreSQL)

## Architecture & Documentation
All technical decisions, contracts, and plans are tracked in `docs/`:
- [AGENTS.md](./AGENTS.md) — AI engineering rules & invariants
- [docs/PRD.md](./docs/PRD.md) — Product requirements & business rules
- [docs/ARCHITECTURE.md](./docs/ARCHITECTURE.md) — System architecture, Prisma model, & GraphQL contract
- [docs/DESIGN.md](./docs/DESIGN.md) — UI/UX & responsive design specification
- [docs/IMPLEMENTATION_PLAN.md](./docs/IMPLEMENTATION_PLAN.md) — Phased implementation roadmap
- [docs/PROGRESS.md](./docs/PROGRESS.md) — Live engineering progress log
- [docs/DECISIONS.md](./docs/DECISIONS.md) — Architecture Decision Records
- [docs/PERFORMANCE_PLAN.md](./docs/PERFORMANCE_PLAN.md) — k6 load testing & optimization plan

## Current Workspace Structure
```text
.
├── AGENTS.md
├── README.md
├── .agents/
│   └── skills/
│       ├── documentation-sync/SKILL.md
│       ├── implement-phase/SKILL.md
│       ├── performance-testing/SKILL.md
│       ├── project-orientation/SKILL.md
│       └── test-and-verify/SKILL.md
└── docs/
    ├── ARCHITECTURE.md
    ├── DECISIONS.md
    ├── DESIGN.md
    ├── IMPLEMENTATION_PLAN.md
    ├── PERFORMANCE_PLAN.md
    ├── PRD.md
    └── PROGRESS.md
```
*(Application directories `client/`, `server/`, `tests/`, Docker files, and `.env.example` will be added starting in Phase 2.)*

## Prerequisites, Setup, Docker, GraphQL, Testing, Deployment & Performance
*Sections for local setup, Docker commands, GraphQL query/mutation examples, test commands, verified deployment URLs, performance comparison table, and demo video link will be populated as Phases 2–7 are implemented and verified.*
