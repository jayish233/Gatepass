import type { ScanContext } from "./types.ts"

/** Paths that only ship in tests, debug builds or vendored code. */
const NON_RELEASE = /(^|\/)(Pods|build|test|tests|androidTest|debug|[^/]*Tests?)\//

export function lineAt(text: string, index: number): number {
  return text.slice(0, index).split("\n").length
}

export function snippet(text: string, line: number): string {
  return (text.split("\n")[line - 1] ?? "").trim().slice(0, 200)
}

/** Release AndroidManifest.xml files (not debug or test variants). */
export function manifests(ctx: ScanContext): string[] {
  return ctx.files.filter((p) => /(^|\/)AndroidManifest\.xml$/.test(p) && !NON_RELEASE.test(p))
}

/** The app's main Info.plist: outside tests/extensions, shortest path wins. */
export function mainInfoPlist(ctx: ScanContext): string | undefined {
  return ctx.files
    .filter((p) => /(^|\/)Info\.plist$/.test(p) && !NON_RELEASE.test(p) && !/Extension|Widget/i.test(p))
    .sort((a, b) => a.length - b.length)[0]
}

export function plistHasKey(plist: string, key: string): boolean {
  return plist.includes(`<key>${key}</key>`)
}

/** Inserts entries before the root dict's closing tag. */
export function addPlistEntries(plist: string, entries: string): string {
  const end = plist.lastIndexOf("</dict>")
  if (end === -1) throw new Error("Info.plist has no root <dict>")
  return `${plist.slice(0, end)}${entries}${plist.slice(end)}`
}

export const IOS_SOURCE = /\.(swift|m|mm)$/
