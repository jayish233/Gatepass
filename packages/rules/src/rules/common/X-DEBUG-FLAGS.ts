import { mainInfoPlist, manifests } from "../../helpers.ts"
import type { Rule, RuleHit, ScanContext } from "../../types.ts"

const DEBUGGABLE = /\s*android:debuggable="true"/
const CLEARTEXT = /android:usesCleartextTraffic="true"/

function hits(ctx: ScanContext): RuleHit[] {
  const out: RuleHit[] = []
  const files = new Set(manifests(ctx))
  for (const m of ctx.grep(/android:(debuggable|usesCleartextTraffic)="true"/)) {
    if (!files.has(m.file)) continue
    out.push({
      file: m.file,
      line: m.line,
      snippet: m.text.trim().slice(0, 200),
      message: DEBUGGABLE.test(m.text)
        ? "The release manifest sets android:debuggable=\"true\"."
        : "The release manifest allows cleartext (HTTP) traffic.",
    })
  }
  const plist = mainInfoPlist(ctx)
  const text = plist ? ctx.read(plist) ?? "" : ""
  const ats = /<key>NSAllowsArbitraryLoads<\/key>\s*<true\/>/.exec(text)
  if (plist && ats) {
    const line = text.slice(0, ats.index).split("\n").length
    out.push({
      file: plist,
      line,
      snippet: "<key>NSAllowsArbitraryLoads</key>",
      message: "App Transport Security is turned off for all domains (NSAllowsArbitraryLoads).",
    })
  }
  return out
}

export const rule: Rule = {
  id: "X-DEBUG-FLAGS",
  version: 1,
  platform: "common",
  severity: "warning",
  title: "Debug flags in release config",
  explanation: "debuggable or cleartext traffic is set in release config, or App Transport Security is off.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: {
    name: "General review and security",
    url: "https://developer.apple.com/app-store/review/guidelines/#performance",
  },
  detect: hits,
  // Android flags only; turning ATS back on can break the app, so that stays a manual change.
  fix(ctx) {
    const files = new Set(hits(ctx).filter((h) => h.file.endsWith(".xml")).map((h) => h.file))
    return [...files].map((path) => ({
      path,
      content: (ctx.read(path) ?? "")
        .replace(new RegExp(DEBUGGABLE.source, "g"), "")
        .replace(new RegExp(CLEARTEXT.source, "g"), 'android:usesCleartextTraffic="false"'),
    }))
  },
}
