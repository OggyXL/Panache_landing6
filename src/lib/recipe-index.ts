import data from "@/data/recipe-index.json";
import type { RecipeLite } from "./types";

export const recipeIndex = data as RecipeLite[];
export const recipeBySlug = new Map(recipeIndex.map((r) => [r.slug, r]));
