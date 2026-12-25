import { notFound } from "next/navigation";
import { RecipeListPage } from "@/components/recipe-list-page";
import { regionsWithPages } from "@/data/pages";
import { recipes } from "@/data/recipes";
import { pageMeta } from "@/lib/meta";
import { REGIONS } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => regionsWithPages.map((slug) => ({ slug }));

const INTRO: Record<string, string> = {
  "north-indian": "Everyday food from the plains: dals, dry sabzis and rotis built on cumin, onion and tomato.",
  "south-indian": "Rice, lentils, coconut and curry leaves. One tub of batter covers idli, dosa and uttapam through the week.",
  punjabi: "Hearty gravies, stuffed parathas and slow dals. Soak beans the night before and most of the work is done.",
  gujarati: "A little sweet, a little sour, and very good at making a meal from flour, dal and curd.",
  maharashtrian: "Quick breakfasts and bold masalas, with peanuts and coconut doing much of the work.",
};

export async function generateMetadata({ params }: PageProps<"/region/[slug]">) {
  const { slug } = await params;
  if (!regionsWithPages.includes(slug)) return {};
  const names = recipes.filter((r) => r.region === slug).slice(0, 4).map((r) => r.name).join(", ");
  return pageMeta({ title: `${REGIONS[slug]} Recipes to Cook at Home`, description: `Easy ${REGIONS[slug]} recipes including ${names}, with ingredient swaps and step-by-step instructions.`, path: `/region/${slug}` });
}

export default async function Page({ params }: PageProps<"/region/[slug]">) {
  const { slug } = await params;
  if (!regionsWithPages.includes(slug)) notFound();
  return <RecipeListPage path={`/region/${slug}`} title={`${REGIONS[slug]} recipes`} intro={INTRO[slug] ?? `Home-style ${REGIONS[slug]} dishes.`} recipes={recipes.filter((r) => r.region === slug)} />;
}
