import Link from "next/link";
import { collections } from "@/data/collections";
import { guides } from "@/data/guides";
import { regionsWithPages } from "@/data/pages";
import { REGIONS } from "@/lib/site";

const link = "inline-flex min-h-9 items-center text-white/80 hover:text-haldi hover:underline";

export function Footer() {
  return (
    <footer className="site mt-20 bg-baingan-deep pb-28 text-white md:pb-12">
      <div className="wrap grid gap-10 pt-14 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <p className="text-2xl font-bold">BachatRasoi</p>
          <p className="mt-2 max-w-xs text-white/75">Cook with what is already in your kitchen, and throw less of it away.</p>
        </div>
        <div>
          <h2 className="text-base font-semibold text-haldi">Browse</h2>
          <ul className="mt-2">
            <li><Link className={link} href="/recipes">All recipes</Link></li>
            {collections.map((c) => (
              <li key={c.slug}><Link className={link} href={`/${c.slug}`}>{c.label}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-base font-semibold text-haldi">Regions</h2>
          <ul className="mt-2">
            {regionsWithPages.map((r) => (
              <li key={r}><Link className={link} href={`/region/${r}`}>{REGIONS[r]}</Link></li>
            ))}
          </ul>
          <h2 className="mt-6 text-base font-semibold text-haldi">Guides</h2>
          <ul className="mt-2">
            {guides.map((g) => (
              <li key={g.slug}><Link className={link} href={`/guides/${g.slug}`}>{g.short}</Link></li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="text-base font-semibold text-haldi">BachatRasoi</h2>
          <ul className="mt-2">
            <li><Link className={link} href="/account">Account and sync</Link></li>
            <li><Link className={link} href="/privacy">Privacy</Link></li>
            <li><Link className={link} href="/credits">Photo credits</Link></li>
          </ul>
        </div>
      </div>
      <p className="wrap mt-10 text-sm text-white/65">Nutrition, shelf life and food-saved figures are estimates. Check food by look and smell, and see a professional for medical diets.</p>
    </footer>
  );
}
