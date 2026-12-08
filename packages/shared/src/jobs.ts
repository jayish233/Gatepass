import type { ScanTrigger } from "./contract.ts"

/** Rows in the `jobs` table. Ingress and the API write them; the worker runs them. */
export type JobPayload =
  | {
      kind: "scan"
      installationId: number
      repoId: number
      repoFullName: string
      sha: string
      ref: string
      trigger: ScanTrigger
      headBranch?: string
      /** Manual re-scan of a commit that was already scanned: run again and replace its findings. */
      force?: boolean
    }
  // Dashboard "Re-scan": the worker resolves the default branch head, then scans it.
  | { kind: "rescan"; installationId: number; repoId: number }
  | { kind: "sync_installation"; installationId: number; action: string; repoIds?: number[] }
  | { kind: "fix_pr"; installationId: number; findingId: string }
  // CI on a fix branch finished; the worker re-reads all check runs for the branch head.
  | { kind: "ci_status"; installationId: number; repoId: number; branch: string }
  | { kind: "pr_state"; repoId: number; prNumber: number; merged: boolean; closed: boolean }

export type JobKind = JobPayload["kind"]
export type ScanJob = Extract<JobPayload, { kind: "scan" }>
