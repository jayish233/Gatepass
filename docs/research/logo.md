# Logo specification — Gatepass

Extracted from the **Logo** board in `docs/Gatepass dashboard.html`.

Exported SVG assets live in `docs/research/logo/`:
- [`gatepass-mark-dark.svg`](file:///Users/jayish/Desktop/Documents/openwork/gatepass/docs/research/logo/gatepass-mark-dark.svg) — mark for dark backgrounds (`#0A0A0A` / `#171717`)
- [`gatepass-mark-light.svg`](file:///Users/jayish/Desktop/Documents/openwork/gatepass/docs/research/logo/gatepass-mark-light.svg) — mark for light backgrounds (`#FFFFFF` / `#FAFAFA`)
- [`gatepass-lockup-dark.svg`](file:///Users/jayish/Desktop/Documents/openwork/gatepass/docs/research/logo/gatepass-lockup-dark.svg) — horizontal mark + wordmark (dark backgrounds)
- [`gatepass-lockup-light.svg`](file:///Users/jayish/Desktop/Documents/openwork/gatepass/docs/research/logo/gatepass-lockup-light.svg) — horizontal mark + wordmark (light backgrounds)

---

## 1. Selected mark — Option B (`Commit path`)

The Logo board tested four directions (`A: Escape`, `B: Commit path`, `C: Seal`, `D: Home screen`) and marked **B (`Commit path`)** as **Recommended**. It is already the mark used across `Overview`, `Scan detail`, `Rules`, `Landing page`, and `components/gatepass/mark.tsx`.

- **Concept:** A geometric `G` drawn as a git branch path inside an app-icon squircle. The upper arc starts at a commit node and terminates on a horizontal gate bar ending in a green passing node (`#4ADE80`, `--pass`).
- **Grid & geometry (`viewBox="0 0 64 64"`):**
  - Outer squircle: `x="4" y="4" width="56" height="56" rx="16"` (leaves 4 units of optical margin on each edge).
  - `G` path: `d="M40 20.5A14 14 0 1 0 46 32H36"`, `stroke-width="5"`, `stroke-linecap="round"`.
  - Start commit node: `cx="40" cy="20.5" r="4.5"`.
  - Passing gate node: `cx="36" cy="32" r="4.5"`, `fill="#4ADE80"`, `stroke-width="3"` knockout ring matching the squircle fill.

### Color pairs
| Surface | Squircle fill | Path, start node & knockout ring | Passing node |
|---|---|---|---|
| Dark (`#0A0A0A`, `#171717`) | `#FAFAFA` | `#0A0A0A` | `#4ADE80` |
| Light (`#FFFFFF`, `#FAFAFA`) | `#0A0A0A` | `#FAFAFA` | `#4ADE80` |

> **Implementation note for `components/gatepass/mark.tsx`:** The current React component sets `fill="var(--ink, #fafafa)"` on the squircle while hardcoding `stroke="#0a0a0a"` on the path and ring. When light mode is enabled, ensure the inner stroke and ring invert with the squircle (e.g. `var(--background)` on the inner strokes paired with `var(--foreground)` on the squircle) so the `G` remains visible on light surfaces.

---

## 2. Wordmark & lockups

- **Text:** `Gatepass` (single word, title case).
- **Typeface:** `Geist` (`Geist Sans`), weight `600` (Semibold).
- **Proportions seen in the HTML boards:**
  - **Brand / Hero lockup:** `40 px` mark + `12 px` gap + `24 px` wordmark (`font-weight: 600`, `letter-spacing: -0.5px`).
  - **Marketing nav (`Landing page`):** `30 px` mark + `10 px` gap + `16 px` wordmark (`font-weight: 600`).
  - **Dashboard sidebar (`Overview`):** `32 px` mark + `10 px` gap + `14 px` wordmark (`font-weight: 600`), stacked beside the account subtitle (`12 px`, `#A1A1A1`).
  - **Footer:** `26 px` mark + `10 px` gap + `14 px` wordmark (`font-weight: 600`).

---

## 3. Clear space & minimum sizes

- **Clear space:** Maintain at least **`0.25 × w`** (where `w` is the rendered mark width, e.g. `8 px` around a `32 px` mark, `16 px` around the `64 px` viewBox) on all four sides, measured from the `64×64` viewBox edge.
- **Minimum sizes:**
  - **Mark only:** `16×16 px` (verified legible on the Logo board at `32 · 24 · 20 · 16 px`).
  - **Full lockup (mark + wordmark):** `24 px` mark height (`14 px` minimum wordmark size). Do not render the wordmark smaller than `14 px`.
- **Don'ts:** Do not change `#4ADE80` to another accent (such as indigo), do not outline the squircle, and do not rotate or drop the knockout ring around the green node.

---

## 4. Favicon & app icon sizes

When replacing `app/favicon.ico` (out of scope for this research task), generate the following set from `gatepass-mark-dark.svg` (or an adaptive SVG with `@media (prefers-color-scheme: light)`):

| Asset | Size(s) | Purpose | Notes |
|---|---|---|---|
| `app/icon.svg` | Vector (`64×64` viewBox) | Modern browser SVG favicon | Can support `prefers-color-scheme` dark/light swap |
| `app/favicon.ico` | `16×16`, `32×32`, `48×48` | Legacy & browser tab ICO | Use `#FAFAFA` squircle (readable on both dark and light browser tabs) |
| `icon-192.png` / `icon-512.png` | `192×192`, `512×512` | Web manifest / Android shortcuts | Keep transparent outer 4-unit margin (`6.25%`) |
| `app/apple-icon.png` | `180×180` | iOS Home Screen / Safari bookmark | Render **full-bleed** `#0A0A0A` background with `#FAFAFA` path and `#4ADE80` dot (no inner squircle border, since iOS applies its own corner mask) |
