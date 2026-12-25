"use client";

import { useMemo, useSyncExternalStore } from "react";
import { ingredientMap } from "@/data/ingredients";
import { addDays, daysBetween, toKey } from "./dates";
import { emptyKitchen, pruneKitchen, repairKitchen, type Kitchen } from "./kitchen";

const KEY = "bachatrasoi:kitchen";
const listeners = new Set<() => void>();
let state: Kitchen = emptyKitchen;
let loaded = false;

function read(): Kitchen {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyKitchen;
    const today = toKey(new Date());
    return pruneKitchen(repairKitchen(JSON.parse(raw)), addDays(today, -400), addDays(today, -60));
  } catch {
    return emptyKitchen;
  }
}

export function hasSavedKitchen(): boolean {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  state = read();
  window.addEventListener("storage", (e) => {
    if (e.key === KEY || e.key === null) {
      state = read();
      listeners.forEach((l) => l());
    }
  });
}

export function getKitchen(): Kitchen {
  load();
  return state;
}

export function setKitchen(next: Kitchen) {
  load();
  state = next;
  try {
    localStorage.setItem(KEY, JSON.stringify(next));
  } catch {
    // Storage is full or blocked. The app keeps working for this visit.
  }
  listeners.forEach((l) => l());
}

export function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useKitchen(): Kitchen {
  return useSyncExternalStore(subscribe, getKitchen, () => emptyKitchen);
}

const noop = () => () => {};
/** False on the server and during hydration, true afterwards. */
export function useReady(): boolean {
  return useSyncExternalStore(noop, () => true, () => false);
}

/** An app left open overnight should wake up on the right day. */
const watchDay = (listener: () => void) => {
  const id = setInterval(listener, 60_000);
  document.addEventListener("visibilitychange", listener);
  return () => {
    clearInterval(id);
    document.removeEventListener("visibilitychange", listener);
  };
};
export function useToday(): string {
  return useSyncExternalStore(watchDay, () => toKey(new Date()), () => "2026-01-01");
}

export function isSoon(item: { useBy: string | null; soon: boolean }, today: string): boolean {
  return item.soon || (item.useBy !== null && daysBetween(today, item.useBy) <= 1);
}

export function useSelection() {
  const { pantry, noStaples } = useKitchen();
  const today = useToday();
  return useMemo(() => {
    const have = Object.keys(pantry);
    return { have, soon: have.filter((s) => isSoon(pantry[s], today)), noStaples: Object.keys(noStaples) };
  }, [pantry, noStaples, today]);
}

function update(change: (k: Kitchen) => Partial<Kitchen>) {
  const k = getKitchen();
  setKitchen({ ...k, ...change(k) });
}

function without<T>(bag: Record<string, T>, ...keys: string[]): Record<string, T> {
  const next = { ...bag };
  for (const k of keys) delete next[k];
  return next;
}

/** Shelf life is a rule of thumb. Long-keeping items get no date. */
function estimateUseBy(slug: string): string | null {
  const days = ingredientMap[slug]?.shelfDays ?? 0;
  return days && days <= 30 ? addDays(toKey(new Date()), days) : null;
}

export const actions = {
  addIngredients(slugs: string[]) {
    update((k) => {
      const pantry = { ...k.pantry };
      for (const s of slugs) if (ingredientMap[s] && !pantry[s]) pantry[s] = { useBy: estimateUseBy(s), soon: false };
      // Adding salt after ticking "run out of salt" means it is back.
      return { pantry, noStaples: slugs.some((s) => k.noStaples[s]) ? without(k.noStaples, ...slugs) : k.noStaples };
    });
  },
  removeIngredients(slugs: string[]) {
    update((k) => ({ pantry: without(k.pantry, ...slugs) }));
  },
  toggleIngredient(slug: string) {
    if (getKitchen().pantry[slug]) actions.removeIngredients([slug]);
    else actions.addIngredients([slug]);
  },
  toggleSoon(slug: string, today: string) {
    update((k) => {
      const item = k.pantry[slug];
      if (!item) return {};
      // Turning off an automatic "use soon" also clears the date that caused it.
      const next = isSoon(item, today) ? { soon: false, useBy: item.useBy && daysBetween(today, item.useBy) <= 1 ? null : item.useBy } : { ...item, soon: true };
      return { pantry: { ...k.pantry, [slug]: next } };
    });
  },
  setUseBy(slug: string, useBy: string | null) {
    update((k) => (k.pantry[slug] ? { pantry: { ...k.pantry, [slug]: { ...k.pantry[slug], useBy } } } : {}));
  },
  toggleStaple(slug: string) {
    update((k) => (k.noStaples[slug] ? { noStaples: without(k.noStaples, slug) } : { noStaples: { ...k.noStaples, [slug]: true as const }, pantry: without(k.pantry, slug) }));
  },
  toggleFavorite(slug: string) {
    update((k) => ({ favorites: k.favorites[slug] ? without(k.favorites, slug) : { ...k.favorites, [slug]: Date.now() } }));
  },
  setPlan(plan: Kitchen["plan"]) {
    update(() => ({ plan }));
  },
  setMeal(key: string, entry: { recipe: string; servings: number } | null) {
    update((k) => ({ plan: entry ? { ...k.plan, [key]: entry } : without(k.plan, key) }));
  },
  toggleBought(key: string) {
    update((k) => ({ bought: k.bought[key] ? without(k.bought, key) : { ...k.bought, [key]: true as const } }));
  },
  /** Puts ticked shopping in the kitchen and clears the ticks, so the item is not already ticked when it is needed again. */
  moveBought(monday: string, slugs: string[]) {
    actions.addIngredients(slugs);
    update((k) => ({ bought: without(k.bought, ...slugs.map((s) => `${monday}:${s}`)) }));
  },
  logCooked(entry: { recipe: string; servings: number; grams: number }, finished: string[]) {
    const id = `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
    update((k) => ({
      cooked: { ...k.cooked, [id]: { ...entry, grams: Math.min(20_000, entry.grams), day: toKey(new Date()) } },
      pantry: without(k.pantry, ...finished),
    }));
  },
  setSettings(settings: Partial<Kitchen["settings"]>) {
    update((k) => ({ settings: { ...k.settings, ...settings } }));
  },
};
