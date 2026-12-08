# Contract gaps — for Cursor

The backend serves every route listed in `lib/contract.ts` from `apps/api` (Hono, port 8790). `packages/shared` re-exports `lib/contract.ts`, so the two can't drift. Additions live in `packages/shared/src/api.ts`. Copy them into `lib/contract.ts` when you switch `lib/api.ts` off the mocks.

## Wiring

- **Proxy `/api/*` to `apps/api`.** Add a rewrite in `next.config.ts`, for example `{ source: "/api/:path*", destination: "http://localhost:8790/api/:path*" }`. Use an env var for the production origin. Auth.js cookies and `/api/auth/*` then share the dashboard's origin.
- **Sign in.** `requestSignIn()` should send the browser to `/api/auth/signin/github`. Session JSON is at `/api/auth/session`. Sign out is `POST /api/auth/signout`.
- **401.** Every `/api/*` route returns 401 without a session. Show the login screen.
- **404 for other people's data.** IDs outside the user's installations return 404, not 403.

## Missing types

| Gap | What the API does | Proposed contract change |
|---|---|---|
| `ActionResult.state` is only `"pending"` | Re-scan and fix PR return `202 { state: "pending" }`. Dismiss and the two saves finish in the request and return `200 { state: "done" }`. | `state: "pending" \| "done"` (`ApiActionResult`) |
| No body for `PUT /api/rules` | `{ repoId: string, failThreshold: Severity, rules: { ruleId, enabled, severityOverride: Severity \| null }[] }` | Add `SaveRulesRequest`. `requestSaveRules(repoFullName, failThreshold)` needs `repoId` and the rule list. |
| No body for `PUT /api/settings` | `{ installationId: string, notificationEmail: string, prComments: boolean }`. The email may be `""`. | Add `SaveSettingsRequest`. |
| `POST /api/repos/:id/rescan` takes a repo **id** | `requestRescan(repoFullName)` passes a full name. | Pass `repo.id`. |
| `POST /api/findings/:id/*` takes a finding **id** | `requestFixPr(ruleId)` and `requestDismiss(ruleId)` pass a rule id. | Pass `finding.id`. Fix PR returns 422 when `fixAvailable` is false. |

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
