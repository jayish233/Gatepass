import { describe, expect, it } from "vitest"
import { aggregateCi } from "./ci.ts"
import { batches, checkConclusion, completeCheckRun, type CheckFinding } from "./checks.ts"
import type { GitHubRequest } from "./client.ts"
import { assertFixBranch, fixBranchName, openFixPr } from "./fixes.ts"

type Call = { route: string; params: Record<string, unknown> }
function fakeGitHub(responses: Record<string, unknown> = {}) {
  const calls: Call[] = []
  const gh = {
    request: async (route: string, params: Record<string, unknown>) => {
      calls.push({ route, params })
      return { data: responses[route] ?? {} }
    },
  } as unknown as GitHubRequest
  return { gh, calls }
}

const finding = (i: number): CheckFinding => ({
  ruleId: "R",
  severity: "warning",
  file: "a.xml",
  line: i + 1,
  message: "m",
  guidelineName: "g",
  guidelineUrl: "u",
})

describe("checkConclusion", () => {
  it("maps severities to pass / neutral / fail by threshold", () => {
    expect(checkConclusion([], "blocker")).toBe("success")
    expect(checkConclusion(["warning"], "blocker")).toBe("neutral")
    expect(checkConclusion(["warning"], "warning")).toBe("failure")
    expect(checkConclusion(["info", "blocker"], "blocker")).toBe("failure")
  })
})

describe("completeCheckRun", () => {
  it("sends annotations at most 50 per request and completes on the last one", async () => {
    const { gh, calls } = fakeGitHub()
    const findings = Array.from({ length: 120 }, (_, i) => finding(i))
    await completeCheckRun(gh, "acme/app", 9, { conclusion: "neutral", title: "t", summary: "s", findings })
    const sizes = calls.map((c) => (c.params.output as { annotations: unknown[] }).annotations.length)
    expect(sizes).toEqual([50, 50, 20])
    expect(calls.map((c) => c.params.conclusion)).toEqual([undefined, undefined, "neutral"])
  })

  it("still completes with no findings", async () => {
    const { gh, calls } = fakeGitHub()
    await completeCheckRun(gh, "acme/app", 9, { conclusion: "success", title: "t", summary: "s", findings: [] })
    expect(calls).toHaveLength(1)
    expect(calls[0]?.params.status).toBe("completed")
  })

  it("batches evenly", () => {
    expect(batches([1, 2, 3], 2)).toEqual([[1, 2], [3]])
  })
})

describe("aggregateCi", () => {
  const run = (status: string, conclusion: string | null, appId = 1) => ({ status, conclusion, app: { id: appId } })
  it("ignores our own check and waits for the rest", () => {
    expect(aggregateCi([run("completed", "failure", 99)], 99)).toBe("pending")
    expect(aggregateCi([run("completed", "success"), run("in_progress", null)], 99)).toBe("pending")
    expect(aggregateCi([run("completed", "success"), run("completed", "skipped")], 99)).toBe("verified")
    expect(aggregateCi([run("completed", "success"), run("completed", "failure")], 99)).toBe("failed")
  })
})

describe("fix PRs", () => {
  it("never writes outside store-guard/fix-* or to the default branch", async () => {
    expect(() => assertFixBranch("main", "main")).toThrow()
    expect(() => assertFixBranch("feature/x", "main")).toThrow()
    const { gh, calls } = fakeGitHub()
    await expect(
      openFixPr(gh, { fullName: "acme/app", baseBranch: "main", baseSha: "abc", branch: "main", title: "t", body: "b", changes: [{ path: "a", content: "b" }] }),
    ).rejects.toThrow()
    expect(calls).toHaveLength(0)
  })

  it("commits to a fix branch and opens a PR against the default branch", async () => {
    const { gh, calls } = fakeGitHub({
      "GET /repos/{owner}/{repo}/git/commits/{commit_sha}": { tree: { sha: "tree0" } },
      "POST /repos/{owner}/{repo}/git/trees": { sha: "tree1" },
      "POST /repos/{owner}/{repo}/git/commits": { sha: "commit1" },
      "GET /repos/{owner}/{repo}/pulls": [],
      "POST /repos/{owner}/{repo}/pulls": { number: 12 },
    })
    const branch = fixBranchName("AND-TARGET-SDK", "abcdef0123")
    expect(branch).toBe("store-guard/fix-AND-TARGET-SDK-abcdef0")
    const pr = await openFixPr(gh, {
      fullName: "acme/app",
      baseBranch: "main",
      baseSha: "abcdef0123",
      branch,
      title: "t",
      body: "b",
      changes: [{ path: "android/app/build.gradle", content: "x" }],
    })
    expect(pr.number).toBe(12)
    const ref = calls.find((c) => c.route === "POST /repos/{owner}/{repo}/git/refs")
    expect(ref?.params.ref).toBe(`refs/heads/${branch}`)
    expect(calls.find((c) => c.route === "POST /repos/{owner}/{repo}/pulls")?.params).toMatchObject({ head: branch, base: "main" })
  })
})
