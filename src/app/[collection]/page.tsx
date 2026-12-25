import { notFound } from "next/navigation";
import { RecipeListPage } from "@/components/recipe-list-page";
import { collections } from "@/data/collections";
import { recipes } from "@/data/recipes";
import { pageMeta } from "@/lib/meta";

export const dynamicParams = false;
export const generateStaticParams = () => collections.map((c) => ({ collection: c.slug }));

const find = (slug: string) => collections.find((c) => c.slug === slug);

export async function generateMetadata({ params }: PageProps<"/[collection]">) {
  const c = find((await params).collection);
  return c ? pageMeta({ title: c.metaTitle, description: c.description, path: `/${c.slug}` }) : {};
}

export default async function Page({ params }: PageProps<"/[collection]">) {
  const c = find((await params).collection);
  if (!c) notFound();
  return <RecipeListPage path={`/${c.slug}`} title={c.title} intro={c.intro} recipes={recipes.filter(c.match)} />;
}
