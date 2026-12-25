import { ingredientMap } from "@/data/ingredients";
import { fromKey } from "./dates";
import { toGrams } from "./ingredients";
import { matchesDiet, matchRecipe } from "./match";
import type { DietFilter, IngredientCategory, Meal, RecipeLite, Unit } from "./types";

export const MEALS: Meal[] = ["breakfast", "lunch", "dinner"];

export type PlanEntry = { recipe: string; servings: number };
/** Keyed by "2026-12-25:lunch". */
export type Plan = Record<string, PlanEntry>;

export const planKey = (day: string, meal: Meal) => `${day}:${meal}`;

type AutoFillOptions = {
  recipes: RecipeLite[];
  days: string[];
  plan: Plan;
  diet: DietFilter;
  have: string[];
  soon: string[];
  noStaples?: string[];
  servings: number;
  random?: () => number;
};

/** Fills empty slots only. Prefers recipes that use the pantry and avoids repeating a dish. */
export function autoFill({ recipes, days, plan, diet, have, soon, noStaples = [], servings, random = Math.random }: AutoFillOptions): Plan {
  const next: Plan = { ...plan };
  const haveSet = new Set([...have, ...soon]);
  const soonSet = new Set(soon);
  const runOut = new Set(noStaples);
  const used = new Map<string, number>();
  for (const day of days)
    for (const meal of MEALS) {
      const slug = plan[planKey(day, meal)]?.recipe;
      if (slug) used.set(slug, (used.get(slug) ?? 0) + 1);
    }
  const allowed = recipes.filter((r) => matchesDiet(r, diet));

  days.forEach((day, dayIndex) => {
    const weekend = [0, 6].includes(fromKey(day).getDay());
    for (const meal of MEALS) {
      const key = planKey(day, meal);
      if (next[key]) continue;
      let best: RecipeLite | undefined;
      let bestScore = -Infinity;
      for (const r of allowed) {
        if (!r.meals.includes(meal)) continue;
        const match = matchRecipe(r, haveSet, soonSet, runOut);
        const score =
          match.score * 0.4 +
          match.usesSoon.length * Math.max(0, 20 - dayIndex * 5) -
          (used.get(r.slug) ?? 0) * 200 -
          (!weekend && r.total > 60 ? 30 : 0) -
          (r.leftover ? 15 : 0) +
          random() * 40;
        if (score > bestScore) {
          best = r;
          bestScore = score;
        }
      }
      if (!best) continue;
      next[key] = { recipe: best.slug, servings };
      used.set(best.slug, (used.get(best.slug) ?? 0) + 1);
    }
  });
  return next;
}

export type ShoppingItem = {
  slug: string;
  name: string;
  hi: string;
  category: IngredientCategory;
  amounts: { qty: number; unit: Unit }[];
  recipes: string[];
};

const SPOON_ML: Partial<Record<Unit, number>> = { tsp: 5, tbsp: 15 };

/** Adds up what the planned meals need, leaving out basics (unless they have run out) and anything already in the pantry. */
export function shoppingList(entries: PlanEntry[], bySlug: Map<string, RecipeLite>, pantry: Iterable<string>, noStaples: Iterable<string> = []): ShoppingItem[] {
  const have = new Set(pantry);
  const runOut = new Set(noStaples);
  const items = new Map<string, ShoppingItem>();
  for (const { recipe: slug, servings } of entries) {
    const recipe = bySlug.get(slug);
    if (!recipe) continue;
    const scale = servings / recipe.serves;
    for (const line of recipe.ingredients) {
      const info = ingredientMap[line.slug];
      if (line.optional || (info.staple && !runOut.has(line.slug)) || info.category === "leftovers" || have.has(line.slug)) continue;
      let item = items.get(line.slug);
      if (!item) {
        item = { slug: line.slug, name: info.name, hi: info.hi, category: info.category, amounts: [], recipes: [] };
        items.set(line.slug, item);
      }
      if (!item.recipes.includes(recipe.name)) item.recipes.push(recipe.name);
      // Spoons are combined as tablespoons so that 1 tsp + 1 tbsp is one figure.
      const spoon = SPOON_ML[line.unit];
      const unit: Unit = spoon ? "tbsp" : line.unit;
      const qty = line.qty * scale * (spoon ? spoon / 15 : 1);
      const same = item.amounts.find((a) => a.unit === unit);
      if (same) same.qty += qty;
      else item.amounts.push({ qty, unit });
    }
  }
  for (const item of items.values())
    for (const a of item.amounts) if (a.unit === "pcs") a.qty = Math.ceil(a.qty - 0.05);
  return [...items.values()].sort((a, b) => a.name.localeCompare(b.name));
}

/** Estimated grams rescued: the "use soon" items that went into a cooked recipe. */
export function savedGrams(recipe: RecipeLite, servings: number, soon: Iterable<string>): number {
  const set = new Set(soon);
  const scale = servings / recipe.serves;
  return Math.round(recipe.ingredients.filter((i) => set.has(i.slug)).reduce((sum, i) => sum + toGrams(i) * scale, 0));
}
