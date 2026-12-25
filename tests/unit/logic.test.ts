import { describe, expect, it } from "vitest";
import { ingredientMap } from "@/data/ingredients";
import { recipes, toLite } from "@/data/recipes";
import { addDays, daysBetween, mondayOf } from "@/lib/dates";
import { formatQty, parseIngredients } from "@/lib/ingredients";
import { defaultFilters, findRecipes, matchRecipe } from "@/lib/match";
import { autoFill, MEALS, planKey, savedGrams, shoppingList } from "@/lib/planner";
import { parseIngredientText, searchIngredients } from "@/lib/search";
import type { DietFilter } from "@/lib/types";

const lite = recipes.map(toLite);
const bySlug = new Map(lite.map((r) => [r.slug, r]));
const everything = Object.keys(ingredientMap);

describe("ingredient search", () => {
  it.each([["aloo", "potato"], ["batata", "potato"], ["pyaaz", "onion"], ["kanda", "onion"], ["आलू", "potato"], ["dahi", "curd"], ["bhindi", "okra"], ["palak", "spinach"], ["basi roti", "leftover-roti"], ["tamatar", "tomato"], ["chana", "chickpeas"]])("finds %s", (text, slug) => {
    expect(searchIngredients(text, 1)[0]?.slug).toBe(slug);
  });
  it.each([["tomatoes", "tomato"], ["potatoes", "potato"], ["2 onions", "onion"], ["500 g paneer", "paneer"], ["aloo 500g", "potato"], ["1/2 cup besan", "besan"], ["green chilies", "green-chilli"], ["mutter", "peas"], ["roti", "leftover-roti"], ["dal", "toor-dal"]])("understands %s", (text, slug) => {
    expect(parseIngredientText(text).found.map((f) => f.slug)).toEqual([slug]);
  });
  it.each(["beef", "beer", "ice", "tofu"])("does not turn %s into something else", (text) => {
    expect(parseIngredientText(text)).toEqual({ found: [], unknown: [text] });
  });
  it("does not mistake JavaScript words for ingredients", () => {
    for (const w of ["constructor", "__proto__", "toString"]) expect(ingredientMap[w]).toBeUndefined();
  });
  it("forgives one typo", () => expect(searchIngredients("panner", 1)[0]?.slug).toBe("paneer"));
  it("returns nothing for nonsense", () => expect(searchIngredients("xyzzyq")).toEqual([]));
  it("reads a typed list and reports unknown words", () => {
    const { found, unknown } = parseIngredientText("aloo, pyaaz and besan, unobtainium");
    expect(found.map((f) => f.slug)).toEqual(["potato", "onion", "besan"]);
    expect(unknown).toEqual(["unobtainium"]);
  });
});

describe("diet filters never leak", () => {
  const contents = (slug: string) => bySlug.get(slug)!.ingredients.map((i) => ({ ...ingredientMap[i.slug], optional: i.optional }));
  const run = (diet: DietFilter) => findRecipes(lite, everything, { ...defaultFilters, diet });
  it("veg has no meat, fish or egg, even as an option", () => {
    expect(run("veg").length).toBeGreaterThan(30);
    for (const m of run("veg")) expect(contents(m.recipe.slug).some((i) => i.meat || i.egg)).toBe(false);
  });
  it("jain requires no roots, onion or garlic", () => {
    expect(run("jain").length).toBeGreaterThan(3);
    for (const m of run("jain")) expect(contents(m.recipe.slug).some((i) => !i.optional && (i.root || i.meat || i.egg))).toBe(false);
  });
  it("vegan requires no dairy", () => {
    expect(run("vegan").length).toBeGreaterThan(5);
    for (const m of run("vegan")) expect(contents(m.recipe.slug).some((i) => (!i.optional && i.dairy) || i.meat || i.egg)).toBe(false);
  });
  it("egg includes veg but no meat", () => {
    for (const m of run("egg")) expect(contents(m.recipe.slug).some((i) => i.meat)).toBe(false);
  });
});

describe("matching", () => {
  it("gives sensible results for aloo, pyaaz, besan", () => {
    const results = findRecipes(lite, ["potato", "onion", "besan"]);
    expect(results[0].group).not.toBe("more");
    expect(results.slice(0, 8).map((m) => m.recipe.slug)).toContain("jeera-aloo");
  });
  it("puts a recipe in Cook now when every main ingredient is there", () => {
    expect(matchRecipe(bySlug.get("jeera-aloo")!, new Set(["potato"])).group).toBe("now");
  });
  it("mentions spices without counting them as missing", () => {
    const m = matchRecipe(bySlug.get("chole")!, new Set(["chickpeas", "onion", "tomato", "garlic", "ginger"]));
    expect(m).toMatchObject({ missing: [], minor: ["chole-masala"], group: "now" });
  });
  it("counts a basic as missing once it has run out", () => {
    expect(matchRecipe(bySlug.get("jeera-aloo")!, new Set(["potato"]), new Set(), new Set(["cumin"])).missing).toEqual(["cumin"]);
  });
  it("moves recipes up when an ingredient must be used soon", () => {
    const have = ["potato", "onion", "tomato", "spinach", "paneer", "garlic"];
    const place = (soon: string[]) => findRecipes(lite, have, defaultFilters, soon).findIndex((m) => m.recipe.slug === "palak-paneer");
    expect(place(["spinach"])).toBeLessThan(place([]));
  });
  it("respects meal, time and region together", () => {
    const f = { ...defaultFilters, meal: "breakfast" as const, maxTime: 20, region: "maharashtrian" };
    const found = findRecipes(lite, [], f);
    expect(found.length).toBeGreaterThan(0);
    for (const { recipe: r } of found) expect(r.meals.includes("breakfast") && r.total <= 20 && r.region === "maharashtrian").toBe(true);
  });
});

describe("planner", () => {
  const days = Array.from({ length: 7 }, (_, i) => addDays("2026-12-21", i));
  const base = { recipes: lite, days, plan: {}, diet: "veg" as const, have: [], soon: [], servings: 4 };
  it("fills 21 meals, keeps the diet and does not repeat a dish", () => {
    const plan = autoFill(base);
    const slugs = Object.values(plan).map((e) => e.recipe);
    expect(slugs).toHaveLength(21);
    expect(new Set(slugs).size).toBe(21);
    for (const s of slugs) expect(bySlug.get(s)!.diet).toBe("veg");
    for (const d of days) for (const m of MEALS) expect(bySlug.get(plan[planKey(d, m)].recipe)!.meals).toContain(m);
  });
  it("never replaces a meal the user chose", () => {
    const chosen = { [planKey(days[2], "dinner")]: { recipe: "chicken-curry", servings: 2 } };
    expect(autoFill({ ...base, plan: chosen })[planKey(days[2], "dinner")]).toEqual({ recipe: "chicken-curry", servings: 2 });
  });
  it("still fills the week for a diet with few recipes", () => {
    expect(Object.keys(autoFill({ ...base, diet: "jain" })).length).toBeGreaterThanOrEqual(14);
  });
  it("adds up shopping, scales servings and skips the pantry and basics", () => {
    const list = shoppingList([{ recipe: "jeera-aloo", servings: 6 }, { recipe: "aloo-gobi", servings: 4 }], bySlug, ["onion"]);
    expect(list.find((i) => i.slug === "potato")?.amounts).toEqual([{ qty: 12, unit: "pcs" }]);
    expect(list.some((i) => i.slug === "onion" || i.slug === "salt")).toBe(false);
  });
  it("buys a basic only after it has run out", () => {
    const need = (out: string[]) => shoppingList([{ recipe: "jeera-aloo", servings: 3 }], bySlug, [], out).map((i) => i.slug);
    expect(need([])).not.toContain("salt");
    expect(need(["salt"])).toContain("salt");
  });
  it("keeps slow recipes for the weekend, whichever day the week is filled from", () => {
    const slow = { ...bySlug.get("jeera-aloo")!, slug: "slow", total: 90 };
    const quick = { ...slow, slug: "quick", total: 20 };
    // Scores differ only by the weekday penalty, or by luck at the weekend.
    let n = 0;
    const random = () => (n++ % 2 === 0 ? 0.5 : 0);
    const pick = (day: string) => ((n = 0), autoFill({ ...base, recipes: [slow, quick], days: [day], random })[planKey(day, "lunch")].recipe);
    expect(pick("2026-12-23")).toBe("quick");
    expect(pick("2026-12-26")).toBe("slow");
  });
  it("counts only use-soon food as saved", () => {
    expect(savedGrams(bySlug.get("palak-paneer")!, 3, ["spinach"])).toBe(400);
    expect(savedGrams(bySlug.get("palak-paneer")!, 3, [])).toBe(0);
  });
});

describe("amounts and dates", () => {
  it("formats kitchen amounts", () => {
    expect(formatQty(0.5, "tsp")).toBe("½ tsp");
    expect(formatQty(1.5, "pcs")).toBe("1½");
    expect(formatQty(1200, "g")).toBe("1.2 kg");
    expect(formatQty(0.95, "tbsp")).toBe("1 tbsp");
    expect(formatQty(1.05, "cup")).toBe("1 cup");
    expect(formatQty(1.5, "cup")).toBe("1½ cups");
    expect(formatQty(1.1, "pcs", "garlic")).toBe("1 clove");
    expect(formatQty(1000, "ml")).toBe("1 litre");
    expect(formatQty(0.4, "g")).toBe("1 g");
  });
  it("rejects unknown ingredients and bad amounts", () => {
    expect(() => parseIngredients("unicorn 1 pcs")).toThrow();
    expect(() => parseIngredients("potato some")).toThrow();
  });
  it("handles weeks across a year end", () => {
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
    expect(mondayOf("2026-12-27")).toBe("2026-12-21");
    expect(daysBetween("2026-12-30", "2027-01-02")).toBe(3);
  });
});
