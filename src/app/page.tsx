import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { DietMark } from "@/components/diet-mark";
import { HomeHero } from "@/components/home-hero";
import { Katori } from "@/components/katori";
import { ingredientMap } from "@/data/ingredients";
import { ingredientsWithPages } from "@/data/pages";
import { recipeMap } from "@/data/recipes";
import { pageMeta } from "@/lib/meta";
import { minutes, site } from "@/lib/site";

export const metadata: Metadata = { ...pageMeta({ title: site.title, description: site.description, path: "/" }), title: { absolute: site.title } };

const get = (slugs: string[]) => slugs.map((s) => recipeMap.get(s)!);
const MEALS = [
  { href: "/breakfast", title: "Breakfast", when: "Before the school bus", recipes: get(["poha", "besan-chilla", "egg-bhurji"]) },
  { href: "/lunch", title: "Lunch", when: "At home or in a tiffin", recipes: get(["rajma-chawal", "aloo-gobi", "lemon-rice"]) },
  { href: "/dinner", title: "Dinner", when: "When everyone is hungry", recipes: get(["moong-dal-khichdi", "palak-paneer", "chicken-curry"]) },
];
const MAKEOVERS = [
  { from: "cooked-rice", to: "phodnicha-bhaat" },
  { from: "leftover-roti", to: "fodni-chi-poli" },
  { from: "leftover-dal", to: "dal-paratha" },
];
const WEEK = [
  { day: "Mon", slugs: ["poha", "dal-tadka", "matar-paneer"] },
  { day: "Tue", slugs: ["upma", "chole", "bhindi-masala"] },
  { day: "Wed", slugs: ["besan-chilla", "curd-rice", "egg-curry"] },
];

export default function Home() {
  return (
    <>
      <HomeHero />

      <section className="wrap pt-16 md:pt-20" aria-labelledby="meals">
        <h2 id="meals" className="text-3xl md:text-4xl">An idea for every meal</h2>
        <div className="mt-8 grid gap-10 md:grid-cols-3 md:gap-7">
          {MEALS.map((m) => (
            <div key={m.href}>
              <Link href={m.href} className="group block">
                <div className="relative aspect-[16/11] overflow-hidden rounded-card bg-steel">
                  <Image src={m.recipes[0].image.src} alt={m.recipes[0].name} fill sizes="(min-width: 768px) 31vw, 92vw" placeholder="blur" blurDataURL={m.recipes[0].image.blur} className="object-cover transition-transform duration-500 group-hover:scale-[1.04]" />
                </div>
                <h3 className="mt-4 flex items-center gap-2 text-2xl group-hover:text-baingan">{m.title} <ArrowRight size={21} aria-hidden /></h3>
              </Link>
              <p className="mt-0.5 text-mute">{m.when}</p>
              <ul className="mt-3 divide-y divide-line border-t border-line">
                {m.recipes.map((r) => (
                  <li key={r.slug}>
                    <Link href={`/recipes/${r.slug}`} className="flex min-h-12 items-center gap-2.5 hover:text-baingan hover:underline">
                      <DietMark diet={r.diet} size={16} /> <span className="font-medium">{r.name}</span> <span className="ml-auto text-mute">{minutes(r.total)}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-20 bg-haldi" aria-labelledby="leftovers">
        <div className="wrap grid gap-10 py-14 md:py-20 lg:grid-cols-[1fr_1.5fr] lg:items-center">
          <div>
            <h2 id="leftovers" className="text-4xl md:text-5xl">Kal ka khana, aaj ka nashta</h2>
            <p className="mt-4 max-w-md text-lg">Last night&rsquo;s rice, roti and dal are half a meal already. Mark them &ldquo;use soon&rdquo; and we put them first.</p>
            <Link href="/leftovers" className="btn btn-main mt-6">Leftover recipes</Link>
          </div>
          <ul className="grid gap-5 sm:grid-cols-3">
            {MAKEOVERS.map(({ from, to }) => {
              const r = recipeMap.get(to)!;
              return (
                <li key={to}>
                  <Link href={`/recipes/${to}`} className="group block">
                    <div className="relative">
                      <div className="relative aspect-square overflow-hidden rounded-full border-4 border-white bg-steel">
                        <Image src={r.image.src} alt={r.name} fill sizes="(min-width: 1024px) 17vw, (min-width: 640px) 30vw, 88vw" placeholder="blur" blurDataURL={r.image.blur} className="object-cover" />
                      </div>
                      <Katori slug={from} size={76} className="absolute! bottom-0 left-0" />
                    </div>
                    <p className="mt-3">{ingredientMap[from].name} to</p>
                    <p className="text-xl leading-tight font-bold group-hover:underline">{r.name}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="wrap grid items-center gap-10 pt-20 lg:grid-cols-[1.4fr_1fr] lg:gap-16" aria-labelledby="planner">
        <div className="space-y-3">
          {WEEK.map(({ day, slugs }) => (
            <div key={day} className="panel grid grid-cols-[3rem_repeat(3,1fr)] items-center gap-2 p-2.5 md:gap-3">
              <p className="text-center font-bold">{day}</p>
              {get(slugs).map((r) => (
                <div key={r.slug} className="flex items-center gap-3 rounded-2xl bg-paper p-1.5 max-md:flex-col max-md:text-center">
                  <Image src={r.image.src} alt="" width={64} height={64} className="size-14 rounded-xl object-cover" />
                  <p className="text-[0.95rem] leading-tight font-medium">{r.name}</p>
                </div>
              ))}
            </div>
          ))}
        </div>
        <div>
          <h2 id="planner" className="text-3xl md:text-4xl">Decide once, for the whole week</h2>
          <p className="mt-4 text-lg text-mute">Fill seven days in one tap, swap what you do not fancy, and take a shopping list that skips everything already at home.</p>
          <Link href="/planner" className="btn btn-main mt-6">Plan my week</Link>
        </div>
      </section>

      <section className="wrap pt-20" aria-labelledby="by-ingredient">
        <h2 id="by-ingredient" className="text-3xl md:text-4xl">Start from one ingredient</h2>
        <ul className="mt-8 grid grid-cols-3 gap-x-3 gap-y-7 sm:grid-cols-4 md:grid-cols-6">
          {ingredientsWithPages.slice(0, 12).map((slug) => (
            <li key={slug}>
              <Link href={`/cook-with/${slug}`} className="group flex flex-col items-center text-center">
                <Katori slug={slug} size={88} className="transition-transform group-hover:scale-105" />
                <span className="mt-2.5 font-semibold group-hover:underline">{ingredientMap[slug].name}</span>
                <span lang="hi" className="text-mute">{ingredientMap[slug].hi}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
