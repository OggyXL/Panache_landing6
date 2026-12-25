export type Guide = {
  slug: string;
  short: string;
  title: string;
  metaTitle: string;
  description: string;
  updated: string;
  intro: string;
  sections: { heading: string; body?: string[]; list?: string[]; links?: { href: string; text: string }[] }[];
};

export const guides: Guide[] = [
  { slug: "store-vegetables", short: "Storing vegetables", title: "How to store vegetables so they last the week", metaTitle: "How to Store Indian Vegetables and Keep Them Fresh",
    description: "Where to keep onions, potatoes, palak, dhania, bhindi and tomatoes, how long each one lasts, and what to cook first after your weekly sabzi shopping.", updated: "2026-12-25",
    intro: "Most vegetables spoil because they are wet, squashed or stored next to the wrong neighbour. Ten minutes of sorting after the sabzi mandi saves a good part of the bag.",
    sections: [
      { heading: "Keep these out of the fridge", list: ["Onions and garlic: a dry, airy basket, away from potatoes. Together they sprout faster.", "Potatoes: somewhere cool and dark. Cut away small sprouts, and discard any potato that is green or soft.", "Tomatoes: on the counter until ripe, then in the fridge.", "Pumpkin: whole, for weeks. Once cut, wrap it and refrigerate."] },
      { heading: "Leafy greens and herbs", list: ["Remove the rubber band and pick out yellow leaves.", "Do not wash until you cook. If they are already wet, dry them fully.", "Wrap palak and methi loosely in a cotton cloth or paper inside a box.", "Stand dhania and pudina in a glass of water, or keep them in a lined box."] },
      { heading: "In the vegetable drawer", list: ["Bhindi and beans must be dry. A paper towel in the bag helps.", "Keep cauliflower and cabbage whole and cut only what you need.", "Trim the leaves from carrots, mooli and beetroot. The tops pull moisture out of the root."] },
      { heading: "Cook in this order", body: ["Greens and mushrooms in the first three days. Then bhindi, beans, peas and capsicum. Leave cabbage, carrot, lauki and potatoes for the end of the week.", "When something is fading, mark it \"use soon\" in your kitchen list and recipes that use it move to the top."], links: [{ href: "/pantry", text: "Open your kitchen" }, { href: "/cook-with/tomato", text: "Recipes with tomato" }] },
    ] },
  { slug: "weekly-meal-plan", short: "Weekly meal planning", title: "A vegetarian Indian meal plan for one week", metaTitle: "Indian Vegetarian Weekly Meal Plan (Free Planner)",
    description: "A simple 7-day vegetarian Indian meal plan for breakfast, lunch and dinner, plus how to plan your own week and get a shopping list from it.", updated: "2026-12-25",
    intro: "A plan ends the daily \"aaj kya banaye\" question and stops you from buying vegetables nobody cooks. This one shares ingredients across days so that little is left over.",
    sections: [
      { heading: "The week", list: ["Monday: poha, dal tadka with cabbage poriyal, moong dal khichdi", "Tuesday: besan chilla, aloo gobi with roti, palak paneer", "Wednesday: upma, rajma chawal, bhindi masala", "Thursday: methi thepla, curd rice, lauki chana dal", "Friday: uttapam, chole with rice, jeera aloo and dal", "Saturday: misal pav, vegetable pulao, pav bhaji", "Sunday: aloo paratha, kadhi pakora, dal makhani"] },
      { heading: "How to plan your own", list: ["Start with what is already in the fridge and needs using.", "Put greens early in the week and roots at the end.", "Soak rajma or chole on the night before you need them.", "Keep one evening free for leftovers.", "Save long recipes for the weekend."] },
      { heading: "Let the planner do it", body: ["The planner fills empty meals from your diet and your kitchen, then writes a shopping list of only what is missing. Swap any dish you do not fancy."], links: [{ href: "/planner", text: "Open the weekly planner" }, { href: "/vegetarian", text: "All vegetarian recipes" }] },
    ] },
  { slug: "leftover-safety", short: "Using leftovers safely", title: "Leftover rice, dal and roti: how to keep and reuse them", metaTitle: "Is Leftover Rice Safe? Storing Rice, Dal and Roti",
    description: "How long cooked rice, dal, roti and sabzi keep in the fridge, how to cool and reheat them safely, and quick Indian recipes that use them up.", updated: "2026-12-25",
    intro: "Leftovers are safe and useful if they cool quickly and are reheated properly. Rice needs the most care, because some bacteria survive cooking and grow at room temperature.",
    sections: [
      { heading: "Cool and store", list: ["Refrigerate cooked rice within an hour, spread in a shallow box so that it cools fast.", "Refrigerate dal, sabzi and curries within two hours. In a hot summer kitchen, make it one.", "Use rice within a day and dal or sabzi within two.", "Keep rotis in an airtight box. Chilled rotis are ideal for reuse."] },
      { heading: "Reheat", list: ["Heat until steaming hot all the way through.", "Reheat only the amount you will eat, and only once.", "Discard anything that smells odd, feels slimy or was left out overnight."] },
      { heading: "Then turn them into something new", body: ["Rice becomes lemon rice or cutlets, rotis become phodnichi poli or a frankie, and dal goes straight into paratha dough."], links: [{ href: "/leftovers", text: "All leftover recipes" }, { href: "/recipes/lemon-rice", text: "Lemon rice" }, { href: "/recipes/dal-paratha", text: "Leftover dal paratha" }] },
    ] },
];
