import { createHmac } from "node:crypto"
import { beforeEach, describe, expect, it } from "vitest"
import { jobs, webhookDeliveries, type Db } from "@gatepass/db"
import { createTestDb } from "@gatepass/db/testing"
import { createApp } from "./app.ts"
import { toJobs } from "./events.ts"

const SECRET = "test-secret"
const repository = { id: 7, full_name: "acme/app", default_branch: "main" }
const push = { installation: { id: 1 }, repository, ref: "refs/heads/main", after: "abc123" }

function send(app: ReturnType<typeof createApp>, body: object, opts: { sig?: string; delivery?: string; event?: string } = {}) {
  const raw = JSON.stringify(body)
  const sig = opts.sig ?? `sha256=${createHmac("sha256", SECRET).update(raw).digest("hex")}`
  return app.request("/webhooks", {
    method: "POST",
    body: raw,
    headers: {
      "x-hub-signature-256": sig,
      "x-github-delivery": opts.delivery ?? "delivery-1",
      "x-github-event": opts.event ?? "push",
    },
  })
}

let db: Db
let app: ReturnType<typeof createApp>
beforeEach(async () => {
  db = await createTestDb()
  app = createApp(db, SECRET)
})

describe("POST /webhooks", () => {
  it("rejects a bad signature and stores nothing", async () => {
    const res = await send(app, push, { sig: "sha256=deadbeef" })
    expect(res.status).toBe(401)
    expect(await db.select().from(webhookDeliveries)).toHaveLength(0)
  })

  it("rejects a missing signature", async () => {
    const res = await send(app, push, { sig: "" })
    expect(res.status).toBe(401)
  })

  it("queues a scan job and returns 202 quickly", async () => {
    const start = performance.now()
    const res = await send(app, push)
    expect(performance.now() - start).toBeLessThan(2000)
    expect(res.status).toBe(202)
    const rows = await db.select().from(jobs)
    expect(rows).toHaveLength(1)
    expect(rows[0]?.payload).toMatchObject({ kind: "scan", sha: "abc123", trigger: "push", repoId: 7 })
  })

  it("dedupes re-deliveries on X-GitHub-Delivery", async () => {
    await send(app, push)
    const res = await send(app, push)
    expect(res.status).toBe(202)
    expect(await res.json()).toMatchObject({ status: "duplicate" })
    expect(await db.select().from(jobs)).toHaveLength(1)
  })
})

describe("toJobs", () => {
  it("ignores pushes to other branches and branch deletes", () => {
    expect(toJobs("push", { ...push, ref: "refs/heads/feature" })).toEqual([])
    expect(toJobs("push", { ...push, after: "0000000000" })).toEqual([])
  })

  it("scans pull requests on open and synchronize", () => {
    const pr = { number: 4, merged: false, head: { sha: "def", ref: "feature" } }
    const [job] = toJobs("pull_request", { installation: { id: 1 }, repository, action: "synchronize", pull_request: pr })
    expect(job).toMatchObject({ kind: "scan", sha: "def", trigger: "pull_request", headBranch: "feature" })
    expect(toJobs("pull_request", { installation: { id: 1 }, repository, action: "labeled", pull_request: pr })).toEqual([])
  })

  it("tracks fix PR state and CI only on store-guard/fix-* branches", () => {
    const pr = { number: 9, merged: true, head: { sha: "x", ref: "store-guard/fix-AND-FGS-TYPE-abc1234" } }
    expect(toJobs("pull_request", { installation: { id: 1 }, repository, action: "closed", pull_request: pr })).toEqual([
      { kind: "pr_state", repoId: 7, prNumber: 9, merged: true, closed: true },
    ])
    const suite = (head_branch: string) => ({
      installation: { id: 1 },
      repository,
      action: "completed",
      check_suite: { head_branch, conclusion: "success" },
    })
    expect(toJobs("check_suite", suite("store-guard/fix-X"))).toHaveLength(1)
    expect(toJobs("check_suite", suite("main"))).toEqual([])
  })

  it("syncs installs", () => {
    expect(toJobs("installation", { installation: { id: 1 }, action: "created" })).toEqual([
      { kind: "sync_installation", installationId: 1, action: "created" },
    ])
  })
})
