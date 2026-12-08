# Claude Code — backend

You own the backend. The dashboard already lives in the root Next.js app. Do not move or edit `app/`, `components/`, or `lib/` except to read `lib/contract.ts`.

Read `docs/PRD.md`, `docs/architecture.md`, and `docs/CLAUDE.md` before changing anything. npm workspaces only. Never pnpm or yarn.

## Do not touch

- `app/**`
- `components/**`
- `lib/**` (read `lib/contract.ts`; do not rewrite it)
- The 3D landing page

If a dashboard type is missing, add the field in `packages/shared` and leave a note in `docs/assignments/contract-gaps.md`. Cursor will update `lib/contract.ts`.

## Build this

Scaffold beside the existing app. Do not relocate the Next.js app into `apps/web`.

```
apps/ingress/          Hono webhook receiver
apps/worker/           scan runner
packages/db/           Drizzle schema + migrations
packages/github/       Octokit helpers
packages/rules/        rule engine, one file per rule, fixtures
packages/shared/       internal types
```

Root `package.json` is currently a single Next.js app. Add npm workspaces without removing the existing `dev`, `build`, `start`, and `lint` scripts the dashboard uses. Put workspace scripts next to them (`dev:ingress`, `dev:worker`, `db:migrate`).

### Order

1. **Ingress and queue.** Verify `X-Hub-Signature-256`, dedupe on `X-GitHub-Delivery`, insert a job, return 202. No scanning inside the request. Ack path must stay under 2 seconds.
2. **Worker pipeline.** Installation token (never stored), shallow clone into a temp dir, detect app type, run rules, write findings, delete the clone in `finally`. Retries with backoff, max 3.
3. **Check runs.** Pass / neutral / fail from the repo fail threshold. Annotations batched at 50.
4. **Dashboard API.** HTTP handlers that match `lib/contract.ts`. Every query filters to installations the signed-in user can access. Auth.js with the GitHub provider. The UI calls `lib/api.ts` today and reads mocks; implement the routes that file's comments name so Cursor can switch the client over.
5. **Fix PRs.** Deterministic fixes only, on branches `store-guard/fix-*`, never a push to the default branch. Mark Verified when the repo's own CI passes. Keep that branch prefix until `docs/research/open-questions.md` says otherwise.

### Rules

- One file per rule: `packages/rules/src/rules/<platform>/<RULE-ID>.ts`.
- `detect` and `fix` are pure: no network, no `Date.now()`, no randomness.
- Fixtures at `fixtures/<RULE-ID>/positive/` and `negative/`, with a test for both.
- Default new rules to `warning`.
- Guideline name, URL, and check date come from `docs/research/guidelines.md` once Anti Gravity publishes it. Until that file exists, add a `TODO(guideline)` comment and do not ship a rule as a blocker.

### Data

Schema changes only through Drizzle migrations in `packages/db`. Shape matches architecture.md §4:

`installations`, `repos`, `scans`, `findings`, `fix_prs`, `rule_settings`, `jobs`, `webhook_deliveries`.

Score the API returns must match the UI: `max(0, 100 - blockers * 20 - warnings * 5)`.

### Security

- Secrets only in env vars: GitHub App private key, webhook secret, `DATABASE_URL`, `AUTH_SECRET`.
- Never log tokens, private keys, or file contents beyond the snippet stored on a finding.
- Least privilege: contents (read and write for fix branches), checks (write), pull requests (write), metadata (read).

### Done check

`npm run lint && npm run typecheck && npm test` for the workspaces you add. Update `docs/architecture.md` if behavior or schema changes.

## Out of scope

Dashboard screens, shadcn components, landing page, and visual design.
