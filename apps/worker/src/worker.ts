import { claimJob, completeJob, failJob, MAX_ATTEMPTS } from "@gatepass/db"
import { log, type JobPayload } from "@gatepass/shared"
import type { WorkerDeps } from "./deps.ts"
import { runCiStatus, runFixPr, runPrState } from "./fixes.ts"
import { syncInstallation } from "./installation.ts"
import { runRescan, runScan } from "./scan.ts"

export async function runJob(deps: WorkerDeps, job: JobPayload, lastAttempt: boolean): Promise<void> {
  switch (job.kind) {
    case "scan":
      return runScan(deps, job, lastAttempt)
    case "rescan":
      return runRescan(deps, job, lastAttempt)
    case "sync_installation":
      return syncInstallation(deps, job.installationId, job.action)
    case "fix_pr":
      return runFixPr(deps, job)
    case "ci_status":
      return runCiStatus(deps, job)
    case "pr_state":
      return runPrState(deps, job)
  }
}

/** Claims and runs one job. Returns false when the queue is empty. */
export async function workOnce(deps: WorkerDeps): Promise<boolean> {
  const job = await claimJob(deps.db)
  if (!job) return false
  const fields = { job_id: job.id, kind: job.payload.kind, attempt: job.attempts }
  try {
    await runJob(deps, job.payload, job.attempts >= MAX_ATTEMPTS)
    await completeJob(deps.db, job.id)
    log("info", "job done", fields)
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    await failJob(deps.db, job, message)
    log("error", "job failed", { ...fields, error: message })
  }
  return true
}
