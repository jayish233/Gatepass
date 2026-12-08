# Missing screens — visual comps

HTML comps added under `docs/research/screens/` in the same visual language as `docs/Gatepass dashboard.html` (dark-first `#0A0A0A` canvas, `#171717` surfaces, `Geist` / `Geist Mono` typography, `Commit path` mark, and semantic color reserved for `blocker` / `warning` / `info` / `pass` paired with icons).

---

## 1. Fix PRs (`docs/research/screens/fix-prs.html`)
Implements `design.md` §6.4 (`Fix PRs`) using the `FixPr` data shape from `lib/contract.ts`:

- **Shell & header:** Collapsible 256 px sidebar with `Fix PRs` active and an open-PR count pill (`2`), top bar with `SidebarTrigger`, breadcrumb (`Gatepass / Fix PRs`), `⌘K` search, and a single primary `Re-scan` CTA.
- **Status filter & search:** Tab strip (`All 4`, `Pending 1`, `Verified 2`, `Failed 1`) paired with a table filter input.
- **Table columns:**
  - **Pull request:** `#<prNumber> <title>` over monospace branch name (`gatepass/fix-<RULE>-<shortsha>`).
  - **Repository:** `owner/name` link to repo detail.
  - **Rule:** Monospace rule ID (`AND-TARGET-SDK`, `AND-FGS-TYPE`, `IOS-PRIVACY-MANIFEST`, `X-DEBUG-FLAGS`).
  - **State:** Outline badge (`Open`, `Merged`, `Closed`).
  - **CI status:** Semantic pill with **both icon and label** — `Pending` (neutral clock icon), `Verified` (`--pass` `#4ADE80` check-circle icon), `Failed` (`--blocker` `#F87171` x-circle icon).
  - **Opened:** Short date.
  - **GitHub:** Direct `"View PR ↗"` link.

---

## 2. Settings (`docs/research/screens/settings.html`)
Implements `design.md` §6.5 (`Settings`) using `SettingsResponse` (`lib/contract.ts`) and `docs/assignments/contract-gaps.md`:

- **Single-column layout (`max-width: 672px`):** Keeps the form dense and readable.
- **Installation card:** Displays `GitHub account` (`jayish`), `Account type` (`User`), `Installation ID` (`8841201`), `Installed on` (`2026-12-01`), an `Active` pass badge (icon + text), and an outline `"Manage repositories on GitHub ↗"` link.
- **Notifications & pull requests card:**
  - `Notification email` input (supports empty string to disable alerts).
  - `Pull request comments` switch (off by default, matching PRD §5.2).
  - Single primary `"Save settings"` button.
- **Danger zone (`Alert` destructive):** Uses `--blocker` (`#F87171`) border, tint, and warning triangle icon, explaining that uninstalling removes the GitHub App and stops commit checks while retaining zero source code, with an `"Uninstall on GitHub ↗"` action (reflecting `contract-gaps.md` that GitHub App removal happens on GitHub).

---

## 3. Empty state (`docs/research/screens/empty-state.html`)
Implements `design.md` §7 (`Empty: illustration-free; a card with a one-line explanation + the next action ("Install on a repository")`):

- **Zero illustrations:** No SVG spots, no empty-box graphics.
- **One card:** Standard `#171717` card (`max-width: 520px`, `1px solid rgba(255,255,255,.1)`).
- **One sentence:** *"No repositories are connected yet—install Gatepass on a mobile repository to run your first store-readiness scan."*
- **One next action:** Primary button `"Install on a repository"`.
