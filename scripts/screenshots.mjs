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
  ["item", "/item/?id=" + encodeURIComponent(catalog.items.find((item) => item.kind === "blog")?.id || catalog.items[0].id)],
  ["not-found", "/unknown-star"],
];

const views = [
  { name: "1366", width: 1366, height: 860 },
  { name: "768", width: 768, height: 1024 },
  { name: "390", width: 390, height: 844 },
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
  }
  await context.close();
}

for (const width of [360, 390, 768, 1366]) {
  const context = await browser.newContext({ viewport: { width, height: 860 } });
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(base + path, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) console.log("overflow", name, width);
  }
  await context.close();
}

await browser.close();
console.log("screenshots written");
