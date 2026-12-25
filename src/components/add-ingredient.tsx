"use client";

import { ArrowRight, Plus } from "lucide-react";
import Link from "next/link";
import { actions, useKitchen } from "@/lib/store";

export function AddIngredient({ slug, name }: { slug: string; name: string }) {
  const have = Boolean(useKitchen().pantry[slug]);
  return have ? (
    <Link href="/find" className="btn btn-main">It is in your kitchen. Match it with the rest <ArrowRight size={18} aria-hidden /></Link>
  ) : (
    <button className="btn btn-main" onClick={() => actions.addIngredients([slug])}><Plus size={18} aria-hidden /> I have {name.toLowerCase()}</button>
  );
}
