import GitHub from "@auth/core/providers/github"
import { initAuthConfig } from "@hono/auth-js"
import type { Context } from "hono"
import type { Scope } from "./queries.ts"

/** Installations of this GitHub App the user can see. Needs the App's user-to-server token. */
export async function userInstallationIds(accessToken: string, fetcher: typeof fetch = fetch): Promise<number[]> {
  const ids: number[] = []
  for (let page = 1; ; page++) {
    const res = await fetcher(`https://api.github.com/user/installations?per_page=100&page=${page}`, {
      headers: { authorization: `Bearer ${accessToken}`, accept: "application/vnd.github+json" },
    })
    if (!res.ok) throw new Error(`GitHub /user/installations returned ${res.status}`)
    const body = (await res.json()) as { installations: { id: number }[] }
    ids.push(...body.installations.map((i) => i.id))
    if (body.installations.length < 100) return ids
  }
}

/**
 * Auth.js with the GitHub provider (the GitHub App's OAuth client).
 * The access list is read once at sign-in and kept in the encrypted session JWT; the GitHub token is not kept.
 */
export function authConfig(env = process.env) {
  const { AUTH_SECRET, GITHUB_CLIENT_ID, GITHUB_CLIENT_SECRET } = env
  if (!AUTH_SECRET || !GITHUB_CLIENT_ID || !GITHUB_CLIENT_SECRET) {
    throw new Error("AUTH_SECRET, GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET must be set")
  }
  return initAuthConfig(() => ({
    secret: AUTH_SECRET,
    basePath: "/api/auth",
    trustHost: true,
    session: { strategy: "jwt" },
    providers: [GitHub({ clientId: GITHUB_CLIENT_ID, clientSecret: GITHUB_CLIENT_SECRET })],
    callbacks: {
      async jwt({ token, account }) {
        if (account?.access_token) token.installationIds = await userInstallationIds(account.access_token)
        return token
      },
    },
  }))
}

/** Scope from the verified session. Set by verifyAuth() before the API routes run. */
export async function sessionScope(c: Context): Promise<Scope | null> {
  const ids = (c.get("authUser") as { token?: { installationIds?: unknown } } | undefined)?.token?.installationIds
  return Array.isArray(ids) && ids.every((i) => typeof i === "number") ? ids : null
}
