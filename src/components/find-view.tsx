"use client";

import { Share2, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { ingredientMap } from "@/data/ingredients";
import { findRecipes, type Filters, type MatchGroup } from "@/lib/match";
import { recipeIndex } from "@/lib/recipe-index";
import { REGIONS } from "@/lib/site";
import { actions, useKitchen, useReady, useSelection } from "@/lib/store";
import type { DietFilter, Meal } from "@/lib/types";
import { Dabba } from "./dabba";
import { IngredientChips } from "./ingredient-chips";
import { IngredientPicker } from "./ingredient-picker";
import { Katori } from "./katori";
import { MatchCard } from "./match-card";
import { cardGrid, RecipeCard } from "./recipe-card";
import { toast } from "./toast";

export const DIETS: { value: DietFilter; label: string }[] = [
  { value: "any", label: "Everything" },
  { value: "veg", label: "Veg" },
  { value: "egg", label: "Veg + egg" },
  { value: "nonveg", label: "Non-veg" },
  { value: "jain", label: "Jain" },
  { value: "vegan", label: "Vegan" },
];
const MEALS: { value: Meal | "any"; label: string }[] = [
  { value: "any", label: "Any meal" },
  { value: "breakfast", label: "Breakfast" },
  { value: "lunch", label: "Lunch" },
  { value: "dinner", label: "Dinner" },
];
const TIMES = [0, 20, 30, 45, 60];
const GROUPS: { id: MatchGroup; title: string; note: string }[] = [
  { id: "now", title: "Cook now", note: "You have every main ingredient." },
  { id: "almost", title: "Missing 1 or 2 items", note: "One quick trip to the shop, or a swap." },
  { id: "more", title: "More ideas", note: "These use some of what you have." },
];
const regions = [...new Set(recipeIndex.map((r) => r.region))].sort();

export function FindView() {
  const params = useSearchParams();
  const path = usePathname();
  const ready = useReady();
  const kitchen = useKitchen();
  const own = useSelection();
  const [more, setMore] = useState(false);
  const [limit, setLimit] = useState(12);

  const sharedParam = params.get("i");
  const shared = useMemo(() => {
    // A link with nothing we recognise is treated as an ordinary visit.
    const slugs = [...new Set(sharedParam?.split(","))].filter((s) => ingredientMap[s]);
    return slugs.length ? slugs : null;
  }, [sharedParam]);
  const have = shared ?? own.have;
  const soon = shared ? undefined : own.soon;

  const diet = (DIETS.find((d) => d.value === params.get("diet"))?.value ?? kitchen.settings.diet ?? "any") as DietFilter;
  const meal = MEALS.find((m) => m.value === params.get("meal"))?.value ?? "any";
  const time = TIMES.includes(Number(params.get("time"))) ? Number(params.get("time")) : 0;
  const region = regions.includes(params.get("region") ?? "") ? params.get("region")! : "any";
  const filters: Filters = useMemo(() => ({ diet, meal, maxTime: time, region }), [diet, meal, time, region]);
  const filtered = diet !== "any" || meal !== "any" || time > 0 || region !== "any";

  const matches = useMemo(() => findRecipes(recipeIndex, have, filters, soon, own.noStaples), [have, filters, soon, own.noStaples]);

  function setParam(changes: Record<string, string>) {
    const next = new URLSearchParams(params);
    for (const [k, v] of Object.entries(changes)) {
      if (v) next.set(k, v);
      else next.delete(k);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `${path}?${query}` : path);
  }

  function chooseDiet(value: DietFilter) {
    actions.setSettings({ diet: value });
    setParam({ diet: "" });
  }

  function reset() {
    actions.setSettings({ diet: "any" });
    setParam({ diet: "", meal: "", time: "", region: "" });
  }

  async function share() {
    const query = new URLSearchParams({ i: have.join(",") });
    if (diet !== "any") query.set("diet", diet);
    if (meal !== "any") query.set("meal", meal);
    const url = `${location.origin}/find?${query}`;
    try {
      if (navigator.share) await navigator.share({ title: "What can we cook with this?", url });
      else {
        await navigator.clipboard.writeText(url);
        toast("Link copied");
      }
    } catch (e) {
      if ((e as Error).name !== "AbortError") toast("Could not copy the link");
    }
  }

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  return (
    <div>
      {shared ? (
        <div className="panel flex flex-wrap items-center justify-between gap-4 p-5">
          <div>
            <p className="font-semibold">Someone shared these ingredients with you</p>
            <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-2">
              {shared.map((s) => <li key={s} className="flex items-center gap-2"><Katori slug={s} size={28} /> {ingredientMap[s].name}</li>)}
            </ul>
          </div>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-main" onClick={() => { actions.addIngredients(shared); setParam({ i: "" }); }}>Add to my kitchen</button>
            <button className="btn btn-line" onClick={() => setParam({ i: "" })}>Use mine instead</button>
          </div>
        </div>
      ) : (
        <div className="max-w-2xl">
          <IngredientPicker />
          <div className="mt-4"><IngredientChips /></div>
        </div>
      )}

      <div className="mt-6 border-y border-line py-4">
        <div className="flex flex-wrap items-center gap-2">
          <div role="group" aria-label="Diet" className="no-bar -mx-1 flex max-w-full gap-2 overflow-x-auto p-1">
            {DIETS.map((d) => <button key={d.value} className="toggle" aria-pressed={diet === d.value} onClick={() => chooseDiet(d.value)}>{d.label}</button>)}
          </div>
          <button className="toggle ml-auto" aria-expanded={more} aria-controls="more-filters" onClick={() => setMore(!more)}>
            <SlidersHorizontal size={17} aria-hidden /> Meal, time, region
          </button>
        </div>
        <div id="more-filters" hidden={!more} className="mt-4">
          <div className="flex flex-wrap gap-5">
            <label className="flex flex-col gap-1 text-sm font-medium">Meal
              <select className="field text-base font-normal" value={meal} onChange={(e) => setParam({ meal: e.target.value === "any" ? "" : e.target.value })}>
                {MEALS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">Total time
              <select className="field text-base font-normal" value={time} onChange={(e) => setParam({ time: e.target.value === "0" ? "" : e.target.value })}>
                {TIMES.map((t) => <option key={t} value={t}>{t ? `Up to ${t} min` : "Any time"}</option>)}
              </select>
            </label>
            <label className="flex flex-col gap-1 text-sm font-medium">Region
              <select className="field text-base font-normal" value={region} onChange={(e) => setParam({ region: e.target.value === "any" ? "" : e.target.value })}>
                <option value="any">Any region</option>
                {regions.map((r) => <option key={r} value={r}>{REGIONS[r]}</option>)}
              </select>
            </label>
          </div>
        </div>
      </div>

      <div className="mt-5 flex min-h-11 flex-wrap items-center justify-between gap-3">
        <p role="status" className="text-mute">
          {matches.length} {matches.length === 1 ? "recipe" : "recipes"}{have.length > 0 && ` for ${have.length} ${have.length === 1 ? "ingredient" : "ingredients"}`}
          {filtered && <button onClick={reset} className="ml-3 min-h-11 font-semibold text-baingan underline underline-offset-4">Reset filters</button>}
        </p>
        {have.length > 0 && <button className="btn btn-line" onClick={share}><Share2 size={17} aria-hidden /> Share this list</button>}
      </div>

      {have.length === 0 ? (
        <>
          <div className="mt-4 grid items-center gap-8 rounded-card bg-baingan p-7 text-white md:grid-cols-2 md:p-10">
            <div>
              <h2 className="text-3xl">Your kitchen is empty</h2>
              <p className="mt-3 max-w-md text-white/85">Tap a few bowls or type what you have. Salt, oil, haldi and other basics are already counted.</p>
            </div>
            <div className="mx-auto w-full max-w-sm"><Dabba /></div>
          </div>
          <h2 className="mt-12 text-2xl">Or browse everything</h2>
          <div className={`mt-6 ${cardGrid}`}>{matches.slice(0, limit).map((m) => <RecipeCard key={m.recipe.slug} recipe={m.recipe} />)}</div>
          {matches.length > limit && <div className="mt-10 text-center"><button className="btn btn-line" onClick={() => setLimit(limit + 12)}>Show more</button></div>}
        </>
      ) : matches.length === 0 ? (
        <div className="panel mt-4 p-8">
          <h2 className="text-2xl">Nothing fits yet</h2>
          <p className="mt-2 max-w-lg text-mute">Try adding a dal, a vegetable or a flour{filtered ? ", or loosen the filters" : ""}. Even two ingredients are usually enough.</p>
          {filtered && <button className="btn btn-main mt-5" onClick={reset}>Reset filters</button>}
        </div>
      ) : (
        GROUPS.map((g) => {
          const all = matches.filter((m) => m.group === g.id);
          const shown = g.id === "more" ? all.slice(0, limit) : all;
          return all.length ? (
            <section key={g.id} className="mt-10" aria-labelledby={`group-${g.id}`}>
              <h2 id={`group-${g.id}`} className="text-3xl">{g.title}</h2>
              <p className="mt-1 text-mute">{g.note}</p>
              <div className={`mt-6 ${cardGrid}`}>{shown.map((m) => <MatchCard key={m.recipe.slug} match={m} />)}</div>
              {all.length > shown.length && <div className="mt-10 text-center"><button className="btn btn-line" onClick={() => setLimit(limit + 12)}>Show more ideas</button></div>}
            </section>
          ) : null;
        })
      )}
      <p className="mt-14 text-mute">Out of salt, oil or haldi? <Link className="font-semibold text-baingan underline underline-offset-4" href="/pantry#basics">Tell us in your kitchen</Link> and we will count it as missing.</p>
    </div>
  );
}
