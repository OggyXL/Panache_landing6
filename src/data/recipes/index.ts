import { ingredientMap } from "@/data/ingredients";
import { parseIngredients } from "@/lib/ingredients";
import type { Recipe, RecipeImage, RecipeLite, RecipeSource } from "@/lib/types";
import images from "../images.json";
import { breakfast } from "./breakfast";
import { leftovers } from "./leftovers";
import { mains } from "./mains";

export const recipeSources: RecipeSource[] = [...breakfast, ...mains, ...leftovers];

const NOT_JAIN = new Set(["eggplant", "mushroom"]);

/**
 * Server only: this holds full recipe text. Client components use recipe-index.json instead.
 * Jain and vegan are worked out from required ingredients. Optional ones are listed on the
 * recipe page as things to leave out.
 */
export const recipes: Recipe[] = recipeSources.map((source) => {
  const ingredients = parseIngredients(source.ingredients);
  const required = ingredients.filter((i) => !i.optional).map((i) => ingredientMap[i.slug]);
  const plant = source.diet === "veg";
  return {
    ...source,
    ingredients,
    jain: plant && required.every((i) => !i.root && !NOT_JAIN.has(i.slug)),
    vegan: plant && required.every((i) => !i.dairy),
    total: source.prep + source.cook,
    image: (images as Record<string, RecipeImage>)[source.slug],
  };
});

export const recipeMap = new Map(recipes.map((r) => [r.slug, r]));

export function toLite(r: Recipe): RecipeLite {
  return {
    slug: r.slug, name: r.name, hi: r.hi, region: r.region, meals: r.meals, diet: r.diet, jain: r.jain,
    vegan: r.vegan, total: r.total, serves: r.serves, kcal: r.kcal, spice: r.spice, leftover: r.leftover,
    ingredients: r.ingredients.map(({ slug, qty, unit, optional }) => ({ slug, qty, unit, optional })),
    image: { src: r.image.src, blur: r.image.blur },
  };
}
