import { expect, test, type Page } from "@playwright/test";

const empty = { pantry: {}, favorites: {}, plan: {}, bought: {}, cooked: {}, noStaples: {}, settings: {} };
const item = { useBy: null, soon: false };
/** Puts data in the browser once, before the first page loads. */
const seed = (page: Page, kitchen: object) =>
  page.addInitScript((k) => localStorage.getItem("bachatrasoi:kitchen") ?? localStorage.setItem("bachatrasoi:kitchen", JSON.stringify(k)), { ...empty, ...kitchen });
const stored = (page: Page) => page.evaluate(() => JSON.parse(localStorage.getItem("bachatrasoi:kitchen")!));

test("odd shared links do no harm", async ({ page }) => {
  await page.goto("/find?i=constructor,__proto__,junk");
  await expect(page.getByRole("heading", { name: "Your kitchen is empty" })).toBeVisible();
  await expect(page.getByText("Someone shared")).toHaveCount(0);
  await page.goto("/find?i=potato,potato&diet=junk&time=-4&region=mars");
  await expect(page.getByText(/recipes for 1 ingredient$/)).toBeVisible();
});

test("pages fit the smallest phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await seed(page, { pantry: { "coriander-leaves": item, "leftover-roti": { ...item, soon: true }, "green-chilli": item } });
  for (const path of ["/", "/find", "/pantry", "/planner", "/account", "/recipes/palak-paneer"]) {
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), path).toBeLessThanOrEqual(0);
  }
});

test("one damaged entry does not wipe the kitchen", async ({ page }) => {
  await seed(page, { pantry: { potato: item, rice: { useBy: "12026-01-01", soon: false } }, favorites: { poha: 1 } });
  await page.goto("/pantry");
  await expect(page.getByRole("button", { name: "Remove Potato" })).toBeVisible();
  await page.goto("/favorites");
  await expect(page.getByRole("link", { name: "Kanda Poha" })).toBeVisible();
});

test("a use-by date can be typed without the list jumping", async ({ page, isMobile }) => {
  test.skip(isMobile, "Phones use a date picker");
  await seed(page, { pantry: { potato: item, rice: item, atta: item } });
  await page.goto("/pantry");
  const date = page.getByLabel("Use Rice by");
  await date.click({ position: { x: 20, y: 20 } });
  const year = new Date().getFullYear() + 1;
  await page.keyboard.type(`0101${year}`);
  await expect(date).toBeFocused();
  await expect(date).toHaveValue(`${year}-01-01`);
  await expect.poll(async () => (await stored(page)).pantry.rice.useBy).toBe(`${year}-01-01`);
});

test("a timer keeps running while you read the next step", async ({ page }) => {
  await page.clock.install();
  await page.goto("/recipes/palak-paneer");
  await page.getByRole("button", { name: "Start cooking" }).click();
  const start = page.getByRole("button", { name: /^Start \d+ min timer/ });
  const next = page.getByRole("button", { name: "Next" });
  while (!(await start.isVisible())) await next.click();
  const at = await page.getByText(/^Step \d of \d$/).textContent();
  await start.click();
  const nth = at!.match(/\d/)![0];
  const other = (await next.isVisible()) ? next : page.getByRole("button", { name: "Back" });
  await other.click();
  const timer = page.getByRole("timer").filter({ hasText: `Step ${nth}` });
  await expect(timer).toBeVisible();
  await page.clock.fastForward(60 * 60 * 1000);
  await expect(page.getByRole("button", { name: "Time is up. Reset" })).toBeVisible();
});

test("a basic that ran out is asked for, bought and ticked back on", async ({ page }) => {
  await page.goto("/pantry");
  await page.getByRole("checkbox", { name: "Salt" }).uncheck();
  await page.getByRole("button", { name: "Potato", exact: true }).click();
  await page.goto("/recipes/jeera-aloo");
  await expect(page.getByText("You need 1 more: salt.")).toBeVisible();
  await page.getByRole("button", { name: "Add to plan" }).click();
  await page.getByRole("button", { name: /^Add to (lunch|dinner)$/ }).click();
  await page.goto("/planner");
  await page.getByRole("checkbox", { name: /^Salt/ }).check();
  await page.getByRole("button", { name: "Move bought items to kitchen" }).click();
  await expect(page.getByRole("checkbox", { name: /^Salt/ })).toHaveCount(0);
  const kitchen = await stored(page);
  expect(kitchen.noStaples).toEqual({});
  expect(kitchen.bought).toEqual({});
});

test("the planner is honest when a diet has no dish for a meal", async ({ page }) => {
  await seed(page, { settings: { diet: "nonveg" } });
  await page.goto("/planner");
  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("button", { name: "Fill empty meals" }).click();
  await expect(page.getByText("We have no non-veg breakfast recipes yet")).toBeVisible();
  await page.getByRole("button", { name: /^Suggest another dish/ }).first().click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(14);
});

test("syncs with an account, retries after a failure and clears on sign-out", async ({ page }) => {
  const server = { version: 3, data: { ...empty, pantry: { rice: item } } as Record<string, object>, down: false, signedIn: true };
  await page.route("**/api/kitchen", async (route) => {
    if (server.down) return route.fulfill({ status: 500, json: {} });
    if (!server.signedIn) return route.fulfill({ json: { enabled: true, user: null } });
    if (route.request().method() === "GET") return route.fulfill({ json: { enabled: true, user: { id: "u1", name: "Asha Rao", email: "asha@example.com" }, version: server.version, data: server.data } });
    const body = route.request().postDataJSON();
    if (body.version !== server.version) return route.fulfill({ status: 409, json: {} });
    server.version++;
    server.data = body.data;
    return route.fulfill({ json: { version: server.version } });
  });
  await page.route("**/api/auth/sign-out", (route) => {
    server.signedIn = false;
    return route.fulfill({ json: { success: true } });
  });
  await seed(page, { pantry: { potato: item } });
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "Namaste, Asha" })).toBeVisible();
  await expect(page.getByText("Everything is saved")).toBeVisible();
  expect(Object.keys(server.data.pantry).sort()).toEqual(["potato", "rice"]);

  server.down = true;
  await page.getByRole("link", { name: "Kitchen", exact: true }).filter({ visible: true }).first().click();
  await page.getByRole("button", { name: "Remove Potato" }).click();
  await page.getByRole("link", { name: "Account and sync" }).first().click();
  await expect(page.getByText("Not saved yet")).toBeVisible();
  server.down = false;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByText("Everything is saved")).toBeVisible();
  expect(Object.keys(server.data.pantry)).toEqual(["rice"]);

  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page.getByRole("heading", { name: "Keep your kitchen on every device" })).toBeVisible();
  expect((await stored(page)).pantry).toEqual({});
  expect(Object.keys(server.data.pantry)).toEqual(["rice"]);
});
