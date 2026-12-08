import { describe, expect, it } from "vitest"
import { readinessScore, severityAtLeast } from "./index.ts"

describe("readinessScore", () => {
  it("matches the dashboard formula", () => {
    expect(readinessScore(0, 0)).toBe(100)
    expect(readinessScore(1, 2)).toBe(70)
    expect(readinessScore(6, 0)).toBe(0)
  })
})

describe("severityAtLeast", () => {
  it("orders blocker > warning > info", () => {
    expect(severityAtLeast("blocker", "warning")).toBe(true)
    expect(severityAtLeast("info", "warning")).toBe(false)
    expect(severityAtLeast("warning", "warning")).toBe(true)
  })
})
