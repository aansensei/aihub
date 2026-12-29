// Headless capture for Step 1 mockups. Does not start the Next app.
import { chromium } from "playwright";
import { mkdir } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = dirname(fileURLToPath(import.meta.url));
const shots = join(root, "shots");
await mkdir(shots, { recursive: true });

const pages = [
  ["a-home", "a-home.html"],
  ["a-detail", "a-detail.html"],
  ["b-home", "b-home.html"],
  ["b-detail", "b-detail.html"],
];
const views = [
  ["1366", { width: 1366, height: 860 }],
  ["390", { width: 390, height: 844 }],
];
const skies = ["day", "night"];

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext({ deviceScaleFactor: 1 });
const page = await context.newPage();

for (const [name, file] of pages) {
  for (const sky of skies) {
    for (const [label, viewport] of views) {
      await page.setViewportSize(viewport);
      const url = pathToFileURL(join(root, file)).href + "?sky=" + sky;
      await page.goto(url, { waitUntil: "networkidle" });
      await page.evaluate(() => document.fonts.ready);
      const out = join(shots, `${name}-${label}-${sky}.png`);
      await page.screenshot({ path: out, fullPage: false });
      console.log(out);
    }
  }
}

await browser.close();
