import { Hono, type Context } from "hono"
import { enqueue, eq, findings, installations, repos, ruleSettings, type Db } from "@gatepass/db"
import { allRules, getRule } from "@gatepass/rules"
import type { ApiActionResult, SaveRulesRequest, SaveSettingsRequest, Severity } from "@gatepass/shared"
import {
  findingInScope,
  getOverview,
  getRules,
  getScanDetail,
  getSettings,
  listFixPrs,
  listRepos,
  listScans,
  type Scope,
} from "./queries.ts"

export type ScopeResolver = (c: Context) => Promise<Scope | null>
type Env = { Variables: { scope: Scope } }

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
const SEVERITIES = new Set<string>(["blocker", "warning", "info"])
const RULE_IDS = new Set(allRules.map((r) => r.id))
const pending = (message: string): ApiActionResult => ({ state: "pending", message })
const done = (message: string): ApiActionResult => ({ state: "done", message })
const numericId = (v: string | undefined) => (v && /^\d+$/.test(v) ? Number(v) : undefined)

/** Dashboard API matching lib/contract.ts. Every handler reads and writes only inside the caller's scope. */
export function createApp(db: Db, resolveScope: ScopeResolver, now: () => Date = () => new Date()) {
  const app = new Hono<Env>().basePath("/api")

  app.use("*", async (c, next) => {
    const scope = await resolveScope(c)
    if (!scope) return c.json({ error: "Sign in with GitHub" }, 401)
    c.set("scope", scope)
    await next()
  })

  app.get("/overview", async (c) => c.json(await getOverview(db, c.get("scope"), now())))
  app.get("/repos", async (c) => c.json(await listRepos(db, c.get("scope"))))
  app.get("/repos/:owner/:name", async (c) => {
    const [repo] = await listRepos(db, c.get("scope"), { fullName: `${c.req.param("owner")}/${c.req.param("name")}` })
    return repo ? c.json(repo) : c.json({ error: "Not found" }, 404)
  })
  app.get("/scans", async (c) => {
    const repoId = c.req.query("repoId")
    if (repoId !== undefined && numericId(repoId) === undefined) return c.json({ error: "Bad repoId" }, 400)
    return c.json(await listScans(db, c.get("scope"), { repoId: numericId(repoId) }))
  })
  app.get("/scans/:id", async (c) => {
    const id = c.req.param("id")
    const detail = UUID.test(id) ? await getScanDetail(db, c.get("scope"), id) : null
    return detail ? c.json(detail) : c.json({ error: "Not found" }, 404)
  })
  app.get("/fix-prs", async (c) => c.json(await listFixPrs(db, c.get("scope"))))
  app.get("/rules", async (c) => {
    const raw = c.req.query("repoId")
    const res = await getRules(db, c.get("scope"), numericId(raw))
    return res ? c.json(res) : c.json({ error: "Not found" }, 404)
  })
  app.get("/settings", async (c) => {
    const res = await getSettings(db, c.get("scope"))
    return res ? c.json(res) : c.json({ error: "No installation" }, 404)
  })

  app.post("/repos/:id/rescan", async (c) => {
    const id = numericId(c.req.param("id"))
    const [repo] = id === undefined ? [] : await listRepos(db, c.get("scope"), { id })
    if (!repo) return c.json({ error: "Not found" }, 404)
    await enqueue(db, { kind: "rescan", installationId: Number(repo.installationId), repoId: Number(repo.id) })
    return c.json(pending(`Re-scan of ${repo.fullName} is queued. A new check run appears when it starts.`), 202)
  })

  app.post("/findings/:id/fix-pr", async (c) => {
    const id = c.req.param("id")
    const row = UUID.test(id) ? await findingInScope(db, c.get("scope"), id) : null
    if (!row) return c.json({ error: "Not found" }, 404)
    if (!getRule(row.finding.ruleId)?.fix) return c.json({ error: `${row.finding.ruleId} has no automatic fix` }, 422)
    await enqueue(db, { kind: "fix_pr", installationId: row.installationId, findingId: id })
    return c.json(pending(`Fix PR for ${row.finding.ruleId} is queued. It opens on a store-guard/fix-* branch.`), 202)
  })

  app.post("/findings/:id/dismiss", async (c) => {
    const id = c.req.param("id")
    const row = UUID.test(id) ? await findingInScope(db, c.get("scope"), id) : null
    if (!row) return c.json({ error: "Not found" }, 404)
    await db.update(findings).set({ status: "dismissed" }).where(eq(findings.id, id))
    return c.json(done(`Dismissed ${row.finding.ruleId} in ${row.finding.file}. Later scans keep it dismissed.`))
  })

  app.put("/rules", async (c) => {
    const body = parseRules(await c.req.json().catch(() => null))
    if (!body) return c.json({ error: "Invalid body" }, 400)
    const [repo] = await listRepos(db, c.get("scope"), { id: Number(body.repoId) })
    if (!repo) return c.json({ error: "Not found" }, 404)
    await db.transaction(async (tx) => {
      await tx.update(repos).set({ failThreshold: body.failThreshold }).where(eq(repos.id, Number(repo.id)))
      for (const r of body.rules) {
        const values = { repoId: Number(repo.id), ruleId: r.ruleId, enabled: r.enabled, severityOverride: r.severityOverride }
        await tx
          .insert(ruleSettings)
          .values(values)
          .onConflictDoUpdate({ target: [ruleSettings.repoId, ruleSettings.ruleId], set: values })
      }
    })
    return c.json(done(`Rules saved for ${repo.fullName}. They apply from the next scan.`))
  })

  app.put("/settings", async (c) => {
    const body = parseSettings(await c.req.json().catch(() => null))
    if (!body) return c.json({ error: "Invalid body" }, 400)
    const id = Number(body.installationId)
    if (!c.get("scope").includes(id)) return c.json({ error: "Not found" }, 404)
    await db
      .update(installations)
      .set({ notificationEmail: body.notificationEmail, prComments: body.prComments })
      .where(eq(installations.id, id))
    return c.json(done("Settings saved."))
  })

  return app
}

function parseRules(raw: unknown): SaveRulesRequest | null {
  if (!isObject(raw) || typeof raw.repoId !== "string" || numericId(raw.repoId) === undefined) return null
  if (typeof raw.failThreshold !== "string" || !SEVERITIES.has(raw.failThreshold)) return null
  if (!Array.isArray(raw.rules) || raw.rules.length > 200) return null
  const rules: SaveRulesRequest["rules"] = []
  for (const r of raw.rules) {
    if (!isObject(r) || typeof r.ruleId !== "string" || !RULE_IDS.has(r.ruleId) || typeof r.enabled !== "boolean") return null
    const o = r.severityOverride
    if (o !== null && (typeof o !== "string" || !SEVERITIES.has(o))) return null
    rules.push({ ruleId: r.ruleId, enabled: r.enabled, severityOverride: o as Severity | null })
  }
  return { repoId: raw.repoId, failThreshold: raw.failThreshold as Severity, rules }
}

function parseSettings(raw: unknown): SaveSettingsRequest | null {
  if (!isObject(raw) || typeof raw.installationId !== "string" || numericId(raw.installationId) === undefined) return null
  const email = raw.notificationEmail
  if (typeof email !== "string" || email.length > 254 || (email !== "" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))) return null
  if (typeof raw.prComments !== "boolean") return null
  return { installationId: raw.installationId, notificationEmail: email, prComments: raw.prComments }
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === "object" && v !== null && !Array.isArray(v)
}
