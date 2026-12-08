import type { Db } from "@gatepass/db"
import type { GitHubRequest, Octokit } from "@gatepass/github"

export type InstallationClient = GitHubRequest & Pick<Octokit, "auth">

export type WorkerDeps = {
  db: Db
  installation(installationId: number): Promise<InstallationClient>
  /** Authenticated as the App itself (JWT), for /app/* routes. */
  app: GitHubRequest
  appId: number
  checkout(dir: string, fullName: string, sha: string, token: string): Promise<void>
}
