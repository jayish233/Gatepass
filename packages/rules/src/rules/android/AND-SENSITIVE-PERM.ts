import { manifests } from "../../helpers.ts"
import type { Rule } from "../../types.ts"

// TODO(guideline): verify this list against docs/research/guidelines.md.
const SENSITIVE = [
  "QUERY_ALL_PACKAGES",
  "MANAGE_EXTERNAL_STORAGE",
  "READ_SMS",
  "RECEIVE_SMS",
  "SEND_SMS",
  "READ_CALL_LOG",
  "WRITE_CALL_LOG",
  "ACCESS_BACKGROUND_LOCATION",
  "REQUEST_INSTALL_PACKAGES",
]
const PERM = new RegExp(`<uses-permission[^>]*android\\.permission\\.(${SENSITIVE.join("|")})\\b`)

export const rule: Rule = {
  id: "AND-SENSITIVE-PERM",
  version: 1,
  platform: "android",
  severity: "warning",
  title: "Sensitive permission needs a Play declaration",
  explanation: "A sensitive permission is declared and needs a Play Console declaration.",
  // TODO(guideline): copy name, URL and check date from docs/research/guidelines.md once published.
  guideline: { name: "Play permissions policy", url: "https://support.google.com/googleplay/android-developer/answer/9214102" },
  detect(ctx) {
    const files = new Set(manifests(ctx))
    return ctx
      .grep(PERM)
      .filter((m) => files.has(m.file))
      .map((m) => ({
        file: m.file,
        line: m.line,
        snippet: m.text.trim().slice(0, 200),
        message: `${PERM.exec(m.text)?.[1]} needs a permission declaration in Play Console, or remove it.`,
      }))
  },
}
