import type { Rule, RuleHit, ScanContext } from "../../types.ts"

// TODO(guideline): from memory, not yet verified. Replace with the level in docs/research/guidelines.md.
export const MIN_TARGET_SDK = 35

const TARGET = /\btargetSdk(?:Version)?\s*(?:=|\s)\s*(\d+)/

function low(ctx: ScanContext): RuleHit[] {
  return ctx
    .grep(TARGET, /(^|\/)build\.gradle(\.kts)?$/)
    .filter((m) => Number(TARGET.exec(m.text)?.[1]) < MIN_TARGET_SDK)
    .map((m) => ({
      file: m.file,
      line: m.line,
      snippet: m.text.trim().slice(0, 200),
      message: `targetSdk ${TARGET.exec(m.text)?.[1]} is below ${MIN_TARGET_SDK}, the target level this check enforces.`,
    }))
}

export const rule: Rule = {
  id: "AND-TARGET-SDK",
  version: 1,
  platform: "android",
  severity: "warning",
  title: "targetSdk below the Play requirement",
  explanation: "targetSdk is below Google Play's current target API requirement.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: { name: "Play target API policy", url: "https://support.google.com/googleplay/android-developer/answer/11926878" },
  detect: low,
  fix(ctx) {
    const files = new Set(low(ctx).map((h) => h.file))
    return [...files].map((path) => ({
      path,
      content: (ctx.read(path) ?? "")
        .split("\n")
        .map((line) => {
          const n = Number(TARGET.exec(line)?.[1])
          return n && n < MIN_TARGET_SDK ? line.replace(String(n), String(MIN_TARGET_SDK)) : line
        })
        .join("\n"),
    }))
  },
}
