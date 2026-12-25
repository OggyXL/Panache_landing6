import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/page-head";
import { guides } from "@/data/guides";
import { pageMeta } from "@/lib/meta";
import { jsonLd, site } from "@/lib/site";

export const dynamicParams = false;
export const generateStaticParams = () => guides.map((g) => ({ slug: g.slug }));

export async function generateMetadata({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  return g ? pageMeta({ title: g.metaTitle, description: g.description, path: `/guides/${g.slug}` }) : {};
}

export default async function Page({ params }: PageProps<"/guides/[slug]">) {
  const { slug } = await params;
  const g = guides.find((x) => x.slug === slug);
  if (!g) notFound();
  const article = {
    "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, dateModified: g.updated, datePublished: g.updated,
    author: { "@type": "Organization", name: site.name, url: site.url }, publisher: { "@id": `${site.url}/#org` }, mainEntityOfPage: `${site.url}/guides/${g.slug}`, image: `${site.url}/opengraph-image`,
  };
  return (
    <article className="wrap">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(article) }} />
      <PageHead title={g.title} intro={g.intro} trail={[{ name: g.short, href: `/guides/${g.slug}` }]} />
      <div className="max-w-2xl space-y-10 text-lg">
        {g.sections.map((s) => (
          <section key={s.heading}>
            <h2 className="text-2xl md:text-3xl">{s.heading}</h2>
            {s.body?.map((p) => <p key={p} className="mt-3">{p}</p>)}
            {s.list && <ul className="mt-3 list-disc space-y-2 pl-6 marker:text-baingan">{s.list.map((l) => <li key={l}>{l}</li>)}</ul>}
            {s.links && <div className="mt-5 flex flex-wrap gap-2">{s.links.map((l, i) => <Link key={l.href} href={l.href} className={`btn text-base ${i ? "btn-line" : "btn-main"}`}>{l.text}</Link>)}</div>}
          </section>
        ))}
      </div>
    </article>
  );
}
