"use client";

import { Check, RefreshCw } from "lucide-react";
import { useState } from "react";
import { ingredientMap } from "@/data/ingredients";
import { actions, useKitchen } from "@/lib/store";
import { KatoriFill } from "./katori";

const SETS = [
  ["onion", "potato", "tomato", "besan", "peas", "curd", "rice"],
  ["paneer", "spinach", "toor-dal", "capsicum", "carrot", "egg", "atta"],
  ["cooked-rice", "leftover-roti", "bread", "cauliflower", "moong-dal", "lemon", "peanuts"],
  ["chicken", "okra", "rava", "poha", "cabbage", "coconut", "chickpeas"],
];
/** One bowl in the middle and six around it, as in a real masala dabba. */
const SPOTS = [[50, 50], ...Array.from({ length: 6 }, (_, i) => [50 + 30.5 * Math.sin((i * Math.PI) / 3), 50 - 30.5 * Math.cos((i * Math.PI) / 3)])];

export function Dabba() {
  const { pantry } = useKitchen();
  const [set, setSet] = useState(0);

  return (
    <div className="mx-auto w-full max-w-[29rem]">
      <div className="dabba" role="group" aria-label="Common ingredients. Tap a bowl to add it.">
        {SETS[set].map((slug, i) => {
          const item = ingredientMap[slug];
          const on = Boolean(pantry[slug]);
          return (
            <button
              key={slug}
              aria-pressed={on}
              onClick={() => actions.toggleIngredient(slug)}
              className="bowl katori fill-in"
              style={{ left: `${SPOTS[i][0].toFixed(2)}%`, top: `${SPOTS[i][1].toFixed(2)}%`, position: "absolute", animationDelay: `${i * 35}ms`, animationFillMode: "backwards" }}
            >
              <KatoriFill slug={slug} />
              <span className="relative rounded-full bg-white px-2 py-0.5 text-[clamp(0.75rem,2.6vw,0.95rem)] leading-tight font-semibold text-ink shadow">
                {item.name.replace("Leftover ", "Basi ").replace("Kabuli ", "")}
              </span>
              {on && (
                <span className="absolute top-0 right-0 grid size-7 place-items-center rounded-full border-2 border-white bg-leaf text-white">
                  <Check size={15} strokeWidth={3} aria-hidden />
                </span>
              )}
            </button>
          );
        })}
      </div>
      <div className="mt-5 text-center">
        <button onClick={() => setSet((s) => (s + 1) % SETS.length)} className="btn border-[1.5px] border-white/40 text-white hover:bg-white/10">
          <RefreshCw size={17} aria-hidden /> Refill the dabba
        </button>
      </div>
    </div>
  );
}
