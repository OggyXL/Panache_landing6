import { readFileSync, readdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { makeSignature } from "better-auth/crypto";
import { drizzle } from "drizzle-orm/pglite";
import { beforeAll, describe, expect, it } from "vitest";
import { emptyKitchen, kitchenSchema, mergeKitchens, pruneKitchen, repairKitchen, sameKitchen, type Kitchen } from "@/lib/kitchen";
import { createAuth, type Backend } from "@/server/auth";
import { handleGet, handlePut } from "@/server/kitchen-api";
import { writeKitchen, type Database } from "@/server/kitchen-store";
import * as schema from "@/server/schema";

const secret = "test-secret-that-is-long-enough-for-hmac";
const origin = "https://bachatrasoi.vercel.app";
const item = { useBy: null, soon: false };
const withPantry = (...slugs: string[]): Kitchen => ({ ...emptyKitchen, pantry: Object.fromEntries(slugs.map((s) => [s, item])) });
let backend: Backend;
const cookies: Record<string, string> = {};

beforeAll(async () => {
  const client = new PGlite();
  for (const file of readdirSync("drizzle").filter((f) => f.endsWith(".sql"))) await client.exec(readFileSync(`drizzle/${file}`, "utf8"));
  const db = drizzle(client, { schema }) as unknown as Database;
  // Neon's HTTP driver has no transactions. Fail here too, rather than only in production.
  db.transaction = () => Promise.reject(new Error("No transactions support in neon-http driver"));
  backend = { db, auth: createAuth(db, { secret, googleId: "id", googleSecret: "secret" }) };
  const ctx = await backend.auth.$context;
  for (const name of ["asha", "ravi"]) {
    const user = await ctx.internalAdapter.createUser({ name, email: `${name}@example.com`, emailVerified: true }, { method: "oauth" } as never);
    const session = await ctx.internalAdapter.createSession(user.id, false);
    cookies[name] = `${ctx.authCookies.sessionToken.name}=${encodeURIComponent(`${session.token}.${await makeSignature(session.token, secret)}`)}`;
  }
}, 30_000);

const get = async (who?: string) => (await handleGet(backend, new Request(`${origin}/api/kitchen`, { headers: who ? { cookie: cookies[who] } : {} }))).json();
const put = (who: string | undefined, body: unknown, headers: Record<string, string> = {}) =>
  handlePut(backend, new Request(`${origin}/api/kitchen`, { method: "PUT", body: typeof body === "string" ? body : JSON.stringify(body), headers: { ...(who ? { cookie: cookies[who] } : {}), ...headers } }));

describe("kitchen API", () => {
  it("runs in browser-only mode without a backend", async () => {
    expect(await (await handleGet(null, new Request(origin))).json()).toEqual({ enabled: false });
    expect((await handlePut(null, new Request(origin, { method: "PUT" }))).status).toBe(503);
  });
  it("turns away people who are not signed in", async () => {
    expect(await get()).toEqual({ enabled: true, user: null });
    expect((await put(undefined, { version: 0, data: emptyKitchen })).status).toBe(401);
    expect((await put(undefined, { version: 0, data: emptyKitchen }, { cookie: cookies.asha.slice(0, -4) + "AAAA" })).status).toBe(401);
  });
  it("saves and returns a kitchen, and keeps users apart", async () => {
    expect((await put("asha", { version: 0, data: withPantry("potato") })).status).toBe(200);
    expect((await get("asha")).data.pantry).toHaveProperty("potato");
    expect((await get("ravi")).data.pantry).toEqual({});
    // A user id in the body is ignored: the write still goes to the signed-in user.
    await put("ravi", { version: 0, userId: "asha", data: withPantry("onion") });
    expect(Object.keys((await get("asha")).data.pantry)).toEqual(["potato"]);
  });
  it("refuses a stale write", async () => {
    const { version } = await get("asha");
    expect((await put("asha", { version, data: withPantry("potato", "paneer") })).status).toBe(200);
    expect((await put("asha", { version, data: withPantry("rice") })).status).toBe(409);
    expect(Object.keys((await get("asha")).data.pantry).sort()).toEqual(["paneer", "potato"]);
  });
  it("rejects bad input and other origins", async () => {
    expect((await put("asha", "{nope")).status).toBe(400);
    expect((await put("asha", { version: 1, data: { pantry: { "<script>": item } } })).status).toBe(400);
    expect((await put("asha", "x".repeat(300_000))).status).toBe(413);
    expect((await put("asha", { version: 1, data: emptyKitchen }, { origin: "https://evil.example" })).status).toBe(403);
    expect((await put("asha", { version: 1, data: emptyKitchen }, { origin: "null" })).status).toBe(403);
    // Behind a proxy the public address is in the Host header.
    const { version, data } = await get("asha");
    expect((await put("asha", { version, data }, { origin: "https://my.example", host: "my.example" })).status).toBe(200);
  });
  it("sees no change in what the database hands back", async () => {
    const sent = { ...withPantry("potato"), plan: { "2026-12-25:lunch": { servings: 4, recipe: "poha" } } };
    const { version } = await get("asha");
    await put("asha", { version, data: sent });
    expect(sameKitchen((await get("asha")).data, sent)).toBe(true);
  });
  it("limits rapid writes", async () => {
    const { user, version } = await get("ravi");
    let v = version;
    let status = "saved";
    for (let i = 0; i < 70 && status === "saved"; i++) {
      const r = await writeKitchen(backend.db, user.id, v, withPantry("onion"));
      status = r.status;
      if (r.status === "saved") v = r.version;
    }
    expect(status).toBe("limited");
  });
  it("removes the kitchen when the user is deleted", async () => {
    const { user } = await get("ravi");
    await (await backend.auth.$context).internalAdapter.deleteUser(user.id);
    expect((await get("ravi")).user).toBeNull();
    expect(await backend.db.select().from(schema.kitchen)).toHaveLength(1);
  });
});

describe("merging two devices", () => {
  it("joins guest data with the account at first sign-in", () => {
    expect(Object.keys(mergeKitchens(emptyKitchen, withPantry("potato"), withPantry("rice")).pantry).sort()).toEqual(["potato", "rice"]);
  });
  it("keeps a removal made on either device", () => {
    const base = withPantry("potato", "rice");
    expect(Object.keys(mergeKitchens(base, withPantry("rice"), base).pantry)).toEqual(["rice"]);
    expect(Object.keys(mergeKitchens(base, base, withPantry("potato")).pantry)).toEqual(["potato"]);
  });
  it("keeps both devices' separate changes", () => {
    const base = withPantry("potato");
    const merged = mergeKitchens(base, withPantry("potato", "egg"), withPantry("potato", "curd"));
    expect(sameKitchen(merged, withPantry("curd", "potato", "egg"))).toBe(true);
    expect(kitchenSchema.safeParse(merged).success).toBe(true);
  });
});

describe("saved data", () => {
  it("drops only the damaged entry", () => {
    const raw = { ...withPantry("potato"), favorites: { poha: 1 } };
    const repaired = repairKitchen({ ...raw, pantry: { ...raw.pantry, rice: { useBy: "12026-01-01", soon: false } }, plan: "junk" });
    expect(repaired).toEqual(raw);
    for (const junk of [null, 5, "x", []]) expect(repairKitchen(junk)).toEqual(emptyKitchen);
  });
  it("forgets old plans and ticks", () => {
    const meal = { recipe: "poha", servings: 2 };
    const k = { ...emptyKitchen, plan: { "2024-01-01:lunch": meal, "2026-12-01:lunch": meal }, bought: { "2026-01-05:rice": true as const, "2026-12-21:rice": true as const } };
    const pruned = pruneKitchen(k, "2026-01-01", "2026-11-01");
    expect(Object.keys(pruned.plan)).toEqual(["2026-12-01:lunch"]);
    expect(Object.keys(pruned.bought)).toEqual(["2026-12-21:rice"]);
  });
});
