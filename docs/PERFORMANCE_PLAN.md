# Performance Testing & Optimization Plan — ReleaseCheck

> **Integrity Rule**: Never fabricate numbers. All metrics in this file must be recorded directly from captured `k6` outputs and observed process/DB diagnostics after execution in Phase 6.

## 1. Objective
1. Establish a repeatable baseline k6 load test to identify the implementation's sustainable concurrency limit and breaking point.
2. Investigate and diagnose the real bottleneck (DB connections, query round-trips, indexing, pooling, serialization, or CPU/event-loop saturation).
3. Implement targeted optimizations and re-run the **exact same** k6 workload to prove measurable improvement.

## 2. Controlled Test Environment (To Be Recorded on Run)
- **Target**: Local / dedicated staging Express + Apollo GraphQL server connected to PostgreSQL (never run uncontrolled stress tests against shared production infrastructure).
- **Load Generator**: Grafana k6 (`GrafanaLabs.k6`, to be installed via `winget install GrafanaLabs.k6`).
- **Git Commit SHA**: *Not run yet*
- **Node / Postgres / Pool Config**: *To be recorded per run*

## 3. Workload & Progressive Concurrency Strategy
- **Workload Mix** (realistic API traffic against seeded releases):
  - Read path (`releases` list query & `release(id)` detail query)
  - Write path (`setReleaseStepCompletion` mutation toggling steps, plus `createRelease` / `deleteRelease` or `updateReleaseAdditionalInfo` mix)
- **Progressive VU Stages**:
  - Stage 1: Ramp/hold `10` VUs (warm baseline)
  - Stage 2: `25` VUs
  - Stage 3: `50` VUs
  - Stage 4: `100` VUs
  - Stage 5: `200` VUs (or higher only if environment stays healthy)
- **Predefined Degradation Thresholds**:
  - **Error rate**: `http_req_failed` < 1% AND GraphQL `errors` < 1%
  - **Latency**: `p95` response time < 500 ms (degradation threshold) / < 1000 ms (hard breaking point)
  - **Dropped iterations**: `0` (or < 1% of scheduled iterations)

## 4. Candidate Bottlenecks to Investigate (Post-Baseline)
1. **Two-step read-then-write in mutations**: e.g., `findUnique` + `update` doubling DB round-trips per step toggle.
2. **Prisma connection pool configuration**: Default `connection_limit` vs Postgres pool capacity under 50–200 VUs.
3. **Database indexing & projection**: Missing index on `created_at` / `due_date` for `ORDER BY`, or returning unnecessary large text fields on list queries.
4. **HTTP / Middleware overhead**: Response compression (`gzip`), JSON body size, keep-alive timeouts.

## 5. Baseline Test Results
*Not executed yet — scheduled for Phase 6.*

- **Command**: *Pending*
- **Throughput (RPS)**: *Pending*
- **p50 / p95 / p99 Latency**: *Pending*
- **Error Rate / Failed Requests / Dropped Iterations**: *Pending*
- **Server CPU/Memory & DB Connections**: *Pending*
- **Observed Breaking Point & Root Cause**: *Pending*

## 6. Optimization Experiments
*Pending baseline diagnosis in Phase 6.*

## 7. Baseline vs. Optimized Comparison

| Metric | Baseline | Optimized |
|---|---|---|
| Sustainable concurrency (VUs) | Not run yet | Not run yet |
| Throughput (req/s) | Not run yet | Not run yet |
| p50 latency | Not run yet | Not run yet |
| p95 latency | Not run yet | Not run yet |
| p99 latency | Not run yet | Not run yet |
| Error rate | Not run yet | Not run yet |
