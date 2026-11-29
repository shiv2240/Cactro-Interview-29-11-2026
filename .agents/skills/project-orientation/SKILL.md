---
name: project-orientation
description: >-
  Orient the agent in the ReleaseCheck repository by inspecting files, reading
  required docs (PRD, ARCHITECTURE, IMPLEMENTATION_PLAN, PROGRESS), and
  determining the exact next approved milestone. Use at the start of a session
  or before beginning a new phase.
---

# Project Orientation

## Trigger
Use at the start of any work session, after context compaction, or before starting a new implementation phase.

## Required Inputs
- Root `AGENTS.md` and `README.md`
- `docs/PRD.md`, `docs/ARCHITECTURE.md`, `docs/IMPLEMENTATION_PLAN.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`

## Workflow
1. List the workspace files to verify what actually exists on disk.
2. Read `docs/PROGRESS.md` and `docs/IMPLEMENTATION_PLAN.md` to identify completed phases, active blockers, and the next uncompleted milestone.
3. Read `docs/ARCHITECTURE.md` and `docs/PRD.md` (or `docs/DESIGN.md` for UI work) for the target phase's exact contracts.
4. Check runtime/tool status if relevant (`node -v`, `npm test`, git status).
5. Summarize current verified state and propose only the next milestone before editing code.

## Expected Outputs
- Verified list of existing files and current phase.
- Clear identification of the next task and any blockers or prerequisites.

## Verification Criteria
- Every cited file path, symbol, and phase status matches direct observations from disk and tool output.
