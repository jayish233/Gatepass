import { createHash } from "node:crypto"
import type { Severity } from "@gatepass/shared"
import { allRules } from "./rules/index.ts"
import type { FileChange, Rule, ScanContext } from "./types.ts"

export type RuleConfig = { enabled: boolean; severityOverride: Severity | null }

export type EngineFinding = {
  ruleId: string
  ruleVersion: number
  severity: Severity
  file: string
  line: number
  snippet: string
  message: string
  fingerprint: string
}

/** Same rule + file + snippet (whitespace-normalized) is one finding across commits. */
export function fingerprint(ruleId: string, file: string, snippet: string): string {
  const normalized = snippet.replace(/\s+/g, " ").trim()
  return createHash("sha256").update(`${ruleId}\0${file}\0${normalized}`).digest("hex").slice(0, 32)
}

export function runRules(
  ctx: ScanContext,
  settings: ReadonlyMap<string, RuleConfig> = new Map(),
  rules: readonly Rule[] = allRules,
): EngineFinding[] {
  const seen = new Set<string>()
  const out: EngineFinding[] = []
  for (const rule of rules) {
    const config = settings.get(rule.id)
    if (config && !config.enabled) continue
    for (const hit of rule.detect(ctx)) {
      const fp = fingerprint(rule.id, hit.file, hit.snippet)
      if (seen.has(fp)) continue
      seen.add(fp)
      out.push({
        ruleId: rule.id,
        ruleVersion: rule.version,
        severity: config?.severityOverride ?? rule.severity,
        ...hit,
        fingerprint: fp,
      })
    }
  }
  return out
}

export function getRule(id: string): Rule | undefined {
  return allRules.find((r) => r.id === id)
}

/** The deterministic fix for one rule, or [] when the rule has none or nothing to change. */
export function fixFor(ruleId: string, ctx: ScanContext): FileChange[] {
  return getRule(ruleId)?.fix?.(ctx) ?? []
}
