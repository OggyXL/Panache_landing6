import { and, eq, sql } from "drizzle-orm";
import type { PgDatabase, PgQueryResultHKT } from "drizzle-orm/pg-core";
import { emptyKitchen, type Kitchen } from "@/lib/kitchen";
import * as schema from "./schema";

export type Database = PgDatabase<PgQueryResultHKT, typeof schema>;
const { kitchen } = schema;
const WRITES_PER_MINUTE = 60;

export async function readKitchen(db: Database, userId: string): Promise<{ version: number; data: Kitchen }> {
  const [row] = await db.select({ version: kitchen.version, data: kitchen.data }).from(kitchen).where(eq(kitchen.userId, userId));
  return row ? { version: row.version, data: { ...emptyKitchen, ...row.data } } : { version: 0, data: emptyKitchen };
}

export type WriteResult = { status: "saved"; version: number } | { status: "conflict" } | { status: "limited" };

/** Saves only if the caller has seen the latest version. A single statement, so two devices cannot both win. */
export async function writeKitchen(db: Database, userId: string, baseVersion: number, data: Kitchen): Promise<WriteResult> {
  if (baseVersion === 0) {
    const rows = await db.insert(kitchen).values({ userId, data }).onConflictDoNothing().returning({ version: kitchen.version });
    return rows.length ? { status: "saved", version: rows[0].version } : { status: "conflict" };
  }
  const fresh = sql`${kitchen.windowStart} < now() - interval '1 minute'`;
  const rows = await db
    .update(kitchen)
    .set({
      data,
      version: sql`${kitchen.version} + 1`,
      windowStart: sql`case when ${fresh} then now() else ${kitchen.windowStart} end`,
      windowCount: sql`case when ${fresh} then 1 else ${kitchen.windowCount} + 1 end`,
      updatedAt: sql`now()`,
    })
    .where(and(eq(kitchen.userId, userId), eq(kitchen.version, baseVersion), sql`(${fresh} or ${kitchen.windowCount} < ${WRITES_PER_MINUTE})`))
    .returning({ version: kitchen.version });
  if (rows.length) return { status: "saved", version: rows[0].version };
  const current = await readKitchen(db, userId);
  return { status: current.version === baseVersion ? "limited" : "conflict" };
}
