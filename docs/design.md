# design.md — Store Guard

Built from **shadcn/ui** — use its components as-is (new-york style, neutral base color, CSS variables). Dark theme first, light theme supported. The look should feel like a serious developer tool: dense, calm, readable. Severity color is the only strong color on screen.

---

## 1. Principles
1. **Use shadcn components, don't invent new ones.** Every screen is built from the component list in §5.
2. **Severity is the signal.** Red/amber/blue only for blocker/warning/info. Everything else is neutral.
3. **Show the evidence.** Every finding shows file, line, a code snippet and the guideline it breaks.
4. **One primary action per view** (Re-scan, Open fix PR, Save rules).
5. **Dense but breathable:** 14 px base text, 8 px grid, tables over cards for lists.

## 2. Tokens (shadcn CSS variables, neutral)

| Variable | Dark | Light |
|---|---|---|
| `--background` | `#0A0A0A` | `#FFFFFF` |
| `--card` | `#171717` | `#FFFFFF` |
| `--popover` | `#171717` | `#FFFFFF` |
| `--muted` | `#262626` | `#F5F5F5` |
| `--muted-foreground` | `#A1A1A1` | `#737373` |
| `--border` / `--input` | `#FFFFFF1A` (10 %) | `#E5E5E5` |
| `--foreground` | `#FAFAFA` | `#0A0A0A` |
| `--primary` | `#E5E5E5` | `#171717` |
| `--primary-foreground` | `#171717` | `#FAFAFA` |
| `--ring` | `#737373` | `#A1A1A1` |
| `--sidebar` | `#171717` | `#FAFAFA` |
| `--radius` | `0.625rem` (10 px) | same |

**Semantic (added on top of shadcn):**

| Token | Dark | Light | Use |
|---|---|---|---|
| `--blocker` | `#F87171` | `#DC2626` | Blocker badge, failing check |
| `--warning` | `#FBBF24` | `#B45309` | Warning badge |
| `--info` | `#60A5FA` | `#2563EB` | Info badge |
| `--pass` | `#4ADE80` | `#16A34A` | Passing check, verified fix, score ≥ 85 |

Badges use the color at 15 % alpha for background, full color for text, plus an icon — never color alone.

## 3. Typography
- **Geist** (UI) and **Geist Mono** (code, SHAs, file paths, numbers) — shadcn v4 defaults.

| Style | Size/line | Weight |
|---|---|---|
| Page title (`h1`) | 24/32 | 600 |
| Card title | 16/24 | 600 |
| Body | 14/20 | 400 |
| Small / table meta | 13/18 | 400 |
| Mono (code, sha) | 13/20 | 400 |
| Stat number | 30/36 | 600, tabular |

## 4. Layout
- shadcn **Sidebar** (collapsible to icons) at 256 px: logo + team switcher, nav (Overview, Repositories, Scans, Fix PRs, Rules, Settings), user menu at the bottom.
- Top bar: `SidebarTrigger`, `Breadcrumb`, search (`Command` ⌘K), Re-scan button.
- Content max-width 1280 px, padding 24 px, 16–24 px gaps.
- Mobile: sidebar becomes a `Sheet`; tables scroll horizontally.

## 5. Component map (shadcn → where used)

| shadcn component | Used for |
|---|---|
| `sidebar`, `breadcrumb`, `avatar`, `dropdown-menu` | App shell, user menu, team switcher |
| `card` | Stat cards, chart card, finding detail panels |
| `chart` (Recharts) | Findings-over-time area chart |
| `table` + TanStack Table | Repos, scans, findings lists (sort, filter, paginate) |
| `badge` | Severity, platform (iOS/Android/Flutter), check status |
| `button` | Primary (Re-scan, Open fix PR), outline, ghost, destructive |
| `tabs` | Scan detail: Findings / Files / Log; Rules: iOS / Android / Common |
| `accordion` / `collapsible` | Expand a finding to see snippet + guideline + fix |
| `switch` | Enable/disable rule |
| `select` | Severity override, fail threshold |
| `progress` | Readiness score bar, scan in progress |
| `alert` | "3 blockers will fail this PR" banner |
| `command` | ⌘K: jump to repo, scan, rule |
| `dialog` / `alert-dialog` | Confirm dismiss finding, uninstall |
| `sheet` | Finding detail on narrow screens |
| `tooltip`, `hover-card` | Guideline preview on hover |
| `skeleton` | Loading tables and cards |
| `sonner` | Toasts: "Fix PR #42 opened" |
| `input`, `label`, `form`, `textarea` | Settings |

## 6. Screens
1. **Overview** — 4 stat cards (Readiness score, Open blockers, Scans this week, Fix PRs merged), findings-over-time chart, repositories table (repo, platforms, score + progress, last scan, status badge).
2. **Scan detail** — header (repo, branch, commit sha, check status, Re-scan), alert with blocker count, tabs; findings grouped by severity in accordions; each shows rule id, message, file:line, code snippet (mono, highlighted line), guideline link, "Open fix PR" / "Dismiss".
3. **Rules** — tabs per platform; table of rules with switch, severity select, guideline, auto-fix available badge; fail threshold select at the top.
4. **Fix PRs** — table of PRs with CI status (Pending / Verified / Failed).
5. **Settings** — installation, notifications, PR comments switch, danger zone.
6. **Landing page** (later) — hero, how it works (3 steps), sample check screenshot, pricing.

## 7. States
- Empty: illustration-free; a card with a one-line explanation + the next action ("Install on a repository").
- Loading: `skeleton` rows matching the table shape.
- Error: `alert` (destructive) with retry.
- Scan running: `progress` (indeterminate) + live status text.

## 8. Motion
- shadcn defaults only (fade/zoom on dialogs, slide on sheets). No decorative animation.

## 9. Accessibility
- Text contrast ≥ 4.5:1; severity always paired with icon + text.
- Full keyboard support (shadcn/Radix handles focus); visible focus ring.
- Tables have proper headers; icon-only buttons have `aria-label`.
