import { mkdtemp, rm } from "node:fs/promises"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { loadRepo } from "@gatepass/rules"
import type { WorkerDeps } from "./deps.ts"

/** Checks out a commit into a temp dir, reads it into memory, and always deletes the clone. */
export async function readCommit(
  deps: WorkerDeps,
  label: string,
  fullName: string,
  sha: string,
  token: string,
): Promise<Map<string, string>> {
  const dir = await mkdtemp(join(tmpdir(), `${label}-`))
  try {
    await deps.checkout(dir, fullName, sha, token)
    return await loadRepo(dir)
  } finally {
    await rm(dir, { recursive: true, force: true })
  }
}
