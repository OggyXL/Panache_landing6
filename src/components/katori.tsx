import { ingredientMap } from "@/data/ingredients";
import type { IngredientCategory } from "@/lib/types";

type Texture = "chunks" | "grains" | "leaves" | "smooth" | "powder";

const TEXTURE: Record<IngredientCategory, Texture> = {
  vegetables: "chunks",
  fruit: "chunks",
  dals: "grains",
  grains: "powder",
  leftovers: "grains",
  dairy: "smooth",
  protein: "chunks",
  spices: "powder",
};
const LEAFY = new Set(["coriander-leaves", "curry-leaves", "mint", "spinach", "methi", "kasuri-methi", "cabbage", "spring-onion"]);
const GRAINY = new Set(["rice", "poha", "sabudana", "peas", "sweet-corn", "cumin", "mustard-seeds", "sesame", "fennel", "vermicelli", "sev", "farsan", "cashews", "dalia"]);
const SMOOTH = new Set(["oil", "batter", "coconut-milk", "ketchup", "soy-sauce", "leftover-dal", "tamarind"]);
const SOLID = new Set(["paneer", "butter", "cheese"]);

function textureOf(slug: string, category: IngredientCategory): Texture {
  if (LEAFY.has(slug)) return "leaves";
  if (GRAINY.has(slug)) return "grains";
  if (SMOOTH.has(slug)) return "smooth";
  if (SOLID.has(slug)) return "chunks";
  return TEXTURE[category];
}

/** Fixed scatter so that the server and browser draw the same picture. */
function scatter(count: number, seed: number) {
  return Array.from({ length: count }, (_, i) => {
    const angle = i * 2.39996 + seed;
    const radius = 46 * Math.sqrt((i + 0.5) / count);
    return { x: +(50 + radius * Math.cos(angle)).toFixed(1), y: +(50 + radius * Math.sin(angle)).toFixed(1), turn: Math.round((i * 67 + seed * 40) % 180), light: i % 3 };
  });
}

const SHADE = ["rgb(255 255 255 / .28)", "rgb(0 0 0 / .13)", "rgb(255 255 255 / .12)"];

/** The contents of a bowl: an ingredient's colour with a texture that suits it. */
export function KatoriFill({ slug }: { slug: string }) {
  const item = ingredientMap[slug];
  if (!item) return null;
  const texture = textureOf(slug, item.category);
  const seed = slug.length;
  return (
    <svg viewBox="0 0 100 100" aria-hidden="true">
      <rect width="100" height="100" fill={item.color} />
      {texture === "chunks" &&
        scatter(16, seed).map((p, i) => (
          <rect key={i} x={p.x - 9} y={p.y - 9} width="18" height="18" rx="5" fill={SHADE[p.light]} transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
        ))}
      {texture === "leaves" &&
        scatter(22, seed).map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx="11" ry="5" fill={SHADE[p.light]} transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
        ))}
      {texture === "grains" &&
        scatter(60, seed).map((p, i) => (
          <ellipse key={i} cx={p.x} cy={p.y} rx="5" ry="3.4" fill={SHADE[p.light]} transform={`rotate(${p.turn} ${p.x} ${p.y})`} />
        ))}
      {texture === "powder" && (
        <>
          <circle cx="42" cy="40" r="34" fill="rgb(255 255 255 / .16)" />
          {scatter(50, seed).map((p, i) => (
            <circle key={i} cx={p.x} cy={p.y} r="1.3" fill={SHADE[p.light]} />
          ))}
        </>
      )}
      {texture === "smooth" && (
        <>
          <path d="M8 58c18-16 30 10 48-4s24-10 38-6v52H8z" fill="rgb(0 0 0 / .06)" />
          <ellipse cx="36" cy="30" rx="17" ry="7" fill="rgb(255 255 255 / .45)" transform="rotate(-28 36 30)" />
        </>
      )}
    </svg>
  );
}

export function Katori({ slug, size = 40, className = "" }: { slug: string; size?: number; className?: string }) {
  return (
    <span className={`katori shrink-0 ${className}`} style={{ width: size, height: size }}>
      <KatoriFill slug={slug} />
    </span>
  );
}
