import { FIX_BRANCH_PREFIX, type JobPayload, type ScanJob } from "@gatepass/shared"

type Repository = { id: number; full_name: string; default_branch: string }
type Payload = {
  action?: string
  installation?: { id: number }
  repository?: Repository
  ref?: string
  after?: string
  deleted?: boolean
  pull_request?: { number: number; merged: boolean; head: { sha: string; ref: string } }
  repositories_added?: { id: number }[]
  repositories_removed?: { id: number }[]
  check_suite?: { head_branch: string | null; conclusion: string | null }
  workflow_run?: { head_branch: string | null; conclusion: string | null }
}

const SCAN_PR_ACTIONS = new Set(["opened", "synchronize", "reopened"])
const INSTALL_ACTIONS = new Set(["created", "deleted", "suspend", "unsuspend", "new_permissions_accepted"])

/** Maps one GitHub webhook to the jobs it needs. Pure: no I/O, so the ack path stays fast. */
export function toJobs(event: string, body: Payload): JobPayload[] {
  const installationId = body.installation?.id
  if (!installationId) return []
  const repo = body.repository

  switch (event) {
    case "push": {
      if (!repo || body.deleted || !body.after || /^0+$/.test(body.after)) return []
      if (body.ref !== `refs/heads/${repo.default_branch}`) return []
      return [scan(installationId, repo, body.after, body.ref, "push")]
    }
    case "pull_request": {
      const pr = body.pull_request
      if (!repo || !pr) return []
      if (body.action === "closed" && pr.head.ref.startsWith(FIX_BRANCH_PREFIX)) {
        return [{ kind: "pr_state", repoId: repo.id, prNumber: pr.number, merged: pr.merged, closed: true }]
      }
      if (!SCAN_PR_ACTIONS.has(body.action ?? "")) return []
      return [{ ...scan(installationId, repo, pr.head.sha, `refs/pull/${pr.number}/head`, "pull_request"), headBranch: pr.head.ref }]
    }
    case "installation":
      return INSTALL_ACTIONS.has(body.action ?? "")
        ? [{ kind: "sync_installation", installationId, action: body.action ?? "" }]
        : []
    case "installation_repositories":
      return [
        {
          kind: "sync_installation",
          installationId,
          action: body.action ?? "",
          repoIds: [...(body.repositories_added ?? []), ...(body.repositories_removed ?? [])].map((r) => r.id),
        },
      ]
    case "check_suite":
    case "workflow_run": {
      const run = body.check_suite ?? body.workflow_run
      if (!repo || body.action !== "completed" || !run?.head_branch?.startsWith(FIX_BRANCH_PREFIX)) return []
      return [{ kind: "ci_status", installationId, repoId: repo.id, branch: run.head_branch }]
    }
    default:
      return []
  }
}

function scan(
  installationId: number,
  repo: Repository,
  sha: string,
  ref: string,
  trigger: "push" | "pull_request",
): ScanJob {
  return { kind: "scan", installationId, repoId: repo.id, repoFullName: repo.full_name, sha, ref, trigger }
}
