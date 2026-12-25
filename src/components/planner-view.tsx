"use client";

import { ChevronLeft, ChevronRight, Copy, Plus, Shuffle, Sparkles, X } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useMemo, useRef, useState } from "react";
import { addDays, fromKey, mondayOf, weekDays } from "@/lib/dates";
import { formatQty } from "@/lib/ingredients";
import { matchesDiet, matchRecipe } from "@/lib/match";
import { autoFill, MEALS, planKey, shoppingList } from "@/lib/planner";
import { recipeBySlug, recipeIndex } from "@/lib/recipe-index";
import { minutes } from "@/lib/site";
import { actions, getKitchen, useKitchen, useReady, useSelection, useToday } from "@/lib/store";
import type { DietFilter, IngredientCategory, Meal } from "@/lib/types";
import { DietMark } from "./diet-mark";
import { DIETS } from "./find-view";
import { toast } from "./toast";

const AISLES: Record<IngredientCategory, string> = {
  vegetables: "Vegetables", fruit: "Fruit", dals: "Dals and nuts", grains: "Flours and grains", dairy: "Dairy",
  protein: "Egg, meat and fish", spices: "Spices and pantry", leftovers: "Leftovers",
};
const format = (day: string, options: Intl.DateTimeFormatOptions) => fromKey(day).toLocaleDateString("en-IN", options);

export function PlannerView() {
  const ready = useReady();
  const today = useToday();
  const kitchen = useKitchen();
  const { have, soon, noStaples } = useSelection();
  const [offset, setOffset] = useState(0);
  const [slot, setSlot] = useState<{ day: string; meal: Meal } | null>(null);
  const [query, setQuery] = useState("");
  const dialog = useRef<HTMLDialogElement>(null);

  const monday = addDays(mondayOf(today), offset * 7);
  const days = weekDays(monday);
  const { plan, settings, bought } = kitchen;
  const diet: DietFilter = settings.diet ?? "any";
  const servings = settings.servings ?? 4;
  const upcoming = days.filter((d) => d >= today);
  const planned = days.flatMap((d) => MEALS.map((m) => planKey(d, m))).filter((k) => plan[k]);
  // Days that are over are only worth showing if something was planned.
  const visible = days.filter((d) => d >= today || MEALS.some((m) => plan[planKey(d, m)]));
  const toBuyFor = planned.filter((k) => k.slice(0, 10) >= today).map((k) => plan[k]);
  const list = shoppingList(toBuyFor, recipeBySlug, have, noStaples);
  const boughtKey = (slug: string) => `${monday}:${slug}`;
  const left = list.filter((i) => !bought[boughtKey(i.slug)]).length;

  const choices = useMemo(() => {
    if (!slot) return [];
    const haveSet = new Set(have);
    const soonSet = new Set(soon);
    const runOut = new Set(noStaples);
    const q = query.trim().toLowerCase();
    return recipeIndex
      .filter((r) => matchesDiet(r, diet) && (q ? r.name.toLowerCase().includes(q) || r.hi.includes(q) : r.meals.includes(slot.meal)))
      .map((r) => matchRecipe(r, haveSet, soonSet, runOut))
      .sort((a, b) => b.score - a.score || a.recipe.total - b.recipe.total);
  }, [slot, query, diet, have, soon, noStaples]);

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />;

  function fill() {
    const before = getKitchen().plan;
    const next = autoFill({ recipes: recipeIndex, days: upcoming, plan, diet, have, soon, noStaples, servings });
    const empty = MEALS.filter((m) => upcoming.some((d) => !next[planKey(d, m)]));
    const label = DIETS.find((d) => d.value === diet)?.label.toLowerCase();
    const note = empty.length ? `We have no ${label} ${empty.join(" or ")} recipes yet` : "";
    if (Object.keys(next).length === Object.keys(before).length) return toast(note || "Every meal is already planned");
    actions.setPlan(next);
    toast(note ? `Filled. ${note}` : "Week filled", () => actions.setPlan(before));
  }

  function clearWeek() {
    const before = plan;
    const next = { ...plan };
    for (const k of planned) delete next[k];
    actions.setPlan(next);
    toast("Week cleared", () => actions.setPlan(before));
  }

  function shuffle(day: string, meal: Meal) {
    const key = planKey(day, meal);
    const current = plan[key];
    const others = recipeIndex.filter((r) => r.slug !== current?.recipe);
    const inWeek = new Set(days.flatMap((d) => MEALS.map((m) => plan[planKey(d, m)]?.recipe)));
    const rest = { ...plan };
    delete rest[key];
    // Prefer a dish that is not in the week yet. With a narrow diet there may be none, so allow a repeat.
    for (const recipes of [others.filter((r) => !inWeek.has(r.slug)), others]) {
      const filled = autoFill({ recipes, days: [day], plan: rest, diet, have, soon, noStaples, servings: current?.servings ?? servings });
      if (filled[key]) return actions.setMeal(key, filled[key]);
    }
    toast("There is no other dish for this meal and diet yet");
  }

  function openSlot(day: string, meal: Meal) {
    setSlot({ day, meal });
    setQuery("");
    dialog.current?.showModal();
  }

  async function copyList() {
    const text = list
      .filter((i) => !bought[boughtKey(i.slug)])
      .map((i) => `- ${i.name} (${i.hi}): ${i.amounts.map((a) => formatQty(a.qty, a.unit, i.slug)).join(" + ")}`)
      .join("\n");
    try {
      await navigator.clipboard.writeText(`Shopping list\n${text}`);
      toast("Shopping list copied");
    } catch {
      toast("Could not copy the list");
    }
  }

  return (
    <>
      <div className="no-print flex flex-wrap items-end justify-between gap-5">
        <div className="flex items-center gap-1">
          <button className="icon-btn hover:bg-baingan-soft" aria-label="Previous week" onClick={() => setOffset(offset - 1)}><ChevronLeft /></button>
          <h2 className="min-w-44 text-center text-xl" aria-live="polite">{format(days[0], { day: "numeric", month: "short" })} to {format(days[6], { day: "numeric", month: "short" })}</h2>
          <button className="icon-btn hover:bg-baingan-soft" aria-label="Next week" onClick={() => setOffset(offset + 1)}><ChevronRight /></button>
          {offset !== 0 && <button className="btn text-baingan underline underline-offset-4" onClick={() => setOffset(0)}>This week</button>}
        </div>
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex flex-col gap-1 text-sm font-medium">Diet
            <select className="field text-base font-normal" value={diet} onChange={(e) => actions.setSettings({ diet: e.target.value as DietFilter })}>
              {DIETS.map((d) => <option key={d.value} value={d.value}>{d.label}</option>)}
            </select>
          </label>
          <label className="flex flex-col gap-1 text-sm font-medium">People
            <select className="field text-base font-normal" value={servings} onChange={(e) => actions.setSettings({ servings: Number(e.target.value) })}>
              {[1, 2, 3, 4, 5, 6, 8, 10].map((n) => <option key={n}>{n}</option>)}
            </select>
          </label>
          <button className="btn btn-main" disabled={!upcoming.length} onClick={fill}><Sparkles size={18} aria-hidden /> Fill empty meals</button>
          {planned.length > 0 && <button className="btn btn-line" onClick={clearWeek}>Clear week</button>}
        </div>
      </div>
      {!upcoming.length && <p className="mt-4 text-mute">This week has passed. Move forward to plan meals.</p>}

      <ol className="mt-7 space-y-3">
        {visible.map((day) => (
          <li key={day} id={`day-${day}`} className={`panel grid gap-3 p-3 md:grid-cols-[7rem_repeat(3,1fr)] md:items-stretch ${day === today ? "border-baingan ring-1 ring-baingan" : ""} ${day < today ? "bg-transparent!" : ""}`}>
            <h3 className="flex items-baseline gap-2 px-1.5 pt-1 text-lg md:flex-col md:gap-0">
              {format(day, { weekday: "long" })}
              <span className="text-base font-normal text-mute">{day === today ? "Today" : format(day, { day: "numeric", month: "short" })}</span>
            </h3>
            {MEALS.map((meal) => {
              const entry = plan[planKey(day, meal)];
              const recipe = entry && recipeBySlug.get(entry.recipe);
              if (!recipe)
                return (
                  <button key={meal} onClick={() => openSlot(day, meal)} aria-label={`Add ${meal} for ${format(day, { weekday: "long" })}`} className="flex min-h-14 items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-steel px-4 text-mute capitalize hover:border-baingan hover:text-baingan">
                    <Plus size={18} aria-hidden /> {meal}
                  </button>
                );
              return (
                <div key={meal} className="flex items-center gap-3 rounded-2xl bg-paper p-2">
                  <Image src={recipe.image.src} alt="" width={64} height={64} className="size-16 shrink-0 rounded-xl object-cover" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm text-mute capitalize">{meal}</p>
                    <Link href={`/recipes/${recipe.slug}`} className="block leading-tight font-semibold hover:text-baingan hover:underline">{recipe.name}</Link>
                    <div className="no-print mt-0.5 -ml-2 flex">
                      <button className="btn min-h-9 px-2 py-0 text-sm text-baingan" aria-label={`Change ${recipe.name}`} onClick={() => openSlot(day, meal)}>Change</button>
                      <button className="grid size-9 place-items-center rounded-full text-mute hover:bg-card" aria-label={`Suggest another dish instead of ${recipe.name}`} onClick={() => shuffle(day, meal)}><Shuffle size={16} /></button>
                      <button className="grid size-9 place-items-center rounded-full text-mute hover:bg-card hover:text-chilli" aria-label={`Remove ${recipe.name}`} onClick={() => actions.setMeal(planKey(day, meal), null)}><X size={17} /></button>
                    </div>
                  </div>
                </div>
              );
            })}
          </li>
        ))}
      </ol>

      <section id="shopping" className="mt-14" aria-labelledby="shopping-title">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 id="shopping-title" className="text-3xl">Shopping list</h2>
            <p className="mt-1 text-mute">{list.length ? `${left} of ${list.length} left to buy. Items in your kitchen are already taken off.` : "Plan some meals and the list writes itself."}</p>
          </div>
          {list.length > 0 && (
            <div className="no-print flex flex-wrap gap-2">
              <button className="btn btn-line" onClick={copyList}><Copy size={17} aria-hidden /> Copy list</button>
              {left < list.length && (
                <button className="btn btn-main" onClick={() => { actions.moveBought(monday, list.filter((i) => bought[boughtKey(i.slug)]).map((i) => i.slug)); toast("Bought items added to your kitchen"); }}>
                  Move bought items to kitchen
                </button>
              )}
            </div>
          )}
        </div>
        {list.length > 0 && (
          <div className="mt-6 gap-5 sm:columns-2 lg:columns-3">
            {(Object.keys(AISLES) as IngredientCategory[]).map((aisle) => {
              const items = list.filter((i) => i.category === aisle);
              return items.length ? (
                <div key={aisle} className="panel mb-5 break-inside-avoid p-5">
                  <h3 className="text-lg">{AISLES[aisle]}</h3>
                  <ul className="mt-2">
                    {items.map((i) => {
                      const on = Boolean(bought[boughtKey(i.slug)]);
                      return (
                        <li key={i.slug}>
                          <label className="flex min-h-12 cursor-pointer items-center gap-3 py-1">
                            <input type="checkbox" className="size-5 shrink-0 accent-baingan" checked={on} onChange={() => actions.toggleBought(boughtKey(i.slug))} />
                            <span className={on ? "text-mute line-through" : ""}>{i.name} <span lang="hi" className="text-mute">{i.hi}</span></span>
                            <span className="ml-auto text-right font-medium tabular-nums">{i.amounts.map((a) => formatQty(a.qty, a.unit, i.slug)).join(" + ")}</span>
                          </label>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              ) : null;
            })}
          </div>
        )}
      </section>

      <dialog ref={dialog} aria-label="Choose a dish" className="h-[min(44rem,88dvh)] w-[min(34rem,94vw)] rounded-card bg-card text-ink" onClose={() => setSlot(null)}>
        {slot && (
          <div className="flex h-full flex-col p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-2xl">{format(slot.day, { weekday: "long" })} {slot.meal}</h2>
              <button className="icon-btn hover:bg-baingan-soft" aria-label="Close" onClick={() => dialog.current?.close()}><X size={22} /></button>
            </div>
            <input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all dishes" aria-label="Search all dishes" className="field mt-3 w-full" />
            <ul className="mt-3 flex-1 overflow-auto">
              {choices.map(({ recipe: r, missing }) => (
                <li key={r.slug}>
                  <button className="flex w-full items-center gap-3 rounded-2xl p-2 text-left hover:bg-baingan-soft" onClick={() => { actions.setMeal(planKey(slot.day, slot.meal), { recipe: r.slug, servings }); dialog.current?.close(); }}>
                    <Image src={r.image.src} alt="" width={56} height={56} className="size-14 rounded-xl object-cover" />
                    <span className="flex-1">
                      <span className="flex items-center gap-2 font-semibold"><DietMark diet={r.diet} size={16} /> {r.name}</span>
                      <span className="text-[0.95rem] text-mute">{minutes(r.total)}{have.length > 0 && (missing.length ? `, ${missing.length} to buy` : ", ready to cook")}</span>
                    </span>
                  </button>
                </li>
              ))}
              {!choices.length && <li className="p-3 text-mute">No dish matches. Try another word or change the diet.</li>}
            </ul>
          </div>
        )}
      </dialog>
    </>
  );
}
