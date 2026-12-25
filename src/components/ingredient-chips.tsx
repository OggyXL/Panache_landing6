"use client";

import { Clock3, X } from "lucide-react";
import { ingredientMap } from "@/data/ingredients";
import { actions, setKitchen, getKitchen, isSoon, useKitchen, useToday } from "@/lib/store";
import { Katori } from "./katori";
import { toast } from "./toast";

/** The user's ingredients. Tap the name to mark "use soon", tap the cross to remove. */
export function IngredientChips({ dark = false }: { dark?: boolean }) {
  const { pantry } = useKitchen();
  const today = useToday();
  const slugs = Object.keys(pantry).filter((s) => ingredientMap[s]);
  if (!slugs.length) return null;

  function clear() {
    const before = getKitchen().pantry;
    actions.removeIngredients(slugs);
    toast("Kitchen cleared", () => setKitchen({ ...getKitchen(), pantry: before }));
  }

  return (
    <div>
      <ul className="flex flex-wrap gap-2" aria-label="Your ingredients">
        {slugs.map((slug) => {
          const soon = isSoon(pantry[slug], today);
          const { name } = ingredientMap[slug];
          return (
            <li key={slug} className={`fill-in flex items-center rounded-full border-[1.5px] text-ink ${soon ? "border-haldi bg-haldi-soft" : "border-line bg-card"}`}>
              <button
                aria-pressed={soon}
                aria-label={`${name}: use soon`}
                title={soon ? "Marked use soon. Tap to undo." : "Tap to mark as use soon"}
                onClick={() => actions.toggleSoon(slug, today)}
                className="flex min-h-11 items-center gap-2 rounded-l-full pl-1.5 font-medium"
              >
                <Katori slug={slug} size={30} />
                {name}
                {soon && <Clock3 size={16} aria-hidden />}
              </button>
              <button aria-label={`Remove ${name}`} onClick={() => actions.removeIngredients([slug])} className="grid size-11 place-items-center rounded-full text-mute hover:text-chilli">
                <X size={17} />
              </button>
            </li>
          );
        })}
      </ul>
      <p className={`mt-3 flex flex-wrap items-center gap-x-4 text-sm ${dark ? "text-white/75" : "text-mute"}`}>
        Tap an ingredient to mark it &ldquo;use soon&rdquo;.
        <button onClick={clear} className="min-h-11 font-semibold underline underline-offset-4">Clear all</button>
      </p>
    </div>
  );
}
