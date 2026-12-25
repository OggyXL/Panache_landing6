"use client";

import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { defaultFilters, findRecipes } from "@/lib/match";
import { recipeIndex } from "@/lib/recipe-index";
import { useKitchen, useSelection } from "@/lib/store";
import { Dabba } from "./dabba";
import { IngredientChips } from "./ingredient-chips";
import { IngredientPicker } from "./ingredient-picker";
import { MatchCard } from "./match-card";
import { cardGrid } from "./recipe-card";

export function HomeHero() {
  const { have, soon, noStaples } = useSelection();
  const diet = useKitchen().settings.diet ?? "any";
  const matches = useMemo(() => (have.length ? findRecipes(recipeIndex, have, { ...defaultFilters, diet }, soon, noStaples) : []), [have, soon, noStaples, diet]);
  const now = matches.filter((m) => m.group === "now").length;
  const almost = matches.filter((m) => m.group === "almost").length;

  return (
    <>
      <section className="bg-baingan text-white">
        <div className="wrap grid grid-cols-1 items-center gap-10 py-10 md:py-16 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
          <div>
            <h1 className="text-[clamp(2.9rem,8.5vw,5.6rem)] leading-[0.95] font-extrabold text-haldi">
              <span lang="hi-Latn">Aaj kya banaye?</span>
            </h1>
            <p className="mt-5 max-w-lg text-xl text-white/90">Tell us what is in your kitchen. We will find the Indian breakfast, lunch or dinner it can turn into.</p>
            <div className="mt-7 max-w-xl"><IngredientPicker /></div>
            <div className="mt-5 max-w-xl"><IngredientChips dark /></div>
            <div aria-live="polite" className="mt-4">
              {have.length > 0 && (
                <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
                  <Link href="/find" className="btn btn-haldi min-h-12 text-lg">
                    See {matches.length} {matches.length === 1 ? "recipe" : "recipes"} <ArrowRight size={19} aria-hidden />
                  </Link>
                  <p className="text-white/85">{now} ready to cook, {almost} missing 1 or 2 items</p>
                </div>
              )}
            </div>
          </div>
          <Dabba />
        </div>
      </section>
      {matches.length > 0 && (
        <section className="wrap pt-14" aria-labelledby="best">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <h2 id="best" className="text-3xl md:text-4xl">Best matches for your kitchen</h2>
            <Link href="/find" className="btn btn-line">See all and filter</Link>
          </div>
          <div className={`mt-7 ${cardGrid}`}>
            {matches.slice(0, 4).map((m) => <MatchCard key={m.recipe.slug} match={m} />)}
          </div>
        </section>
      )}
    </>
  );
}
