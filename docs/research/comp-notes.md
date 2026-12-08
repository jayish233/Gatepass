# Comp vs spec — `Gatepass dashboard.html` vs `design.md`

Comparison of all five boards in `docs/Gatepass dashboard.html` (`Overview`, `Scan detail`, `Rules`, `Logo`, `Landing page`) against `docs/design.md`.

---

## 1. High-level disagreements

### 1.1 Chrome & theme support
- **HTML presentation chrome is light (`#f5f4ef`):** The outer wrapper in `docs/Gatepass dashboard.html` renders the five board iframes on a warm light canvas (`#f5f4ef`), while every board inside the iframes is dark-only (`#0A0A0A` for app screens and Logo; `#09090B` for Landing).
- **`design.md` requires dark-first + light mode:** `design.md` §2 defines both `.dark` (`#0A0A0A` background, `#171717` card/sidebar, `#262626` muted) and `:root` light (`#FFFFFF` background, `#F5F5F5` muted, `#FAFAFA` sidebar) tokens. None of the HTML comps show the light-mode dashboard state.

### 1.2 Product naming (`Gatepass` vs `Store Guard`)
- **HTML comp & repo UI use `Gatepass`:** All five HTML boards, page `<title>`s, sidebar brand, breadcrumbs, landing copy, and the landing fix-branch preview (`gatepass/fix-fgs-type`) use **Gatepass**. The repo folder, `components/gatepass/`, and `app/gatepass.css` also use **Gatepass**.
- **Engineering docs & backend mock/worker use `Store Guard`:** `docs/PRD.md`, `docs/design.md`, `docs/architecture.md`, and `docs/CLAUDE.md` title the product **Store Guard**, and `architecture.md` / `lib/mock/data.ts` use the branch prefix `store-guard/fix-*`.
- **Recommendation:** Keep **Gatepass** as the product name across UI and docs, and align `docs/PRD.md`, `docs/design.md`, `docs/architecture.md`, `docs/CLAUDE.md`, and the fix-branch prefix (`gatepass/fix-*`) to Gatepass rather than renaming the dashboard UI back to Store Guard. *(See also `docs/research/open-questions.md`.)*

### 1.3 Color & token drift
- **Strong non-severity color on the Landing board:** `design.md` §1.2 states *"Severity color is the only strong color on screen."* The Landing board breaks this rule by using **indigo/purple** (`#818CF8`, `#4F46E5`, `rgba(99,102,241,.22)`) in the hero radial glow, 3D dashboard bar chart, floating score ring, card #08 glow, and closing CTA gradient, plus a Zinc palette (`#09090B`, `#111113`, `#18181B`, `#27272A`) instead of `design.md`'s Neutral palette (`#0A0A0A`, `#171717`, `#262626`).
- **Severity color without icons:** `design.md` §2 and §9 require severity colors to always pair with **an icon + text** (never color alone). In the HTML comps:
  - *Overview* table severity pills (`2 blocker`, `3 warn`) and status pills (`Passing`, `Failing`, `Running`) have text + tinted pill only — no icon.
  - *Scan detail* finding cards (`Blocker`, `Warning`, `Info` pills) have no icon inside the severity badge.
  - *Rules* table uses an 8 px colored dot + text inside a bordered select pill, rather than a semantic icon.
- **Badge foreground shades:** `design.md` §2 specifies `--blocker` (`#F87171`), `--warning` (`#FBBF24`), `--info` (`#60A5FA`), `--pass` (`#4ADE80`) at 15% alpha background and full token color text. The HTML comps use lighter 300-shade text (`#FCA5A5`, `#FCD34D`, `#93C5FD`, `#86EFAC`) on 15% alpha backgrounds for dark-mode contrast. Either standardize on the lighter text shades in CSS tokens or verify `#F87171`/`#FBBF24` contrast on `#171717` + 15% tint meets 4.5:1 (`design.md` §9).
- **Border radius:** Cards in HTML use `12px` (or `14px` on Logo/Landing), while `design.md` §2 sets `--radius: 0.625rem` (`10px`).

---

## 2. Shell & layout differences

| Area | `design.md` §4 | HTML comp (`Overview`, `Scan detail`, `Rules`) |
|---|---|---|
| Sidebar header | Logo + team switcher | Present in `Overview`; omitted (no switcher chevron) in `Scan detail` and `Rules` |
| Sidebar nav | 6 items with icons (`Overview`, `Repositories`, `Scans`, `Fix PRs`, `Rules`, `Settings`) | Icons + `Fix PRs` count badge (`3`) in `Overview`; icons omitted in `Scan detail` and `Rules` |
| Sidebar footer | User menu at bottom | `Overview` adds a **Free plan** quota card (`1 of 1 private repo used` + progress bar) above the user profile; `Scan detail` and `Rules` omit both plan card and user menu |
| Top bar | `SidebarTrigger`, `Breadcrumb`, `Command` (`⌘K`) search, `Re-scan` button | Present in `Overview` (plus an extra `Add repository` primary CTA); omitted in `Scan detail` and `Rules` (breadcrumb only) |
| Content width | `max-width: 1280px`, `padding: 24px` | `max-width: 1184px` (`padding: 24px`) inside `<main>` |

---

## 3. Board-by-board comparison

### 3.1 Overview (`1440×1120`)
- **Matches `design.md` §6.1:** 4 stat cards (`Readiness score`, `Open blockers`, `Scans this week`, `Fix PRs merged`), findings-over-time visualization, repositories table.
- **Disagreements:**
  - **Chart type:** `design.md` §5–6 specifies a Recharts **area chart**; the HTML comp draws a 30-day **stacked vertical bar chart** (`Blockers` + `Warnings`, omitting `Info`) with a `7d / 30d / 90d` segmented toggle.
  - **Two header CTAs:** `design.md` §1.4 calls for *"One primary action per view"*; Overview's top bar has both `Re-scan all` (outline) and `Add repository` (solid primary).
  - **Platforms column:** HTML shows one framework pill (`Flutter`, `React Native`, `Expo`), whereas `design.md` §5 & `lib/contract.ts` model `platforms: Platform[]` (e.g., `flutter`, `ios`, `android`).
  - **Row status:** HTML adds a `Running` check state (`fuelcrew`) alongside `Passing`/`Failing`.

### 3.2 Scan detail (`1440×1260`)
- **Matches `design.md` §6.2:** Repo/branch/SHA/status header, `Re-scan` CTA, destructive blocker alert banner, `Findings / Files / Log` tabs, expanded finding cards with `ruleId`, `file:line`, snippet, guideline link, and fix/dismiss actions.
- **Disagreements:**
  - **Two-column layout:** HTML adds a 340 px right rail (`Readiness score` card with delta + severity breakdown, `Fix PRs` card `#42` / `#39`, and `Scan info` card) not mentioned in `design.md` §6.2.
  - **Diff vs evidence snippet:** `IOS-PURPOSE-001` shows a green `"Proposed fix"` diff instead of the existing code evidence snippet; `design.md` §1.3 & §6.2 ask for the existing code snippet with highlighted line.
  - **Button labels:** HTML uses `"Not an issue"` (matching PRD §8) on `IOS-PURPOSE-001` and `"Copy checklist"` / `"Mark as declared"` on `AND-SENSITIVE-PERM`, whereas `design.md` §6.2 says `"Dismiss"`.
  - **Rule count & version:** Scan info shows `24` rules checked and `Rule set 2026.12`, while `lib/mock/data.ts` has 11 rules and `packages/rules` currently implements 7.

### 3.3 Rules (`1440×900`)
- **Matches `design.md` §6.3:** Platform tabs, `Fail check on` threshold select, table of rules with toggle `switch`, severity `select`, auto-fix status, and guideline link.
- **Disagreements:**
  - **Extra `All` tab & controls:** HTML adds an `All 24` tab before `iOS 11 / Android 10 / Common 3`, a `Repository` dropdown beside `Fail check on`, a `"Filter rules…"` search input, and a bottom `"Reset to defaults"` / `"Save changes"` footer bar with `"2 rules off · changes apply from the next scan"`.
  - **Auto-fix column:** HTML renders plain text (`Available` / `Manual`) instead of a `Badge` (`design.md` §5–6).

### 3.4 Logo (`1440×1000`)
- `design.md` §4 mentions `"logo + team switcher"` with no visual spec. The Logo board introduces four directions (A `Escape`, B `Commit path`, C `Seal`, D `Home screen`) and recommends **B (`Commit path`)**, which is the mark already used in `Overview`, `Scan detail`, `Rules`, `Landing`, and `components/gatepass/mark.tsx`.

### 3.5 Landing page (`1440×4200`)
- **Matches `design.md` §6.6:** Hero section and PR check / fix PR preview windows.
- **Disagreements:**
  - **Missing required sections:** `design.md` §6.6 requires **how it works (3 steps)** and **pricing** (matching PRD §5.6: Free vs Pro). Neither appears as a dedicated section in `landing-page.html` (Free tier is only mentioned in the closing CTA and FAQ).
  - **Extra sections & copy drift:** HTML adds a nav search bar (`Search rules… ⌘K`), 3D perspective dashboard stage, category chips, 8-card Top rejection risks grid, 2 tilted PR/diff demo windows, platform list (`Capacitor` listed alongside `Flutter`, `React Native`, `Expo`, `Swift`, `Kotlin` — Capacitor is not in PRD §2 or `lib/contract.ts`), 4-card feature grid, and 5-item FAQ.

### 3.6 Missing from the HTML comp altogether
- **Fix PRs screen** (`design.md` §6.4)
- **Settings screen** (`design.md` §6.5)
- **Repositories index** and **Scans index** screens (present in sidebar nav, no dedicated boards)
- **Empty, Loading, Error, and Scan-running states** (`design.md` §7)
