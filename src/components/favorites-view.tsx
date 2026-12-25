"use client";

import Link from "next/link";
import { useMemo } from "react";
import { matchRecipe } from "@/lib/match";
import { recipeBySlug } from "@/lib/recipe-index";
import { useKitchen, useReady, useSelection } from "@/lib/store";
import { MatchCard } from "./match-card";
import { cardGrid, RecipeCard } from "./recipe-card";

export function FavoritesView() {
  const ready = useReady();
  const { favorites } = useKitchen();
  const { have, soon, noStaples } = useSelection();
  const saved = useMemo(() => {
    const [h, s, n] = [new Set(have), new Set(soon), new Set(noStaples)];
    return Object.entries(favorites)
      .sort((a, b) => b[1] - a[1])
      .flatMap(([slug]) => recipeBySlug.get(slug) ?? [])
      .map((r) => matchRecipe(r, h, s, n));
  }, [favorites, have, soon, noStaples]);

  if (!ready) return <div className="min-h-[50vh]" aria-busy="true" />;
  if (!saved.length)
    return (
      <div className="panel max-w-2xl p-8">
        <h2 className="text-2xl">No saved recipes yet</h2>
        <p className="mt-2 text-mute">Tap the heart on any recipe and it will wait for you here.</p>
        <Link href="/recipes" className="btn btn-main mt-5">Browse recipes</Link>
      </div>
    );
  return <div className={cardGrid}>{saved.map((m) => (have.length ? <MatchCard key={m.recipe.slug} match={m} /> : <RecipeCard key={m.recipe.slug} recipe={m.recipe} heading="h2" />))}</div>;
}
