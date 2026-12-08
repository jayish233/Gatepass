# Open Code — review

You review. You do not implement features, refactor, or "fix forward" unless the author asks you to apply a specific finding.

Review Cursor's diff and Claude Code's diff separately. Cursor owns `app/`, `components/`, and `lib/`. Claude owns `apps/ingress`, `apps/worker`, and `packages/*`.

Write the report to `docs/reviews/<date>-<author>.md`.

## Fail the frontend review if

- `app/`, `components/`, or `lib/` contains database access, webhook verification, Octokit, a GitHub App private key, or a rule detector.
- A component hard-codes a hex color. Tokens belong in `app/globals.css`.
- A severity color appears without both an icon and a text label.
- A screen hand-rolls a component that shadcn already provides (button, table, dialog, sidebar, chart, and the rest of design.md §5).
- Mock objects drift from `lib/contract.ts`.
- An action toast claims a GitHub check or fix PR was created. Until the backend is connected, actions stay in a pending state.

## Fail the backend review if

- A dashboard query or API handler does not filter by installations the signed-in user can access.
- A webhook handler scans inside the request, skips signature verification, or skips `X-GitHub-Delivery` dedupe.
- A rule's guideline URL has no check date in a comment or in `docs/research/guidelines.md`.
- A clone is not deleted in `finally`.
- A fix is pushed to the default branch.
- Customer source is stored beyond the finding snippet.

## Report format

A short list. For each finding:

- file and line
- what is wrong
- what to change

No drive-by refactors, no style nits that lint already covers, no new features.
