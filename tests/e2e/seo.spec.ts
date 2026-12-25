import { expect, test } from "@playwright/test";

test.skip(({ isMobile }) => isMobile, "Markup is the same on every screen");

test("every sitemap page has complete, unique metadata and valid links", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  const paths = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  expect(paths.length).toBeGreaterThan(90);
  const titles = new Map<string, string>();
  const descriptions = new Map<string, string>();
  const links = new Set<string>();
  const problems: string[] = [];
  await Promise.all(
    Array.from({ length: 8 }, async (_, w) => {
      for (let i = w; i < paths.length; i += 8) {
        const path = paths[i];
        const res = await request.get(path);
        const html = await res.text();
        const pick = (re: RegExp) => html.match(re)?.[1] ?? "";
        const title = pick(/<title>([^<]*)<\/title>/);
        const description = pick(/<meta name="description" content="([^"]*)"/);
        const canonical = pick(/<link rel="canonical" href="([^"]*)"/);
        if (res.status() !== 200) problems.push(`${path}: ${res.status()}`);
        if (!title || title.length > 75) problems.push(`${path}: title "${title}"`);
        if (description.length < 60 || description.length > 220) problems.push(`${path}: description length ${description.length}`);
        if (titles.has(title)) problems.push(`${path}: same title as ${titles.get(title)}`);
        if (descriptions.has(description)) problems.push(`${path}: same description as ${descriptions.get(description)}`);
        if (new URL(canonical || "http://x/none").pathname !== path) problems.push(`${path}: canonical ${canonical}`);
        if (/name="robots" content="noindex/.test(html)) problems.push(`${path}: noindex in sitemap`);
        if ((html.match(/<h1[\s>]/g) ?? []).length !== 1) problems.push(`${path}: needs one h1`);
        if (!/property="og:image"/.test(html)) problems.push(`${path}: no share image`);
        for (const m of html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)) JSON.parse(m[1]);
        for (const m of html.matchAll(/<a [^>]*href="(\/[^"#?]*)/g)) links.add(m[1]);
        titles.set(title, path);
        descriptions.set(description, path);
      }
    }),
  );
  expect(problems).toEqual([]);
  for (const p of paths.filter((x) => x.startsWith("/recipes/"))) expect(links, `${p} is linked`).toContain(p);
  const extra = [...links].filter((l) => !paths.includes(l));
  const statuses = await Promise.all(extra.map(async (l) => [l, (await request.get(l)).status()]));
  expect(statuses.filter(([, s]) => s !== 200)).toEqual([]);
});

test("recipe structured data has what search engines need", async ({ request }) => {
  const html = await (await request.get("/recipes/palak-paneer")).text();
  const blocks = [...html.matchAll(/<script type="application\/ld\+json">(.*?)<\/script>/g)].map((m) => JSON.parse(m[1]));
  const recipe = blocks.find((b) => b["@type"] === "Recipe");
  for (const key of ["name", "image", "description", "prepTime", "cookTime", "totalTime", "recipeYield", "recipeIngredient", "recipeInstructions", "nutrition"]) expect(recipe[key], key).toBeTruthy();
  expect(recipe.aggregateRating).toBeUndefined();
  expect((await request.get(new URL(recipe.image[0]).pathname)).status()).toBe(200);
});

test("personal pages are noindex and unknown pages are real 404s", async ({ request }) => {
  for (const p of ["/find", "/planner", "/pantry", "/favorites", "/account"]) expect(await (await request.get(p)).text(), p).toContain('content="noindex');
  for (const p of ["/nope", "/recipes/nope", "/cook-with/nope", "/region/nope", "/guides/nope"]) expect((await request.get(p)).status(), p).toBe(404);
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Sitemap: https://bachatrasoi.vercel.app/sitemap.xml");
});
