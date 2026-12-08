import { and, enqueue, eq, installations, notInArray, repos } from "@gatepass/db"
import { splitRepo } from "@gatepass/github"
import type { WorkerDeps } from "./deps.ts"

type Account = { login?: string; slug?: string; type?: string } | null

/** Mirrors an installation and its repos from GitHub. New repos get a first scan of the default branch. */
export async function syncInstallation(
  deps: WorkerDeps,
  installationId: number,
  action: string,
  opts: { scanNewRepos: boolean } = { scanNewRepos: true },
): Promise<void> {
  const { db } = deps
  if (action === "deleted") {
    await db.delete(installations).where(eq(installations.id, installationId))
    return
  }
  if (action === "suspend" || action === "unsuspend") {
    await db
      .update(installations)
      .set({ suspendedAt: action === "suspend" ? new Date() : null })
      .where(eq(installations.id, installationId))
    return
  }

  const inst = await deps.app.request("GET /app/installations/{installation_id}", { installation_id: installationId })
  const account = inst.data.account as Account
  const accountLogin = account?.login ?? account?.slug ?? "unknown"
  const accountType = account?.type === "User" ? "User" : "Organization"
  await db
    .insert(installations)
    .values({ id: installationId, accountLogin, accountType })
    .onConflictDoUpdate({ target: installations.id, set: { accountLogin, accountType } })

  const gh = await deps.installation(installationId)
  const listed: { id: number; full_name: string; default_branch: string }[] = []
  for (let page = 1; ; page++) {
    const res = await gh.request("GET /installation/repositories", { per_page: 100, page })
    listed.push(...res.data.repositories.map((r) => ({ id: Number(r.id), full_name: r.full_name, default_branch: r.default_branch })))
    if (res.data.repositories.length < 100) break
  }

  const known = new Set(
    (await db.select({ id: repos.id }).from(repos).where(eq(repos.installationId, installationId))).map((r) => r.id),
  )
  for (const r of listed) {
    await db
      .insert(repos)
      .values({ id: r.id, installationId, fullName: r.full_name, defaultBranch: r.default_branch })
      .onConflictDoUpdate({ target: repos.id, set: { installationId, fullName: r.full_name, defaultBranch: r.default_branch } })
  }
  const ids = listed.map((r) => r.id)
  await db
    .delete(repos)
    .where(ids.length ? and(eq(repos.installationId, installationId), notInArray(repos.id, ids)) : eq(repos.installationId, installationId))

  if (!opts.scanNewRepos) return
  for (const r of listed.filter((l) => !known.has(l.id))) {
    const { owner, repo } = splitRepo(r.full_name)
    const branch = await gh.request("GET /repos/{owner}/{repo}/branches/{branch}", { owner, repo, branch: r.default_branch })
    await enqueue(db, {
      kind: "scan",
      installationId,
      repoId: r.id,
      repoFullName: r.full_name,
      sha: branch.data.commit.sha,
      ref: `refs/heads/${r.default_branch}`,
      trigger: "manual",
    })
  }
}
