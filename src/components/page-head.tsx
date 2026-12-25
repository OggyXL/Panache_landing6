import { ChevronRight } from "lucide-react";
import Link from "next/link";
import { jsonLd, site } from "@/lib/site";

export type Crumb = { name: string; href: string };

export function Breadcrumbs({ trail }: { trail: Crumb[] }) {
  const all = [{ name: "Home", href: "/" }, ...trail];
  const data = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: all.map((c, i) => ({ "@type": "ListItem", position: i + 1, name: c.name, item: `${site.url}${c.href === "/" ? "" : c.href}` })),
  };
  return (
    <nav aria-label="Breadcrumb" className="no-print">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(data) }} />
      <ol className="flex flex-wrap items-center gap-1 text-[0.95rem] text-mute">
        {all.map((c, i) => (
          <li key={c.href} className="flex items-center gap-1">
            {i > 0 && <ChevronRight size={14} aria-hidden />}
            {i === all.length - 1 ? <span aria-current="page">{c.name}</span> : <Link href={c.href} className="inline-flex min-h-9 items-center hover:text-ink hover:underline">{c.name}</Link>}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function PageHead({ title, intro, trail }: { title: string; intro?: string; trail?: Crumb[] }) {
  return (
    <div className="pt-6 pb-8 md:pt-10">
      {trail && <Breadcrumbs trail={trail} />}
      <h1 className="mt-3 text-[clamp(2.2rem,5.5vw,3.6rem)]">{title}</h1>
      {intro && <p className="mt-4 max-w-2xl text-lg text-mute">{intro}</p>}
    </div>
  );
}
