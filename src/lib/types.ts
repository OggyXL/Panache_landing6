export type IngredientCategory =
  | "vegetables"
  | "fruit"
  | "dals"
  | "grains"
  | "leftovers"
  | "dairy"
  | "protein"
  | "spices";

export type Ingredient = {
  slug: string;
  name: string;
  hi: string;
  aliases: string[];
  category: IngredientCategory;
  shelfDays: number;
  pieceGrams: number;
  color: string;
  dairy: boolean;
  root: boolean;
  egg: boolean;
  meat: boolean;
  staple: boolean;
};

export type Meal = "breakfast" | "lunch" | "dinner";
export type Diet = "veg" | "egg" | "nonveg";
export type DietFilter = "any" | "veg" | "nonveg" | "egg" | "jain" | "vegan";
export type Unit = "g" | "ml" | "pcs" | "cup" | "tsp" | "tbsp" | "pinch";

export type RecipeIngredient = {
  slug: string;
  qty: number;
  unit: Unit;
  note?: string;
  optional: boolean;
};

/** What authors write in src/data/recipes. Ingredients are compact strings, see parseIngredients. */
export type RecipeSource = {
  slug: string;
  name: string;
  hi: string;
  region: string;
  meals: Meal[];
  diet: Diet;
  prep: number;
  cook: number;
  serves: number;
  kcal: number;
  protein: number;
  spice: 0 | 1 | 2 | 3;
  intro: string;
  ingredients: string;
  steps: string[];
  tip: string;
  leftover?: boolean;
};

export type RecipeImage = {
  src: string;
  width: number;
  height: number;
  blur: string;
  author: string;
  license: string;
  licenseUrl?: string;
  source: string;
  /** Set when the photo is of a close relative of the dish. Shown in the caption and alt text. */
  shows?: string;
};

export type Recipe = Omit<RecipeSource, "ingredients"> & {
  ingredients: RecipeIngredient[];
  jain: boolean;
  vegan: boolean;
  total: number;
  image: RecipeImage;
};

/** The small version of a recipe shipped to the browser for searching and planning. */
export type RecipeLite = Pick<
  Recipe,
  | "slug"
  | "name"
  | "hi"
  | "region"
  | "meals"
  | "diet"
  | "jain"
  | "vegan"
  | "total"
  | "serves"
  | "kcal"
  | "spice"
  | "leftover"
  | "ingredients"
> & { image: Pick<RecipeImage, "src" | "blur"> };
