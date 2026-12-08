import { and, eq, findings, fixPrs, repos, scans } from "@gatepass/db"
import { branchCiStatus, fixBranchName, installationToken, openFixPr, splitRepo } from "@gatepass/github"
import { createContext, getRule } from "@gatepass/rules"
import type { JobPayload } from "@gatepass/shared"
import { readCommit } from "./checkout.ts"
import type { WorkerDeps } from "./deps.ts"

type FixJob = Extract<JobPayload, { kind: "fix_pr" }>
type CiJob = Extract<JobPayload, { kind: "ci_status" }>
type PrStateJob = Extract<JobPayload, { kind: "pr_state" }>

/** Opens a PR with a rule's deterministic fix, on a store-guard/fix-* branch off the default branch's head. */
export async function runFixPr(deps: WorkerDeps, job: FixJob): Promise<void> {
  const { db } = deps
  const [row] = await db
    .select({ finding: findings, repo: repos })
    .from(findings)
    .innerJoin(scans, eq(findings.scanId, scans.id))
    .innerJoin(repos, eq(scans.repoId, repos.id))
    .where(and(eq(findings.id, job.findingId), eq(repos.installationId, job.installationId)))
  if (!row) throw new Error(`Finding ${job.findingId} not found in installation ${job.installationId}`)
  const { finding, repo } = row
  const rule = getRule(finding.ruleId)
  if (!rule?.fix) throw new Error(`${finding.ruleId} has no deterministic fix`)

  const open = await db
    .select({ id: fixPrs.id })
    .from(fixPrs)
    .where(and(eq(fixPrs.repoId, repo.id), eq(fixPrs.ruleId, rule.id), eq(fixPrs.state, "open")))
  if (open.length) return

  const gh = await deps.installation(job.installationId)
  const { owner, repo: name } = splitRepo(repo.fullName)
  const head = await gh.request("GET /repos/{owner}/{repo}/branches/{branch}", { owner, repo: name, branch: repo.defaultBranch })
  const baseSha = head.data.commit.sha
  const files = await readCommit(deps, `fix-${finding.id}`, repo.fullName, baseSha, await installationToken(gh))
  const changes = rule.fix(createContext(files))
  if (!changes.length) return // already fixed on the default branch

  const branch = fixBranchName(rule.id, baseSha)
  const title = `${rule.title}: fix ${rule.id}`
  const pr = await openFixPr(gh, {
    fullName: repo.fullName,
    baseBranch: repo.defaultBranch,
    baseSha,
    branch,
    title,
    body: prBody(rule.id, rule.explanation, rule.guideline, changes.map((c) => c.path)),
    changes,
  })
  await db
    .insert(fixPrs)
    .values({ repoId: repo.id, ruleId: rule.id, title, prNumber: pr.number, branch })
    .onConflictDoUpdate({ target: [fixPrs.repoId, fixPrs.branch], set: { prNumber: pr.number, state: "open" } })
}

export async function runCiStatus(deps: WorkerDeps, job: CiJob): Promise<void> {
  const [row] = await deps.db
    .select({ fix: fixPrs, fullName: repos.fullName })
    .from(fixPrs)
    .innerJoin(repos, eq(fixPrs.repoId, repos.id))
    .where(and(eq(fixPrs.repoId, job.repoId), eq(fixPrs.branch, job.branch)))
  if (!row) return
  const gh = await deps.installation(job.installationId)
  const ciStatus = await branchCiStatus(gh, row.fullName, job.branch, deps.appId)
  await deps.db.update(fixPrs).set({ ciStatus }).where(eq(fixPrs.id, row.fix.id))
}

export async function runPrState(deps: WorkerDeps, job: PrStateJob): Promise<void> {
  await deps.db
    .update(fixPrs)
    .set({ state: job.merged ? "merged" : "closed" })
    .where(and(eq(fixPrs.repoId, job.repoId), eq(fixPrs.prNumber, job.prNumber)))
}

function prBody(ruleId: string, explanation: string, guideline: { name: string; url: string }, paths: string[]): string {
  return [
    `**${ruleId}**: ${explanation}`,
    "",
    `Guideline: [${guideline.name}](${guideline.url})`,
    "",
    "Changed files:",
    ...paths.map((p) => `- \`${p}\``),
    "",
    "**Before merging:** replace every `TODO` this PR adds and check the change matches how your app behaves.",
    "This PR is marked Verified once your repo's own CI passes on this branch.",
  ].join("\n")
}
