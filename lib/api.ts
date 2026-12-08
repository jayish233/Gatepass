import type {
  FixPr,
  OverviewResponse,
  Repo,
  RulesResponse,
  Scan,
  ScanDetail,
  SettingsResponse,
} from "@/lib/contract"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

// Server-only reads. Browser actions live in lib/actions.ts and go through the /api rewrite.
const API_ORIGIN = process.env.API_ORIGIN ?? "http://localhost:8790"

/** GET from apps/api with the visitor's session cookie. 401 sends them to sign in; 404 is null. */
async function get<T>(path: string): Promise<T | null> {
  const res = await fetch(`${API_ORIGIN}${path}`, {
    headers: { cookie: (await cookies()).toString() },
  })
  if (res.status === 401) redirect("/login")
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`The scan service returned ${res.status}. Retry the request.`)
  return (await res.json()) as T
}

export async function getShell() {
  const [repos, settings] = await Promise.all([getRepos(), getSettings()])
  return { accountLogin: settings?.installation.accountLogin ?? null, repos }
}

export async function getOverview() {
  return get<OverviewResponse>("/api/overview")
}

export async function getRepos() {
  return (await get<Repo[]>("/api/repos")) ?? []
}

export async function getRepo(owner: string, name: string) {
  return get<Repo>(`/api/repos/${encodeURIComponent(owner)}/${encodeURIComponent(name)}`)
}

export async function getScans(repoId?: string) {
  const query = repoId ? `?repoId=${encodeURIComponent(repoId)}` : ""
  return (await get<Scan[]>(`/api/scans${query}`)) ?? []
}

export async function getScan(id: string) {
  return get<ScanDetail>(`/api/scans/${encodeURIComponent(id)}`)
}

export async function getFixPrs() {
  return (await get<FixPr[]>("/api/fix-prs")) ?? []
}

export async function getRules(repoId?: string) {
  const query = repoId ? `?repoId=${encodeURIComponent(repoId)}` : ""
  return get<RulesResponse>(`/api/rules${query}`)
}

export async function getSettings() {
  return get<SettingsResponse>("/api/settings")
}
