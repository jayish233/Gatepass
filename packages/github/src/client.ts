import { App } from "@octokit/app"

export type Octokit = Awaited<ReturnType<App["getInstallationOctokit"]>>
/** The slice of Octokit the helpers use, so tests can pass a fake. */
export type GitHubRequest = Pick<Octokit, "request">

/** GitHub App client. Keys come only from env vars; installation tokens are never stored. */
export function createGitHubApp(env = process.env): App {
  const appId = env.GITHUB_APP_ID
  const privateKey = env.GITHUB_APP_PRIVATE_KEY?.replace(/\\n/g, "\n")
  if (!appId || !privateKey) throw new Error("GITHUB_APP_ID and GITHUB_APP_PRIVATE_KEY must be set")
  return new App({ appId, privateKey })
}

/** Short-lived token for git over HTTPS. Use it for one clone, then drop it. */
export async function installationToken(octokit: Pick<Octokit, "auth">): Promise<string> {
  const auth = (await octokit.auth({ type: "installation" })) as { token: string }
  return auth.token
}

export function splitRepo(fullName: string): { owner: string; repo: string } {
  const [owner, repo] = fullName.split("/")
  if (!owner || !repo) throw new Error(`Bad repo name: ${fullName}`)
  return { owner, repo }
}
