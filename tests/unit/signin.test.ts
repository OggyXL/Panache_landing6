import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { afterEach, beforeAll, expect, it, vi } from "vitest";
import { createAuth, type Backend } from "@/server/auth";
import { handleGet } from "@/server/kitchen-api";
import type { Database } from "@/server/kitchen-store";
import * as schema from "@/server/schema";

/** The whole Google sign-in, with only Google's own server replaced. */
const origin = "https://bachatrasoi.vercel.app";
let backend: Backend;

beforeAll(async () => {
  const client = new PGlite();
  for (const file of readdirSync("drizzle").filter((f) => f.endsWith(".sql"))) await client.exec(readFileSync(`drizzle/${file}`, "utf8"));
  const db = drizzle(client, { schema }) as unknown as Database;
  // Neon's HTTP driver has no transactions. Fail here too, rather than only in production.
  db.transaction = () => Promise.reject(new Error("No transactions support in neon-http driver"));
  backend = { db, auth: createAuth(db, { secret: "test-secret-that-is-long-enough-for-hmac", googleId: "id", googleSecret: "secret" }) };
}, 30_000);
afterEach(() => vi.unstubAllGlobals());

const cookiesOf = (res: Response) => res.headers.getSetCookie().map((c) => c.split(";")[0]).join("; ");
const call = (path: string, body?: unknown, cookie = "") =>
  backend.auth.handler(new Request(`${origin}/api/auth${path}`, { method: body ? "POST" : "GET", headers: { origin, cookie, "content-type": "application/json", "x-forwarded-for": "203.0.113.5" }, body: body ? JSON.stringify(body) : undefined }));

async function start() {
  const res = await call("/sign-in/social", { provider: "google", callbackURL: "/account", errorCallbackURL: "/account?signin=failed" });
  expect(res.status).toBe(200);
  return { url: new URL((await res.json()).url), cookie: cookiesOf(res) };
}

it("signs in, reads the kitchen, signs out and deletes the account", async () => {
  const { url, cookie } = await start();
  expect(url.host).toBe("accounts.google.com");
  expect(url.searchParams.get("redirect_uri")).toBe(`${origin}/api/auth/callback/google`);

  const part = (o: unknown) => Buffer.from(JSON.stringify(o)).toString("base64url");
  const now = Math.floor(Date.now() / 1000);
  const idToken = `${part({ alg: "RS256", kid: "k" })}.${part({ iss: "https://accounts.google.com", aud: "id", sub: "123", email: "asha@example.com", email_verified: true, name: "Asha", iat: now, exp: now + 3600 })}.sig`;
  vi.stubGlobal("fetch", async () => Response.json({ access_token: "a", id_token: idToken, token_type: "Bearer", expires_in: 3600, scope: "openid email profile" }));
  const back = await call(`/callback/google?code=abc&state=${encodeURIComponent(url.searchParams.get("state")!)}`, undefined, cookie);
  expect(back.status).toBe(302);
  expect(back.headers.get("location")).toMatch(/\/account$/);

  const session = cookiesOf(back);
  expect(back.headers.getSetCookie().find((c) => c.includes("session_token"))).toMatch(/HttpOnly/i);
  const me = await (await handleGet(backend, new Request(`${origin}/api/kitchen`, { headers: { cookie: session } }))).json();
  expect(me).toMatchObject({ enabled: true, version: 0, user: { name: "Asha", email: "asha@example.com" } });

  expect((await call("/delete-user", {}, session)).status).toBe(200);
  expect(await backend.db.select().from(schema.user)).toHaveLength(0);
  expect(await backend.db.select().from(schema.session)).toHaveLength(0);
});

it("returns to our own page when someone cancels at Google", async () => {
  const { url, cookie } = await start();
  const back = await call(`/callback/google?error=access_denied&state=${encodeURIComponent(url.searchParams.get("state")!)}`, undefined, cookie);
  expect(back.headers.get("location")).toContain("/account?signin=failed");
});

it("does not redirect to another site after sign-in", async () => {
  expect((await call("/sign-in/social", { provider: "google", callbackURL: "https://evil.example" })).status).toBe(403);
});
