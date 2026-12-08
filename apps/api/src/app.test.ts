import { beforeEach, describe, expect, it } from "vitest"
import { findings, installations, jobs, repos, ruleSettings, scans, eq, type Db } from "@gatepass/db"
import { createTestDb } from "@gatepass/db/testing"
import type { OverviewResponse, Repo, RulesResponse, ScanDetail } from "@gatepass/shared"
import { createApp } from "./app.ts"
import { userInstallationIds } from "./auth.ts"

const NOW = new Date("2026-12-08T12:00:00Z")
let db: Db
let mine: { scanId: string; findingId: string }
let theirs: { scanId: string; findingId: string }

async function seed(inst: number, repoId: number, name: string) {
  await db.insert(installations).values({ id: inst, accountLogin: name.split("/")[0]!, accountType: "User" })
  await db.insert(repos).values({ id: repoId, installationId: inst, fullName: name, defaultBranch: "main", platforms: ["android"] })
  const [scan] = await db
    .insert(scans)
    .values({ repoId, sha: "abc1234", ref: "refs/heads/main", trigger: "push", status: "done", score: 75, finishedAt: new Date("2026-12-07T10:00:00Z"), startedAt: new Date("2026-12-07T09:59:00Z") })
    .returning()
  const base = { scanId: scan!.id, ruleVersion: 1, file: "AndroidManifest.xml", snippet: "x", message: "m", status: "open" }
  const [f] = await db
    .insert(findings)
    .values([
      { ...base, ruleId: "X-DEBUG-FLAGS", severity: "blocker", line: 3, fingerprint: `fp-${inst}-1` },
      { ...base, ruleId: "AND-EXACT-ALARM", severity: "warning", line: 4, fingerprint: `fp-${inst}-2` },
    ])
    .returning()
  return { scanId: scan!.id, findingId: f!.id }
}

const as = (scope: number[] | null) => createApp(db, async () => scope, () => NOW)
const get = async <T>(scope: number[] | null, path: string) => {
  const res = await as(scope).request(path)
  return { status: res.status, body: (await res.json()) as T }
}
const send = (scope: number[], method: string, path: string, body?: unknown) =>
  as(scope).request(path, { method, body: body === undefined ? undefined : JSON.stringify(body), headers: { "content-type": "application/json" } })

beforeEach(async () => {
  db = await createTestDb()
  mine = await seed(1, 10, "me/app")
  theirs = await seed(2, 20, "other/app")
})

describe("auth", () => {
  it("rejects requests without a session", async () => {
    expect((await as(null).request("/api/repos")).status).toBe(401)
  })

  it("an empty scope sees nothing", async () => {
    expect((await get<Repo[]>([], "/api/repos")).body).toEqual([])
    expect((await get<unknown[]>([], "/api/fix-prs")).body).toEqual([])
  })

  it("reads installation ids from GitHub across pages", async () => {
    const pages = [Array.from({ length: 100 }, (_, i) => ({ id: i })), [{ id: 100 }]]
    let call = 0
    const fake = (async () => new Response(JSON.stringify({ installations: pages[call++] }))) as typeof fetch
    expect(await userInstallationIds("t", fake)).toHaveLength(101)
  })
})

describe("reads are scoped to the user's installations", () => {
  it("lists only my repos, with score and blockers from the latest scan", async () => {
    const { body } = await get<Repo[]>([1], "/api/repos")
    expect(body.map((r) => r.fullName)).toEqual(["me/app"])
    expect(body[0]).toMatchObject({ id: "10", score: 75, openBlockers: 1, lastScanStatus: "done", platforms: ["android"] })
  })

  it("hides another installation's repo, scan and rules", async () => {
    expect((await get([1], "/api/repos/other/app")).status).toBe(404)
    expect((await get([1], `/api/scans/${theirs.scanId}`)).status).toBe(404)
    expect((await get([1], "/api/rules?repoId=20")).status).toBe(404)
    expect((await get<unknown[]>([1], "/api/scans?repoId=20")).body).toEqual([])
  })

  it("returns scan detail with guideline and fix info", async () => {
    const { body } = await get<ScanDetail>([1], `/api/scans/${mine.scanId}`)
    expect(body.scan).toMatchObject({ blockerCount: 1, warningCount: 1, repoFullName: "me/app" })
    const debug = body.findings.find((f) => f.ruleId === "X-DEBUG-FLAGS")
    expect(debug).toMatchObject({ fixAvailable: true, guideline: { name: "General review and security" } })
  })

  it("builds the overview", async () => {
    const { body } = await get<OverviewResponse>([1], "/api/overview")
    expect(body.stats).toEqual({ readinessScore: 75, openBlockers: 1, scansThisWeek: 1, fixPrsMerged: 0 })
    expect(body.series).toHaveLength(7)
    expect(body.series.at(-2)).toEqual({ date: "Dec 7", blockers: 1, warnings: 1, info: 0 })
    expect(body.series[0]).toEqual({ date: "Dec 2", blockers: 0, warnings: 0, info: 0 })
  })

  it("lists every rule with repo settings applied", async () => {
    await db.insert(ruleSettings).values({ repoId: 10, ruleId: "AND-EXACT-ALARM", enabled: false, severityOverride: null })
    const { body } = await get<RulesResponse>([1], "/api/rules")
    expect(body.repo.id).toBe("10")
    expect(body.repos).toHaveLength(1)
    expect(body.rules.find((r) => r.id === "AND-EXACT-ALARM")?.enabled).toBe(false)
  })
})

describe("writes are scoped to the user's installations", () => {
  it("dismisses my finding but not theirs", async () => {
    expect((await send([1], "POST", `/api/findings/${theirs.findingId}/dismiss`)).status).toBe(404)
    expect((await send([1], "POST", `/api/findings/${mine.findingId}/dismiss`)).status).toBe(200)
    const [f] = await db.select().from(findings).where(eq(findings.id, mine.findingId))
    expect(f?.status).toBe("dismissed")
    const [t] = await db.select().from(findings).where(eq(findings.id, theirs.findingId))
    expect(t?.status).toBe("open")
  })

  it("queues re-scans and fix PRs only in scope", async () => {
    expect((await send([1], "POST", "/api/repos/20/rescan")).status).toBe(404)
    expect((await send([1], "POST", "/api/repos/10/rescan")).status).toBe(202)
    expect((await send([1], "POST", `/api/findings/${theirs.findingId}/fix-pr`)).status).toBe(404)
    expect((await send([1], "POST", `/api/findings/${mine.findingId}/fix-pr`)).status).toBe(202)
    const queued = (await db.select().from(jobs)).map((j) => j.payload)
    expect(queued).toEqual([
      { kind: "rescan", installationId: 1, repoId: 10 },
      { kind: "fix_pr", installationId: 1, findingId: mine.findingId },
    ])
  })

  it("saves rules and settings, validating the body", async () => {
    const rules = { repoId: "10", failThreshold: "warning", rules: [{ ruleId: "AND-EXACT-ALARM", enabled: false, severityOverride: "blocker" }] }
    expect((await send([1], "PUT", "/api/rules", { ...rules, repoId: "20" })).status).toBe(404)
    expect((await send([1], "PUT", "/api/rules", { ...rules, failThreshold: "fatal" })).status).toBe(400)
    expect((await send([1], "PUT", "/api/rules", rules)).status).toBe(200)
    expect((await db.select().from(repos).where(eq(repos.id, 10)))[0]?.failThreshold).toBe("warning")
    expect(await db.select().from(ruleSettings)).toHaveLength(1)

    const settings = { installationId: "1", notificationEmail: "dev@example.com", prComments: true }
    expect((await send([1], "PUT", "/api/settings", { ...settings, installationId: "2" })).status).toBe(404)
    expect((await send([1], "PUT", "/api/settings", { ...settings, notificationEmail: "nope" })).status).toBe(400)
    expect((await send([1], "PUT", "/api/settings", settings)).status).toBe(200)
    const s = await get<{ notificationEmail: string; prComments: boolean }>([1], "/api/settings")
    expect(s.body).toMatchObject({ notificationEmail: "dev@example.com", prComments: true })
  })
})
