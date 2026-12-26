import { chromium } from "@playwright/test";
import { createServer } from "node:http";
import { readFile, stat } from "node:fs/promises";
import { extname, resolve, sep } from "node:path";

const root = resolve("out");
const prefix = "/aihub/";
const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".woff2": "font/woff2", ".png": "image/png", ".svg": "image/svg+xml", ".ico": "image/x-icon", ".webmanifest": "application/manifest+json", ".txt": "text/plain" };
const server = createServer(async (req, res) => {
  try {
    const path = decodeURIComponent(new URL(req.url, "http://localhost").pathname);
    if (!path.startsWith(prefix)) throw new Error("Outside project path");
    let file = resolve(root, path.slice(prefix.length));
    if (file !== root && !file.startsWith(root + sep)) throw new Error("Outside export");
    if ((await stat(file)).isDirectory()) file = resolve(file, "index.html");
    const data = await readFile(file);
    res.writeHead(200, { "Content-Type": types[extname(file)] ?? "application/octet-stream" });
    res.end(data);
  } catch {
    res.writeHead(404, { "Content-Type": "text/html" });
    res.end(await readFile(resolve(root, "404.html")));
  }
});

await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
const base = `http://127.0.0.1:${server.address().port}${prefix}`;
const browser = await chromium.launch({ headless: true });
try {
  for (const viewport of [{ width: 1440, height: 900 }, { width: 393, height: 852 }]) {
    const context = await browser.newContext({ viewport });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    page.on("response", (response) => { if (response.status() >= 400) errors.push(`${response.status()} ${response.url()}`); });
    for (const route of ["", "radar/", "models/", "papers/", "tech/", "trends/", "search/", "sources/", "saved/", "digest/"]) {
      const response = await page.goto(base + route, { waitUntil: "networkidle" });
      if (!response?.ok()) throw new Error(`Page failed: ${route}`);
      await page.locator("main").waitFor();
      if (await page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1)) throw new Error(`Overflow: ${route}`);
    }
    await page.goto(base + "search/");
    await page.locator("form button[type=submit]").click();
    await page.locator("main article h3 a").first().click();
    await page.locator("main article h1").waitFor();
    if (!page.url().startsWith(base + "item/")) throw new Error("Item link lacks project path");
    await page.locator("main article button").first().click();
    await page.goto(base + "saved/");
    await page.locator("main article").first().waitFor();
    await page.goto(base + "item/?id=missing-item");
    await page.locator("main .empty-state h1").waitFor();
    if (errors.length) throw new Error(errors.join("\n"));
    console.log(`Pages smoke passed at ${viewport.width}px`);
    if (process.env.AIHUB_REFRESH_ERRORS === "1") {
      const name = viewport.width === 393 ? "mobile" : "desktop";
      const missing = await page.goto(base + "missing-page/", { waitUntil: "networkidle" });
      if (missing?.status() !== 404) throw new Error("Expected missing-page response");
      await page.locator("main .empty-state h1").waitFor();
      for (const sky of ["day", "night"]) {
        await page.evaluate((value) => { document.documentElement.dataset.sky = value; }, sky);
        await page.waitForTimeout(180);
        await page.screenshot({ path: `docs/screenshots/not-found-${name}-${sky}.png` });
      }
      await page.emulateMedia({ reducedMotion: "reduce" });
      await page.evaluate(() => { document.documentElement.dataset.sky = "day"; });
      await page.screenshot({ path: `docs/screenshots/not-found-${name}-reduced.png` });
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.close();
}
