import type { MetadataRoute } from "next";
import { collections } from "@/data/collections";
import { guides } from "@/data/guides";
import { ingredientsWithPages, regionsWithPages } from "@/data/pages";
import { recipes } from "@/data/recipes";
import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => ({ url: `${site.url}${path}` });
  return [
    { url: `${site.url}/` },
    url("/recipes"),
    ...collections.map((c) => url(`/${c.slug}`)),
    ...regionsWithPages.map((r) => url(`/region/${r}`)),
    ...ingredientsWithPages.map((i) => url(`/cook-with/${i}`)),
    ...guides.map((g) => ({ ...url(`/guides/${g.slug}`), lastModified: g.updated })),
    ...recipes.map((r) => ({ ...url(`/recipes/${r.slug}`), images: [`${site.url}${r.image.src}`] })),
    url("/privacy"),
  ];
}
