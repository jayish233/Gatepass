# Landing page copy — replacement draft

Draft copy for the implemented 3D landing page (`components/gatepass/landing.tsx`), aligned with `docs/PRD.md` §2, §5.6, and `docs/design.md` §6.6.

---

## 1. Hero

- **Status pill:** `App Store & Google Play checks · Rule set 2026.12`
- **Headline:** `Ship mobile apps without store rejections.`
- **Subhead:** `Gatepass checks every commit in Flutter, React Native, Expo, iOS, and Android repos for App Store and Google Play blockers—names the exact guideline it breaks, and opens a fix PR you can review.`
- **Primary CTA:** `Install free on GitHub`
- **Secondary CTA:** `Browse the rules`

*(Alternative tighter headline if keeping the 4-word rhythm of the 3D hero: `Pass store review first.`)*

---

## 2. Three steps (`How it works`)

1. **01 · Install on your repos**
   `Connect the GitHub App to public or private mobile repositories. Gatepass scans the default branch right away and checks every pull request.`
2. **02 · Catch rejection risks on every commit**
   `The rule engine inspects Info.plist, PrivacyInfo.xcprivacy, AndroidManifest.xml, Gradle config, and source APIs—posting a GitHub check in under 60 seconds with the exact Apple or Google guideline.`
3. **03 · Merge verified fix PRs**
   `For deterministic fixes like missing purpose strings, foreground service types, or targetSdk bumps, open a PR on a gatepass/fix-* branch. Your own CI marks it Verified before you merge.`

---

## 3. Pricing sketch (matching PRD §5.6)

> **Heading:** `Simple pricing for indie devs and mobile teams`
> **Subhead:** `Start free on public repos and one private app. Upgrade when your team ships more.`

### Free — `₹0 / month`
*For solo developers and open-source mobile apps.*
- **1** private repository
- **Unlimited** public repositories
- GitHub commit & pull request checks
- Deterministic fix PRs with CI verification
- **CTA:** `Install free on GitHub`

### Pro — `Coming soon`
*For agencies and growing product teams.*
- **Multiple** private repositories
- **Assisted fixes** for complex flows (e.g. account deletion stubs)
- **Slack alerts** on failed checks and verified fix PRs
- Organization-wide rule presets and thresholds
- **CTA:** `Join Pro waitlist`

---

## 4. Copy & truthfulness notes for the rest of the landing page

- **Framework strip (`components/gatepass/landing.tsx` line 301):** Remove `Capacitor` unless a detector is added; PRD §2 and `lib/contract.ts` support `Flutter`, `React Native`, `Expo`, `Swift` (native iOS), and `Kotlin` (native Android).
- **Rule counts:** Current MVP implements 7 rules (`packages/rules/src/rules/index.ts`), with 11 in the PRD §5.3 launch table and 24–25 targeted for full launch. Keep copy aligned with the shipped rule count at launch (avoid advertising `24 checks` if fewer are active).
- **Section ID `#pricing`:** Currently attached to the `"More than a checker"` feature grid in `components/gatepass/landing.tsx`; move `id="pricing"` onto the new Pricing section above.
