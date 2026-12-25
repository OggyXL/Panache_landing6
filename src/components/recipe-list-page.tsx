import { jsonLd, site } from "@/lib/site";
import type { Recipe } from "@/lib/types";
import { PageHead } from "./page-head";
import { cardGrid, RecipeCard } from "./recipe-card";

export function RecipeListPage({ path, title, intro, recipes, children }: { path: string; title: string; intro: string; recipes: Recipe[]; children?: React.ReactNode }) {
  const list = {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    itemListElement: recipes.map((r, i) => ({ "@type": "ListItem", position: i + 1, url: `${site.url}/recipes/${r.slug}` })),
  };
  return (
    <div className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(list) }} />
      <PageHead title={title} intro={intro} trail={[{ name: title, href: path }]} />
      {children}
      <p className="mb-5 text-mute">{recipes.length} recipes</p>
      <div className={cardGrid}>
        {recipes.map((r, i) => (
          <RecipeCard key={r.slug} heading="h2" eager={i < 2} recipe={{ slug: r.slug, name: r.name, hi: r.hi, diet: r.diet, total: r.total, region: r.region, image: r.image }} />
        ))}
      </div>
    </div>
  );
}
