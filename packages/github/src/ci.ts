import type { CiStatus } from "@gatepass/shared"
import { splitRepo, type GitHubRequest } from "./client.ts"

type Run = { status: string; conclusion: string | null; app: { id: number } | null }
const PASSING = new Set(["success", "neutral", "skipped"])

/** Verified only when every other check on the branch head finished green. Our own check is ignored. */
export function aggregateCi(runs: Run[], ownAppId: number): CiStatus {
  const others = runs.filter((r) => r.app?.id !== ownAppId)
  if (others.some((r) => r.status === "completed" && !PASSING.has(r.conclusion ?? ""))) return "failed"
  if (others.length === 0 || others.some((r) => r.status !== "completed")) return "pending"
  return "verified"
}

export async function branchCiStatus(
  gh: GitHubRequest,
  fullName: string,
  branch: string,
  ownAppId: number,
): Promise<CiStatus> {
  const { owner, repo } = splitRepo(fullName)
  const res = await gh.request("GET /repos/{owner}/{repo}/commits/{ref}/check-runs", {
    owner,
    repo,
    ref: `heads/${branch}`,
    per_page: 100,
  })
  return aggregateCi(res.data.check_runs, ownAppId)
}
