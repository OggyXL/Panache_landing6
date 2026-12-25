import type { MetadataRoute } from "next";
import { site } from "@/lib/site";

// Personal pages carry a noindex tag. Blocking them here would stop crawlers from seeing it.
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/", disallow: "/api/" }, sitemap: `${site.url}/sitemap.xml` };
}
