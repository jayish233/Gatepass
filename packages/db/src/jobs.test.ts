import { beforeEach, describe, expect, it } from "vitest"
import { eq } from "drizzle-orm"
import type { JobPayload } from "@gatepass/shared"
import type { Db } from "./client.ts"
import { backoffSeconds, claimJob, completeJob, enqueue, failJob, MAX_ATTEMPTS, recordDelivery } from "./jobs.ts"
import { jobs } from "./schema.ts"
import { createTestDb } from "./testing.ts"

const payload: JobPayload = { kind: "pr_state", repoId: 1, prNumber: 2, merged: true, closed: true }
let db: Db

beforeEach(async () => {
  db = await createTestDb()
})

describe("recordDelivery", () => {
  it("accepts a delivery once", async () => {
    expect(await recordDelivery(db, "d-1")).toBe(true)
    expect(await recordDelivery(db, "d-1")).toBe(false)
  })
})

describe("job queue", () => {
  it("claims a job once and deletes it on completion", async () => {
    await enqueue(db, payload)
    const job = await claimJob(db)
    expect(job?.payload).toEqual(payload)
    expect(job?.attempts).toBe(1)
    expect(await claimJob(db)).toBeNull()
    await completeJob(db, job!.id)
    expect(await db.select().from(jobs)).toHaveLength(0)
  })

  it("backs off after a failure and parks the job after the max attempts", async () => {
    await enqueue(db, payload)
    for (let i = 0; i < MAX_ATTEMPTS; i++) {
      const job = await claimJob(db)
      expect(job).not.toBeNull()
      await failJob(db, job!, "boom")
      expect(await claimJob(db)).toBeNull() // waiting on backoff
      await db.update(jobs).set({ runAfter: new Date(0) }).where(eq(jobs.id, job!.id))
    }
    expect(await claimJob(db)).toBeNull()
    const [row] = await db.select().from(jobs)
    expect(row?.attempts).toBe(MAX_ATTEMPTS)
    expect(row?.lastError).toBe("boom")
  })

  it("uses growing backoff", () => {
    expect(backoffSeconds(1)).toBe(30)
    expect(backoffSeconds(2)).toBe(120)
  })
})
