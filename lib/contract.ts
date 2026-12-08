/** Shared dashboard contract. Claude Code implements these shapes; this file stays in the Next.js app. */

export type Severity = "blocker" | "warning" | "info"
export type Platform = "ios" | "android" | "flutter" | "react-native" | "expo"
export type ScanStatus = "queued" | "running" | "done" | "failed"
export type FindingStatus = "open" | "fixed" | "dismissed"
export type FailThreshold = Severity
export type FixPrState = "open" | "merged" | "closed"
export type CiStatus = "pending" | "verified" | "failed"
export type ScanTrigger = "push" | "pull_request" | "manual"
export type PageView = "ready" | "empty" | "error"
export type RulePlatform = "ios" | "android" | "common"

export type Guideline = {
  name: string
  url: string
}

export type Installation = {
  id: string
  accountLogin: string
  accountType: "User" | "Organization"
  createdAt: string
  suspendedAt: string | null
}

export type Repo = {
  id: string
  installationId: string
  fullName: string
  defaultBranch: string
  platforms: Platform[]
  enabled: boolean
  failThreshold: FailThreshold
  score: number
  openBlockers: number
  lastScanAt: string | null
  lastScanId: string | null
  lastScanStatus: ScanStatus | null
}

export type Scan = {
  id: string
  repoId: string
  repoFullName: string
  sha: string
  ref: string
  trigger: ScanTrigger
  status: ScanStatus
  score: number
  startedAt: string
  finishedAt: string | null
  checkRunId: string | null
  blockerCount: number
  warningCount: number
  infoCount: number
}

export type Finding = {
  id: string
  scanId: string
  ruleId: string
  ruleVersion: number
  severity: Severity
  file: string
  line: number
  snippet: string
  message: string
  fingerprint: string
  status: FindingStatus
  guideline: Guideline
  fixAvailable: boolean
}

export type FixPr = {
  id: string
  repoId: string
  repoFullName: string
  ruleId: string
  title: string
  prNumber: number
  branch: string
  state: FixPrState
  ciStatus: CiStatus
  createdAt: string
}

export type RuleDefinition = {
  id: string
  platform: RulePlatform
  title: string
  severity: Severity
  guideline: Guideline
  autoFix: boolean
  explanation: string
}

export type RuleSetting = {
  repoId: string
  ruleId: string
  enabled: boolean
  severityOverride: Severity | null
}

export type ConfiguredRule = RuleDefinition & {
  enabled: boolean
  severityOverride: Severity | null
}

export type FindingsPoint = {
  date: string
  blockers: number
  warnings: number
  info: number
}

export type OverviewStats = {
  readinessScore: number
  openBlockers: number
  scansThisWeek: number
  fixPrsMerged: number
}

export type OverviewResponse = {
  stats: OverviewStats
  series: FindingsPoint[]
  repos: Repo[]
}

export type ScanDetail = {
  scan: Scan
  repo: Repo
  findings: Finding[]
  log: string[]
}

export type RulesResponse = {
  repo: Repo
  repos: Repo[]
  failThreshold: FailThreshold
  rules: ConfiguredRule[]
}

export type SettingsResponse = {
  installation: Installation
  notificationEmail: string
  prComments: boolean
}

/** "pending" when the work is queued (re-scan, fix PR); "done" when it finished inside the request. */
export type ActionResult = {
  state: "pending" | "done"
  message: string
}

/** Body of PUT /api/rules. */
export type SaveRulesRequest = {
  repoId: string
  failThreshold: FailThreshold
  rules: { ruleId: string; enabled: boolean; severityOverride: Severity | null }[]
}

/** Body of PUT /api/settings. An empty email turns notifications off. */
export type SaveSettingsRequest = {
  installationId: string
  notificationEmail: string
  prComments: boolean
}

/**
 * Routes Claude Code should serve so `lib/api.ts` can switch off mocks:
 * GET  /api/overview
 * GET  /api/repos
 * GET  /api/repos/:owner/:name
 * GET  /api/scans
 * GET  /api/scans/:id
 * GET  /api/fix-prs
 * GET  /api/rules?repoId=
 * GET  /api/settings
 * POST /api/repos/:id/rescan
 * POST /api/findings/:id/fix-pr
 * POST /api/findings/:id/dismiss
 * PUT  /api/rules
 * PUT  /api/settings
 */
export type DashboardRoute =
  | "/api/overview"
  | "/api/repos"
  | "/api/scans"
  | "/api/fix-prs"
  | "/api/rules"
  | "/api/settings"
