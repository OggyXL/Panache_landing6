# BachatRasoi: Project Workflow

**Tagline:** Aaj kya banaye? Cook with what's already in your kitchen.
**Domain:** `bachatrasoi.vercel.app`
**For:** Indian households deciding what to cook from the ingredients at home.

*Bachat* means savings and *rasoi* means kitchen, so the name covers both cooking from what you have and wasting less.

## User flow

```mermaid
flowchart TD
  A[Home: Aaj kya banaye?] --> B[Add ingredients<br/>aloo, pyaaz, dahi...]
  B --> C[Mark items to use soon]
  C --> D[Filter: meal, diet, time, region]
  D --> E[Ranked recipes<br/>Cook now / Missing 1-2 items]
  E --> F[Recipe page]
  F --> G[Save to favorites]
  F --> H[Add to weekly planner]
  H --> I[Shopping list of missing items]
  F --> J[Mark as cooked]
  J --> K[Pantry updated, food-saved count goes up]
  K --> B
```

No login is needed for any of this. Guest data stays in the browser; signing in syncs it across devices.

## Features

| Requirement | What we build |
|---|---|
| Recipes from ingredients | Autocomplete that understands Hindi and English names (aloo = potato = batata), with ranked results |
| Breakfast, lunch, dinner | Meal filter plus a page for each meal |
| Veg and non-veg | Green/red mark on every recipe; also egg, Jain and vegan |
| Weekly planner | Monday to Sunday grid, 3 meals a day, auto-fill, swap, shopping list |
| Favorites | One-tap save, with or without an account |
| Less food waste | "Use soon" items, leftover recipes (basi roti, extra rice), food-saved counter |

### How recipes are ranked

1. Apply diet as a strict filter. A vegetarian user never sees a non-veg result.
2. Assume basics such as salt, oil, haldi and mirchi are available. Users can switch any off.
3. Score each recipe by the share of its main ingredients the user has.
4. Raise recipes that use "use soon" items; lower them for each missing item.
5. Group into **Cook now**, **Missing 1-2 items** and **More ideas**, with substitutes shown for missing items.

## Tech stack

| Part | Choice | Why |
|---|---|---|
| Framework | Next.js 16 (App Router), TypeScript | Pre-rendered pages for speed and SEO |
| Styling | Tailwind CSS, our own components | A distinct look built around the masala dabba |
| Recipes | Typed, validated files in the repo (Zod) | Free, fast, no database call on public pages |
| User data | Neon Postgres, Drizzle ORM | Only for accounts, favorites, plans and pantry |
| Login | Better Auth with Google | Optional sign-in |
| Tests | Vitest, Playwright | Ranking logic and main user journeys |
| Hosting | Vercel | Free subdomain, automatic deploys |

### Data model

- **In the repo:** `Recipe` (slug, names, meal, diet, region, times, servings, ingredients, steps, nutrition, image), `Ingredient` (slug, English and Hindi names, aliases, category, shelf life, substitutes)
- **In the database:** sign-in tables, plus one `kitchen` row per user holding favorites, pantry (with use-by dates), plan, shopping ticks and cooking history. One row with a version number lets two devices sync without overwriting each other.

## Status

| Phase | State |
|---|---|
| 1. Foundation and design | Built. The first deploy, which claims the domain, is still to do |
| 2. Recipe and ingredient data | Built with 113 ingredients and 64 recipes. Growing to 150 of each is ongoing |
| 3. Ingredient finder | Built |
| 4. Recipe and browse pages | Built |
| 5. Favorites, pantry and planner | Built |
| 6. Food waste | Built |
| 7. Accounts and sync | Code built and tested. Needs a Neon database and Google keys to switch on |
| 8. SEO, quality and launch | On-site SEO and tests built. Analytics, error tracking, Search Console and checks on real phones come with the deploy |

## Phases

Each phase ends with something working. Start the next only when "Done when" is met.

### Phase 1: Foundation and design
- Set up Next.js, linting, tests and the folder structure
- Define colours, type, logo and core components
- Build the header, footer and mobile bottom navigation
- Deploy early to claim `bachatrasoi.vercel.app`

**Done when:** the empty shell is live on the domain and works at 360 px wide.

### Phase 2: Recipe and ingredient data
- Define the schemas and a script that rejects incomplete recipes
- Add about 150 ingredients with Hindi names and aliases
- Add 60 recipes across meals, diets and regions, then grow to 150
- Write all text ourselves and use only photos we own or have licensed

**Done when:** all data passes validation and every recipe has an image, times and diet type.

### Phase 3: Ingredient finder
- Ingredient input with autocomplete, chips and quick-add staples
- Ranking logic with unit tests
- Results page, filters and helpful empty states
- Store the search in the URL so results can be shared

**Done when:** "aloo, pyaaz, besan" gives sensible results and diet filters never leak.

### Phase 4: Recipe and browse pages
- Recipe page: ingredients you have or lack, serving scaler, steps, substitutes
- Pages for meals, diets, regions and ingredients
- Print, WhatsApp share and a cooking mode that keeps the screen on

**Done when:** every recipe is reachable by links from the home page.

### Phase 5: Favorites, pantry and planner
- Favorites and pantry saved in the browser
- Weekly planner with auto-fill that avoids repeats and respects diet
- Shopping list grouped by category, minus what is in the pantry

**Done when:** a guest can plan a week, get a shopping list and still see it after a refresh.

### Phase 6: Food waste
- "Use soon" items with suggested shelf life
- Leftover recipe collection and storage tips
- "Mark as cooked" and the food-saved counter, labelled as an estimate

**Done when:** an item marked "use soon" visibly changes the recipe order.

### Phase 7: Accounts and sync
- Google sign-in and database tables
- Merge guest data into the account at first login
- Access checks on every user query, rate limits, account deletion and a privacy page

**Done when:** data matches on two devices and no user can read another's data.

### Phase 8: SEO, quality and launch
- Complete the SEO checklist below
- Test accessibility, speed and the main journeys on real phones
- Add analytics and error tracking, then submit the sitemap

**Done when:** Lighthouse scores 95+ for SEO and accessibility and 90+ for mobile performance.

### After launch
Hindi version (`/hi`), installable app, festival and vrat collections, photo-based ingredient detection.

## Site structure

| URL | Purpose | Indexed |
|---|---|---|
| `/` | Ingredient finder | Yes |
| `/recipes/[slug]` | One recipe | Yes |
| `/breakfast`, `/lunch`, `/dinner` | Meal ideas | Yes |
| `/vegetarian`, `/non-vegetarian`, `/jain` | Diet pages | Yes |
| `/cook-with/[ingredient]` | For example, recipes with paneer | Yes, with 5+ recipes |
| `/region/[slug]` | For example, Gujarati recipes | Yes, with 5+ recipes |
| `/leftovers` | Leftover recipes | Yes |
| `/guides/[slug]` | Storage and planning guides | Yes |
| `/find?i=aloo,pyaaz` | Search results | No |
| `/planner`, `/favorites`, `/pantry`, `/account` | Personal pages | No |

## SEO plan

**Home title:** BachatRasoi: Indian Recipes From Ingredients You Have
**Home description:** Aaj kya banaye? Add the ingredients in your kitchen and get Indian breakfast, lunch and dinner recipes, veg or non-veg. Plan your week and waste less food.

**Target searches** (check volumes in a keyword tool before writing content)

| Search type | Examples | Page |
|---|---|---|
| Deciding | aaj kya banaye, what can I cook with what I have | Home |
| Ingredient | recipes with paneer, aloo recipes for dinner | `/cook-with/*` |
| Meal | Indian breakfast ideas, quick veg dinner | Meal pages |
| Leftovers | leftover rice recipes, basi roti recipe | `/leftovers` |
| Planning | Indian weekly meal plan vegetarian | Guide linking to the planner |

**Checklist**
- [ ] Unique title, description and canonical URL on every indexed page
- [ ] `Recipe` structured data, plus `BreadcrumbList`, `WebSite` and `Organization`
- [ ] Ratings in structured data only when they come from real users
- [ ] Generated sitemap, `robots.txt` and social share images
- [ ] `noindex` on search and personal pages; do not also block them in `robots.txt`
- [ ] Descriptive image file names and alt text, compressed images
- [ ] Links between recipes, ingredients, meals and regions
- [ ] Original introductions on listing pages, with no near-empty pages
- [ ] Core Web Vitals: LCP under 2.5 s, INP under 200 ms, CLS under 0.1
- [ ] Search Console and Bing Webmaster Tools set up

## Risks

| Risk | Response |
|---|---|
| Name taken before we deploy | Claim it in Phase 1; `kyabanaye` and `rasoiready` are fallbacks |
| Vercel's free plan is for non-commercial use | Move to Pro before adding ads, affiliate links or payments |
| New site on a free subdomain ranks slowly | Target specific searches first; if a custom domain comes later, redirect every URL permanently |
| Recipe content takes longest | Launch with 60 good recipes instead of 150 weak ones |
