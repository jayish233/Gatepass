import { sql } from "drizzle-orm"
import type { JobPayload } from "@gatepass/shared"
import type { Db } from "./client.ts"
import { jobs, webhookDeliveries } from "./schema.ts"

export const MAX_ATTEMPTS = 3
/** A job locked longer than this is assumed to belong to a dead worker and is claimable again. */
const STALE_LOCK = "15 minutes"

export type ClaimedJob = { id: number; payload: JobPayload; attempts: number }

/** Backoff before the next attempt: 30 s, then 2 min. */
export function backoffSeconds(attempts: number): number {
  return 30 * 4 ** Math.max(0, attempts - 1)
}

export async function enqueue(db: Db, payload: JobPayload): Promise<void> {
  await db.insert(jobs).values({ kind: payload.kind, payload })
}

/** Records a webhook delivery. Returns false when GitHub re-delivered one we already have. */
export async function recordDelivery(db: Db, deliveryId: string): Promise<boolean> {
  const rows = await db
    .insert(webhookDeliveries)
    .values({ deliveryId })
    .onConflictDoNothing()
    .returning({ id: webhookDeliveries.deliveryId })
  return rows.length > 0
}

/** Claims one ready job. Counts the claim as an attempt so a crashed worker still uses one up. */
export async function claimJob(db: Db): Promise<ClaimedJob | null> {
  const rows = await db.execute(sql`
    UPDATE jobs SET locked_at = now(), attempts = attempts + 1
    WHERE id = (
      SELECT id FROM jobs
      WHERE attempts < ${MAX_ATTEMPTS}
        AND run_after <= now()
        AND (locked_at IS NULL OR locked_at < now() - ${STALE_LOCK}::interval)
      ORDER BY run_after, id
      FOR UPDATE SKIP LOCKED
      LIMIT 1
    )
    RETURNING id, payload, attempts`)
  const row = resultRows<{ id: string | number; payload: JobPayload; attempts: number }>(rows)[0]
  return row ? { id: Number(row.id), payload: row.payload, attempts: row.attempts } : null
}

export async function completeJob(db: Db, id: number): Promise<void> {
  await db.delete(jobs).where(sql`${jobs.id} = ${id}`)
}

/** Unlocks a failed job. It runs again after a backoff, or stays parked once attempts hit the max. */
export async function failJob(db: Db, job: ClaimedJob, error: string): Promise<void> {
  const delay = `${backoffSeconds(job.attempts)} seconds`
  await db.execute(sql`
    UPDATE jobs SET locked_at = NULL, last_error = ${error.slice(0, 2000)},
      run_after = now() + ${delay}::interval
    WHERE id = ${job.id}`)
}

// postgres-js returns an array; PGlite returns { rows }.
function resultRows<T>(result: unknown): T[] {
  if (Array.isArray(result)) return result as T[]
  return (result as { rows: T[] }).rows
}
