# architecture.md — Store Guard

## 1. Overview

```
            GitHub (push / pull_request / installation webhooks)
                              │  HTTPS, must ack < 10 s
                              ▼
┌───────────────────────────────────────────────┐
│ apps/ingress  — webhook receiver (always on)  │  verify HMAC → write job row → 202
└───────────────────────┬───────────────────────┘
                        │ INSERT INTO jobs
                        ▼
                ┌───────────────┐
                │   Postgres    │  installations, repos, scans, findings, fix_prs, jobs
                └───────┬───────┘
                        │ SELECT … FOR UPDATE SKIP LOCKED
                        ▼
┌───────────────────────────────────────────────┐
│ apps/worker — scan runner (Node)              │
│  1. get installation token (Octokit)          │
│  2. shallow clone → /tmp/scan-<id>            │
│  3. detect app type                           │
│  4. run rule engine (packages/rules)          │
│  5. write findings, create/update check run   │
│  6. create fix branch + PR (if enabled)       │
│  7. delete clone                              │
└───────────────────────┬───────────────────────┘
                        │ GitHub REST API
                        ▼
                 Check runs · PRs · comments
                        ▲
┌───────────────────────┴───────────────────────┐
│ apps/api — Hono dashboard API + Auth.js        │  GitHub OAuth, reads Postgres, enqueues jobs
└───────────────────────┬───────────────────────┘
                        │ /api/* (Next rewrite)
┌───────────────────────┴───────────────────────┐
│ Next.js dashboard (repo root: app/, lib/)      │  shadcn/ui, calls lib/api.ts
└───────────────────────────────────────────────┘
```

The ingress is tiny and must never sleep. The worker can be slower, and if it's asleep, jobs simply wait in the table.

## 2. Tech stack

| Layer | Choice | Why |
|---|---|---|
| Language | TypeScript (Node 22 LTS) | One language for app, worker, rules |
| Package manager | **npm** workspaces (not pnpm) | Your preference |
| Webhook/API | Hono | Runs on Node *and* Cloudflare Workers, tiny |
| GitHub | `@octokit/app`, `@octokit/webhooks` | Official, handles JWT + installation tokens |
| DB | Postgres + Drizzle ORM | Typed schema, SQL migrations |
| Queue | Postgres `jobs` table (`FOR UPDATE SKIP LOCKED`) or `pg-boss` | No Redis needed, fewer services |
| Parsing | `plist`, `fast-xml-parser`, `yaml`, `@babel/parser` / tree-sitter (later) | Read plists, manifests, pubspec, source |
| Dashboard | Next.js (App Router) + shadcn/ui + Tailwind v4 + TanStack Table + Recharts | Matches design.md |
| Auth | Auth.js (GitHub provider) | Login with the same GitHub account |
| Tests | Vitest + fixture repos | Each rule tested on real-world sample files |

## 3. Monorepo layout

```
gatepass/
  package.json            # Next.js dashboard + npm workspaces (apps/*, packages/*)
  app/ components/ lib/   # Next.js dashboard (shadcn/ui), stays at the root
  apps/
    ingress/              # Hono webhook receiver
    worker/               # job loop + scan pipeline
    api/                  # Hono dashboard API + Auth.js (serves lib/contract.ts shapes)
  packages/
    rules/                # rule engine + src/rules/<platform>/<RULE-ID>.ts + fixtures/
    db/                   # drizzle schema, migrations, job queue
    github/               # octokit helpers (tokens, checks, CI, fix PRs)
    shared/               # contract re-export, job payloads, score, logger
  docker-compose.yml      # local Postgres (port 5433)
  docs/                   # PRD.md, architecture.md, design.md
```

The dashboard was not moved into `apps/web`. Backend workspaces run TypeScript directly on Node 22.18+ (type stripping), so there is no build step; each has its own `tsconfig.json`, and the root `tsconfig.json` excludes `apps/` and `packages/`.

## 4. Data model

```sql
installations (id bigint pk, account_login text, account_type text, created_at, suspended_at,
              notification_email text default '', pr_comments bool default false)
repos        (id bigint pk, installation_id bigint, full_name text, default_branch text,
              platforms text[], enabled bool default true, fail_threshold text default 'blocker')
scans        (id uuid pk, repo_id bigint, sha text, ref text, trigger text,
              status text,            -- queued | running | done | failed
              score int, started_at, finished_at, check_run_id bigint,
              log jsonb default '[]',  -- progress lines for scan detail, never file contents
              unique(repo_id, sha, trigger))
findings     (id uuid pk, scan_id uuid, rule_id text, rule_version int, severity text,
              file text, line int, snippet text, message text, fingerprint text,
              status text default 'open')   -- open | fixed | dismissed
fix_prs      (id uuid pk, repo_id bigint, rule_id text, title text, pr_number int, branch text,
              state text, ci_status text, created_at, unique(repo_id, branch))
rule_settings(repo_id bigint, rule_id text, enabled bool, severity_override text, pk(repo_id, rule_id))
jobs         (id bigserial pk, kind text, payload jsonb, run_after timestamptz default now(),
              attempts int default 0, locked_at timestamptz, last_error text)
webhook_deliveries (delivery_id text pk, received_at)   -- dedupe re-deliveries
```

`fingerprint` = hash(rule_id + file + normalized snippet) so the same issue across commits is tracked as one finding. A dismissed fingerprint stays dismissed in later scans of the same repo.

Job kinds (`jobs.kind`, payloads in `packages/shared/src/jobs.ts`): `scan`, `rescan`, `sync_installation`, `fix_pr`, `ci_status`, `pr_state`. A job claim counts as an attempt; failures back off 30 s, then 2 min; after 3 attempts the row stays with `last_error` for inspection. A lock older than 15 min is treated as a dead worker and reclaimed.

Repo score shown in the dashboard is the latest finished scan's score (0 before the first scan).

## 5. Scan pipeline

1. **Ingress** receives a webhook → verifies `X-Hub-Signature-256` → inserts `webhook_deliveries` (skip if seen) → inserts jobs → returns `202`. Delivery row and jobs are written in one transaction. Events: `push` to the default branch and `pull_request` opened/synchronize/reopened → `scan`; `installation` / `installation_repositories` → `sync_installation` (new repos get a first scan of the default branch); `pull_request` closed, `check_suite` / `workflow_run` completed on `store-guard/fix-*` → `pr_state` / `ci_status`.
2. **Worker** claims a job (`SKIP LOCKED`), creates the check run as `in_progress`.
3. Gets an installation token; shallow clones (`--depth 1 --filter=blob:limit=2m`) into a temp dir.
4. **Detect:** `pubspec.yaml` → Flutter; `expo` dependency → Expo; `react-native` dependency or `package.json` + `ios/`+`android/` → React Native; `*.xcodeproj` or `Info.plist` → iOS; `build.gradle(.kts)` or `AndroidManifest.xml` → Android. The clone is read into memory (text files ≤ 512 KB, no `node_modules`/`Pods`/`build`) and deleted before rules run.
5. **Rules:** each rule exports `{ id, version, platforms, severity, detect(ctx), fix?(ctx) }`. `ctx` gives parsed plists, manifests, Gradle values, a file index and a grep helper. Rules are pure; no network.
6. Score = 100 − weighted findings (blocker 20, warning 5, info 0), floor 0.
7. Writes findings, completes the check run with a markdown summary + annotations (max 50 per request; batch).
8. **Fixes:** on demand from the dashboard (`POST /api/findings/:id/fix-pr` → `fix_pr` job), not on every scan. The worker clones the default branch head, runs the rule's pure `fix`, commits to `store-guard/fix-<rule>-<shortsha>` via the Git Data API and opens the PR. Any branch name outside that prefix, or equal to the default branch, is refused before a write. One open fix PR per repo + rule. On `check_suite`/`workflow_run` completed for that branch, the worker reads every check run on the branch head (ignoring our own) and sets `fix_prs.ci_status`: **verified** when all finished green, **failed** on any failure, else pending.
   **Re-scan** (`POST /api/repos/:id/rescan`) scans the default branch head again even if that commit was scanned, replacing its findings and creating a new check run.
9. Delete the clone. Job retries with backoff (max 3).

## 6. Security
- GitHub App private key, webhook secret, `DATABASE_URL`, `AUTH_SECRET` only in env vars.
- Installation tokens are short-lived; never stored.
- Clones live only in the job's temp dir; deleted in `finally`.
- Dashboard queries always filter by installations the signed-in user can access (check via GitHub API on login, cache in session). `apps/api` reads `GET /user/installations` once at sign-in and stores the ids in the encrypted Auth.js JWT; the user's GitHub token is not kept. A user who installs the App on a new account must sign in again to see it. Out-of-scope ids return 404.
- The installation token reaches `git` only through env-var git config (`GIT_CONFIG_*`), never argv or remote URLs, and is scrubbed from error messages.
- Rate limits: respect `x-ratelimit-remaining`; back off and requeue.

## 7. Environments
- **Local:** `docker compose up` (Postgres) + `npm run dev` in each app; `smee.io` to forward webhooks to localhost.
- **Staging:** a second GitHub App ("Store Guard Dev") pointed at staging URLs.
- **Prod:** see §8.

## 8. Hosting (free tiers, no Supabase) — recommended layout

| Part | Recommended (free) | Backup option |
|---|---|---|
| Webhook ingress | **Cloudflare Workers** (Hono) — never sleeps | Same Hono app inside the worker VM |
| Worker (scans) | **Oracle Cloud Always Free** Arm VM (Docker) | Render free web service (sleeps; jobs wait) |
| Postgres | **Neon** free | Postgres container on the Oracle VM |
| Dashboard | **Cloudflare Pages / Workers** (Next.js via OpenNext) | Vercel Hobby (non-commercial only) |
| Email | Resend free tier | — |

Notes:
- With Neon, the worker should poll with backoff (e.g. every 10–30 s when idle) or wake on a signal, so the database can scale to zero and stay inside the free compute hours.
- If the Worker on Cloudflare uses Neon, use Neon's serverless HTTP driver.

## 9. Testing
- Each rule has fixture folders: `fixtures/<rule>/positive/*` and `negative/*`.
- Golden tests on 5–10 real open-source Flutter / RN / native apps.
- Contract tests for webhook signature verification + dedupe.

## 10. Configuration

| Env var | Used by |
|---|---|
| `DATABASE_URL` | ingress, worker, api, `npm run db:migrate` |
| `GITHUB_WEBHOOK_SECRET` | ingress |
| `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` (PEM; `\n` escapes allowed) | worker |
| `GITHUB_CLIENT_ID`, `GITHUB_CLIENT_SECRET` (the App's OAuth client), `AUTH_SECRET`, `AUTH_URL` | api |
| `INGRESS_PORT` (8787), `WORKER_PORT` (8788), `API_PORT` (8790) | optional |

Dev scripts read a root `.env` if present: `npm run dev:ingress`, `npm run dev:worker`, `npm run dev:api`, `npm run db:migrate`, `npm run db:generate`.

The GitHub App's callback URL is `<dashboard origin>/api/auth/callback/github`. Webhook events to subscribe: push, pull_request, installation, installation_repositories, check_suite, workflow_run.

## 11. Observability
- Structured JSON logs (pino) with `scan_id`, `repo`, `delivery_id`.
- `/healthz` on ingress and worker.
- Sentry free tier for errors (optional).
