import type { Recipe } from "@/lib/types";

export type Collection = {
  slug: string;
  label: string;
  title: string;
  metaTitle: string;
  description: string;
  intro: string;
  match: (r: Recipe) => boolean;
};

export const collections: Collection[] = [
  { slug: "breakfast", label: "Breakfast", title: "Indian breakfast ideas", metaTitle: "Indian Breakfast Recipes: Quick Nashta Ideas",
    description: "Easy Indian breakfast recipes from poha and upma to paratha and dosa. See prep times and find the ones you can make with what is at home.",
    intro: "Most mornings allow about twenty minutes. Poha, chilla and bhurji fit inside that with no planning at all. Dosa and uttapam do too, as long as there is batter in the fridge.",
    match: (r) => r.meals.includes("breakfast") },
  { slug: "lunch", label: "Lunch", title: "Indian lunch ideas", metaTitle: "Indian Lunch Recipes: Dal, Sabzi, Rice and More",
    description: "Everyday Indian lunch recipes: dal, sabzi, rajma chawal, pulao and curries. Filter by veg, non-veg or time and cook from your own kitchen.",
    intro: "A dal, a sabzi and rice or roti still makes the best weekday lunch. For a tiffin, choose the dry dishes such as jeera aloo and lemon rice, which travel without spilling.",
    match: (r) => r.meals.includes("lunch") },
  { slug: "dinner", label: "Dinner", title: "Indian dinner ideas", metaTitle: "Indian Dinner Recipes: Veg and Non-Veg Ideas",
    description: "Indian dinner recipes for weeknights and weekends, from khichdi and paneer to chicken curry. See what you can cook tonight with what you have.",
    intro: "Tired evenings call for khichdi or dal tadka. When there is more time, dal makhani and rogan josh mostly cook themselves on a low flame.",
    match: (r) => r.meals.includes("dinner") },
  { slug: "vegetarian", label: "Vegetarian", title: "Vegetarian Indian recipes", metaTitle: "Vegetarian Indian Recipes for Every Meal",
    description: "Pure vegetarian Indian recipes with no egg, meat or fish: dals, sabzis, paneer, rice and breakfasts, matched to the ingredients you have.",
    intro: "Every recipe here is free of meat, fish and egg. Dals, besan, paneer and curd carry the protein, so pair one of them with a seasonal sabzi.",
    match: (r) => r.diet === "veg" },
  { slug: "non-vegetarian", label: "Non-vegetarian", title: "Non-veg Indian recipes", metaTitle: "Non-Veg Indian Recipes: Chicken, Mutton, Fish",
    description: "Indian non-veg recipes for home kitchens: chicken curry, biryani, keema matar, fish curry and prawns, with clear steps and cooking times.",
    intro: "Chicken, mutton, fish and prawns, cooked the home way. Raw meat and fish keep for only a day or two in the fridge, so plan these for the day you shop.",
    match: (r) => r.diet === "nonveg" },
  { slug: "jain", label: "Jain", title: "Jain recipes", metaTitle: "Jain Recipes Without Onion, Garlic or Potato",
    description: "Jain-friendly Indian recipes that work without onion, garlic, potato or other root vegetables, from dhokla and thepla to everyday dal and sabzi.",
    intro: "None of these need onion, garlic, potato or any root vegetable. Where a recipe lists one as optional, its page tells you what to leave out. Practices differ between families, so check the list against your own.",
    match: (r) => r.jain },
  { slug: "leftovers", label: "Leftovers", title: "Leftover makeovers", metaTitle: "Leftover Rice, Roti and Dal Recipes (Indian)",
    description: "Turn leftover rice, basi roti, dal and bread into a new meal. Quick Indian recipes that cut food waste, with safe storage tips.",
    intro: "Yesterday's rice, roti, dal and bread are half-finished meals. Keep them in the fridge soon after cooking, use them by the next day and heat them until steaming.",
    match: (r) => Boolean(r.leftover) },
];
