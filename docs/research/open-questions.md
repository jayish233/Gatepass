# Open questions — recommendations (PRD §10)

Recommendations only, for owner sign-off before locking production naming, MVP scope, and the first beta cohort.

---

## 1. Keep `Gatepass`, or switch the UI to `Store Guard`?

**Recommendation: Keep `Gatepass`.**

- **What exists today:** The repository (`gatepass/`), all five visual comps (`docs/Gatepass dashboard.html`), the brand mark (`Commit path` — a `G` git-branch ending in a passing green node), and the implemented Next.js UI (`components/gatepass/`, `app/gatepass.css`) already use **Gatepass**. Only the earlier engineering docs (`PRD.md`, `design.md`, `architecture.md`, `CLAUDE.md`) and the worker fix-branch prefix (`store-guard/fix-*`) still say **Store Guard**.
- **Brand fit:** The Logo board explicitly rejected generic shield icons in favor of the `G` commit-path mark; renaming the UI back to `Store Guard` would break the mark's letterform metaphor and create unnecessary churn across the implemented frontend.
- **Next step (on approval):** Update `PRD.md`, `design.md`, `architecture.md`, `CLAUDE.md`, and the worker/mock branch prefix (`store-guard/fix-*` → `gatepass/fix-*`, matching `components/gatepass/landing.tsx`) to **Gatepass**. Verify domain/GitHub App slug availability (`gatepass` / `gatepass-app`) before public launch.

---

## 2. Is an assisted-fix LLM in the MVP? If yes, which provider?

**Recommendation: No — exclude LLM assisted fixes from the MVP, and keep them feature-flagged for post-MVP (`Pro` tier). When enabled later, start with Gemini (free / Flash tier) and optionally support Claude for complex multi-file stubs.**

- **Why keep it out of MVP:**
  - **PRD alignment:** PRD §3 limits MVP fixes to *"One-click fix PRs for deterministic fixes (plist keys, manifest declarations, SDK levels)"*, and PRD §5.4 explicitly marks assisted fixes as *"later, behind a flag"*.
  - **Speed & cost:** Deterministic AST/plist/manifest edits run locally in milliseconds and keep MVP hosting at ₹0/month (PRD §3, `architecture.md` §8).
  - **Trust & privacy:** PRD §7 guarantees source code is deleted after each scan and not retained. Sending customer code to an external LLM adds privacy-policy scope, rate-limit latency, and hallucination risk that could hurt the `< 10%` false-positive and `≥ 30%` PR-merge targets (PRD §6).
- **Provider choice for v1.1 (when behind a flag):**
  - **Primary (`Gemini` free / Flash tier):** Best fit for keeping early-stage costs near ₹0 while testing assisted drafts on non-deterministic rules (`IOS-ACCOUNT-DELETE`, `IOS-LOGIN-SERVICES`).
  - **Alternative (`Claude`):** Stronger option if/when Pro tier revenue justifies paid API usage for multi-file Swift/Kotlin/Dart PR drafts.

---

## 3. Which repos should be the first beta?

**Recommendation: Run a 5-repo Week 4 beta made up of your 3 own apps (`jayish/fuelcrew`, `jayish/flokpath`, `jayish/nutriscan`) plus 2 agency client repos.**

- **Coverage across stacks:**
  - Your own repos (`fuelcrew`, `flokpath`, `nutriscan`) immediately exercise **Flutter**, **React Native / Expo**, and both **iOS + Android** submission configs (`Info.plist`, `PrivacyInfo.xcprivacy`, `AndroidManifest.xml`, `build.gradle`) on real codebases you personally ship to the stores.
  - Adding **2 agency client repos** (including at least one native Swift or Kotlin repo, or a second React Native repo under a separate GitHub org/owner like `bielco/client-shop-app`) tests multi-installation Auth.js scoping, org permissions, and real-world CI verification (`Verified` fix PR badge) outside your personal account.
- **Pre-beta gate:** Before inviting the 2 external client repos, run the rule engine against 5–10 open-source mobile repos (`architecture.md` §9 golden tests) to validate `< 10%` false positives and confirm every rule ships cleanly with verified guideline URLs from `docs/research/guidelines.md`.
