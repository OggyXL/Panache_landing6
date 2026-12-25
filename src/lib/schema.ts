import { z } from "zod";

const sentence = z.string().min(10);

export const recipeSourceSchema = z.object({
  slug: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(3).max(40),
  hi: z.string().regex(/[\u0900-\u097F]/, "needs a Hindi name"),
  region: z.string().regex(/^[a-z-]+$/),
  meals: z.array(z.enum(["breakfast", "lunch", "dinner"])).min(1),
  diet: z.enum(["veg", "egg", "nonveg"]),
  prep: z.number().int().positive(),
  cook: z.number().int().positive(),
  serves: z.number().int().min(1).max(8),
  kcal: z.number().int().min(40).max(900),
  protein: z.number().int().min(1).max(60),
  spice: z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]),
  intro: sentence.max(200),
  ingredients: z.string().min(20),
  steps: z.array(sentence).min(4).max(8),
  tip: sentence,
  leftover: z.boolean().optional(),
});

export const imageSchema = z.object({
  src: z.string().startsWith("/recipes/"),
  width: z.number().int().min(600),
  height: z.number().int().min(400),
  blur: z.string().startsWith("data:image/"),
  author: z.string().min(1),
  license: z.string().min(2),
  licenseUrl: z.string().optional(),
  source: z.string().url(),
  shows: z.string().optional(),
});
