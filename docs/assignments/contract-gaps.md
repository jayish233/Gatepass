# Contract gaps — for Cursor

The backend serves every route listed in `lib/contract.ts` from `apps/api` (Hono, port 8790). `packages/shared` re-exports `lib/contract.ts`, so the two can't drift.

## Status: connected (2026-12-08)

The dashboard no longer reads mocks. What changed:

- `next.config.ts` rewrites `/api/*` to `API_ORIGIN` (default `http://localhost:8790`), so Auth.js cookies share the dashboard's origin. Set `AUTH_URL` on the API to the dashboard origin.
- `lib/api.ts` is server-only: it reads from `API_ORIGIN` with the visitor's cookie. 401 redirects to `/login`, 404 returns `null`.
- `lib/actions.ts` holds the browser actions. They take a repo **id** or finding **id**. Sign-in and sign-out POST a form with the Auth.js CSRF token.
- `lib/contract.ts` now has `ActionResult.state: "pending" | "done"`, `SaveRulesRequest` and `SaveSettingsRequest`. `packages/shared/src/api.ts` was removed.
- Install and uninstall link to GitHub (`NEXT_PUBLIC_GITHUB_APP_SLUG`, `uninstallUrl()`).
- The `?view=empty|error` previews and `lib/mock` are gone. Empty states come from real data.

## Behaviour the UI should know

- **`GET /api/scans?repoId=`** filters by repo. It backs `getScansForRepo`.
- **`GET /api/rules`** without `repoId` uses the first repo by name, like the mock.
- **Rule list.** Only implemented rules come back: 7 of the 11 in the mock. IOS-ACCOUNT-DELETE, IOS-LOGIN-SERVICES, IOS-IAP-EXTERNAL and AND-DATA-SAFETY need heuristics and are not built yet.
- **Rule severity.** Every rule ships as `warning` until `docs/research/guidelines.md` verifies it. A repo can still override a rule to `blocker`.
- **Guideline links.** Names and URLs are copied from the mock and are unverified. Each rule has a `TODO(guideline)`.
- **`series[].date`** uses the mock's label format ("Dec 7", UTC). It covers the last 7 days and counts open findings from each repo's latest finished scan up to that day.
- **`Repo.score`** is `0` and `lastScanAt` is `null` before a repo's first scan.
- **Settings.** `GET /api/settings` returns the user's oldest installation. The contract has room for only one.
- **Not served:** `getShell()` (build it from `/api/repos` and `/api/settings`) and `requestUninstall()` (uninstalling happens on GitHub).
- **New installations.** The access list is read at sign-in. A user who installs the App on another account must sign in again to see it.
