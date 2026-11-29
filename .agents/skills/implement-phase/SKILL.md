---
name: implement-phase
description: >-
  Execute a single approved milestone from docs/IMPLEMENTATION_PLAN.md in small,
  reviewable changes while preserving existing code and strictly following
  PRD and ARCHITECTURE contracts. Use when implementing backend, frontend,
  Docker, or optimization phases.
---

# Implement Phase

## Trigger
Use only after the user approves moving into a specific phase or milestone from `docs/IMPLEMENTATION_PLAN.md`.

## Required Inputs
- Approved phase number/name from `docs/IMPLEMENTATION_PLAN.md`
- Relevant contract sections in `docs/ARCHITECTURE.md`, `docs/PRD.md`, or `docs/DESIGN.md`

## Workflow
1. Confirm scope: implement **only** the approved phase's deliverables; avoid unrelated refactoring or P2 polish unless P0/P1 are complete.
2. Inspect existing target files before modifying them.
3. Implement changes in small, cohesive modules respecting layer boundaries (GraphQL schema -> thin resolvers -> domain/service logic -> Prisma/DB).
4. Ensure no prohibited features (manual status, step DB table, auth, custom checklists) or extra dependencies are introduced.
5. Hand off immediately to `test-and-verify` and `documentation-sync`.

## Expected Outputs
- Working code changes scoped strictly to the approved phase.
- Updated `.env.example` if new environment variables were introduced.

## Verification Criteria
- All phase deliverables exist on disk and pass the phase's verification commands.
