import { lineAt, manifests } from "../../helpers.ts"
import type { Rule, RuleHit } from "../../types.ts"

export const rule: Rule = {
  id: "AND-FGS-TYPE",
  version: 1,
  platform: "android",
  severity: "warning",
  title: "Foreground service missing a type",
  explanation: "A foreground service is missing foregroundServiceType on Android 14+.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: {
    name: "Android 14 foreground service types",
    url: "https://developer.android.com/about/versions/14/changes/fgs-types",
  },
  detect(ctx) {
    const hits: RuleHit[] = []
    for (const file of manifests(ctx)) {
      const text = ctx.read(file) ?? ""
      // Only apps that can run foreground services; plain background services need no type.
      if (!/android\.permission\.FOREGROUND_SERVICE"/.test(text)) continue
      for (const m of text.matchAll(/<service\b[^>]*>/g)) {
        if (m[0].includes("foregroundServiceType")) continue
        hits.push({
          file,
          line: lineAt(text, m.index),
          // Whole tag on one line so each service gets its own fingerprint.
          snippet: m[0].replace(/\s+/g, " ").slice(0, 200),
          message: "If this service runs in the foreground, declare android:foregroundServiceType.",
        })
      }
    }
    return hits
  },
}
