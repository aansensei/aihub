import { chromium } from "@playwright/test";
import { mkdir, readFile } from "node:fs/promises";

const base = "http://127.0.0.1:" + (process.env.AIHUB_TEST_PORT ?? "3000");
const catalog = JSON.parse(await readFile("data/catalog.json", "utf8"));
const pages = [
  ["today", "/"],
  ["radar", "/radar"],
  ["models", "/models"],
  ["papers", "/papers"],
  ["tech", "/tech"],
  ["trends", "/trends"],
  ["search", "/search"],
  ["sources", "/sources"],
  ["saved", "/saved"],
  ["digest", "/digest"],
  ["item", "/item/?id=" + encodeURIComponent(catalog.items[0].id)],
  ["not-found", "/unknown-star"],
];

const views = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 393, height: 852 },
];

const out = process.env.AIHUB_SCREENSHOTS_DIR ?? "docs/screenshots";
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function shot(page, file) {
  await page.screenshot({ path: `${out}/${file}`, fullPage: false });
}

for (const view of views) {
  const context = await browser.newContext({ viewport: { width: view.width, height: view.height } });
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "day";
    });
    await page.waitForTimeout(180);
    await shot(page, `${name}-${view.name}-day.png`);
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "night";
    });
    await page.waitForTimeout(180);
    await shot(page, `${name}-${view.name}-night.png`);
    if (name === "today") {
      await page.locator(".constellation").scrollIntoViewIfNeeded();
      await page.evaluate(() => window.scrollBy(0, -120));
      await shot(page, `today-${view.name}-constellation.png`);
    }
  }
  await context.close();
}

for (const width of [360, 393, 430, 1280, 1440, 1920]) {
  const context = await browser.newContext({ viewport: { width, height: 900 } });
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) console.log("overflow", name, width);
    const clipped = await page.locator(".mobile-nav .btn:visible").evaluateAll((links) => links.filter((link) => link.scrollWidth > link.clientWidth + 1).map((link) => link.textContent?.trim()));
    if (clipped.length) console.log("navigation clipping", name, width, clipped);
  }
  await context.close();
}

for (const view of [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 393, height: 852 },
]) {
  const reduced = await browser.newContext({
    viewport: { width: view.width, height: view.height },
    reducedMotion: "reduce",
  });
  const page = await reduced.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await shot(page, `${name}-${view.name}-reduced.png`);
  }
  await reduced.close();
}

for (const height of [900, 1200]) {
  const context = await browser.newContext({ viewport: { width: 1440, height } });
  const page = await context.newPage();
  for (const [name, path] of [["search", "/search"], ["trends", "/trends"], ["saved", "/saved"]]) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "day";
    });
    await page.waitForTimeout(180);
    await shot(page, `${name}-desktop-h${height}-day.png`);
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "night";
    });
    await page.waitForTimeout(180);
    await shot(page, `${name}-desktop-h${height}-night.png`);
  }
  await context.close();
}

await browser.close();
console.log("screenshots written");
