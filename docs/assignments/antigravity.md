# Anti Gravity — research, and the rules Claude left

You still own research and visual gaps. Claude is gone, so you also finish the rule work that was waiting on `docs/research/guidelines.md`.

Do not edit `app/`, `components/`, or `lib/`. Do not change `apps/ingress`, `apps/worker`, `apps/api`, `packages/db`, `packages/github`, or `packages/shared`. Those belong to OpenCode. Your code lives in `packages/rules`.

Read `docs/PRD.md`, `docs/design.md`, `docs/architecture.md`, and `docs/Gatepass dashboard.html` before you start.

## Deliverables

Write results under `docs/research/`. Do not change the product code.

### 1. Guideline verification

Verify every launch rule in PRD §5.3 against Apple's and Google's current public docs. Save `docs/research/guidelines.md` with one row per rule:

- rule id
- guideline name
- canonical URL
- date you checked it
- wording that should change, or "none"

Copy guideline name, canonical URL, and check date from this file into the rule modules yourself. Do not invent policy from memory.

### 2. Comp vs spec

Save `docs/research/comp-notes.md`. Compare `docs/Gatepass dashboard.html` (Overview, Scan detail, Rules, Logo, Landing) with `docs/design.md`.

Call out disagreements, including:

- The HTML board chrome is light (`#f5f4ef`). design.md is dark-first.
- The repo and the HTML say Gatepass. The engineering docs say Store Guard.

The dashboard already uses Gatepass in the UI. Record a rename recommendation. Do not rename code.

### 3. Missing screens

The HTML comp has no Fix PRs screen and no Settings screen. design.md §6 describes both. Produce comps in the same visual language as the HTML (dense, dark-first, severity color only for blocker / warning / info / pass). Also draw the empty state: one card, one sentence, one next action, no illustration.

Drop files in `docs/research/screens/` and describe them in `docs/research/missing-screens.md`.

### 4. Logo

From the Logo board in the HTML, write `docs/research/logo.md`: mark, wordmark, clear space, and favicon sizes. Export SVG or PNG into `docs/research/logo/` if you can pull assets out of the HTML. Do not replace `app/favicon.ico` yourself.

### 5. Landing copy

The 3D landing page is already implemented from the PRD. Draft replacement copy in `docs/research/landing-copy.md`:

- hero headline and subhead
- three steps
- pricing sketch matching PRD §5.6 (Free: 1 private repo, unlimited public; Pro: more repos, assisted fixes, Slack alerts)

Do not edit the landing component.

### 6. Open questions

Answer PRD §10 in `docs/research/open-questions.md` as recommendations only:

- Keep the product name Gatepass, or switch the UI to Store Guard?
- Is an assisted-fix LLM in the MVP? If yes, which provider?
- Which repos should be the first beta?

## 7. Finish the rules Claude left

`docs/research/guidelines.md` is already written. The rule files still say `TODO(guideline)`, and four launch rules are not implemented. Do this in `packages/rules` only.

1. On every existing rule file, replace `TODO(guideline)` with the name, URL, and `// Verified against public docs: 2026-12-08` from the guidelines table. Apply the wording notes in that file, including `MIN_TARGET_SDK` 36 for `AND-TARGET-SDK`, the extra required-reason category on `IOS-PRIVACY-MANIFEST`, and the Play policy URL on `AND-EXACT-ALARM`.
2. Add these rules, one file each, with `fixtures/<RULE-ID>/positive/` and `negative/` and a test for both. `detect` and `fix` stay pure: no network, no `Date.now()`, no randomness. Default severity is `warning`.
   - `IOS-ACCOUNT-DELETE`
   - `IOS-LOGIN-SERVICES`
   - `IOS-IAP-EXTERNAL`
   - `AND-DATA-SAFETY`
3. Run `npm test -w packages/rules`.

OpenCode reviews the diff. Do not push fixes to a default branch, and do not store customer source beyond a finding snippet.

## Out of scope

Dashboard components, GitHub App setup, ingress, the worker, and the database. OpenCode owns those.
