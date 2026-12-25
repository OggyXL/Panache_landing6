import { z } from "zod/mini";

/** Everything a person keeps in the app. Stored in the browser, and in the database once signed in. */
const day = z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}$/));
const slug = z.string().check(z.regex(/^[a-z0-9-]{1,60}$/));

const int = (min: number, max: number) => z.int().check(z.minimum(min), z.maximum(max));

export const kitchenSchema = z.object({
  pantry: z.record(slug, z.object({ useBy: z.nullable(day), soon: z.boolean() })),
  favorites: z.record(slug, z.number()),
  plan: z.record(z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}:(breakfast|lunch|dinner)$/)), z.object({ recipe: slug, servings: int(1, 20) })),
  bought: z.record(z.string().check(z.regex(/^\d{4}-\d{2}-\d{2}:[a-z0-9-]{1,60}$/)), z.literal(true)),
  cooked: z.record(
    z.string().check(z.maxLength(40)),
    z.object({ recipe: slug, day, servings: int(1, 20), grams: int(0, 20000) }),
  ),
  noStaples: z.record(slug, z.literal(true)),
  settings: z.object({
    diet: z.optional(z.enum(["any", "veg", "egg", "nonveg", "jain", "vegan"])),
    servings: z.optional(int(1, 20)),
  }),
});

export type Kitchen = z.infer<typeof kitchenSchema>;

export const emptyKitchen: Kitchen = {
  pantry: {}, favorites: {}, plan: {}, bought: {}, cooked: {}, noStaples: {}, settings: {},
};

type Bag = Record<string, unknown>;
/** JSON with sorted keys. Postgres returns object keys in its own order, which is not a change. */
const stable = (value: unknown): string =>
  JSON.stringify(value, (_, v) => (v && typeof v === "object" && !Array.isArray(v) ? Object.fromEntries(Object.entries(v).sort(([x], [y]) => (x < y ? -1 : 1))) : v));
const same = (a: unknown, b: unknown) => a === b || stable(a) === stable(b);

/** Reads saved data piece by piece, so that one damaged entry does not cost the person everything else. */
export function repairKitchen(raw: unknown): Kitchen {
  const source = (raw && typeof raw === "object" ? raw : {}) as Record<string, unknown>;
  const whole = kitchenSchema.safeParse({ ...emptyKitchen, ...source });
  if (whole.success) return whole.data;
  const out: Record<string, Bag> = {};
  for (const name of Object.keys(emptyKitchen)) {
    out[name] = {};
    const bag = source[name];
    if (!bag || typeof bag !== "object") continue;
    for (const [key, value] of Object.entries(bag))
      if (kitchenSchema.safeParse({ ...emptyKitchen, [name]: { [key]: value } }).success) out[name][key] = value;
  }
  return out as Kitchen;
}

/** Drops old plans and ticks, so that years of use stay well below the size limit for syncing. */
export function pruneKitchen(k: Kitchen, planAfter: string, boughtAfter: string): Kitchen {
  const keep = <T,>(bag: Record<string, T>, after: string) => {
    const entries = Object.entries(bag);
    const kept = entries.filter(([key]) => key.slice(0, 10) >= after);
    return kept.length === entries.length ? bag : Object.fromEntries(kept);
  };
  return { ...k, plan: keep(k.plan, planAfter), bought: keep(k.bought, boughtAfter) };
}

function mergeBag(base: Bag, local: Bag, remote: Bag): Bag {
  const out: Bag = {};
  for (const key of new Set([...Object.keys(local), ...Object.keys(remote)])) {
    // Whichever side changed since the last sync wins. If both did, this device wins.
    const value = same(local[key], base[key]) ? remote[key] : local[key];
    if (value !== undefined) out[key] = value;
  }
  return out;
}

/** Three-way merge, so an item removed on one device stays removed on the others. */
export function mergeKitchens(base: Kitchen, local: Kitchen, remote: Kitchen): Kitchen {
  const out: Bag = {};
  for (const key of Object.keys(emptyKitchen) as (keyof Kitchen)[]) {
    out[key] = mergeBag(base[key] as Bag, local[key] as Bag, remote[key] as Bag);
  }
  return out as Kitchen;
}

export const sameKitchen = (a: Kitchen, b: Kitchen) =>
  (Object.keys(emptyKitchen) as (keyof Kitchen)[]).every((key) => same(a[key], b[key]));
