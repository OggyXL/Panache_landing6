import { ingredientMap } from "@/data/ingredients";
import type { RecipeIngredient, Unit } from "./types";

const UNITS = new Set(["g", "ml", "pcs", "cup", "tsp", "tbsp", "pinch"]);

/** Parses "potato 3 pcs boiled; *lemon 1 pcs". A leading * marks an optional ingredient. */
export function parseIngredients(source: string): RecipeIngredient[] {
  return source.split(";").map((part) => {
    const text = part.trim();
    const optional = text.startsWith("*");
    const [slug, qty, rawUnit, ...rest] = text.replace(/^\*/, "").split(/\s+/);
    const unit = rawUnit?.replace(/,$/, "") as Unit;
    if (!ingredientMap[slug]) throw new Error(`Unknown ingredient "${slug}"`);
    if (!(Number(qty) > 0) || !UNITS.has(unit)) throw new Error(`Bad amount in "${text}"`);
    const note = rest.join(" ");
    return { slug, qty: Number(qty), unit, optional, ...(note ? { note } : {}) };
  });
}

const FRACTIONS: [number, string][] = [
  [0.25, "¼"],
  [0.33, "⅓"],
  [0.5, "½"],
  [0.67, "⅔"],
  [0.75, "¾"],
];

/** Names for one piece, where a bare number would be unclear. */
const PIECE: Record<string, [string, string]> = {
  garlic: ["clove", "cloves"],
  ginger: ["small piece", "small pieces"],
  bread: ["slice", "slices"],
  cheese: ["cube", "cubes"],
};

export function formatQty(qty: number, unit: Unit, slug?: string): string {
  if (unit === "g" || unit === "ml") {
    if (qty >= 1000) {
      const big = +(qty / 1000).toFixed(2);
      return `${big} ${unit === "g" ? "kg" : big === 1 ? "litre" : "litres"}`;
    }
    return `${qty < 20 ? Math.max(1, Math.round(qty)) : Math.round(qty / 5) * 5} ${unit}`;
  }
  let whole = Math.floor(qty);
  const rest = qty - whole;
  let fraction = "";
  if (rest > 0.12) {
    if (rest > 0.88) whole += 1;
    else fraction = FRACTIONS.reduce((a, b) => (Math.abs(b[0] - rest) < Math.abs(a[0] - rest) ? b : a))[1];
  }
  const amount = `${whole || ""}${fraction}` || "¼";
  // Matches what is printed: 1.05 shows as "1", so it takes the singular.
  const many = whole > 1 || (whole === 1 && fraction !== "");
  if (unit === "pcs") {
    const names = slug ? PIECE[slug] : undefined;
    return names ? `${amount} ${names[many ? 1 : 0]}` : amount;
  }
  if (unit === "pinch") return `${amount} ${many ? "pinches" : "pinch"}`;
  if (unit === "cup") return `${amount} ${many ? "cups" : "cup"}`;
  return `${amount} ${unit}`;
}

/** Rough weight, used only for the food-saved estimate. */
export function toGrams({ slug, qty, unit }: Pick<RecipeIngredient, "slug" | "qty" | "unit">): number {
  switch (unit) {
    case "g":
    case "ml":
      return qty;
    case "pcs":
      return qty * (ingredientMap[slug]?.pieceGrams || 1);
    case "cup":
      return qty * 180;
    case "tbsp":
      return qty * 12;
    case "tsp":
      return qty * 4;
    default:
      return 0;
  }
}
