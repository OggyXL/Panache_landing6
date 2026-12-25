import { ingredients } from "@/data/ingredients";
import type { Ingredient } from "./types";

const clean = (s: string) => s.toLowerCase().normalize("NFC").replace(/[-_/]+/g, " ").replace(/\s+/g, " ").trim();

const terms = ingredients.map((item) => ({
  item,
  words: [item.name, item.slug, item.hi, ...item.aliases].map(clean),
}));

/** Rank of a one-letter typo. Lower ranks, such as "ice" inside "rice", are suggested but never added without asking. */
const TYPO = 40;

function closeEnough(a: string, b: string): boolean {
  // Short words are too alike to guess at: "beef" is one letter from "beet".
  if (Math.abs(a.length - b.length) > 1 || a.length < 5) return false;
  let i = 0;
  let j = 0;
  let edits = 0;
  while (i < a.length && j < b.length) {
    if (a[i] === b[j]) {
      i++;
      j++;
      continue;
    }
    if (++edits > 1) return false;
    if (a.length > b.length) i++;
    else if (a.length < b.length) j++;
    else {
      i++;
      j++;
    }
  }
  return edits + (a.length - i) + (b.length - j) <= 1;
}

/** "tomatoes" is also looked up as "tomato". */
function forms(q: string): string[] {
  const out = [q];
  if (q.length > 3 && q.endsWith("s")) out.push(q.slice(0, -1));
  if (q.length > 4 && q.endsWith("es")) out.push(q.slice(0, -2));
  return out;
}

const AMOUNT = /^(\d+([.,]\d+)?(g|gm|gms|kg|ml|l|pcs)?|[¼½¾⅓⅔]|g|gm|gms|grams?|kg|kilo|ml|l|litres?|liters?|cups?|tsp|tbsp|spoons?|pcs?|pieces?|packets?|bunch|bunches|dozen|of|a|an|few|some|half|fresh)$/;
/** "500 g paneer" and "2 onions" are searched without the amount. */
const withoutAmount = (q: string) => q.split(" ").filter((w) => !AMOUNT.test(w)).join(" ");

/** Finds ingredients by English name, Hindi name or a regional name, allowing one typo, plurals and amounts. */
export function searchIngredients(query: string, limit = 8, minRank = 1): Ingredient[] {
  const q = clean(query);
  if (!q) return [];
  const found = rank(q, limit, minRank);
  const bare = withoutAmount(q);
  return found.length || !bare || bare === q ? found : rank(bare, limit, minRank);
}

function rank(query: string, limit: number, minRank: number): Ingredient[] {
  const queries = forms(query);
  return terms
    .map(({ item, words }) => {
      let rank = 0;
      for (const w of words) for (const q of queries) {
        if (w === q) rank = Math.max(rank, q === query ? 100 : 95);
        else if (w.startsWith(q)) rank = Math.max(rank, 80 - (w.length - q.length));
        else if (w.includes(` ${q}`)) rank = Math.max(rank, 50);
        else if (q.length >= 3 && w.includes(q)) rank = Math.max(rank, 30);
        else if (closeEnough(q, w)) rank = Math.max(rank, TYPO);
      }
      if (rank < minRank) rank = 0;
      return { item, rank: rank && item.staple ? Math.max(1, rank - 20) : rank };
    })
    .filter((x) => x.rank > 0)
    .sort((a, b) => b.rank - a.rank)
    .slice(0, limit)
    .map((x) => x.item);
}

/** Turns typed or pasted text such as "aloo, pyaaz and besan" into ingredients. */
export function parseIngredientText(text: string): { found: Ingredient[]; unknown: string[] } {
  const found: Ingredient[] = [];
  const unknown: string[] = [];
  for (const part of text.split(/[,;\n+&]|\band\b|\baur\b|\bor\b/i)) {
    const q = clean(part);
    if (!q) continue;
    const [hit] = searchIngredients(q, 1, TYPO);
    if (!hit) unknown.push(part.trim());
    else if (!found.includes(hit)) found.push(hit);
  }
  return { found, unknown };
}
