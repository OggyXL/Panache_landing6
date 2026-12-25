import { Clock3 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { minutes, REGIONS } from "@/lib/site";
import type { RecipeLite } from "@/lib/types";
import { DietMark } from "./diet-mark";
import { SaveButton } from "./save-button";

type CardRecipe = Pick<RecipeLite, "slug" | "name" | "hi" | "diet" | "total" | "region" | "image">;

export function RecipeCard({ recipe, eager = false, heading: Heading = "h3", children }: { recipe: CardRecipe; eager?: boolean; heading?: "h2" | "h3"; children?: React.ReactNode }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-steel">
        <Image
          src={recipe.image.src}
          alt=""
          fill
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 45vw, 92vw"
          placeholder="blur"
          blurDataURL={recipe.image.blur}
          loading={eager ? "eager" : "lazy"}
          className="object-cover transition-transform duration-500 group-hover:scale-[1.04]"
        />
      </div>
      <div className="mt-3 flex flex-1 flex-col">
        <div className="flex items-start gap-2">
          <span className="mt-1"><DietMark diet={recipe.diet} /></span>
          <Heading className="text-xl">
            <Link href={`/recipes/${recipe.slug}`} className="after:absolute after:inset-0 after:rounded-card group-hover:text-baingan">
              {recipe.name}
            </Link>
          </Heading>
        </div>
        <p className="mt-1 flex flex-wrap items-center gap-x-3 text-mute">
          <span className="inline-flex items-center gap-1.5"><Clock3 size={15} aria-hidden /> {minutes(recipe.total)}</span>
          <span>{REGIONS[recipe.region]}</span>
        </p>
        {children}
      </div>
      <div className="absolute top-3 right-3 z-10"><SaveButton slug={recipe.slug} name={recipe.name} /></div>
    </article>
  );
}

export const cardGrid = "grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4";
