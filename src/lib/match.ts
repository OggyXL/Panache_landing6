import { ingredientMap } from "@/data/ingredients";
import type { DietFilter, Meal, RecipeLite } from "./types";

export type Filters = { diet: DietFilter; meal: Meal | "any"; maxTime: number; region: string };
export const defaultFilters: Filters = { diet: "any", meal: "any", maxTime: 0, region: "any" };

export type MatchGroup = "now" | "almost" | "more";
export type Match = {
  recipe: RecipeLite;
  score: number;
  have: string[];
  missing: string[];
  /** Spices and seasonings we do not count against a recipe, but still mention. */
  minor: string[];
  usesSoon: string[];
  group: MatchGroup;
};

export const SUBSTITUTES: Record<string, string> = {
  lemon: "amchur or a little vinegar",
  tomato: "curd or tamarind",
  onion: "extra tomato and a pinch of hing",
  paneer: "tofu or boiled potato",
  curd: "milk soured with lemon",
  cream: "malai or whisked milk",
  butter: "ghee",
  ghee: "butter or oil",
  "toor-dal": "masoor or moong dal",
  "moong-dal": "masoor dal",
  "chana-dal": "toor dal",
  cashews: "peanuts or melon seeds",
  coconut: "desiccated coconut",
  peas: "French beans or sweet corn",
  "french-beans": "peas",
  capsicum: "cabbage",
  spinach: "methi or bathua",
  methi: "spinach with kasuri methi",
  cauliflower: "cabbage",
  carrot: "pumpkin",
  "green-chilli": "chilli powder",
  ginger: "dry ginger powder",
  garlic: "a pinch of hing",
  peanuts: "cashews",
  pav: "bread",
  jaggery: "sugar",
  tamarind: "lemon juice",
  sev: "crushed farsan",
  farsan: "sev or roasted chivda",
  "spring-onion": "onion",
  "bottle-gourd": "ridge gourd",
};

export function matchesDiet(r: Pick<RecipeLite, "diet" | "jain" | "vegan">, diet: DietFilter): boolean {
  switch (diet) {
    case "any":
      return true;
    case "veg":
      return r.diet === "veg";
    case "egg":
      return r.diet === "veg" || r.diet === "egg";
    case "nonveg":
      return r.diet === "nonveg";
    case "jain":
      return r.jain;
    case "vegan":
      return r.vegan;
  }
}

export function passesFilters(r: RecipeLite, f: Filters): boolean {
  return (
    matchesDiet(r, f.diet) &&
    (f.meal === "any" || r.meals.includes(f.meal)) &&
    (!f.maxTime || r.total <= f.maxTime) &&
    (f.region === "any" || r.region === f.region)
  );
}

const isMinor = (slug: string) => ingredientMap[slug]?.category === "spices";

/** `noStaples` lists basics (salt, oil, haldi...) the user says they have run out of. */
export function matchRecipe(
  recipe: RecipeLite,
  have: ReadonlySet<string>,
  soon: ReadonlySet<string> = new Set(),
  noStaples: ReadonlySet<string> = new Set(),
): Match {
  const got: string[] = [];
  const missing: string[] = [];
  const minor: string[] = [];
  const usesSoon: string[] = [];
  for (const { slug, optional } of recipe.ingredients) {
    const item = ingredientMap[slug];
    if (soon.has(slug)) usesSoon.push(slug);
    if (item.staple) {
      if (noStaples.has(slug) && !have.has(slug) && !optional) missing.push(slug);
    } else if (have.has(slug)) got.push(slug);
    else if (!optional) (isMinor(slug) ? minor : missing).push(slug);
  }
  const major = got.filter((s) => !isMinor(s)).length;
  const coverage = major / Math.max(1, major + missing.length);
  const score = coverage * 100 + major * 3 + usesSoon.length * 18 - missing.length * 6 - minor.length * 2;
  const group: MatchGroup =
    major === 0 && usesSoon.length === 0 ? "more" : missing.length === 0 ? "now" : missing.length <= 2 ? "almost" : "more";
  return { recipe, score, have: got, missing, minor, usesSoon, group };
}

export function findRecipes(
  recipes: RecipeLite[],
  have: Iterable<string>,
  filters: Filters = defaultFilters,
  soon: Iterable<string> = [],
  noStaples: Iterable<string> = [],
): Match[] {
  const soonSet = new Set(soon);
  const haveSet = new Set([...have, ...soonSet]);
  const staples = new Set(noStaples);
  return recipes
    .filter((r) => passesFilters(r, filters))
    .map((r) => matchRecipe(r, haveSet, soonSet, staples))
    .filter((m) => haveSet.size === 0 || m.have.length > 0 || m.usesSoon.length > 0)
    .sort((a, b) => b.score - a.score || a.recipe.total - b.recipe.total);
}
