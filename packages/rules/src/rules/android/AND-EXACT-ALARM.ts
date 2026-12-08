import { manifests } from "../../helpers.ts"
import type { Rule } from "../../types.ts"

const PERM = /<uses-permission[^>]*android\.permission\.USE_EXACT_ALARM\b/

export const rule: Rule = {
  id: "AND-EXACT-ALARM",
  version: 1,
  platform: "android",
  severity: "warning",
  title: "Exact alarm used outside alarm or calendar apps",
  explanation: "USE_EXACT_ALARM is used by an app that is not an alarm or calendar.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: {
    name: "Play exact alarm policy",
    url: "https://developer.android.com/about/versions/14/changes/schedule-exact-alarms",
  },
  detect(ctx) {
    const files = new Set(manifests(ctx))
    return ctx
      .grep(PERM)
      .filter((m) => files.has(m.file))
      .map((m) => ({
        file: m.file,
        line: m.line,
        snippet: m.text.trim().slice(0, 200),
        message: "USE_EXACT_ALARM is only allowed for alarm and calendar apps. Use SCHEDULE_EXACT_ALARM otherwise.",
      }))
  },
}
