/** 100 − (blockers × 20 + warnings × 5), floored at 0. Info findings do not change the score. */
export function readinessScore(blockers: number, warnings: number): number {
  return Math.max(0, 100 - blockers * 20 - warnings * 5)
}

export function scoreIsPassing(score: number): boolean {
  return score >= 85
}
