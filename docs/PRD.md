# PRD — Store Guard

> A GitHub App that checks every commit for App Store and Google Play rejection risks, explains each one with the guideline it breaks, and opens a fix PR you can review.

| | |
|---|---|
| Owner | Jayish Satheesh |
| Status | Draft v0.1 — 8 Dec 2026 |
| Surfaces | GitHub App (checks + PR comments + fix PRs) and a web dashboard |
| Stack | TypeScript, Node, Next.js + shadcn/ui, Postgres. npm (not pnpm). |
| Hosting | Free tiers only for MVP — see architecture.md §8 |

---

## 1. Problem

Mobile teams find out about store rejections **after** they submit: days of review wait, a vague rejection email, a fix, another wait. Most rejections come from a small, known set of issues — a missing permission purpose string, no in-app account deletion, an outdated target SDK, an undeclared sensitive permission, a missing privacy manifest. These are visible in the code long before submission, but nobody checks for them on every commit.

## 2. Solution

Install Store Guard on a repo. On every push and pull request it:
1. Detects the app type (Flutter, React Native, native iOS, native Android, Expo).
2. Runs a rule engine over manifests, plists, entitlements, Gradle/Xcode config and source code.
3. Posts a **GitHub check** with findings, severity and the exact store guideline.
4. For fixable issues, opens a **fix PR** on a branch. The repo's own CI runs on that PR; Store Guard marks the fix **Verified** when CI passes.
5. Shows everything in a dashboard: a readiness score per repo, findings over time, rule settings.

## 3. Goals / non-goals

**Goals (MVP)**
- Catch the top ~25 rejection causes for iOS and Android with low false positives.
- First results within **60 s** of a push for a typical repo.
- Every finding links to the guideline and explains it in plain English.
- One-click fix PRs for deterministic fixes (plist keys, manifest declarations, SDK levels).
- Run at ₹0/month for the first users.

**Non-goals (MVP)**
- Building or signing the app, or submitting to the stores.
- Reviewing screenshots, metadata or App Store Connect listings.
- GitLab/Bitbucket support.
- Guaranteeing approval — Store Guard lowers risk; it can't promise approval.

## 4. Users

| Persona | Need |
|---|---|
| **Indie / solo mobile dev** | Avoid a week lost to a rejection; no time to read every guideline. |
| **Agency dev** (e.g. shipping client apps) | Same checks across many client repos; a report to show the client. |
| **Small startup team lead** | Make store readiness a required PR check, like lint or tests. |

## 5. MVP scope

### 5.1 Install & onboarding
- Sign in with GitHub (OAuth via the GitHub App).
- Install on selected repos → first scan of the default branch runs automatically.
- Onboarding checklist: installed → first scan → review findings → enable as required check (optional).

### 5.2 Scans
- Triggers: `push` to default branch, `pull_request` opened/synchronize, manual "Re-scan".
- Only re-scan when relevant files change (manifests, plists, Gradle, pubspec, package.json, source).
- Output: GitHub check run (pass / neutral / fail by severity threshold) + summary table.
- PR comment (optional, off by default) with new findings only.

### 5.3 Rule engine — launch rule set (examples)

| ID | Platform | Rule | Reference |
|---|---|---|---|
| IOS-PURPOSE-001 | iOS | Uses camera/photos/location/mic/contacts API but `Info.plist` has no purpose string (`NS…UsageDescription`) | Guideline 5.1.1 |
| IOS-PRIVACY-MANIFEST | iOS | Uses a required-reason API or listed SDK without `PrivacyInfo.xcprivacy` | Apple privacy manifest requirements |
| IOS-ACCOUNT-DELETE | iOS | App lets users create an account, and no in-app account deletion flow was found | Guideline 5.1.1(v) |
| IOS-LOGIN-SERVICES | iOS | Third-party social login offered with no equivalent privacy-focused login option | Guideline 4.8 |
| IOS-IAP-EXTERNAL | iOS | Links to external payment for digital goods | Guideline 3.1.1 (warning, needs review) |
| AND-TARGET-SDK | Android | `targetSdk` below Google Play's current target API requirement | Play target API policy |
| AND-SENSITIVE-PERM | Android | `QUERY_ALL_PACKAGES`, `MANAGE_EXTERNAL_STORAGE`, `READ_SMS`, background location, etc. need a Play declaration | Play permissions policy |
| AND-FGS-TYPE | Android | Foreground service missing `foregroundServiceType` (Android 14+) | Android 14 behavior change |
| AND-EXACT-ALARM | Android | `USE_EXACT_ALARM` used by a non-alarm/calendar app | Play exact alarm policy |
| AND-DATA-SAFETY | Android | Detected SDKs that collect data (analytics, ads) — check the Data safety form | Play Data safety |
| X-DEBUG-FLAGS | Both | `debuggable`, cleartext traffic, test API keys or localhost URLs in release config | General review/security |

Each rule has: id, platform, severity (blocker / warning / info), detector, explanation, guideline link, and optional auto-fix.

Rules must be versioned. Store policies change, and rule content gets reviewed against Apple's and Google's current docs before each release.

### 5.4 Fix PRs
- Deterministic fixes: add plist keys (with a clear TODO text the dev must edit), add manifest attributes, bump `targetSdk` with a note, add privacy manifest skeleton.
- Assisted fixes (later, behind a flag): an LLM drafts the change for complex cases (e.g. an account-deletion screen stub). Always a PR, never a direct push.
- PR body: what changed, why, guideline link, what the dev must still check.
- **Verified** badge when the repo's own CI passes on the fix branch.

### 5.5 Dashboard
- **Overview:** readiness score per repo, open blockers, scans this week, recent findings.
- **Repo / scan detail:** findings grouped by severity, file + line, code snippet, guideline, fix PR status.
- **Rules:** enable/disable rules per repo, set the severity threshold that fails the check.
- **Settings:** installation, notification email, PR comments on/off.

### 5.6 Plans (later — keep the data model ready)
Free: 1 private repo, unlimited public repos. Pro: more repos, assisted fixes, Slack alerts.

## 6. Success metrics
- Time to first finding after install < 2 min.
- ≥ 30 % of fix PRs merged.
- False-positive reports < 10 % of findings.
- 20 active repos within 6 weeks of launch.

## 7. Non-functional
- Webhooks acknowledged in < 2 s (GitHub times out after 10 s).
- Least-privilege GitHub permissions: contents (read & write, for fix branches only), checks (write), pull requests (write), metadata (read).
- Never store customer source code beyond the scan; clones are deleted after each job.
- Secrets (GitHub App private key, webhook secret, DB URL) only in host env vars.
- Idempotent jobs (re-delivered webhooks must not create duplicate checks/PRs).

## 8. Risks
| Risk | Mitigation |
|---|---|
| Store policies change | Versioned rules, a reference date on every rule, monthly review |
| False positives annoy devs | Start rules as "warning"; per-rule disable; "Not an issue" feedback button |
| Free hosting sleeps / runs out | Fast webhook ingress that never sleeps; queue jobs in the DB; see architecture.md |
| Security trust (we read code) | Minimal permissions, no code retention, clear privacy page |

## 9. Milestones
1. **Week 1** — GitHub App, webhook ingress, job queue, clone + detect app type.
2. **Week 2** — Rule engine + first 12 rules, check runs.
3. **Week 3** — Dashboard (Next.js + shadcn/ui): overview, scan detail, rules.
4. **Week 4** — Fix PRs for deterministic rules, verified badge, landing page, beta with 5 repos.

## 10. Open questions
- Name/domain: keep "Store Guard"?
- Which LLM for assisted fixes (Gemini free tier vs Claude) — and whether that's in MVP.
- First beta repos: your own (FuelCrew, Flokpath, NutriScan) + agency clients?
