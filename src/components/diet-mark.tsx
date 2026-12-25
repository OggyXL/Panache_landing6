import { DIET_LABEL } from "@/lib/site";
import type { Diet } from "@/lib/types";

const COLOR: Record<Diet, string> = { veg: "#1b7343", egg: "#a66a00", nonveg: "#bd2f1c" };

/** The square mark used on Indian food packets: a dot for veg, a triangle for non-veg. */
export function DietMark({ diet, size = 18 }: { diet: Diet; size?: number }) {
  return (
    <svg viewBox="0 0 20 20" width={size} height={size} role="img" aria-label={DIET_LABEL[diet]} className="shrink-0">
      <rect x="1" y="1" width="18" height="18" rx="2.5" fill="#fff" stroke={COLOR[diet]} strokeWidth="2" />
      {diet === "nonveg" ? <path d="M10 5l5 9H5z" fill={COLOR.nonveg} /> : <circle cx="10" cy="10" r="4.5" fill={COLOR[diet]} />}
    </svg>
  );
}
