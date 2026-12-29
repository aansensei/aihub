import { expect, test } from "@playwright/test";

const pages = ["/", "/radar", "/models", "/papers", "/tech", "/trends", "/search", "/sources", "/saved", "/digest"];

for (const timezoneId of ["UTC", "America/New_York", "Asia/Ho_Chi_Minh"]) {
  test(`main screens stay quiet in ${timezoneId}`, async ({ browser }) => {
    const context = await browser.newContext({ timezoneId });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });
    for (const path of pages) {
      await page.goto(path);
      await expect(page.locator("main")).toBeVisible();
    }
    expect(errors, errors.join("\n")).toEqual([]);
    await context.close();
  });
}

test("main screens render without console errors", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  for (const path of pages) {
    await page.goto(path);
    await expect(page.locator("main")).toBeVisible();
  }
  await page.goto("/");
  await expect(page.locator("link[rel='icon'][href='/favicon.svg']")).toHaveCount(1);
  await expect(page.locator(".brand-mark")).toBeVisible();
  await expect(page.locator("main .lead h1")).toBeVisible();
  await expect(page.getByText("Chưa có tóm tắt AI")).toHaveCount(0);
  await page.keyboard.press("Control+K");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});

test("saved stays lightweight and search opens a real item", async ({ page }) => {
  const fetched: string[] = [];
  page.on("request", (request) => { if (request.url().includes("/catalog.json")) fetched.push(request.url()); });
  const response = await page.goto("/saved");
  expect((await response!.body()).length).toBeLessThan(100_000);
  await expect(page.locator(".empty-state")).toBeVisible();
  expect(fetched).toHaveLength(0);
  await page.goto("/search");
  await page.locator("form button[type=submit]").click();
  await expect(page.locator("main article").first()).toBeVisible();
  await page.locator("main article h3 a").first().click();
  await expect(page.locator("main article h1")).toBeVisible();
  await page.locator("main article button.save").click();
  await page.goto("/saved");
  await expect(page.locator("main article").first()).toBeVisible();
});

test("model actions and comparison fit the viewport", async ({ page }) => {
  await page.goto("/models");
  const cards = page.locator(".model-card");
  await expect(cards.first()).toBeVisible();
  const widths = await cards.evaluateAll((elements) => elements.map((element) => {
    const action = element.querySelector(".model-actions")!;
    return { card: element.clientWidth, actions: action.scrollWidth, available: action.clientWidth };
  }));
  expect(widths.every(({ actions, available }) => actions <= available + 1)).toBeTruthy();
  await cards.nth(0).getByRole("button").click();
  await cards.nth(1).getByRole("button").click();
  await expect(page.locator("#comparison table")).toBeVisible();
  await page.goto("/radar");
  await expect(page.locator(".radar-feature h2")).toBeVisible();
  await expect(page.locator(".radar-feature a[href^='http']")).toBeVisible();
});

test("home does not repeat a title and stays within the viewport", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  const titles = await page.locator("main .hed").allTextContents();
  expect(new Set(titles).size).toBe(titles.length);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
  expect(overflow).toBeFalsy();
});
