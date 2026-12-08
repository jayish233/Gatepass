import { execFile } from "node:child_process"
import { promisify } from "node:util"

const run = promisify(execFile)
const REPO = /^[\w.-]+\/[\w.-]+$/
const SHA = /^[0-9a-f]{7,40}$/

/**
 * Shallow checkout of one commit. The token goes in through env-only git config,
 * so it never appears in argv, remote URLs or error messages.
 */
export async function shallowClone(dir: string, fullName: string, sha: string, token: string): Promise<void> {
  if (!REPO.test(fullName) || !SHA.test(sha)) throw new Error(`Refusing to clone ${fullName}@${sha}`)
  const env = {
    ...process.env,
    GIT_TERMINAL_PROMPT: "0",
    GIT_CONFIG_COUNT: "1",
    GIT_CONFIG_KEY_0: "http.https://github.com/.extraheader",
    GIT_CONFIG_VALUE_0: `AUTHORIZATION: basic ${Buffer.from(`x-access-token:${token}`).toString("base64")}`,
  }
  const git = (...args: string[]) => run("git", ["-C", dir, ...args], { env, timeout: 120_000 })
  try {
    await git("init", "-q")
    await git("remote", "add", "origin", `https://github.com/${fullName}.git`)
    await git("fetch", "-q", "--depth", "1", "--filter=blob:limit=2m", "origin", sha)
    await git("checkout", "-q", "FETCH_HEAD")
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error)
    throw new Error(`git checkout of ${fullName}@${sha.slice(0, 7)} failed: ${message.split(token).join("***")}`)
  }
}
