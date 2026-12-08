import { serve } from "@hono/node-server"
import { createDb } from "@gatepass/db"
import { log } from "@gatepass/shared"
import { createApp } from "./app.ts"

const secret = process.env.GITHUB_WEBHOOK_SECRET
if (!secret) throw new Error("GITHUB_WEBHOOK_SECRET is not set")
const port = Number(process.env.INGRESS_PORT ?? 8787)

serve({ fetch: createApp(createDb(), secret).fetch, port }, () => log("info", "ingress listening", { port }))
