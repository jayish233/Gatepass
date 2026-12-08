import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core"
import { drizzle } from "drizzle-orm/postgres-js"
import postgres from "postgres"
import * as schema from "./schema.ts"

/** Any Postgres-backed Drizzle database with our schema (postgres-js in apps, PGlite in tests). */
export type Db = PgDatabase<PgQueryResultHKT, typeof schema>

export function createDb(url = process.env.DATABASE_URL): Db {
  if (!url) throw new Error("DATABASE_URL is not set")
  return drizzle(postgres(url, { max: 5 }), { schema })
}
