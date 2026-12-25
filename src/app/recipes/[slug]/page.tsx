import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DietMark } from "@/components/diet-mark";
import { Breadcrumbs } from "@/components/page-head";
import { cardGrid, RecipeCard } from "@/components/recipe-card";
import { RecipeTools } from "@/components/recipe-tools";
import { ingredientMap } from "@/data/ingredients";
import { ingredientsWithPages, regionsWithPages } from "@/data/pages";
import { recipeMap, recipes } from "@/data/recipes";
import { formatQty } from "@/lib/ingredients";
import { pageMeta } from "@/lib/meta";
import { DIET_LABEL, jsonLd, minutes, REGIONS, site } from "@/lib/site";
import type { Recipe } from "@/lib/types";

export const dynamicParams = false;
export const generateStaticParams = () => recipes.map((r) => ({ slug: r.slug }));

const SPICE = ["Not spicy", "Mild", "Medium", "Hot"];

export async function generateMetadata({ params }: PageProps<"/recipes/[slug]">) {
  const r = recipeMap.get((await params).slug);
  if (!r) return {};
  return pageMeta({ title: `${r.name} Recipe (${minutes(r.total)})`, description: r.intro, path: `/recipes/${r.slug}`, image: { url: r.image.src, width: r.image.width, height: r.image.height, alt: r.image.shows ?? r.name } });
}

function structured(r: Recipe) {
  const diets = [r.diet === "veg" && "https://schema.org/VegetarianDiet", r.vegan && "https://schema.org/VeganDiet"].filter(Boolean);
  return {
    "@context": "https://schema.org",
    "@type": "Recipe",
    name: r.name,
    description: r.intro,
    image: [`${site.url}${r.image.src}`],
    author: { "@id": `${site.url}/#org`, "@type": "Organization", name: site.name },
    prepTime: `PT${r.prep}M`,
    cookTime: `PT${r.cook}M`,
    totalTime: `PT${r.total}M`,
    recipeYield: `${r.serves} servings`,
    recipeCategory: r.meals.map((m) => m[0].toUpperCase() + m.slice(1)),
    recipeCuisine: r.region === "indo-chinese" || r.region === "pan-indian" ? "Indian" : `${REGIONS[r.region]}, Indian`,
    keywords: [r.hi, DIET_LABEL[r.diet], r.jain && "Jain", r.leftover && "leftover recipe"].filter(Boolean).join(", "),
    ...(diets.length ? { suitableForDiet: diets } : {}),
    nutrition: { "@type": "NutritionInformation", calories: `${r.kcal} calories`, proteinContent: `${r.protein} g`, servingSize: "1 serving" },
    recipeIngredient: r.ingredients.map((i) => `${formatQty(i.qty, i.unit, i.slug)} ${ingredientMap[i.slug].name}${i.note ? `, ${i.note}` : ""}${i.optional ? " (optional)" : ""}`),
    recipeInstructions: r.steps.map((text, i) => ({ "@type": "HowToStep", position: i + 1, text, url: `${site.url}/recipes/${r.slug}#step-${i + 1}` })),
  };
}

function related(r: Recipe): Recipe[] {
  const mine = new Set(r.ingredients.filter((i) => !i.optional && !ingredientMap[i.slug].staple).map((i) => i.slug));
  return recipes
    .filter((x) => x.slug !== r.slug && (r.diet !== "veg" || x.diet === "veg"))
    .map((x) => ({ x, n: x.ingredients.filter((i) => mine.has(i.slug)).length + (x.region === r.region ? 1 : 0) + (x.meals.some((m) => r.meals.includes(m)) ? 1 : 0) }))
    .sort((a, b) => b.n - a.n)
    .slice(0, 4)
    .map(({ x }) => x);
}

export default async function Page({ params }: PageProps<"/recipes/[slug]">) {
  const r = recipeMap.get((await params).slug);
  if (!r) notFound();
  const optional = r.ingredients.filter((i) => i.optional).map((i) => ingredientMap[i.slug]);
  const leaveOut = (test: (i: (typeof optional)[number]) => boolean) => optional.filter(test).map((i) => i.name.toLowerCase()).join(", ");
  const jainSkip = leaveOut((i) => i.root || i.slug === "eggplant" || i.slug === "mushroom");
  const veganSkip = leaveOut((i) => i.dairy);
  const links = r.ingredients.filter((i) => !i.optional && ingredientsWithPages.includes(i.slug)).slice(0, 5);

  return (
    <article className="wrap pt-6">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(structured(r)) }} />
      <Breadcrumbs trail={[{ name: "Recipes", href: "/recipes" }, { name: r.name, href: `/recipes/${r.slug}` }]} />
      <div className="mt-5 grid gap-8 lg:grid-cols-2 lg:items-center lg:gap-14">
        <figure>
          <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-steel">
            <Image src={r.image.src} alt={r.image.shows ? `Similar dish: ${r.image.shows}` : `${r.name}, ready to serve`} fill sizes="(min-width: 1024px) 46vw, 92vw" placeholder="blur" blurDataURL={r.image.blur} preload fetchPriority="high" className="object-cover" />
          </div>
          <figcaption className="no-print mt-2 text-sm text-mute">{r.image.shows && `Photo shows ${r.image.shows}. `}Photo: <a className="underline" href={r.image.source} rel="noopener">{r.image.author}</a>, {r.image.license}</figcaption>
        </figure>
        <div>
          <p lang="hi" className="text-xl text-mute">{r.hi}</p>
          <h1 className="mt-1 text-[clamp(2.4rem,6vw,4rem)]">{r.name}</h1>
          <p className="mt-4 text-lg">{r.intro}</p>
          <ul className="mt-5 flex flex-wrap gap-x-5 gap-y-2 font-medium">
            <li className="flex items-center gap-2"><DietMark diet={r.diet} /> {DIET_LABEL[r.diet]}</li>
            {r.jain && <li>Jain</li>}
            {r.vegan && <li>Vegan</li>}
            <li>{SPICE[r.spice]}</li>
            <li>{regionsWithPages.includes(r.region) ? <Link className="underline underline-offset-4 hover:text-baingan" href={`/region/${r.region}`}>{REGIONS[r.region]}</Link> : REGIONS[r.region]}</li>
          </ul>
          <dl className="mt-6 grid max-w-md grid-cols-4 divide-x divide-line border-y border-line py-3">
            {[["Prep", minutes(r.prep)], ["Cook", minutes(r.cook)], ["Energy", `${r.kcal} kcal`], ["Protein", `${r.protein} g`]].map(([k, v]) => (
              <div key={k} className="px-3 first:pl-0"><dt className="text-sm text-mute">{k}</dt><dd className="font-semibold">{v}</dd></div>
            ))}
          </dl>
          <p className="mt-2 text-sm text-mute">Energy and protein are estimates per serving.</p>
        </div>
      </div>

      <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_1.1fr] lg:gap-14">
        <div>
          <RecipeTools slug={r.slug} name={r.name} serves={r.serves} meals={r.meals} ingredients={r.ingredients} steps={r.steps} />
        </div>
        <div className="lg:sticky lg:top-24 lg:self-start">
          <h2 className="text-3xl">Method</h2>
          <ol className="mt-5 space-y-6">
            {r.steps.map((text, i) => (
              <li key={i} id={`step-${i + 1}`} className="flex gap-4">
                <span className="grid size-10 shrink-0 place-items-center rounded-full bg-baingan text-lg font-bold text-white" aria-hidden>{i + 1}</span>
                <p className="pt-1.5 text-lg">{text}</p>
              </li>
            ))}
          </ol>
          <div className="mt-8 rounded-card bg-haldi-soft p-6">
            <h2 className="text-xl">Good to know</h2>
            <p className="mt-2">{r.tip}</p>
            {r.jain && jainSkip && <p className="mt-2"><strong>For Jain:</strong> leave out the {jainSkip}.</p>}
            {r.vegan && veganSkip && <p className="mt-2"><strong>For vegan:</strong> leave out the {veganSkip}.</p>}
          </div>
          {links.length > 0 && (
            <p className="no-print mt-6 text-mute">
              More with:{" "}
              {links.map((i, n) => <span key={i.slug}>{n > 0 && ", "}<Link className="font-medium text-baingan underline underline-offset-4" href={`/cook-with/${i.slug}`}>{ingredientMap[i.slug].name.toLowerCase()}</Link></span>)}
            </p>
          )}
        </div>
      </div>

      <section className="no-print mt-20" aria-labelledby="related">
        <h2 id="related" className="text-3xl">You could also make</h2>
        <div className={`mt-6 ${cardGrid}`}>
          {related(r).map((x) => <RecipeCard key={x.slug} recipe={{ slug: x.slug, name: x.name, hi: x.hi, diet: x.diet, total: x.total, region: x.region, image: x.image }} />)}
        </div>
      </section>
    </article>
  );
}
