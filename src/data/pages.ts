import { ingredientMap } from "./ingredients";
import { recipes } from "./recipes";

/** Listing pages are only published when they have enough recipes to be useful. */
const MINIMUM = 5;

const regionCount = new Map<string, number>();
const ingredientCount = new Map<string, number>();
for (const r of recipes) {
  regionCount.set(r.region, (regionCount.get(r.region) ?? 0) + 1);
  for (const i of r.ingredients) if (!i.optional) ingredientCount.set(i.slug, (ingredientCount.get(i.slug) ?? 0) + 1);
}

export const regionsWithPages = [...regionCount].filter(([r, n]) => n >= MINIMUM && r !== "pan-indian").map(([r]) => r);

export const ingredientsWithPages = [...ingredientCount]
  .filter(([slug, n]) => n >= MINIMUM && ingredientMap[slug].category !== "spices")
  .sort((a, b) => b[1] - a[1])
  .map(([slug]) => slug);
