# CLAUDE.md — Store Guard

GitHub App that scans mobile repos (Flutter, React Native, Expo, native iOS/Android) for App Store / Google Play rejection risks, posts check runs, and opens fix PRs. Read `docs/PRD.md` (what), `docs/architecture.md` (how), `docs/design.md` (UI) before changing anything.

## Commands
```bash
npm install                      # npm workspaces — never use pnpm or yarn
npm run dev -w apps/ingress      # webhook receiver (Hono)
npm run dev -w apps/worker       # scan worker
npm run dev -w apps/web          # Next.js dashboard
npm run db:migrate -w packages/db
npm test                         # vitest, all workspaces
npm run lint && npm run typecheck
docker compose up -d db          # local Postgres
npx smee -u <channel> -t http://localhost:8787/webhooks   # forward GitHub webhooks locally
```

## Layout
`apps/ingress`, `apps/worker`, `apps/web`, `packages/{rules,db,github,shared}`. Don't create new top-level folders without updating architecture.md.

## Rules engine (packages/rules)
- One file per rule: `src/rules/<platform>/<RULE-ID>.ts` exporting `{ id, version, platforms, severity, title, guideline: { name, url }, detect, fix? }`.
- `detect` and `fix` are **pure**: no network, no `Date.now()`, no randomness. Use only the `ScanContext` helpers.
- Every rule needs fixtures: `fixtures/<RULE-ID>/positive/` and `negative/`, and a test proving both.
- When you change a rule's logic, bump its `version`.
- Never claim a store policy from memory. Every rule's guideline text and URL must be checked against Apple's/Google's current docs; add the check date in a comment.
- Default new rules to `warning` until tested on real repos.

## GitHub rules
- Use `@octokit/app` for JWT + installation tokens. Never store installation tokens.
- Webhook handler: verify signature → dedupe by `X-GitHub-Delivery` → enqueue → return 202. No scanning in the request.
- Never push to a default branch. Fixes go to `store-guard/fix-*` branches as PRs.
- Check-run annotations: batch max 50 per request.
- Request only the permissions listed in PRD §7.

## Data & security
- All schema changes via Drizzle migrations in `packages/db`.
- Clones live in a temp dir and are deleted in `finally`, even on error.
- Never log tokens, private keys or file contents beyond the snippet stored in `findings`.
- Every dashboard query must filter by installations the signed-in user can access.

## UI rules (apps/web) — see design.md
- Build from **shadcn/ui** components (`npx shadcn@latest add <name>`). Don't hand-roll a component shadcn already has.
- Use CSS variables / Tailwind theme tokens only; no hard-coded hex values in components.
- Severity colors only from `--blocker`, `--warning`, `--info`, `--pass`, always with an icon + label.
- Tables: TanStack Table via shadcn `table`. Charts: shadcn `chart`.
- Server components by default; client components only for interactivity.

## Code style
- TypeScript strict, no `any`. ESM everywhere.
- Small functions; errors returned or thrown with context, never swallowed.
- Tests next to the code for logic; fixtures for rules.

## Workflow for Claude
1. Read the relevant doc section first.
2. For changes touching > 3 files, propose a short plan first.
3. Run `npm run lint`, `npm run typecheck`, `npm test` before saying a task is done.
4. Update the docs when behavior, schema or rules change.
