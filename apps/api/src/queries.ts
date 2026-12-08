import { and, count, desc, eq, findings, fixPrs, gte, inArray, installations, repos, ruleSettings, scans, type Db } from "@gatepass/db"
import { allRules, getRule } from "@gatepass/rules"
import type {
  ConfiguredRule,
  FailThreshold,
  Finding,
  FindingsPoint,
  FixPr,
  OverviewResponse,
  Platform,
  Repo,
  RulesResponse,
  Scan,
  ScanDetail,
  ScanStatus,
  SettingsResponse,
  Severity,
} from "@gatepass/shared"

/**
 * Every function takes the installation ids the signed-in user can access and filters on them.
 * An empty list means "nothing", never "everything".
 */
export type Scope = readonly number[]

type ScanRow = typeof scans.$inferSelect
type Counts = Record<Severity, number>
const iso = (d: Date | null) => (d ? d.toISOString() : null)

async function openCounts(db: Db, scanIds: string[]): Promise<Map<string, Counts>> {
  const out = new Map<string, Counts>()
  if (!scanIds.length) return out
  const rows = await db
    .select({ scanId: findings.scanId, severity: findings.severity, n: count() })
    .from(findings)
    .where(and(inArray(findings.scanId, scanIds), eq(findings.status, "open")))
    .groupBy(findings.scanId, findings.severity)
  for (const r of rows) {
    const c = out.get(r.scanId) ?? { blocker: 0, warning: 0, info: 0 }
    c[r.severity as Severity] = r.n
    out.set(r.scanId, c)
  }
  return out
}

export async function listRepos(db: Db, scope: Scope, where: { id?: number; fullName?: string } = {}): Promise<Repo[]> {
  if (!scope.length) return []
  const rows = await db
    .select()
    .from(repos)
    .where(
      and(
        inArray(repos.installationId, [...scope]),
        where.id === undefined ? undefined : eq(repos.id, where.id),
        where.fullName === undefined ? undefined : eq(repos.fullName, where.fullName),
      ),
    )
    .orderBy(repos.fullName)
  if (!rows.length) return []
  const recent = await db
    .select()
    .from(scans)
    .where(inArray(scans.repoId, rows.map((r) => r.id)))
    .orderBy(desc(scans.startedAt))
  const latest = new Map<number, ScanRow>()
  const latestDone = new Map<number, ScanRow>()
  for (const s of recent) {
    if (!latest.has(s.repoId)) latest.set(s.repoId, s)
    if (s.status === "done" && !latestDone.has(s.repoId)) latestDone.set(s.repoId, s)
  }
  const counts = await openCounts(db, [...latestDone.values()].map((s) => s.id))
  return rows.map((r) => {
    const last = latest.get(r.id)
    const done = latestDone.get(r.id)
    return {
      id: String(r.id),
      installationId: String(r.installationId),
      fullName: r.fullName,
      defaultBranch: r.defaultBranch,
      platforms: r.platforms as Platform[],
      enabled: r.enabled,
      failThreshold: r.failThreshold as FailThreshold,
      score: done?.score ?? 0,
      openBlockers: done ? (counts.get(done.id)?.blocker ?? 0) : 0,
      lastScanAt: iso(last?.startedAt ?? null),
      lastScanId: last?.id ?? null,
      lastScanStatus: (last?.status as ScanStatus | undefined) ?? null,
    }
  })
}

export async function listScans(db: Db, scope: Scope, where: { repoId?: number; scanId?: string } = {}): Promise<Scan[]> {
  if (!scope.length) return []
  const rows = await db
    .select({ scan: scans, fullName: repos.fullName })
    .from(scans)
    .innerJoin(repos, eq(scans.repoId, repos.id))
    .where(
      and(
        inArray(repos.installationId, [...scope]),
        where.repoId === undefined ? undefined : eq(scans.repoId, where.repoId),
        where.scanId === undefined ? undefined : eq(scans.id, where.scanId),
      ),
    )
    .orderBy(desc(scans.startedAt))
    .limit(200)
  const counts = await openCounts(db, rows.map((r) => r.scan.id))
  return rows.map(({ scan, fullName }) => {
    const c = counts.get(scan.id) ?? { blocker: 0, warning: 0, info: 0 }
    return {
      id: scan.id,
      repoId: String(scan.repoId),
      repoFullName: fullName,
      sha: scan.sha,
      ref: scan.ref,
      trigger: scan.trigger as Scan["trigger"],
      status: scan.status as ScanStatus,
      score: scan.score ?? 0,
      startedAt: scan.startedAt.toISOString(),
      finishedAt: iso(scan.finishedAt),
      checkRunId: scan.checkRunId === null ? null : String(scan.checkRunId),
      blockerCount: c.blocker,
      warningCount: c.warning,
      infoCount: c.info,
    }
  })
}

export function toFinding(row: typeof findings.$inferSelect): Finding {
  const rule = getRule(row.ruleId)
  return {
    id: row.id,
    scanId: row.scanId,
    ruleId: row.ruleId,
    ruleVersion: row.ruleVersion,
    severity: row.severity as Severity,
    file: row.file,
    line: row.line,
    snippet: row.snippet,
    message: row.message,
    fingerprint: row.fingerprint,
    status: row.status as Finding["status"],
    guideline: rule?.guideline ?? { name: row.ruleId, url: "" },
    fixAvailable: Boolean(rule?.fix),
  }
}

export async function getScanDetail(db: Db, scope: Scope, scanId: string): Promise<ScanDetail | null> {
  const [scan] = await listScans(db, scope, { scanId })
  if (!scan) return null
  const [repo] = await listRepos(db, scope, { id: Number(scan.repoId) })
  if (!repo) return null
  const [row] = await db.select({ log: scans.log }).from(scans).where(eq(scans.id, scanId))
  const open = await db
    .select()
    .from(findings)
    .where(and(eq(findings.scanId, scanId), eq(findings.status, "open")))
    .orderBy(findings.file, findings.line)
  return { scan, repo, findings: open.map(toFinding), log: row?.log ?? [] }
}

export async function listFixPrs(db: Db, scope: Scope): Promise<FixPr[]> {
  if (!scope.length) return []
  const rows = await db
    .select({ pr: fixPrs, fullName: repos.fullName })
    .from(fixPrs)
    .innerJoin(repos, eq(fixPrs.repoId, repos.id))
    .where(inArray(repos.installationId, [...scope]))
    .orderBy(desc(fixPrs.createdAt))
  return rows.map(({ pr, fullName }) => ({
    id: pr.id,
    repoId: String(pr.repoId),
    repoFullName: fullName,
    ruleId: pr.ruleId,
    title: pr.title,
    prNumber: pr.prNumber,
    branch: pr.branch,
    state: pr.state as FixPr["state"],
    ciStatus: pr.ciStatus as FixPr["ciStatus"],
    createdAt: pr.createdAt.toISOString(),
  }))
}

const DAY = 86_400_000
const label = (d: Date) => d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })

/** Open findings per day: for each day, each repo's latest finished scan up to that day, summed. */
export async function findingsSeries(db: Db, scope: Scope, now: Date, days = 7): Promise<FindingsPoint[]> {
  if (!scope.length) return []
  // shortcut: reads every finished scan for the user's repos; window it in SQL once history grows.
  const done = await db
    .select({ id: scans.id, repoId: scans.repoId, finishedAt: scans.finishedAt })
    .from(scans)
    .innerJoin(repos, eq(scans.repoId, repos.id))
    .where(and(inArray(repos.installationId, [...scope]), eq(scans.status, "done")))
    .orderBy(scans.finishedAt)
  const counts = await openCounts(db, done.map((s) => s.id))
  const today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate())
  return Array.from({ length: days }, (_, i) => {
    const end = today - (days - 1 - i) * DAY + DAY
    const latest = new Map<number, string>()
    for (const s of done) if (s.finishedAt && s.finishedAt.getTime() < end) latest.set(s.repoId, s.id)
    const point = { date: label(new Date(end - DAY)), blockers: 0, warnings: 0, info: 0 }
    for (const id of latest.values()) {
      const c = counts.get(id)
      point.blockers += c?.blocker ?? 0
      point.warnings += c?.warning ?? 0
      point.info += c?.info ?? 0
    }
    return point
  })
}

export async function getOverview(db: Db, scope: Scope, now: Date): Promise<OverviewResponse> {
  const repoList = await listRepos(db, scope)
  const ids = repoList.map((r) => Number(r.id))
  const [week] = ids.length
    ? await db
        .select({ n: count() })
        .from(scans)
        .where(and(inArray(scans.repoId, ids), gte(scans.startedAt, new Date(now.getTime() - 7 * DAY))))
    : [{ n: 0 }]
  const merged = (await listFixPrs(db, scope)).filter((p) => p.state === "merged").length
  return {
    stats: {
      readinessScore: repoList.length ? Math.round(repoList.reduce((s, r) => s + r.score, 0) / repoList.length) : 0,
      openBlockers: repoList.reduce((s, r) => s + r.openBlockers, 0),
      scansThisWeek: week?.n ?? 0,
      fixPrsMerged: merged,
    },
    series: await findingsSeries(db, scope, now),
    repos: repoList,
  }
}

export async function getRules(db: Db, scope: Scope, repoId?: number): Promise<RulesResponse | null> {
  const repoList = await listRepos(db, scope)
  const repo = repoList.find((r) => Number(r.id) === repoId) ?? (repoId === undefined ? repoList[0] : undefined)
  if (!repo) return null
  const settings = await db.select().from(ruleSettings).where(eq(ruleSettings.repoId, Number(repo.id)))
  const rules: ConfiguredRule[] = allRules.map((rule) => {
    const s = settings.find((x) => x.ruleId === rule.id)
    return {
      id: rule.id,
      platform: rule.platform,
      title: rule.title,
      severity: rule.severity,
      guideline: rule.guideline,
      autoFix: Boolean(rule.fix),
      explanation: rule.explanation,
      enabled: s?.enabled ?? true,
      severityOverride: (s?.severityOverride as Severity | null) ?? null,
    }
  })
  return { repo, repos: repoList, failThreshold: repo.failThreshold, rules }
}

export async function getSettings(db: Db, scope: Scope): Promise<SettingsResponse | null> {
  if (!scope.length) return null
  const [inst] = await db
    .select()
    .from(installations)
    .where(inArray(installations.id, [...scope]))
    .orderBy(installations.createdAt)
    .limit(1)
  if (!inst) return null
  return {
    installation: {
      id: String(inst.id),
      accountLogin: inst.accountLogin,
      accountType: inst.accountType,
      createdAt: inst.createdAt.toISOString(),
      suspendedAt: iso(inst.suspendedAt),
    },
    notificationEmail: inst.notificationEmail,
    prComments: inst.prComments,
  }
}

/** The finding, if it belongs to a repo in scope. */
export async function findingInScope(db: Db, scope: Scope, findingId: string) {
  if (!scope.length) return null
  const [row] = await db
    .select({ finding: findings, installationId: repos.installationId })
    .from(findings)
    .innerJoin(scans, eq(findings.scanId, scans.id))
    .innerJoin(repos, eq(scans.repoId, repos.id))
    .where(and(eq(findings.id, findingId), inArray(repos.installationId, [...scope])))
  return row ?? null
}
