# Demo Video Script & Submission Checklist (3–4 Minutes)

**Format Rules**:
- Duration: 3–4 minutes (min 2 min, max 5 min).
- Language: English, face visible on camera.
- Submission form: `https://forms.gle/ER387znmXfN4MvzdA` (Deadline: 29 Nov 2026, 17:00 IST).

---

## Pre-Recording Prep (Do 2 Minutes Before Recording)
1. **Wake up Render & Neon** (avoid free-tier cold start during recording):
   ```powershell
   Invoke-RestMethod https://cactro-interview-29-11-2026.onrender.com/health
   ```
2. Open browser tabs:
   - Tab 1: Deployed Vercel URL (`https://cactro-interview-29-11-2026.vercel.app/`)
   - Tab 2: Browser DevTools **Network** tab open (`Fetch/XHR` filter) to show live GraphQL requests
   - Tab 3: GitHub repository (`https://github.com/shiv2240/Cactro-Interview-29-11-2026`) + `docs/PERFORMANCE_PLAN.md`
3. Open a terminal in `d:\Study\Interview Assessments\Cactro(29-11-2026)` ready to run `k6` (optional live run if local `node server/src/index.js` is running).

---

## 3.5-Minute Recording Flow

### 0:00 – 0:30 | Intro & Architecture
- Introduce yourself and **ReleaseCheck** (single-page Release Checklist tool).
- Summarize stack: React + Vite + Tailwind + Apollo Client (Vercel) -> Node.js + Express + Apollo Server + GraphQL (Render) -> Prisma + PostgreSQL 18 (Neon).
- Highlight key invariants: single `releases` table (no `Step` table), 8 canonical steps in backend code (`server/src/domain/checklist.js`), server-derived status (`PLANNED` / `ONGOING` / `DONE`).

### 0:30 – 1:45 | Live Deployed App & GraphQL Calls
- Show the deployed Vercel URL on desktop, then toggle DevTools mobile viewport (`390x844`) briefly to show responsive card layout.
- Click **New release**, create `v2.1.0-demo`, and point out the `CreateRelease` GraphQL mutation in the Network tab (`status: PLANNED`, `0 of 8 completed`).
- Check 1 step -> show `SetReleaseStepCompletion` mutation and status automatically flipping to `Ongoing` (`1/8`).
- Check remaining 7 steps -> status flips to `Done` (`8/8`).
- Edit **Additional remarks / tasks** and click **Save** (`UpdateReleaseAdditionalInfo`), reload the page to prove PostgreSQL persistence, then delete the demo release (`DeleteRelease`).

### 1:45 – 3:15 | Concurrency Bottleneck & k6 Optimization Proof
- Explain the baseline `k6` experiment (`ef131ac`) against Neon Postgres (`0.25 CU`):
  - Sustainable up to **25 VUs** (`84.95 req/s`, `p95 = 423.0 ms`).
  - Breaks at **50 VUs** (`p95 = 1,418.4 ms`, throughput drops to `74.43 req/s`) and saturates at **100 VUs** (`p95 = 6,516.0 ms`, `58.67 req/s`).
- Explain the 3 diagnosed bottlenecks & fixes (`375a625`):
  1. Replaced 2-round-trip `findById` + `update` mutations with single-round-trip atomic `UPDATE ... RETURNING` PostgreSQL JSONB queries.
  2. Tuned Prisma `connection_limit=25` to utilize Neon's PgBouncer pooler.
  3. Added composite sort index `idx_releases_due_created`.
- Run live `k6` command in terminal (`100 VUs` for 10s against local API) or show captured results in `docs/PERFORMANCE_PLAN.md`:
  - **200 VUs sustainable** (`8x` concurrency), **561.31 req/s** (`6.61x` throughput), **`p95 = 200.0 ms` @ 100 VUs** (`32.6x` latency reduction), `0.00%` error rate.

### 3:15 – 3:40 | Wrap-Up
- Show passing Vitest suite (`npm test` -> `11/11` tests passing) and wrap up cleanly.
