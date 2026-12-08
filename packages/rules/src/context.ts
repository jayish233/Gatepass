import type { Platform } from "@gatepass/shared"
import type { FileMap, Match, ScanContext } from "./types.ts"

export function createContext(files: FileMap): ScanContext {
  const paths = [...files.keys()].sort()
  const deps = collectDeps(files)
  return {
    files: paths,
    platforms: detectPlatforms(paths, deps),
    read: (path) => files.get(path),
    grep(pattern, include) {
      const out: Match[] = []
      for (const file of paths) {
        if (include && !include.test(file)) continue
        const lines = (files.get(file) ?? "").split("\n")
        lines.forEach((text, i) => {
          if (pattern.test(text)) out.push({ file, line: i + 1, text })
        })
      }
      return out
    },
    deps,
  }
}

/** architecture.md §5 step 4. */
export function detectPlatforms(paths: readonly string[], deps: ReadonlySet<string>): Platform[] {
  const has = (re: RegExp) => paths.some((p) => re.test(p))
  const out = new Set<Platform>()
  if (has(/(^|\/)pubspec\.yaml$/)) out.add("flutter")
  if (deps.has("expo")) out.add("expo")
  else if (deps.has("react-native") || (has(/(^|\/)package\.json$/) && has(/^ios\//) && has(/^android\//))) {
    out.add("react-native")
  }
  if (has(/\.xcodeproj\//) || has(/(^|\/)Info\.plist$/)) out.add("ios")
  if (has(/(^|\/)(build\.gradle(\.kts)?|AndroidManifest\.xml)$/)) out.add("android")
  return [...out]
}

function collectDeps(files: FileMap): Set<string> {
  const deps = new Set<string>()
  for (const [path, text] of files) {
    if (/(^|\/)package\.json$/.test(path)) {
      try {
        const pkg = JSON.parse(text) as { dependencies?: Record<string, string> }
        for (const name of Object.keys(pkg.dependencies ?? {})) deps.add(name)
      } catch {
        // Not valid JSON: nothing to collect from this file.
      }
    } else if (/(^|\/)pubspec\.yaml$/.test(path)) {
      let inDeps = false
      for (const line of text.split("\n")) {
        if (/^\S/.test(line)) inDeps = /^dependencies:\s*$/.test(line)
        const m = inDeps ? /^ {2}([A-Za-z0-9_]+):/.exec(line) : null
        if (m?.[1]) deps.add(m[1])
      }
    }
  }
  return deps
}
