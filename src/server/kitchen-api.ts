import { z } from "zod";
import { kitchenSchema } from "@/lib/kitchen";
import type { Backend } from "./auth";
import { readKitchen, writeKitchen } from "./kitchen-store";

const MAX_BYTES = 256_000;
const bodySchema = z.object({ version: z.number().int().min(0), data: kitchenSchema });
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: { "Cache-Control": "private, no-store" } });

/** Compares with the Host header, because request.url can hold an internal address behind a proxy. */
function sameSite(request: Request): boolean {
  const origin = request.headers.get("origin");
  if (!origin) return true;
  return URL.canParse(origin) && new URL(origin).host === (request.headers.get("host") ?? new URL(request.url).host);
}

/** The user id always comes from the session cookie, never from the request. */
async function userOf(backend: Backend, request: Request) {
  const session = await backend.auth.api.getSession({ headers: request.headers });
  return session?.user ?? null;
}

export async function handleGet(backend: Backend | null, request: Request): Promise<Response> {
  if (!backend) return reply({ enabled: false });
  const user = await userOf(backend, request);
  if (!user) return reply({ enabled: true, user: null });
  const kitchen = await readKitchen(backend.db, user.id);
  return reply({ enabled: true, user: { id: user.id, name: user.name, email: user.email }, ...kitchen });
}

export async function handlePut(backend: Backend | null, request: Request): Promise<Response> {
  if (!backend) return reply({ error: "Sync is not available" }, 503);
  if (!sameSite(request)) return reply({ error: "Not allowed" }, 403);
  const user = await userOf(backend, request);
  if (!user) return reply({ error: "Please sign in" }, 401);
  const text = await request.text();
  if (text.length > MAX_BYTES) return reply({ error: "Too much data" }, 413);
  let json: unknown;
  try {
    json = JSON.parse(text);
  } catch {
    return reply({ error: "Invalid data" }, 400);
  }
  const body = bodySchema.safeParse(json);
  if (!body.success) return reply({ error: "Invalid data" }, 400);
  const result = await writeKitchen(backend.db, user.id, body.data.version, body.data.data);
  if (result.status === "saved") return reply({ version: result.version });
  if (result.status === "limited") return reply({ error: "Too many changes, try again in a minute" }, 429);
  return reply({ error: "Changed on another device" }, 409);
}
