---
name: documentation-sync
description: >-
  Synchronize docs/PROGRESS.md, docs/DECISIONS.md, docs/ARCHITECTURE.md, and
  README.md with actual verified implementation state after every milestone.
  Use at the end of any completed phase or architectural change.
---

# Documentation Sync

## Trigger
Use immediately after completing and verifying any milestone, architecture decision, deployment, or performance test run.

## Required Inputs
- Observed test results, changed file paths, commands executed, and any new decisions or deployment URLs.

## Workflow
1. Update `docs/PROGRESS.md`: move verified items to Completed, update Current Phase, record files changed, commands executed, observed test results, blockers, and Next Recommended Action.
2. Update `docs/DECISIONS.md`: append an ADR (Context, Decision, Alternatives, Consequences, Evidence) for any material technical choice.
3. Update `docs/ARCHITECTURE.md` if schema, GraphQL contract, env vars, or hosting details changed, marking items as Verified once tested.
4. Update `README.md` so setup commands, endpoints, GraphQL examples, test instructions, deployment URLs, and performance tables match actual code.

## Expected Outputs
- Consistent, honest documentation reflecting only verified workspace facts.

## Verification Criteria
- No planned or unverified work is marked complete; all file links, commands, and symbols in docs exist on disk.
