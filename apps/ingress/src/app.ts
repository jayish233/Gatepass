import { Hono } from "hono"
import { enqueue, recordDelivery, type Db } from "@gatepass/db"
import { log } from "@gatepass/shared"
import { toJobs } from "./events.ts"
import { verifySignature } from "./verify.ts"

/** Webhook receiver: verify → dedupe → enqueue → 202. Never scans inside the request. */
export function createApp(db: Db, webhookSecret: string) {
  const app = new Hono()

  app.get("/healthz", (c) => c.json({ ok: true }))

  app.post("/webhooks", async (c) => {
    const body = await c.req.text()
    if (!verifySignature(webhookSecret, body, c.req.header("x-hub-signature-256"))) {
      return c.json({ error: "invalid signature" }, 401)
    }
    const deliveryId = c.req.header("x-github-delivery")
    const event = c.req.header("x-github-event")
    if (!deliveryId || !event) return c.json({ error: "missing GitHub headers" }, 400)

    let payload: Parameters<typeof toJobs>[1]
    try {
      payload = JSON.parse(body)
    } catch {
      return c.json({ error: "invalid JSON" }, 400)
    }

    const jobs = toJobs(event, payload)
    const fresh = await db.transaction(async (tx) => {
      if (!(await recordDelivery(tx, deliveryId))) return false
      for (const job of jobs) await enqueue(tx, job)
      return true
    })

    log("info", fresh ? "webhook queued" : "webhook duplicate", {
      delivery_id: deliveryId,
      event,
      jobs: fresh ? jobs.length : 0,
    })
    return c.json({ status: fresh ? "queued" : "duplicate", jobs: fresh ? jobs.length : 0 }, 202)
  })

  return app
}
