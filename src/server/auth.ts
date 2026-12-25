import { neon } from "@neondatabase/serverless";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { drizzle } from "drizzle-orm/neon-http";
import { site } from "@/lib/site";
import type { Database } from "./kitchen-store";
import * as schema from "./schema";

export function createAuth(db: Database, env: { secret: string; googleId: string; googleSecret: string }) {
  return betterAuth({
    baseURL: process.env.BETTER_AUTH_URL || site.url,
    secret: env.secret,
    database: drizzleAdapter(db, { provider: "pg", schema }),
    socialProviders: { google: { clientId: env.googleId, clientSecret: env.googleSecret, prompt: "select_account" } },
    rateLimit: { enabled: true, storage: "database", modelName: "rateLimit" },
    user: { deleteUser: { enabled: true } },
    // On by default in production. Stated here so that tests cover it too.
    advanced: { disableOriginCheck: false },
    session: { expiresIn: 60 * 60 * 24 * 60, updateAge: 60 * 60 * 24 },
  });
}

export type Backend = { db: Database; auth: ReturnType<typeof createAuth> };
let backend: Backend | null | undefined;

/** Null until every setting is present, in which case the app runs in browser-only mode. */
export function getBackend(): Backend | null {
  if (backend !== undefined) return backend;
  const { DATABASE_URL, BETTER_AUTH_SECRET, GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!DATABASE_URL || !BETTER_AUTH_SECRET || !GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) return (backend = null);
  const db = drizzle(neon(DATABASE_URL), { schema }) as unknown as Database;
  return (backend = { db, auth: createAuth(db, { secret: BETTER_AUTH_SECRET, googleId: GOOGLE_CLIENT_ID, googleSecret: GOOGLE_CLIENT_SECRET }) });
}
