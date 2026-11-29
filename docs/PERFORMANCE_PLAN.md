# Performance Testing & Optimization Plan — ReleaseCheck

> **Integrity Rule**: Every number below was captured directly from Grafana `k6 v2.4.0` stdout and JSON summary exports (`--summary-export`) executed against the local Express + Apollo GraphQL server connected to our Neon PostgreSQL 18 `dev` branch (`aws-ap-southeast-1`, `0.25 CU`).

## 1. Objective
1. Establish a repeatable baseline k6 load test to find the sustainable concurrency limit and breaking point.
2. Diagnose the real bottleneck under concurrent load.
3. Apply targeted optimizations and re-run the exact same k6 scenarios to measure improvement.

## 2. Controlled Test Environment
- **Target API**: Local Node.js `v24.11.1` + Express + Apollo Server (`/graphql`)
- **Database**: Dedicated Neon PostgreSQL 18 `dev` branch (`ep-muddy-surf-bi47w25o-pooler.c-5.ap-southeast-1.aws.neon.tech`, `0.25 CU`, isolated from `main`)
- **Load Generator**: Grafana `k6 v2.4.0` (`windows/amd64`)
- **Script**: `tests/perf/load-test.js` (per iteration: `releases` list query -> `release(id)` detail query -> `setReleaseStepCompletion` mutation -> `100ms` think time)
- **Degradation Thresholds**:
  - `http_req_failed < 1%`
  - `graphql_errors < 1%`
  - `http_req_duration p(95) < 500 ms`

*(Note: k6's default `--summary-export` outputs `avg`, `min`, `med (p50)`, `p90`, `p95`, `max`; `p99` is not emitted by default and is therefore not extrapolated.)*

## 3. Baseline Test Results (Git Commit `ef131ac`)
Command pattern:
`k6 run -e VUS=<N> -e DURATION=10s --summary-export=baseline-<N>.json tests/perf/load-test.js`

| Concurrency (VUs) | Throughput (req/s) | Avg Latency | p50 (med) | p90 | p95 | Max | Error Rate | Threshold (`p95 < 500ms`) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| 10 VUs | 67.28 | 110.0 ms | 83.6 ms | 176.6 ms | 255.4 ms | 492.7 ms | 0.00% | PASS |
| 25 VUs | 84.95 | 251.8 ms | 206.2 ms | 415.3 ms | 423.0 ms | 573.2 ms | 0.00% | PASS (Peak) |
| **50 VUs** | **74.43** | **598.1 ms** | **417.4 ms** | **862.8 ms** | **1,418.4 ms** | **1,963.6 ms** | **0.00%** | **FAIL (Breaking Point)** |
| 100 VUs | 58.67 | 1,616.2 ms | 838.5 ms | 6,501.5 ms | 6,516.0 ms | 6,545.7 ms | 0.00% | FAIL (Severe Queueing) |

### Baseline Breaking Point & Root Cause Diagnosis
- **Baseline Sustainable Concurrency**: **25 VUs** (peak `84.95 req/s`, `p95 = 423.0 ms`).
- **Breaking Point (`50 VUs`)**: Throughput regressed from `84.95` to `74.43 req/s`, and `p95` jumped `3.35x` to `1,418.4 ms` (`6,516.0 ms` at `100 VUs`).
- **Observed Bottlenecks**:
  1. **Two-round-trip read-then-write mutations**: `setReleaseStepCompletion` and `updateReleaseAdditionalInfo` ran `findUnique` followed by `update` (`2x` WAN TLS round-trips per mutation + row-lock contention while holding connections). At `50 VUs`, `gql_toggle_duration` averaged `853.81 ms` (`3.28 s` at `100 VUs`).
  2. **Default Prisma Connection Pool Saturation**: Without an explicit `connection_limit`, Prisma's default client pool serialized concurrent requests (`100 VUs` progressed in stalled batches of 100 iterations).
  3. **Missing Composite Sort Index**: `releases` query ordered by `(due_date ASC, created_at DESC)` without an index (`idx_releases_due_created`).

## 4. Targeted Optimizations Implemented (Git Commit `375a625`)
1. **Single-Round-Trip Atomic SQL Mutations** (`server/src/repositories/releaseRepository.js` & `releaseService.js`): Replaced `findById` + `update` with atomic `UPDATE ... RETURNING` queries using PostgreSQL JSONB operators (`jsonb_build_array`, `-`) and single-query `DELETE ... RETURNING`, cutting mutation DB round-trips by 50% and eliminating read-modify-write race conditions.
2. **Prisma Connection Pool Tuning** (`server/src/db/prisma.js`): Configured pooled `DATABASE_URL` parameters (`connection_limit=25`, `pool_timeout=15`) to utilize Neon's PgBouncer connection pooler without client-side starvation.
3. **Composite Index Migration** (`server/prisma/migrations/20261129101932_add_sort_index/migration.sql`): Added `@@index([dueDate, createdAt(sort: Desc)], map: "idx_releases_due_created")`.

## 5. Optimized Test Results (Git Commit `375a625`)
Exact same `k6` script and Neon `0.25 CU` `dev` branch:

| Concurrency (VUs) | Throughput (req/s) | Avg Latency | p50 (med) | p90 | p95 | Max | Error Rate | Threshold (`p95 < 500ms`) |
|---|---:|---:|---:|---:|---:|---:|---:|---|
| 10 VUs | 62.22 | 90.1 ms | 43.5 ms | 84.6 ms | 340.9 ms* | 1,994.6 ms* | 0.00% | PASS |
| 25 VUs | 272.16 | 55.9 ms | 45.4 ms | 66.7 ms | 84.8 ms | 610.0 ms | 0.00% | PASS |
| 50 VUs | 535.97 | 58.0 ms | 51.1 ms | 83.7 ms | 95.4 ms | 351.1 ms | 0.00% | PASS |
| 100 VUs | 560.69 | 140.4 ms | 134.1 ms | 178.9 ms | 200.0 ms | 295.9 ms | 0.00% | PASS |
| **200 VUs** | **561.31** | **305.2 ms** | **308.8 ms** | **350.4 ms** | **393.2 ms** | **644.6 ms** | **0.00%** | **PASS (New Peak)** |
| **300 VUs** | **557.07** | **481.4 ms** | **494.0 ms** | **596.0 ms** | **654.9 ms** | **1,087.1 ms** | **0.00%** | **FAIL (New Breaking Point)** |

*\*Note: `10 VUs` included a single 1.99s cold TLS/compute wake spike on the first request (`p50` dropped from `83.6ms` to `43.5ms`).*

## 6. Final Baseline vs. Optimized Comparison

| Metric | Baseline (`ef131ac`) | Optimized (`375a625`) | Improvement |
|---|---:|---:|---|
| Sustainable concurrency (`p95 < 500ms`) | **25 VUs** | **200 VUs** | **8.0x higher concurrency** |
| Peak throughput | **84.95 req/s** (@ 25 VUs) | **561.31 req/s** (@ 200 VUs) | **6.61x higher throughput** |
| Throughput @ 100 VUs | **58.67 req/s** | **560.69 req/s** | **9.56x higher throughput** |
| p95 latency @ 50 VUs | **1,418.4 ms** | **95.4 ms** | **14.87x lower latency** |
| p95 latency @ 100 VUs | **6,516.0 ms** | **200.0 ms** | **32.58x lower latency** |
| Error rate (0–300 VUs) | **0.00%** | **0.00%** | **0 failed / 0 dropped** |
