/** Checks every recipe, then writes the small index used in the browser. Runs before dev and build. */
import { existsSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { ingredientMap } from "../src/data/ingredients";
import { recipes, recipeSources, toLite } from "../src/data/recipes";
import { imageSchema, recipeSourceSchema } from "../src/lib/schema";

const root = join(import.meta.dirname, "..");
const problems: string[] = [];
const seen = new Set<string>();

for (const source of recipeSources) {
  const checked = recipeSourceSchema.safeParse(source);
  if (!checked.success) problems.push(`${source.slug}: ${checked.error.issues.map((i) => `${i.path.join(".")} ${i.message}`).join("; ")}`);
  if (seen.has(source.slug)) problems.push(`${source.slug}: duplicate slug`);
  seen.add(source.slug);
}

for (const recipe of recipes) {
  const items = recipe.ingredients.map((i) => ingredientMap[i.slug]);
  if (recipe.diet !== "nonveg" && items.some((i) => i.meat)) problems.push(`${recipe.slug}: contains meat but is marked ${recipe.diet}`);
  if (recipe.diet === "veg" && items.some((i) => i.egg)) problems.push(`${recipe.slug}: contains egg but is marked veg`);
  if (recipe.diet === "nonveg" && !items.some((i) => i.meat)) problems.push(`${recipe.slug}: marked nonveg without meat`);
  const image = imageSchema.safeParse(recipe.image);
  if (!image.success) problems.push(`${recipe.slug}: image is missing or incomplete`);
  else if (!existsSync(join(root, "public", recipe.image.src))) problems.push(`${recipe.slug}: image file not found`);
}

if (problems.length) {
  console.error(`Recipe data has ${problems.length} problem(s):\n- ${problems.join("\n- ")}`);
  process.exit(1);
}

writeFileSync(join(root, "src/data/recipe-index.json"), JSON.stringify(recipes.map(toLite)));
console.log(`Checked ${recipes.length} recipes and ${Object.keys(ingredientMap).length} ingredients.`);
