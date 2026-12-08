import type { ActionResult, Installation, SaveRulesRequest, SaveSettingsRequest } from "@/lib/contract"

// Browser-side calls. next.config.ts rewrites /api/* to apps/api, so the session cookie rides along.

export const installUrl = `https://github.com/apps/${process.env.NEXT_PUBLIC_GITHUB_APP_SLUG ?? "gatepass"}/installations/new`

/** Where GitHub lets the account owner uninstall the App. */
export function uninstallUrl(installation: Installation) {
  return installation.accountType === "Organization"
    ? `https://github.com/organizations/${installation.accountLogin}/settings/installations/${installation.id}`
    : `https://github.com/settings/installations/${installation.id}`
}

async function send(method: "POST" | "PUT", path: string, body?: unknown): Promise<ActionResult> {
  const res = await fetch(path, {
    method,
    headers: body === undefined ? undefined : { "content-type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  })
  if (res.status === 401) throw new Error("Your session ended. Reload the page to sign in again.")
  const data = (await res.json().catch(() => null)) as (ActionResult & { error?: string }) | null
  if (!res.ok || !data) throw new Error(data?.error ?? `The scan service returned ${res.status}.`)
  return data
}

export function requestRescan(repoId: string) {
  return send("POST", `/api/repos/${encodeURIComponent(repoId)}/rescan`)
}

export function requestFixPr(findingId: string) {
  return send("POST", `/api/findings/${encodeURIComponent(findingId)}/fix-pr`)
}

export function requestDismiss(findingId: string) {
  return send("POST", `/api/findings/${encodeURIComponent(findingId)}/dismiss`)
}

export function requestSaveRules(body: SaveRulesRequest) {
  return send("PUT", "/api/rules", body)
}

export function requestSaveSettings(body: SaveSettingsRequest) {
  return send("PUT", "/api/settings", body)
}

/** Auth.js only starts OAuth or signs out on a POST carrying its CSRF token, so submit a real form. */
async function postAuthForm(action: string, callbackUrl: string) {
  const res = await fetch("/api/auth/csrf")
  if (!res.ok) throw new Error(`Sign-in is unavailable (${res.status}).`)
  const { csrfToken } = (await res.json()) as { csrfToken: string }
  const form = document.createElement("form")
  form.method = "POST"
  form.action = action
  for (const [name, value] of Object.entries({ csrfToken, callbackUrl })) {
    const input = document.createElement("input")
    input.type = "hidden"
    input.name = name
    input.value = value
    form.append(input)
  }
  document.body.append(form)
  form.submit()
}

export function requestSignIn() {
  return postAuthForm("/api/auth/signin/github", "/overview")
}

export function requestSignOut() {
  return postAuthForm("/api/auth/signout", "/login")
}
