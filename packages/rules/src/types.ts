import type { Guideline, Platform, RulePlatform, Severity } from "@gatepass/shared"

/** Repo files the scanner loaded: repo-relative path → text. */
export type FileMap = ReadonlyMap<string, string>

export type Match = { file: string; line: number; text: string }

/** Everything a rule may look at. Rules get no fs, network, clock or randomness. */
export type ScanContext = {
  files: readonly string[]
  platforms: readonly Platform[]
  read(path: string): string | undefined
  /** Line-by-line search. `include` filters file paths. */
  grep(pattern: RegExp, include?: RegExp): Match[]
  /** Dependency names from every package.json and pubspec.yaml. */
  deps: ReadonlySet<string>
}

export type RuleHit = { file: string; line: number; snippet: string; message: string }

/** Full new content for one file. */
export type FileChange = { path: string; content: string }

export type Rule = {
  id: string
  /** Bump whenever detect or fix logic changes. */
  version: number
  platform: RulePlatform
  severity: Severity
  title: string
  explanation: string
  guideline: Guideline
  detect(ctx: ScanContext): RuleHit[]
  fix?(ctx: ScanContext): FileChange[]
}
