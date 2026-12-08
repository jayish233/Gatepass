import type {
  ActionResult,
  FailThreshold,
  FixPr,
  OverviewResponse,
  PageView,
  Repo,
  RulesResponse,
  Scan,
  ScanDetail,
  SettingsResponse,
} from "@/lib/contract"
import {
  findings,
  fixPrs,
  installation,
  repos,
  ruleSettings,
  rules,
  scanLogs,
  scans,
  series,
  settingsDefaults,
} from "@/lib/mock/data"

const pending = (message: string): ActionResult => ({
  state: "pending",
  message,
})

function averageScore(list: Repo[]): number {
  if (list.length === 0) return 0
  const total = list.reduce((sum, repo) => sum + repo.score, 0)
  return Math.round(total / list.length)
}

export async function getShell() {
  return {
    accountLogin: installation.accountLogin,
    repos,
    scanLabels: Object.fromEntries(scans.map((scan) => [scan.id, scan.sha])),
  }
}

export async function getOverview(view: PageView = "ready"): Promise<OverviewResponse> {
  if (view === "empty") {
    return {
      stats: {
        readinessScore: 0,
        openBlockers: 0,
        scansThisWeek: 0,
        fixPrsMerged: 0,
      },
      series: [],
      repos: [],
    }
  }

  return {
    stats: {
      readinessScore: averageScore(repos),
      openBlockers: repos.reduce((sum, repo) => sum + repo.openBlockers, 0),
      scansThisWeek: scans.length,
      fixPrsMerged: fixPrs.filter((pull) => pull.state === "merged").length,
    },
    series,
    repos,
  }
}

export async function getRepos(view: PageView = "ready"): Promise<Repo[]> {
  return view === "empty" ? [] : repos
}

export async function getRepo(fullName: string): Promise<Repo | null> {
  return repos.find((repo) => repo.fullName === fullName) ?? null
}

export async function getScans(view: PageView = "ready"): Promise<Scan[]> {
  if (view === "empty") return []
  return [...scans].sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function getScansForRepo(repoId: string): Promise<Scan[]> {
  return scans
    .filter((scan) => scan.repoId === repoId)
    .sort((a, b) => b.startedAt.localeCompare(a.startedAt))
}

export async function getScan(id: string): Promise<ScanDetail | null> {
  const scan = scans.find((item) => item.id === id)
  if (!scan) return null
  const repo = repos.find((item) => item.id === scan.repoId)
  if (!repo) return null
  return {
    scan,
    repo,
    findings: findings.filter((item) => item.scanId === id && item.status === "open"),
    log: scanLogs[id] ?? [],
  }
}

export async function getFixPrs(view: PageView = "ready"): Promise<FixPr[]> {
  return view === "empty" ? [] : fixPrs
}

export async function getRules(repoId?: string): Promise<RulesResponse | null> {
  const repo = repos.find((item) => item.id === repoId) ?? repos[0]
  if (!repo) return null
  const settings = ruleSettings.filter((item) => item.repoId === repo.id)
  return {
    repo,
    repos,
    failThreshold: repo.failThreshold,
    rules: rules.map((rule) => {
      const setting = settings.find((item) => item.ruleId === rule.id)
      return {
        ...rule,
        enabled: setting?.enabled ?? true,
        severityOverride: setting?.severityOverride ?? null,
      }
    }),
  }
}

export async function getSettings(view: PageView = "ready"): Promise<SettingsResponse | null> {
  if (view === "empty") return null
  return {
    installation,
    notificationEmail: settingsDefaults.notificationEmail,
    prComments: settingsDefaults.prComments,
  }
}

export async function requestRescan(repoFullName: string): Promise<ActionResult> {
  return pending(
    `Re-scan for ${repoFullName} is pending. The backend is not connected, so no check run was created.`,
  )
}

export async function requestFixPr(ruleId: string): Promise<ActionResult> {
  return pending(
    `Fix PR for ${ruleId} is pending. The backend is not connected, so no pull request was opened.`,
  )
}

export async function requestDismiss(ruleId: string): Promise<ActionResult> {
  return pending(
    `Dismiss for ${ruleId} is pending. The backend is not connected, so the finding is still open.`,
  )
}

export async function requestSaveRules(
  repoFullName: string,
  failThreshold: FailThreshold,
): Promise<ActionResult> {
  return pending(
    `Rule changes for ${repoFullName} are pending at the ${failThreshold} threshold. The backend is not connected, so nothing was saved.`,
  )
}

export async function requestSaveSettings(): Promise<ActionResult> {
  return pending(
    "Settings are pending. The backend is not connected, so nothing was saved.",
  )
}

export async function requestUninstall(): Promise<ActionResult> {
  return pending(
    "Uninstall is pending. The backend is not connected, so the GitHub App is still installed.",
  )
}

export async function requestSignIn(): Promise<ActionResult> {
  return pending(
    "GitHub sign-in is pending. Auth.js is owned by the backend and is not connected yet.",
  )
}
