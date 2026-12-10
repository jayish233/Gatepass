# Open Code — backend and review

Claude is gone. You own the backend it was running, and you still review.

Cursor owns `app/`, `components/`, and `lib/`. Do not edit those. Read `lib/contract.ts` if an API shape is unclear, and write gaps to `docs/assignments/contract-gaps.md` instead of rewriting the contract.

AntiGravity owns `packages/rules` for the guideline pass and the four missing rules (`IOS-ACCOUNT-DELETE`, `IOS-LOGIN-SERVICES`, `IOS-IAP-EXTERNAL`, `AND-DATA-SAFETY`). Do not start those yourself. Review them when they land.

## Backend you own

```
apps/ingress/     webhook receiver
apps/worker/      scan runner
apps/api/         dashboard API and Auth.js
packages/db/
packages/github/
packages/shared/
```

`docs/assignments/contract-gaps.md` is the current state: the dashboard already calls `apps/api`. Keep that connection working.

Read `docs/PRD.md`, `docs/architecture.md`, and `docs/CLAUDE.md` before changing behavior. npm only. Never pnpm or yarn.

What must stay true:

- Webhooks verify `X-Hub-Signature-256`, dedupe on `X-GitHub-Delivery`, enqueue a job, and return 202. No scanning inside the request.
- The worker uses an installation token it does not store, clones into a temp dir, and deletes that clone in `finally`. Retries back off, max 3.
- Check runs follow the repo fail threshold. Annotations batch at 50.
- Every dashboard query filters to installations the signed-in user can access.
- Fix PRs use `store-guard/fix-*` until the owner accepts the rename in `docs/research/open-questions.md`. Never push to the default branch.
- Secrets stay in env vars. Do not log tokens, private keys, or file contents beyond a finding snippet.

`npm run lint && npm run typecheck && npm test` for the workspaces you change. Update `docs/architecture.md` if behavior or schema changes.

## Review

You do not refactor or add features while reviewing. Write the report to `docs/reviews/<date>-<author>.md`.

Review Cursor's diff and AntiGravity's rules diff separately.

Fail the frontend review if:

- `app/`, `components/`, or `lib/` contains database access, webhook verification, Octokit, a GitHub App private key, or a rule detector.
- A component hard-codes a hex color. Tokens belong in CSS.
- A severity color appears without both an icon and a text label.
- Mock objects drift from `lib/contract.ts`.
- An action toast claims a GitHub check or fix PR was created when the request did not succeed.

Fail the rules review if:

- A guideline URL has no check date in the file or in `docs/research/guidelines.md`.
- `detect` or `fix` calls the network, `Date.now()`, or random.
- A new rule ships as a blocker without a row in `docs/research/guidelines.md`.
- Customer source is stored beyond the finding snippet.

Fail a backend change if:

- A dashboard query or API handler does not filter by installations the signed-in user can access.
- A webhook handler scans inside the request, skips signature verification, or skips delivery dedupe.
- A clone is not deleted in `finally`.
- A fix is pushed to the default branch.

For each finding: file and line, what is wrong, what to change. No drive-by refactors.
