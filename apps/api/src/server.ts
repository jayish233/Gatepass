import { serve } from "@hono/node-server"
import { authHandler, verifyAuth } from "@hono/auth-js"
import { Hono } from "hono"
import { createDb } from "@gatepass/db"
import { log } from "@gatepass/shared"
import { createApp } from "./app.ts"
import { authConfig, sessionScope } from "./auth.ts"

const port = Number(process.env.API_PORT ?? 8790)
const server = new Hono()
server.get("/healthz", (c) => c.json({ ok: true }))
server.use("/api/*", authConfig())
server.use("/api/auth/*", authHandler())
server.use("/api/*", verifyAuth())
server.route("/", createApp(createDb(), sessionScope))

serve({ fetch: server.fetch, port }, () => log("info", "api listening", { port }))
