import { chromium } from "@playwright/test";
import { mkdir } from "node:fs/promises";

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
];

const views = [
  { name: "desktop", width: 1440, height: 900 },
  { name: "mobile", width: 393, height: 852 },
];

const out = "docs/screenshots";
await mkdir(out, { recursive: true });

const browser = await chromium.launch({ headless: true });

async function shot(page, file) {
  await page.screenshot({ path: `${out}/${file}`, fullPage: false });
}

for (const view of views) {
  const context = await browser.newContext({ viewport: { width: view.width, height: view.height } });
  const page = await context.newPage();
  for (const [name, path] of pages) {
    await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "networkidle" });
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "day";
    });
    await shot(page, `${name}-${view.name}-day.png`);
    await page.evaluate(() => {
      document.documentElement.dataset.sky = "night";
    });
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
    await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "networkidle" });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
    if (overflow) console.log("overflow", name, width);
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
    await page.goto(`http://127.0.0.1:3000${path}`, { waitUntil: "networkidle" });
    await shot(page, `${name}-${view.name}-reduced.png`);
  }
  await reduced.close();
}

await browser.close();
console.log("screenshots written");
