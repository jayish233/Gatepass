import type { Severity } from "./contract.ts"

export type * from "./contract.ts"
export type * from "./jobs.ts"
export type * from "./api.ts"
export { log } from "./log.ts"

/** Must match the dashboard: 100 − (blockers × 20 + warnings × 5), floored at 0. */
export function readinessScore(blockers: number, warnings: number): number {
  return Math.max(0, 100 - blockers * 20 - warnings * 5)
}

const RANK: Record<Severity, number> = { info: 0, warning: 1, blocker: 2 }

/** True when `severity` is at or above `threshold` (blocker > warning > info). */
export function severityAtLeast(severity: Severity, threshold: Severity): boolean {
  return RANK[severity] >= RANK[threshold]
}

export const FIX_BRANCH_PREFIX = "store-guard/fix-"
