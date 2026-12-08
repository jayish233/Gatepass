import { severityAtLeast, type Severity } from "@gatepass/shared"
import { splitRepo, type GitHubRequest } from "./client.ts"

export const ANNOTATIONS_PER_REQUEST = 50
export const CHECK_NAME = "Store readiness"

export type CheckFinding = {
  ruleId: string
  severity: Severity
  file: string
  line: number
  message: string
  guidelineName: string
  guidelineUrl: string
}
export type Conclusion = "success" | "neutral" | "failure"
type Annotation = {
  path: string
  start_line: number
  end_line: number
  annotation_level: "failure" | "warning" | "notice"
  title: string
  message: string
}

/** Fail at or above the repo's threshold, neutral for anything else found, success when clean. */
export function checkConclusion(severities: Severity[], threshold: Severity): Conclusion {
  if (severities.some((s) => severityAtLeast(s, threshold))) return "failure"
  return severities.length > 0 ? "neutral" : "success"
}

export function toAnnotations(findings: CheckFinding[]): Annotation[] {
  const level = { blocker: "failure", warning: "warning", info: "notice" } as const
  return findings.map((f) => ({
    path: f.file,
    start_line: f.line,
    end_line: f.line,
    annotation_level: level[f.severity],
    title: `${f.ruleId} (${f.severity})`,
    message: `${f.message}\n${f.guidelineName}: ${f.guidelineUrl}`,
  }))
}

export function batches<T>(items: T[], size = ANNOTATIONS_PER_REQUEST): T[][] {
  const out: T[][] = []
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size))
  return out.length > 0 ? out : [[]]
}

export function summary(findings: CheckFinding[], score: number): string {
  if (findings.length === 0) return `Readiness score **${score}**. No store rejection risks found.`
  const rows = findings
    .map((f) => `| ${f.severity} | ${f.ruleId} | \`${f.file}:${f.line}\` | ${f.message.replace(/\|/g, "\\|")} |`)
    .join("\n")
  return `Readiness score **${score}**. ${findings.length} finding(s).\n\n| Severity | Rule | Where | What |\n|---|---|---|---|\n${rows}`
}

export async function createCheckRun(gh: GitHubRequest, fullName: string, headSha: string): Promise<number> {
  const { owner, repo } = splitRepo(fullName)
  const res = await gh.request("POST /repos/{owner}/{repo}/check-runs", {
    owner,
    repo,
    name: CHECK_NAME,
    head_sha: headSha,
    status: "in_progress",
  })
  return Number(res.data.id)
}

/** Completes a check run, sending annotations in batches of 50 (GitHub's per-request cap). */
export async function completeCheckRun(
  gh: GitHubRequest,
  fullName: string,
  checkRunId: number,
  result: { conclusion: Conclusion; title: string; summary: string; findings: CheckFinding[] },
): Promise<void> {
  const { owner, repo } = splitRepo(fullName)
  const parts = batches(toAnnotations(result.findings))
  for (const [i, annotations] of parts.entries()) {
    const last = i === parts.length - 1
    await gh.request("PATCH /repos/{owner}/{repo}/check-runs/{check_run_id}", {
      owner,
      repo,
      check_run_id: checkRunId,
      output: { title: result.title, summary: result.summary.slice(0, 65_000), annotations },
      ...(last ? { status: "completed" as const, conclusion: result.conclusion } : {}),
    })
  }
}
