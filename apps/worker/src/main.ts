import { createServer } from "node:http"
import { setTimeout as sleep } from "node:timers/promises"
import { createDb } from "@gatepass/db"
import { createGitHubApp } from "@gatepass/github"
import { log } from "@gatepass/shared"
import { shallowClone } from "./git.ts"
import { workOnce } from "./worker.ts"

const app = createGitHubApp()
const deps = {
  db: createDb(),
  installation: (id: number) => app.getInstallationOctokit(id),
  app: app.octokit,
  appId: Number(process.env.GITHUB_APP_ID),
  checkout: shallowClone,
}

let running = true
for (const signal of ["SIGINT", "SIGTERM"] as const) process.on(signal, () => (running = false))

const port = Number(process.env.WORKER_PORT ?? 8788)
createServer((req, res) => {
  res.writeHead(req.url === "/healthz" ? 200 : 404, { "content-type": "application/json" })
  res.end(JSON.stringify({ ok: req.url === "/healthz" }))
}).listen(port)

// Poll fast while busy, back off to 30 s when idle so a scale-to-zero database can sleep.
let idle = 1000
log("info", "worker started", { port })
while (running) {
  try {
    if (await workOnce(deps)) idle = 1000
    else {
      await sleep(idle)
      idle = Math.min(idle * 2, 30_000)
    }
  } catch (error) {
    log("error", "worker loop error", { error: error instanceof Error ? error.message : String(error) })
    await sleep(5000)
  }
}
process.exit(0)
