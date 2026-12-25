"use client";

import { ArrowRight, Clock3, Plus, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ingredientMap, ingredients } from "@/data/ingredients";
import { daysBetween, fromKey } from "@/lib/dates";
import { defaultFilters, findRecipes } from "@/lib/match";
import { recipeBySlug, recipeIndex } from "@/lib/recipe-index";
import { actions, isSoon, useKitchen, useReady, useSelection, useToday } from "@/lib/store";
import { IngredientPicker } from "./ingredient-picker";
import { Katori } from "./katori";
import { MatchCard } from "./match-card";
import { cardGrid } from "./recipe-card";

const QUICK = ["onion", "potato", "tomato", "garlic", "ginger", "green-chilli", "atta", "rice", "toor-dal", "besan", "milk", "curd", "lemon", "coriander-leaves"];

function dueText(useBy: string | null, soon: boolean, today: string) {
  if (!useBy) return soon ? "You marked this to use soon" : "Keeps well";
  const n = daysBetween(today, useBy);
  if (n < 0) return "Past its date, check it";
  if (n === 0) return "Use today";
  if (n === 1) return "Use by tomorrow";
  return `About ${n} days left`;
}

/**
 * Typing a year passes through 0002, 0020 and 0202. Saving each of those would re-sort the list
 * under the person's fingers, so wait for a real date and a pause.
 */
function DateField({ value, onSave }: { value: string | null; onSave: (day: string | null) => void }) {
  const [draft, setDraft] = useState<string | null>(null);
  const usable = draft !== null && (draft === "" || /^20\d\d-\d\d-\d\d$/.test(draft));

  function save() {
    if (usable && (draft || null) !== value) onSave(draft || null);
    setDraft(null);
  }
  useEffect(() => {
    if (!usable) return;
    const id = setTimeout(save, 1200);
    return () => clearTimeout(id);
  });

  return <input type="date" className="field text-base" min="2020-01-01" max="2099-12-31" value={draft ?? value ?? ""} onChange={(e) => setDraft(e.target.value)} onBlur={save} />;
}

export function PantryView() {
  const ready = useReady();
  const today = useToday();
  const kitchen = useKitchen();
  const { have, soon, noStaples } = useSelection();
  const diet = kitchen.settings.diet ?? "any";
  const rescue = useMemo(
    () => (soon.length ? findRecipes(recipeIndex, have, { ...defaultFilters, diet }, soon, noStaples).filter((m) => m.usesSoon.length).slice(0, 4) : []),
    [have, soon, noStaples, diet],
  );
  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  const items = Object.entries(kitchen.pantry)
    .filter(([s]) => ingredientMap[s])
    .sort(([a, x], [b, y]) => Number(isSoon(y, today)) - Number(isSoon(x, today)) || (x.useBy ?? "9").localeCompare(y.useBy ?? "9") || a.localeCompare(b));
  const history = Object.entries(kitchen.cooked).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  const grams = history.reduce((sum, [, c]) => sum + c.grams, 0);
  const quick = QUICK.filter((s) => !kitchen.pantry[s]);

  return (
    <>
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_20rem]">
        <div>
          <IngredientPicker />
          {quick.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Quick add">
              {quick.map((s) => <button key={s} className="toggle px-3.5" onClick={() => actions.addIngredients([s])}><Plus size={16} aria-hidden /> {ingredientMap[s].name}</button>)}
            </div>
          )}

          <h2 className="mt-10 text-2xl">{items.length ? `${items.length} ${items.length === 1 ? "item" : "items"} in your kitchen` : "Nothing here yet"}</h2>
          {items.length === 0 && <p className="mt-2 text-mute">Add what you have. We estimate how long fresh items keep and remind you what to use first.</p>}
          {items.length > 0 && (
            <ul className="panel mt-4 divide-y divide-line">
              {items.map(([slug, item]) => {
                const info = ingredientMap[slug];
                const urgent = isSoon(item, today);
                return (
                  <li key={slug} className={`flex flex-wrap items-center gap-x-3 gap-y-2 p-3 first:rounded-t-card last:rounded-b-card ${urgent ? "bg-haldi-soft" : ""}`}>
                    <Katori slug={slug} size={42} />
                    <div className="min-w-32 flex-1">
                      <p className="font-semibold">{info.name} <span lang="hi" className="font-normal text-mute">{info.hi}</span></p>
                      <p className={`text-[0.95rem] ${urgent ? "font-medium" : "text-mute"}`}>{dueText(item.useBy, item.soon, today)}</p>
                    </div>
                    <label className="text-sm">
                      <span className="sr-only">Use {info.name} by</span>
                      <DateField value={item.useBy} onSave={(day) => actions.setUseBy(slug, day)} />
                    </label>
                    <button className="toggle px-3.5" aria-pressed={urgent} aria-label={`Use ${info.name} soon`} onClick={() => actions.toggleSoon(slug, today)}><Clock3 size={16} aria-hidden /> Use soon</button>
                    <button className="icon-btn text-mute hover:text-chilli" aria-label={`Remove ${info.name}`} onClick={() => actions.removeIngredients([slug])}><X size={19} /></button>
                  </li>
                );
              })}
            </ul>
          )}
          {items.length > 0 && <Link href="/find" className="btn btn-main mt-5">Find recipes with these <ArrowRight size={18} aria-hidden /></Link>}
        </div>

        <aside className="space-y-5">
          <section className="rounded-card bg-leaf p-6 text-white" aria-labelledby="saved">
            <h2 id="saved" className="text-lg font-semibold">Food you have saved</h2>
            <p className="mt-3 text-6xl leading-none font-extrabold tabular-nums">{grams >= 1000 ? (grams / 1000).toFixed(1) : grams}<span className="ml-1.5 text-2xl font-semibold">{grams >= 1000 ? "kg" : "g"}</span></p>
            <p className="mt-3 text-white/90">{history.length ? `From ${history.length} cooked ${history.length === 1 ? "meal" : "meals"}. ` : ""}An estimate, counting &ldquo;use soon&rdquo; items when you mark a recipe as cooked.</p>
          </section>
          {history.length > 0 && (
            <section className="panel p-5">
              <h2 className="text-lg">Recently cooked</h2>
              <ul className="mt-2">
                {history.slice(0, 5).map(([id, c]) => (
                  <li key={id} className="flex justify-between gap-3 py-1.5">
                    <Link className="hover:underline" href={`/recipes/${c.recipe}`}>{recipeBySlug.get(c.recipe)?.name ?? c.recipe}</Link>
                    <span className="text-mute">{fromKey(c.day).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section id="basics" className="panel p-5" aria-labelledby="basics-title">
            <h2 id="basics-title" className="text-lg">Basics we assume you have</h2>
            <p className="mt-1 text-[0.95rem] text-mute">Untick anything that has run out.</p>
            <ul className="mt-2 grid grid-cols-2 gap-x-3 lg:grid-cols-1">
              {ingredients.filter((i) => i.staple).map((i) => (
                <li key={i.slug}>
                  <label className="flex min-h-11 cursor-pointer items-center gap-3">
                    <input type="checkbox" className="size-5 accent-baingan" checked={!kitchen.noStaples[i.slug]} onChange={() => actions.toggleStaple(i.slug)} /> {i.name}
                  </label>
                </li>
              ))}
            </ul>
          </section>
        </aside>
      </div>

      {rescue.length > 0 && (
        <section className="mt-14" aria-labelledby="rescue">
          <h2 id="rescue" className="text-3xl">Cook these first</h2>
          <p className="mt-1 text-mute">They use the items that will not last.</p>
          <div className={`mt-6 ${cardGrid}`}>{rescue.map((m) => <MatchCard key={m.recipe.slug} match={m} />)}</div>
        </section>
      )}
    </>
  );
}
