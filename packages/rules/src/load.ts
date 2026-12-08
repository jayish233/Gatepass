import { readdir, readFile, stat } from "node:fs/promises"
import { join, relative, sep } from "node:path"

const SKIP_DIRS = new Set([
  ".git", "node_modules", "Pods", "build", ".gradle", ".dart_tool", "DerivedData", ".expo", "dist", ".next", "vendor",
])
const TEXT = /\.(plist|xcprivacy|entitlements|xml|gradle|kts|properties|json|ya?ml|swift|m|mm|h|kt|java|dart|js|jsx|ts|tsx)$/
const MAX_FILE_BYTES = 512 * 1024
const MAX_FILES = 20_000

/**
 * Reads the text files rules care about from a checkout into memory.
 * File contents stay in this map for the scan only; only finding snippets are stored.
 */
export async function loadRepo(root: string): Promise<Map<string, string>> {
  const files = new Map<string, string>()
  const walk = async (dir: string): Promise<void> => {
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (files.size >= MAX_FILES) return
      const full = join(dir, entry.name)
      if (entry.isDirectory()) {
        if (!SKIP_DIRS.has(entry.name)) await walk(full)
      } else if (entry.isFile() && TEXT.test(entry.name) && (await stat(full)).size <= MAX_FILE_BYTES) {
        files.set(relative(root, full).split(sep).join("/"), await readFile(full, "utf8"))
      }
    }
  }
  await walk(root)
  return files
}
