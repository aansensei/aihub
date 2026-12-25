import { readFileSync, writeFileSync } from "node:fs";

const catalog = JSON.parse(readFileSync("data/catalog.json", "utf8"));
const UA = "AIHubObservatory/1.0 (+https://github.com/aansensei/aihub)";

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function norm(text) {
  return text.replace(/\s+/g, " ").trim().toLowerCase();
}

async function get(url) {
  const res = await fetch(url, { headers: { "User-Agent": UA, Accept: "text/html,application/json,*/*" } });
  return { ok: res.ok, status: res.status, text: await res.text() };
}

function pick(list, n) {
  if (list.length <= n) return list;
  const step = Math.max(1, Math.floor(list.length / n));
  const out = [];
  for (let i = 0; i < list.length && out.length < n; i += step) out.push(list[i]);
  return out;
}

const papers = pick(catalog.items.filter((item) => item.kind === "paper"), 20);
const paperRows = [];
for (const paper of papers) {
  // arXiv asks for one request every 3 seconds.
  await sleep(3000);
  const page = await get(paper.url);
  const titleHit = page.ok && norm(page.text).includes(norm(paper.title).slice(0, 48));
  const excerptHit = page.ok && paper.excerpt.length >= 24 && norm(page.text).includes(norm(paper.excerpt).slice(0, 40));
  paperRows.push({
    title: paper.title,
    url: paper.url,
    status: page.status,
    titleMatch: titleHit,
    excerptMatch: excerptHit,
  });
  console.log(titleHit && excerptHit ? "OK" : "MISS", paper.title.slice(0, 72));
}

const openrouter = await get("https://openrouter.ai/api/v1/models");
const orData = openrouter.ok ? JSON.parse(openrouter.text).data ?? [] : [];
const orById = new Map(orData.map((row) => [row.id, row]));
const modelsDev = await get("https://models.dev/api.json");
const md = modelsDev.ok ? JSON.parse(modelsDev.text) : {};

const orModels = pick(catalog.models.filter((model) => model.sourceId === "openrouter"), 12);
const mdModels = pick(catalog.models.filter((model) => model.sourceId === "models-dev"), 8);
const modelRows = [];

for (const model of orModels) {
  const id = model.url.replace("https://openrouter.ai/", "");
  const row = orById.get(id);
  const priceIn = row?.pricing?.prompt ? Number(row.pricing.prompt) * 1_000_000 : undefined;
  const priceOut = row?.pricing?.completion ? Number(row.pricing.completion) * 1_000_000 : undefined;
  const match = Boolean(
    row &&
      (row.name || row.id) === model.name &&
      row.context_length === model.contextTokens &&
      (priceIn ?? null) === (model.priceIn ?? null) &&
      (priceOut ?? null) === (model.priceOut ?? null),
  );
  modelRows.push({
    name: model.name,
    source: "openrouter",
    match,
    catalog: { context: model.contextTokens, priceIn: model.priceIn, priceOut: model.priceOut },
    live: row
      ? { name: row.name || row.id, context: row.context_length, priceIn, priceOut }
      : null,
  });
  console.log(match ? "OK" : "MISS", "openrouter", model.name);
}

for (const model of mdModels) {
  const pack = Object.values(md).find((entry) => entry?.name === model.vendor || entry === md[model.vendor]);
  const found = pack?.models
    ? Object.values(pack.models).find((row) => row.name === model.name)
    : undefined;
  const match = Boolean(
    found &&
      (found.limit?.context ?? null) === (model.contextTokens ?? null) &&
      (found.cost?.input ?? null) === (model.priceIn ?? null) &&
      (found.cost?.output ?? null) === (model.priceOut ?? null),
  );
  modelRows.push({
    name: model.name,
    source: "models-dev",
    match,
    catalog: { context: model.contextTokens, priceIn: model.priceIn, priceOut: model.priceOut },
    live: found
      ? { context: found.limit?.context, priceIn: found.cost?.input, priceOut: found.cost?.output }
      : null,
  });
  console.log(match ? "OK" : "MISS", "models-dev", model.name);
}

const paperOk = paperRows.filter((row) => row.titleMatch && row.excerptMatch).length;
const modelOk = modelRows.filter((row) => row.match).length;
const report = {
  checkedAt: new Date().toISOString(),
  papers: { ok: paperOk, total: paperRows.length, rows: paperRows },
  models: { ok: modelOk, total: modelRows.length, rows: modelRows },
};
writeFileSync("docs/sample-checks.json", JSON.stringify(report, null, 2));
console.log(`papers ${paperOk}/${paperRows.length} models ${modelOk}/${modelRows.length}`);
