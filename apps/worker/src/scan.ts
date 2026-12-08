import { and, eq, findings, repos, ruleSettings, scans } from "@gatepass/db"
import {
  checkConclusion,
  completeCheckRun,
  createCheckRun,
  installationToken,
  splitRepo,
  summary,
  type CheckFinding,
} from "@gatepass/github"
import { createContext, getRule, runRules, type RuleConfig } from "@gatepass/rules"
import { readinessScore, type JobPayload, type ScanJob, type Severity } from "@gatepass/shared"
import { readCommit } from "./checkout.ts"
import type { WorkerDeps } from "./deps.ts"
import { syncInstallation } from "./installation.ts"

/** Dashboard re-scan: scan the default branch head again, even if that commit was scanned. */
export async function runRescan(
  deps: WorkerDeps,
  job: Extract<JobPayload, { kind: "rescan" }>,
  lastAttempt: boolean,
): Promise<void> {
  const [repo] = await deps.db
    .select()
    .from(repos)
    .where(and(eq(repos.id, job.repoId), eq(repos.installationId, job.installationId)))
  if (!repo) throw new Error(`Repo ${job.repoId} is not in installation ${job.installationId}`)
  const gh = await deps.installation(job.installationId)
  const { owner, repo: name } = splitRepo(repo.fullName)
  const head = await gh.request("GET /repos/{owner}/{repo}/branches/{branch}", { owner, repo: name, branch: repo.defaultBranch })
  await runScan(
    deps,
    {
      kind: "scan",
      installationId: job.installationId,
      repoId: repo.id,
      repoFullName: repo.fullName,
      sha: head.data.commit.sha,
      ref: `refs/heads/${repo.defaultBranch}`,
      trigger: "manual",
      force: true,
    },
    lastAttempt,
  )
}

export async function runScan(deps: WorkerDeps, job: ScanJob, lastAttempt: boolean): Promise<void> {
  const { db } = deps
  let repo = (await db.select().from(repos).where(eq(repos.id, job.repoId)))[0]
  if (!repo) {
    await syncInstallation(deps, job.installationId, "created", { scanNewRepos: false })
    repo = (await db.select().from(repos).where(eq(repos.id, job.repoId)))[0]
  }
  if (!repo) throw new Error(`Repo ${job.repoId} is not in installation ${job.installationId}`)
  if (!repo.enabled) return

  // unique(repo_id, sha, trigger) makes re-delivered or retried jobs reuse one scan.
  await db
    .insert(scans)
    .values({ repoId: repo.id, sha: job.sha, ref: job.ref, trigger: job.trigger })
    .onConflictDoNothing()
  const [scan] = await db
    .select()
    .from(scans)
    .where(and(eq(scans.repoId, repo.id), eq(scans.sha, job.sha), eq(scans.trigger, job.trigger)))
  if (!scan) throw new Error("Scan row vanished after insert")
  if (scan.status === "done" && !job.force) return

  const log: string[] = [...scan.log]
  const note = (line: string) => log.push(`${new Date().toISOString()} ${line}`)
  const gh = await deps.installation(job.installationId)
  // A forced re-scan of a finished scan gets a fresh check run; retries reuse the one they started.
  const reuse = job.force && scan.status === "done" ? null : scan.checkRunId
  const checkRunId = reuse ?? (await createCheckRun(gh, repo.fullName, job.sha))
  note(`Scan started for ${job.sha.slice(0, 7)} (${job.trigger})`)
  await db
    .update(scans)
    .set({ status: "running", startedAt: new Date(), checkRunId, log })
    .where(eq(scans.id, scan.id))

  try {
    const files = await readCommit(deps, `scan-${scan.id}`, repo.fullName, job.sha, await installationToken(gh))
    note(`Read ${files.size} files; clone deleted`)
    const ctx = createContext(files)
    note(`Detected: ${ctx.platforms.join(", ") || "no mobile platform"}`)

    const settings = new Map<string, RuleConfig>(
      (await db.select().from(ruleSettings).where(eq(ruleSettings.repoId, repo.id))).map((s) => [
        s.ruleId,
        { enabled: s.enabled, severityOverride: s.severityOverride as Severity | null },
      ]),
    )
    const results = runRules(ctx, settings)
    const dismissed = new Set(
      (
        await db
          .selectDistinct({ fp: findings.fingerprint })
          .from(findings)
          .innerJoin(scans, eq(findings.scanId, scans.id))
          .where(and(eq(scans.repoId, repo.id), eq(findings.status, "dismissed")))
      ).map((r) => r.fp),
    )
    const rows = results.map((r) => ({ ...r, scanId: scan.id, status: dismissed.has(r.fingerprint) ? "dismissed" : "open" }))
    const open = rows.filter((r) => r.status === "open")
    const count = (s: Severity) => open.filter((r) => r.severity === s).length
    const score = readinessScore(count("blocker"), count("warning"))
    note(`${open.length} open finding(s), ${rows.length - open.length} dismissed; score ${score}`)

    await db.transaction(async (tx) => {
      await tx.delete(findings).where(eq(findings.scanId, scan.id)) // a retry rewrites, never duplicates
      if (rows.length) await tx.insert(findings).values(rows)
      await tx
        .update(scans)
        .set({ status: "done", score, finishedAt: new Date(), log })
        .where(eq(scans.id, scan.id))
      await tx
        .update(repos)
        .set({ platforms: [...ctx.platforms] })
        .where(eq(repos.id, repo.id))
    })

    const checkFindings: CheckFinding[] = open.map((f) => {
      const rule = getRule(f.ruleId)
      return { ...f, severity: f.severity, guidelineName: rule?.guideline.name ?? "", guidelineUrl: rule?.guideline.url ?? "" }
    })
    const conclusion = checkConclusion(
      open.map((f) => f.severity),
      repo.failThreshold as Severity,
    )
    await completeCheckRun(gh, repo.fullName, checkRunId, {
      conclusion,
      title: `Readiness ${score} · ${open.length} finding(s)`,
      summary: summary(checkFindings, score),
      findings: checkFindings,
    })
  } catch (error) {
    note(`Scan failed: ${error instanceof Error ? error.message : String(error)}`)
    await db.update(scans).set({ status: "failed", finishedAt: new Date(), log }).where(eq(scans.id, scan.id))
    if (lastAttempt) {
      await completeCheckRun(gh, repo.fullName, checkRunId, {
        conclusion: "neutral",
        title: "Scan failed",
        summary: "The scan could not finish. It will run again on the next push.",
        findings: [],
      })
    }
    throw error
  }
}
