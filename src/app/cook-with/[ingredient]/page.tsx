import Link from "next/link";
import { notFound } from "next/navigation";
import { AddIngredient } from "@/components/add-ingredient";
import { Katori } from "@/components/katori";
import { RecipeListPage } from "@/components/recipe-list-page";
import { ingredientMap } from "@/data/ingredients";
import { ingredientsWithPages } from "@/data/pages";
import { recipes } from "@/data/recipes";
import { SUBSTITUTES } from "@/lib/match";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;
export const generateStaticParams = () => ingredientsWithPages.map((ingredient) => ({ ingredient }));

const using = (slug: string) => recipes.filter((r) => r.ingredients.some((i) => i.slug === slug && !i.optional));
const local = (slug: string) => {
  const alias = ingredientMap[slug].aliases[0];
  return alias.charAt(0).toUpperCase() + alias.slice(1);
};

export async function generateMetadata({ params }: PageProps<"/cook-with/[ingredient]">) {
  const { ingredient } = await params;
  if (!ingredientsWithPages.includes(ingredient)) return {};
  const { name } = ingredientMap[ingredient];
  const list = using(ingredient);
  return pageMeta({ title: `${name} (${local(ingredient)}) Recipes: ${list.length} Indian Ideas`, description: `What to cook with ${name.toLowerCase()}: ${list.slice(0, 4).map((r) => r.name).join(", ")} and more, with cooking times and swaps.`, path: `/cook-with/${ingredient}` });
}

export default async function Page({ params }: PageProps<"/cook-with/[ingredient]">) {
  const { ingredient } = await params;
  if (!ingredientsWithPages.includes(ingredient)) notFound();
  const item = ingredientMap[ingredient];
  const list = using(ingredient).sort((a, b) => a.total - b.total);
  const lower = item.name.toLowerCase();
  const keeps = item.shelfDays <= 30 ? `Fresh ${lower} usually keeps for about ${item.shelfDays} days when stored well.` : `${item.name} keeps for months in an airtight jar.`;
  const intro = `${list.length} dishes that need ${lower}, quickest first. The fastest is ${list[0].name} at ${list[0].total} minutes. ${keeps}${SUBSTITUTES[ingredient] ? ` If you run short, try ${SUBSTITUTES[ingredient]}.` : ""}`;
  const others = ingredientsWithPages.filter((s) => s !== ingredient).slice(0, 10);
  return (
    <>
      <RecipeListPage path={`/cook-with/${ingredient}`} title={`Recipes with ${lower}`} intro={intro} recipes={list}>
        <div className="mb-10 flex flex-wrap items-center gap-4">
          <Katori slug={ingredient} size={72} />
          <AddIngredient slug={ingredient} name={item.name} />
        </div>
      </RecipeListPage>
      <nav className="wrap mt-16" aria-labelledby="others">
        <h2 id="others" className="text-2xl">Cook with something else</h2>
        <ul className="mt-5 flex flex-wrap gap-2">
          {others.map((s) => <li key={s}><Link href={`/cook-with/${s}`} className="toggle pl-2 hover:border-baingan"><Katori slug={s} size={28} /> {ingredientMap[s].name}</Link></li>)}
        </ul>
      </nav>
    </>
  );
}
