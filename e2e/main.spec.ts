import { expect, test } from "@playwright/test";

const pages = ["/", "/radar", "/models", "/papers", "/tech", "/trends", "/search", "/sources", "/saved", "/digest"];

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
  await page.keyboard.press("Control+K");
  await expect(page.getByRole("dialog")).toBeVisible();
  expect(errors, errors.join("\n")).toEqual([]);
});
