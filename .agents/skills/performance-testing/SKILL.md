---
name: performance-testing
description: >-
  Execute repeatable k6 concurrency load tests against a controlled API
  environment, capture latency percentiles (p50, p95, p99), throughput, error
  rate, and server/DB metrics, diagnose bottlenecks, and document baseline vs
  optimized results in docs/PERFORMANCE_PLAN.md.
---

# Performance Testing

## Trigger
Use during Phase 6 (Baseline testing, bottleneck investigation, and final post-optimization verification).

## Required Inputs
- Target controlled API URL (never shared uncontrolled production)
- k6 script in `tests/perf/`
- Predefined degradation thresholds in `docs/PERFORMANCE_PLAN.md`

## Workflow
1. Verify `k6` is installed (`k6 version`) and seed deterministic test data.
2. Record exact Git commit SHA, environment specs, DB pool settings, and k6 command before running.
3. Run progressive VU stages (e.g., 10, 25, 50, 100, 200 VUs) to locate the baseline breaking point against defined thresholds.
4. Measure RPS, p50/p95/p99 latency, failed requests, dropped iterations, Node CPU/memory, and Postgres connections.
5. Investigate actual bottlenecks (query count, N+1, Prisma pool, DB indexing, payload size, middleware) before editing code.
6. Apply targeted optimization, run the **exact same** k6 scenario, and update `docs/PERFORMANCE_PLAN.md` with the baseline-vs-optimized table.

## Expected Outputs
- Reproducible k6 scripts and raw run summaries.
- Verified baseline-vs-optimized comparison in `docs/PERFORMANCE_PLAN.md` and `README.md`.

## Verification Criteria
- Zero fabricated numbers; every reported metric comes directly from captured k6 stdout/JSON summary and observed process stats.
