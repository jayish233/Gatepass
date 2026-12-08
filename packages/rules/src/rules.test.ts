import { existsSync } from "node:fs"
import { fileURLToPath } from "node:url"
import { describe, expect, it } from "vitest"
import { createContext, detectPlatforms } from "./context.ts"
import { fingerprint, runRules, type RuleConfig } from "./engine.ts"
import { loadRepo } from "./load.ts"
import { allRules } from "./rules/index.ts"

const fixture = (id: string, kind: "positive" | "negative") =>
  fileURLToPath(new URL(`../fixtures/${id}/${kind}`, import.meta.url))

describe.each(allRules.map((r) => [r.id, r] as const))("%s", (id, rule) => {
  it("has positive and negative fixtures", () => {
    expect(existsSync(fixture(id, "positive"))).toBe(true)
    expect(existsSync(fixture(id, "negative"))).toBe(true)
  })

  it("flags the positive fixture with a line and snippet", async () => {
    const hits = rule.detect(createContext(await loadRepo(fixture(id, "positive"))))
    expect(hits.length).toBeGreaterThan(0)
    for (const hit of hits) {
      expect(hit.line).toBeGreaterThan(0)
      expect(hit.snippet.length).toBeGreaterThan(0)
      expect(hit.snippet).not.toContain("\n")
    }
  })

  it("passes the negative fixture", async () => {
    expect(rule.detect(createContext(await loadRepo(fixture(id, "negative"))))).toEqual([])
  })

  it.runIf(rule.fix)("fix clears the positive fixture and is pure", async () => {
    const files = await loadRepo(fixture(id, "positive"))
    const ctx = createContext(files)
    const changes = rule.fix!(ctx)
    expect(changes.length).toBeGreaterThan(0)
    expect(rule.fix!(ctx)).toEqual(changes) // deterministic
    const fixed = new Map(files)
    for (const c of changes) fixed.set(c.path, c.content)
    const remaining = rule.detect(createContext(fixed))
    // X-DEBUG-FLAGS leaves ATS for a human; everything else must be clean.
    expect(remaining.filter((h) => h.file.endsWith(".xml") || rule.id !== "X-DEBUG-FLAGS")).toEqual([])
  })

  it("ships as a warning until docs/research/guidelines.md verifies it", () => {
    expect(rule.severity).toBe("warning")
  })
})

describe("engine", () => {
  it("applies severity overrides and skips disabled rules", async () => {
    const ctx = createContext(await loadRepo(fixture("AND-EXACT-ALARM", "positive")))
    const settings = new Map<string, RuleConfig>([["AND-EXACT-ALARM", { enabled: true, severityOverride: "blocker" }]])
    expect(runRules(ctx, settings)[0]?.severity).toBe("blocker")
    settings.set("AND-EXACT-ALARM", { enabled: false, severityOverride: null })
    expect(runRules(ctx, settings)).toEqual([])
  })

  it("fingerprints ignore whitespace changes", () => {
    expect(fingerprint("R", "a.xml", "<x  a='1' />")).toBe(fingerprint("R", "a.xml", " <x a='1' /> "))
    expect(fingerprint("R", "a.xml", "x")).not.toBe(fingerprint("R", "b.xml", "x"))
  })
})

describe("detectPlatforms", () => {
  it("detects app types", () => {
    expect(detectPlatforms(["pubspec.yaml", "ios/Runner/Info.plist", "android/app/build.gradle"], new Set())).toEqual([
      "flutter",
      "ios",
      "android",
    ])
    expect(detectPlatforms(["package.json", "app.json"], new Set(["expo"]))).toEqual(["expo"])
    expect(detectPlatforms(["package.json", "ios/x/Info.plist", "android/build.gradle"], new Set(["react-native"]))).toEqual([
      "react-native",
      "ios",
      "android",
    ])
  })
})
