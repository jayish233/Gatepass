import { sql } from "drizzle-orm"
import {
  bigint,
  bigserial,
  boolean,
  index,
  integer,
  jsonb,
  pgTable,
  primaryKey,
  text,
  timestamp,
  unique,
  uuid,
} from "drizzle-orm/pg-core"
import type { JobPayload } from "@gatepass/shared"

const ts = (name: string) => timestamp(name, { withTimezone: true, mode: "date" })
const id64 = (name: string) => bigint(name, { mode: "number" })

export const installations = pgTable("installations", {
  id: id64("id").primaryKey(),
  accountLogin: text("account_login").notNull(),
  accountType: text("account_type").$type<"User" | "Organization">().notNull(),
  createdAt: ts("created_at").notNull().defaultNow(),
  suspendedAt: ts("suspended_at"),
  // Not in the original §4 sketch: SettingsResponse needs them.
  notificationEmail: text("notification_email").notNull().default(""),
  prComments: boolean("pr_comments").notNull().default(false),
})

export const repos = pgTable(
  "repos",
  {
    id: id64("id").primaryKey(),
    installationId: id64("installation_id")
      .notNull()
      .references(() => installations.id, { onDelete: "cascade" }),
    fullName: text("full_name").notNull(),
    defaultBranch: text("default_branch").notNull(),
    platforms: text("platforms").array().notNull().default(sql`'{}'::text[]`),
    enabled: boolean("enabled").notNull().default(true),
    failThreshold: text("fail_threshold").notNull().default("blocker"),
  },
  (t) => [index("repos_installation_idx").on(t.installationId)],
)

export const scans = pgTable(
  "scans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    repoId: id64("repo_id")
      .notNull()
      .references(() => repos.id, { onDelete: "cascade" }),
    sha: text("sha").notNull(),
    ref: text("ref").notNull(),
    trigger: text("trigger").notNull(),
    status: text("status").notNull().default("queued"),
    score: integer("score"),
    startedAt: ts("started_at").notNull().defaultNow(),
    finishedAt: ts("finished_at"),
    checkRunId: id64("check_run_id"),
    // Progress lines for the scan detail screen. Never file contents.
    log: jsonb("log").$type<string[]>().notNull().default([]),
  },
  (t) => [
    unique("scans_repo_sha_trigger").on(t.repoId, t.sha, t.trigger),
    index("scans_repo_started_idx").on(t.repoId, t.startedAt),
  ],
)

export const findings = pgTable(
  "findings",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    scanId: uuid("scan_id")
      .notNull()
      .references(() => scans.id, { onDelete: "cascade" }),
    ruleId: text("rule_id").notNull(),
    ruleVersion: integer("rule_version").notNull(),
    severity: text("severity").notNull(),
    file: text("file").notNull(),
    line: integer("line").notNull(),
    snippet: text("snippet").notNull(),
    message: text("message").notNull(),
    fingerprint: text("fingerprint").notNull(),
    status: text("status").notNull().default("open"),
  },
  (t) => [
    index("findings_scan_idx").on(t.scanId),
    index("findings_fingerprint_idx").on(t.fingerprint),
  ],
)

export const fixPrs = pgTable(
  "fix_prs",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    repoId: id64("repo_id")
      .notNull()
      .references(() => repos.id, { onDelete: "cascade" }),
    ruleId: text("rule_id").notNull(),
    title: text("title").notNull(),
    prNumber: integer("pr_number").notNull(),
    branch: text("branch").notNull(),
    state: text("state").notNull().default("open"),
    ciStatus: text("ci_status").notNull().default("pending"),
    createdAt: ts("created_at").notNull().defaultNow(),
  },
  (t) => [unique("fix_prs_repo_branch").on(t.repoId, t.branch)],
)

export const ruleSettings = pgTable(
  "rule_settings",
  {
    repoId: id64("repo_id")
      .notNull()
      .references(() => repos.id, { onDelete: "cascade" }),
    ruleId: text("rule_id").notNull(),
    enabled: boolean("enabled").notNull().default(true),
    severityOverride: text("severity_override"),
  },
  (t) => [primaryKey({ columns: [t.repoId, t.ruleId] })],
)

export const jobs = pgTable(
  "jobs",
  {
    id: bigserial("id", { mode: "number" }).primaryKey(),
    kind: text("kind").notNull(),
    payload: jsonb("payload").$type<JobPayload>().notNull(),
    runAfter: ts("run_after").notNull().defaultNow(),
    attempts: integer("attempts").notNull().default(0),
    lockedAt: ts("locked_at"),
    lastError: text("last_error"),
  },
  (t) => [index("jobs_ready_idx").on(t.runAfter)],
)

export const webhookDeliveries = pgTable("webhook_deliveries", {
  deliveryId: text("delivery_id").primaryKey(),
  receivedAt: ts("received_at").notNull().defaultNow(),
})
