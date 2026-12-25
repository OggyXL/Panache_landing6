/** Vercel tells the build which address it gave the project, so links stay right even if the name was taken. */
const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL;
const url = (process.env.NEXT_PUBLIC_SITE_URL || (vercel && `https://${vercel}`) || "https://bachatrasoi.vercel.app").replace(/\/$/, "");

export const site = {
  name: "BachatRasoi",
  url,
  title: "BachatRasoi: Indian Recipes From Ingredients You Have",
  description:
    "Aaj kya banaye? Add the ingredients in your kitchen and get Indian breakfast, lunch and dinner recipes, veg or non-veg. Plan your week and waste less food.",
};

export const REGIONS: Record<string, string> = {
  "north-indian": "North Indian",
  "south-indian": "South Indian",
  punjabi: "Punjabi",
  gujarati: "Gujarati",
  maharashtrian: "Maharashtrian",
  rajasthani: "Rajasthani",
  hyderabadi: "Hyderabadi",
  kashmiri: "Kashmiri",
  bengali: "Bengali",
  goan: "Goan",
  "pan-indian": "All over India",
  "indo-chinese": "Indo-Chinese",
};

export const DIET_LABEL = { veg: "Vegetarian", egg: "Contains egg", nonveg: "Non-vegetarian" } as const;

export function minutes(total: number): string {
  if (total < 60) return `${total} min`;
  const h = Math.floor(total / 60);
  const m = total % 60;
  return m ? `${h} hr ${m} min` : `${h} hr`;
}

/** Escapes "<" so that JSON-LD can never close its script tag early. */
export const jsonLd = (data: unknown) => JSON.stringify(data).replace(/</g, "\\u003c");
