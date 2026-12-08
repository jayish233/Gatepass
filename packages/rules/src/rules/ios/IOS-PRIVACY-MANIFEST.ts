import { IOS_SOURCE, mainInfoPlist } from "../../helpers.ts"
import type { Rule, RuleHit, ScanContext } from "../../types.ts"

/** Required-reason API categories and how to spot them. TODO(guideline): verify the list. */
const APIS: { category: string; pattern: RegExp; deps: string[] }[] = [
  { category: "NSPrivacyAccessedAPICategoryUserDefaults", pattern: /\b(NS)?UserDefaults\b/, deps: ["shared_preferences"] },
  { category: "NSPrivacyAccessedAPICategorySystemBootTime", pattern: /systemUptime|mach_absolute_time/, deps: [] },
  { category: "NSPrivacyAccessedAPICategoryFileTimestamp", pattern: /\b(creationDate|modificationDate)\b/, deps: [] },
  { category: "NSPrivacyAccessedAPICategoryDiskSpace", pattern: /NSFileSystemFreeSize|volumeAvailableCapacity/, deps: [] },
]

function found(ctx: ScanContext): { category: string; hit: RuleHit }[] {
  if (!mainInfoPlist(ctx)) return []
  if (ctx.files.some((p) => p.endsWith("PrivacyInfo.xcprivacy") && !p.includes("Pods/"))) return []
  return APIS.flatMap(({ category, pattern, deps }) => {
    const use = ctx.grep(pattern, IOS_SOURCE)[0]
    const dep = deps.find((d) => ctx.deps.has(d))
    if (!use && !dep) return []
    const where = use
      ? { file: use.file, line: use.line, snippet: use.text.trim().slice(0, 200) }
      : { file: ctx.files.find((p) => /(^|\/)(pubspec\.yaml|package\.json)$/.test(p)) ?? "", line: 1, snippet: dep ?? "" }
    return [{ category, hit: { ...where, message: `Uses a required-reason API (${category}) and the app has no PrivacyInfo.xcprivacy.` } }]
  })
}

export const rule: Rule = {
  id: "IOS-PRIVACY-MANIFEST",
  version: 1,
  platform: "ios",
  severity: "warning",
  title: "Missing privacy manifest",
  explanation: "A required-reason API or listed SDK is present without PrivacyInfo.xcprivacy.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: {
    name: "Apple privacy manifest requirements",
    url: "https://developer.apple.com/documentation/bundleresources/privacy-manifest-files",
  },
  detect: (ctx) => found(ctx).map((f) => f.hit),
  fix(ctx) {
    const plist = mainInfoPlist(ctx)
    const categories = [...new Set(found(ctx).map((f) => f.category))]
    if (!plist || categories.length === 0) return []
    const dir = plist.includes("/") ? plist.slice(0, plist.lastIndexOf("/") + 1) : ""
    const entries = categories
      .map(
        (c) =>
          `\t\t<dict>\n\t\t\t<key>NSPrivacyAccessedAPIType</key>\n\t\t\t<string>${c}</string>\n` +
          `\t\t\t<key>NSPrivacyAccessedAPITypeReasons</key>\n\t\t\t<array>\n` +
          `\t\t\t\t<string>TODO: pick the approved reason code</string>\n\t\t\t</array>\n\t\t</dict>\n`,
      )
      .join("")
    const content =
      `<?xml version="1.0" encoding="UTF-8"?>\n` +
      `<!DOCTYPE plist PUBLIC "-//Apple//DTD PLIST 1.0//EN" "http://www.apple.com/DTDs/PropertyList-1.0.dtd">\n` +
      `<plist version="1.0">\n<dict>\n\t<key>NSPrivacyTracking</key>\n\t<false/>\n` +
      `\t<key>NSPrivacyTrackingDomains</key>\n\t<array/>\n\t<key>NSPrivacyCollectedDataTypes</key>\n\t<array/>\n` +
      `\t<key>NSPrivacyAccessedAPITypes</key>\n\t<array>\n${entries}\t</array>\n</dict>\n</plist>\n`
    return [{ path: `${dir}PrivacyInfo.xcprivacy`, content }]
  },
}
