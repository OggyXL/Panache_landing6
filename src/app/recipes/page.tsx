import Link from "next/link";
import { RecipeListPage } from "@/components/recipe-list-page";
import { collections } from "@/data/collections";
import { recipes } from "@/data/recipes";
import { pageMeta } from "@/lib/meta";

export const metadata = pageMeta({ title: "All Indian Recipes, From Poha to Biryani", description: `${recipes.length} home-style Indian recipes with Hindi ingredient names, swaps and clear steps. Browse by meal, diet or region, or search by ingredient.`, path: "/recipes" });

export default function Page() {
  return (
    <RecipeListPage path="/recipes" title="All recipes" intro="Home-style dishes from across India, written for ordinary kitchens. Every one lists swaps for what you may not have." recipes={[...recipes].sort((a, b) => a.name.localeCompare(b.name))}>
      <nav aria-label="Browse by" className="mb-8 flex flex-wrap gap-2">
        {collections.map((c) => <Link key={c.slug} href={`/${c.slug}`} className="toggle hover:border-baingan">{c.label}</Link>)}
      </nav>
    </RecipeListPage>
  );
}
