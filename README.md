# BachatRasoi

*Aaj kya banaye?* Find Indian recipes from the ingredients already in your kitchen, plan the week and waste less food.

## Run it

```bash
npm install
npm run dev          # http://localhost:3000
```

No setup is needed. Without the settings below, visitors' data stays in their own browser.

| Command | What it does |
|---|---|
| `npm run build` | Checks all recipe data, then builds for production |
| `npm test` | Unit and API tests (uses an in-memory Postgres) |
| `npm run test:e2e` | Browser, accessibility and SEO tests. Run `npm run build` first |
| `npm run typecheck`, `npm run lint` | Static checks |

## Turn on Google sign-in and sync

1. Create a free Postgres database at neon.tech and copy its connection string.
2. In Google Cloud console, create an OAuth client (Web) with the redirect URI `https://YOUR-DOMAIN/api/auth/callback/google`.
3. Copy `.env.example` to `.env.local` and fill it in. Add the same values in Vercel under Settings > Environment Variables.
4. Create the tables: `DATABASE_URL=... npm run db:migrate`

## Deploy to Vercel

1. Push this repository to GitHub and import it at vercel.com/new.
2. Name the project `bachatrasoi`, which gives `bachatrasoi.vercel.app` if the name is still free. If you get another address, links and the sitemap pick it up by themselves on Vercel. Set `NEXT_PUBLIC_SITE_URL` only for a custom domain, and `BETTER_AUTH_URL` to the same address if you use sign-in.
3. Add the site in Google Search Console, put the verification code in `GOOGLE_SITE_VERIFICATION`, redeploy and submit `/sitemap.xml`.

Vercel's free plan is for non-commercial use. Move to a paid plan before adding ads or affiliate links.

## Add a recipe

1. Add an entry in `src/data/recipes/`. Ingredients are written as `potato 3 pcs boiled; *lemon 1 pcs`, where `*` means optional. Names come from `src/data/ingredients.ts`.
2. Put a 1200x900 photo in `public/recipes/` and its credit in `src/data/images.json`. Only use photos you own or that have an open licence.
3. Run `npm run data`. It reports anything missing or inconsistent, such as egg in a recipe marked veg.

Pages, search, the sitemap and structured data update themselves.

## Where things are

| Path | Contents |
|---|---|
| `src/data` | Recipes, ingredients, guides and collections |
| `src/lib/match.ts`, `planner.ts` | Recipe ranking, week filling, shopping list |
| `src/lib/store.ts`, `sync.ts` | Browser storage and syncing |
| `src/server` | Database, sign-in and the kitchen API |
| `src/app` | Pages, sitemap and metadata |
