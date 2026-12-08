import { FIX_BRANCH_PREFIX } from "@gatepass/shared"
import { splitRepo, type GitHubRequest } from "./client.ts"

export type FixChange = { path: string; content: string }
export type FixPrInput = {
  fullName: string
  baseBranch: string
  baseSha: string
  branch: string
  title: string
  body: string
  changes: FixChange[]
}

export function fixBranchName(ruleId: string, sha: string): string {
  return `${FIX_BRANCH_PREFIX}${ruleId}-${sha.slice(0, 7)}`
}

/** Refuses anything that could write to the default branch. */
export function assertFixBranch(branch: string, baseBranch: string): void {
  if (!branch.startsWith(FIX_BRANCH_PREFIX) || branch === baseBranch) {
    throw new Error(`Refusing to write to ${branch}: fixes only go to ${FIX_BRANCH_PREFIX}* branches`)
  }
}

/** Commits the changes on a fix branch via the Git Data API and opens (or reuses) the PR. */
export async function openFixPr(gh: GitHubRequest, input: FixPrInput): Promise<{ number: number }> {
  assertFixBranch(input.branch, input.baseBranch)
  if (input.changes.length === 0) throw new Error("A fix PR needs at least one change")
  const { owner, repo } = splitRepo(input.fullName)

  const base = await gh.request("GET /repos/{owner}/{repo}/git/commits/{commit_sha}", {
    owner,
    repo,
    commit_sha: input.baseSha,
  })
  const tree = await gh.request("POST /repos/{owner}/{repo}/git/trees", {
    owner,
    repo,
    base_tree: base.data.tree.sha,
    tree: input.changes.map((c) => ({ path: c.path, mode: "100644" as const, type: "blob" as const, content: c.content })),
  })
  const commit = await gh.request("POST /repos/{owner}/{repo}/git/commits", {
    owner,
    repo,
    message: input.title,
    tree: tree.data.sha,
    parents: [input.baseSha],
  })

  try {
    await gh.request("POST /repos/{owner}/{repo}/git/refs", {
      owner,
      repo,
      ref: `refs/heads/${input.branch}`,
      sha: commit.data.sha,
    })
  } catch (error) {
    if (status(error) !== 422) throw error
    // Branch exists from an earlier attempt; it is ours (fix prefix checked above), so move it.
    await gh.request("PATCH /repos/{owner}/{repo}/git/refs/{ref}", {
      owner,
      repo,
      ref: `heads/${input.branch}`,
      sha: commit.data.sha,
      force: true,
    })
  }

  const open = await gh.request("GET /repos/{owner}/{repo}/pulls", {
    owner,
    repo,
    head: `${owner}:${input.branch}`,
    state: "open",
  })
  const existing = open.data[0]
  if (existing) return { number: existing.number }

  const pr = await gh.request("POST /repos/{owner}/{repo}/pulls", {
    owner,
    repo,
    title: input.title,
    head: input.branch,
    base: input.baseBranch,
    body: input.body,
  })
  return { number: pr.data.number }
}

function status(error: unknown): number | undefined {
  return typeof error === "object" && error !== null && "status" in error ? Number(error.status) : undefined
}
