import type { FailThreshold, Severity } from "./contract.ts"

// Request bodies and results lib/contract.ts does not define yet. See docs/assignments/contract-gaps.md.

/** Like the contract's ActionResult, plus "done" for actions that finish inside the request. */
export type ApiActionResult = { state: "pending" | "done"; message: string }

export type SaveRulesRequest = {
  repoId: string
  failThreshold: FailThreshold
  rules: { ruleId: string; enabled: boolean; severityOverride: Severity | null }[]
}

export type SaveSettingsRequest = {
  installationId: string
  notificationEmail: string
  prComments: boolean
}
