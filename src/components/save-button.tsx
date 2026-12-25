"use client";

import { Heart } from "lucide-react";
import { actions, useKitchen } from "@/lib/store";
import { toast } from "./toast";

export function SaveButton({ slug, name, wide = false }: { slug: string; name: string; wide?: boolean }) {
  const saved = Boolean(useKitchen().favorites[slug]);
  return (
    <button
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      onClick={() => {
        actions.toggleFavorite(slug);
        toast(saved ? `Removed ${name}` : `Saved ${name}`, () => actions.toggleFavorite(slug));
      }}
      className={wide ? "btn btn-line" : "icon-btn bg-white text-ink shadow hover:bg-chilli-soft"}
    >
      <Heart size={20} className={saved ? "fill-chilli text-chilli" : ""} aria-hidden />
      {wide && (saved ? "Saved" : "Save")}
    </button>
  );
}
