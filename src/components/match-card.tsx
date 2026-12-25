import { Check, Clock3, ShoppingBasket } from "lucide-react";
import { ingredientMap } from "@/data/ingredients";
import type { Match } from "@/lib/match";
import { RecipeCard } from "./recipe-card";

const names = (slugs: string[]) => slugs.map((s) => ingredientMap[s].name.toLowerCase()).join(", ");

export function MatchCard({ match, eager }: { match: Match; eager?: boolean }) {
  const { recipe, missing, minor, usesSoon } = match;
  return (
    <RecipeCard recipe={recipe} eager={eager}>
      <div className="mt-2 space-y-1 text-[0.98rem]">
        {missing.length === 0 ? (
          <p className="flex gap-1.5 font-medium text-leaf"><Check size={18} className="mt-0.5 shrink-0" aria-hidden /> You have the main ingredients</p>
        ) : (
          <p className="flex gap-1.5"><ShoppingBasket size={17} className="mt-0.5 shrink-0 text-mute" aria-hidden /> <span>Needs {missing.length > 3 ? `${names(missing.slice(0, 3))} and ${missing.length - 3} more` : names(missing)}</span></p>
        )}
        {usesSoon.length > 0 && <p className="flex gap-1.5"><Clock3 size={17} className="mt-0.5 shrink-0 text-mute" aria-hidden /> <span>Uses up your {names(usesSoon)}</span></p>}
        {minor.length > 0 && <p className="text-mute">Check for {names(minor)}</p>}
      </div>
    </RecipeCard>
  );
}
