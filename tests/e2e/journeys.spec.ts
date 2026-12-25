import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

async function add(page: Page, text: string) {
  await page.getByRole("combobox", { name: "Add an ingredient" }).fill(text);
  await page.keyboard.press("Enter");
}

test("finds recipes from typed and tapped ingredients", async ({ page }) => {
  await page.goto("/");
  await add(page, "aloo");
  await add(page, "pyaaz, besan");
  const list = page.getByRole("list", { name: "Your ingredients" }).first();
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await page.getByRole("button", { name: "Tomato", exact: true }).click();
  await expect(list.getByRole("listitem")).toHaveCount(4);
  await page.getByRole("link", { name: /^See \d+ recipes/ }).click();
  await expect(page.getByRole("heading", { name: "Cook now" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Jeera Aloo" })).toBeVisible();
  await page.reload();
  await expect(page.getByRole("heading", { name: "Cook now" })).toBeVisible();
});

test("diet and meal filters work and reset", async ({ page }) => {
  await page.goto("/find");
  await page.getByRole("button", { name: "Non-veg", exact: true }).click();
  await expect(page.getByRole("article").first()).toBeVisible();
  await expect(page.getByRole("article").getByLabel("Vegetarian", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Veg", exact: true }).click();
  await page.getByRole("button", { name: "Meal, time, region" }).click();
  await page.getByRole("combobox", { name: "Meal", exact: true }).selectOption("breakfast");
  await expect(page).toHaveURL(/meal=breakfast/);
  await expect(page.getByRole("article").getByLabel("Non-vegetarian")).toHaveCount(0);
  await page.getByRole("button", { name: "Reset filters" }).click();
  await expect(page).not.toHaveURL(/meal=/);
});

test("a shared link does not change the visitor's kitchen until they accept", async ({ page }) => {
  await page.goto("/find?i=potato,onion,not-real");
  await expect(page.getByText("Someone shared these ingredients")).toBeVisible();
  expect(await page.evaluate(() => localStorage.getItem("bachatrasoi:kitchen"))).toBeNull();
  await page.getByRole("button", { name: "Add to my kitchen" }).click();
  await expect(page.getByRole("list", { name: "Your ingredients" }).getByRole("listitem")).toHaveCount(2);
});

test("plans a week, writes a shopping list and keeps it after refresh", async ({ page }) => {
  await page.goto("/planner");
  await page.getByRole("button", { name: "Next week" }).click();
  await page.getByRole("button", { name: "Fill empty meals" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(21);
  await page.locator("#shopping label").first().click();
  await expect(page.locator("#shopping").getByRole("checkbox").first()).toBeChecked();
  await expect(page.getByRole("button", { name: "Move bought items to kitchen" })).toBeVisible();
  await page.reload();
  await page.getByRole("button", { name: "Next week" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(21);
  await page.getByRole("button", { name: /^Change / }).first().click();
  await page.getByLabel("Search all dishes").fill("rajma");
  await page.getByRole("button", { name: /Rajma Chawal/ }).last().click();
  await expect(page.getByRole("link", { name: "Rajma Chawal" }).first()).toBeVisible();
  await page.getByRole("button", { name: "Clear week" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(0);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(page.getByRole("button", { name: /^Remove / })).toHaveCount(21);
});

test("cooks a recipe, saves food and updates the kitchen", async ({ page }) => {
  await page.goto("/pantry");
  await add(page, "palak");
  await add(page, "paneer");
  await page.getByRole("button", { name: "Use Spinach soon" }).click();
  await expect(page.getByRole("heading", { name: "Cook these first" })).toBeVisible();
  await page.goto("/recipes/palak-paneer");
  await page.getByRole("button", { name: "More servings" }).click();
  await expect(page.getByText("Serves 4")).toBeVisible();
  await page.getByRole("button", { name: "Fewer servings" }).click();
  await page.getByRole("button", { name: "Start cooking" }).click();
  await expect(page.getByText("Step 1 of 5")).toBeVisible();
  for (let i = 0; i < 4; i++) await page.getByRole("button", { name: "Next" }).click();
  await page.getByRole("button", { name: "Finish" }).click();
  await expect(page.getByRole("dialog", { name: "I cooked this" }).getByText("400 g")).toBeVisible();
  await page.getByRole("button", { name: "Save", exact: true }).last().click();
  await page.goto("/pantry");
  await expect(page.getByText("400g")).toBeVisible();
  await expect(page.getByRole("button", { name: "Remove Spinach" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Remove Paneer" })).toBeVisible();
});

test("saves favorites and adds a dish to the plan", async ({ page }) => {
  await page.goto("/recipes/poha");
  await page.getByRole("button", { name: "Save Kanda Poha" }).first().click();
  await page.getByRole("button", { name: "Add to plan" }).click();
  await page.getByRole("button", { name: "Add to breakfast" }).click();
  await page.goto("/favorites");
  await expect(page.getByRole("link", { name: "Kanda Poha" })).toBeVisible();
  await page.goto("/planner");
  await expect(page.getByRole("link", { name: "Kanda Poha" })).toBeVisible();
});

test("account page explains browser-only mode and can delete data", async ({ page }) => {
  await page.goto("/pantry");
  await add(page, "aloo");
  await page.goto("/account");
  await expect(page.getByRole("heading", { name: "Saved on this device" })).toBeVisible();
  await page.getByRole("button", { name: "Delete everything" }).click();
  await page.getByRole("button", { name: "Delete", exact: true }).click();
  await expect(page.getByText("Everything is deleted")).toBeVisible();
});

for (const path of ["/", "/find?i=potato,onion", "/recipes/dal-tadka", "/breakfast", "/planner", "/pantry", "/account", "/guides/store-vegetables"]) {
  test(`${path} is accessible, fits the screen and logs no errors`, async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(path);
    await page.waitForLoadState("networkidle");
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    expect(errors).toEqual([]);
  });
}
