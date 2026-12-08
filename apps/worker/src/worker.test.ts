import { existsSync } from "node:fs"
import { cp } from "node:fs/promises"
import { fileURLToPath } from "node:url"
import { beforeEach, describe, expect, it } from "vitest"
import { enqueue, findings, fixPrs, installations, jobs, repos, scans, eq, type Db } from "@gatepass/db"
import { createTestDb } from "@gatepass/db/testing"
import type { ScanJob } from "@gatepass/shared"
import type { InstallationClient, WorkerDeps } from "./deps.ts"
import { runScan } from "./scan.ts"
import { workOnce } from "./worker.ts"

const fixture = fileURLToPath(new URL("../../../packages/rules/fixtures/X-DEBUG-FLAGS/positive", import.meta.url))
type Call = { route: string; params: Record<string, unknown> }

function setup(db: Db, opts: { checkoutFails?: boolean } = {}) {
  const calls: Call[] = []
  const dirs: string[] = []
  const responses: Record<string, unknown> = {
    "POST /repos/{owner}/{repo}/check-runs": { id: 555 },
    "GET /repos/{owner}/{repo}/branches/{branch}": { commit: { sha: "feedface00" } },
    "GET /repos/{owner}/{repo}/git/commits/{commit_sha}": { tree: { sha: "t0" } },
    "POST /repos/{owner}/{repo}/git/trees": { sha: "t1" },
    "POST /repos/{owner}/{repo}/git/commits": { sha: "c1" },
    "GET /repos/{owner}/{repo}/pulls": [],
    "POST /repos/{owner}/{repo}/pulls": { number: 31 },
  }
  const client = {
    request: async (route: string, params: Record<string, unknown>) => {
      calls.push({ route, params })
      return { data: responses[route] ?? {} }
    },
    auth: async () => ({ token: "ghs_secret" }),
  } as unknown as InstallationClient
  const deps: WorkerDeps = {
    db,
    installation: async () => client,
    app: client,
    appId: 1,
    checkout: async (dir, _name, _sha, token) => {
      expect(token).toBe("ghs_secret")
      dirs.push(dir)
      if (opts.checkoutFails) throw new Error("network down")
      await cp(fixture, dir, { recursive: true })
    },
  }
  return { deps, calls, dirs }
}

const job: ScanJob = {
  kind: "scan",
  installationId: 1,
  repoId: 10,
  repoFullName: "acme/app",
  sha: "abc1234",
  ref: "refs/heads/main",
  trigger: "push",
}

let db: Db
beforeEach(async () => {
  db = await createTestDb()
  await db.insert(installations).values({ id: 1, accountLogin: "acme", accountType: "Organization" })
  await db.insert(repos).values({ id: 10, installationId: 1, fullName: "acme/app", defaultBranch: "main", failThreshold: "warning" })
})

describe("scan pipeline", () => {
  it("writes findings and score, completes the check run, and deletes the clone", async () => {
    const { deps, calls, dirs } = setup(db)
    await runScan(deps, job, false)

    const [scan] = await db.select().from(scans)
    expect(scan).toMatchObject({ status: "done", score: 90, checkRunId: 555 })
    expect(await db.select().from(findings)).toHaveLength(2)
    expect(dirs.every((d) => !existsSync(d))).toBe(true)
    const done = calls.filter((c) => c.route.startsWith("PATCH")).at(-1)
    expect(done?.params).toMatchObject({ status: "completed", conclusion: "failure" })
    expect(JSON.stringify(scan?.log)).not.toContain("ghs_secret")
    expect((await db.select().from(repos))[0]?.platforms).toEqual(["android"])
  })

  it("is idempotent for the same commit and trigger", async () => {
    const { deps, calls } = setup(db)
    await runScan(deps, job, false)
    await runScan(deps, job, false)
    expect(await db.select().from(scans)).toHaveLength(1)
    expect(await db.select().from(findings)).toHaveLength(2)
    expect(calls.filter((c) => c.route === "POST /repos/{owner}/{repo}/check-runs")).toHaveLength(1)
  })

  it("keeps a dismissed finding dismissed on the next commit", async () => {
    const { deps } = setup(db)
    await runScan(deps, job, false)
    const [first] = await db.select().from(findings)
    await db.update(findings).set({ status: "dismissed" }).where(eq(findings.id, first!.id))
    await runScan(deps, { ...job, sha: "def5678" }, false)
    const later = await db.select().from(findings).where(eq(findings.fingerprint, first!.fingerprint))
    expect(later.map((f) => f.status)).toEqual(["dismissed", "dismissed"])
  })

  it("deletes the clone and marks the scan failed when checkout throws", async () => {
    const { deps, dirs, calls } = setup(db, { checkoutFails: true })
    await expect(runScan(deps, job, true)).rejects.toThrow("network down")
    expect(dirs.length).toBe(1)
    expect(existsSync(dirs[0]!)).toBe(false)
    expect((await db.select().from(scans))[0]?.status).toBe("failed")
    expect(calls.at(-1)?.params).toMatchObject({ conclusion: "neutral" })
  })

  it("retries a failed job with backoff through the queue", async () => {
    const { deps } = setup(db, { checkoutFails: true })
    await enqueue(db, job)
    expect(await workOnce(deps)).toBe(true)
    const [row] = await db.select().from(jobs)
    expect(row?.attempts).toBe(1)
    expect(row?.lastError).toContain("network down")
    expect(row!.runAfter.getTime()).toBeGreaterThan(Date.now())
  })
})

describe("rescan", () => {
  it("re-runs the default branch head with a fresh check run", async () => {
    const { deps, calls } = setup(db)
    await enqueue(db, { kind: "rescan", installationId: 1, repoId: 10 })
    await workOnce(deps)
    await enqueue(db, { kind: "rescan", installationId: 1, repoId: 10 })
    await workOnce(deps)
    const rows = await db.select().from(scans)
    expect(rows).toHaveLength(1)
    expect(rows[0]).toMatchObject({ sha: "feedface00", trigger: "manual", status: "done" })
    expect(calls.filter((c) => c.route === "POST /repos/{owner}/{repo}/check-runs")).toHaveLength(2)
    expect(await db.select().from(findings)).toHaveLength(2)
  })
})

describe("fix PRs", () => {
  it("opens a PR on a store-guard/fix-* branch and records it", async () => {
    const { deps, calls } = setup(db)
    await runScan(deps, job, false)
    const [finding] = await db.select().from(findings)
    await enqueue(db, { kind: "fix_pr", installationId: 1, findingId: finding!.id })
    await workOnce(deps)

    expect(await db.select().from(jobs)).toHaveLength(0)
    const [pr] = await db.select().from(fixPrs)
    expect(pr).toMatchObject({ prNumber: 31, branch: "store-guard/fix-X-DEBUG-FLAGS-feedfac", state: "open", ciStatus: "pending" })
    const refs = calls.filter((c) => c.route.includes("/git/refs"))
    expect(refs.every((c) => String(c.params.ref).includes("store-guard/fix-"))).toBe(true)
  })

  it("refuses a finding from another installation", async () => {
    const { deps } = setup(db)
    await runScan(deps, job, false)
    const [finding] = await db.select().from(findings)
    await enqueue(db, { kind: "fix_pr", installationId: 999, findingId: finding!.id })
    await workOnce(deps)
    expect((await db.select().from(jobs))[0]?.lastError).toContain("not found")
    expect(await db.select().from(fixPrs)).toHaveLength(0)
  })
})
