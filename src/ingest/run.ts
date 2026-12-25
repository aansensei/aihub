import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import { BLOG_FEEDS, SKIPPED_SOURCES } from "./sources";
import { readFeed } from "./rss";
import { ARXIV_CATS, fetchArxivCategory, fetchArxivRssFallback, fetchHfDailyPapers } from "./papers";
import { fetchGithubReleases, fetchHfModels, fetchModelsDev, fetchOpenRouter } from "./models";
import { fetchGithubRising, fetchHackerNews } from "./tech";
import { fetchAshby, fetchGreenhouse } from "./jobs";
import { extractRadar } from "./radar";
import { llmConfigured, summarizeItems } from "./llm";
import { buildTrends } from "./trends";
import type { Catalog, HubItem, ModelRecord, SourceStatus } from "../lib/types";

const DATA = path.join(process.cwd(), "data");

async function readJson<T>(file: string, fallback: T): Promise<T> {
  try {
    return JSON.parse(await readFile(file, "utf8")) as T;
  } catch {
    return fallback;
  }
}

function dedupe(items: HubItem[]): HubItem[] {
  const seen = new Set<string>();
  const out: HubItem[] = [];
  for (const item of items) {
    const key = item.url.replace(/\/$/, "").toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

async function runSource(
  id: string,
  name: string,
  kind: string,
  url: string,
  fn: () => Promise<HubItem[]>,
): Promise<{ items: HubItem[]; status: SourceStatus }> {
  const lastRunAt = new Date().toISOString();
  try {
    const items = await fn();
    return {
      items,
      status: { id, name, kind, url, lastRunAt, ok: true, itemCount: items.length },
    };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    return {
      items: [],
      status: { id, name, kind, url, lastRunAt, ok: false, itemCount: 0, error: message },
    };
  }
}

export async function runIngest(): Promise<Catalog> {
  await mkdir(DATA, { recursive: true });
  const items: HubItem[] = [];
  const models: ModelRecord[] = [];
  const sources: SourceStatus[] = [];

  for (const cat of ARXIV_CATS) {
    const result = await runSource(`arxiv-${cat}`, `arXiv ${cat}`, "paper", `https://export.arxiv.org/api/query?search_query=cat:${cat}`, async () => {
      try {
        return await fetchArxivCategory(cat);
      } catch {
        return await fetchArxivRssFallback(cat);
      }
    });
    items.push(...result.items);
    sources.push(result.status);
  }

  const hfDaily = await runSource("hf-daily", "Hugging Face Daily Papers", "paper", "https://huggingface.co/api/daily_papers", fetchHfDailyPapers);
  items.push(...hfDaily.items);
  sources.push(hfDaily.status);

  for (const feed of BLOG_FEEDS) {
    const result = await runSource(feed.id, feed.name, "blog", feed.url, () => readFeed(feed));
    items.push(...result.items);
    sources.push(result.status);
  }

  const openrouter = await runSource("openrouter", "OpenRouter", "model", "https://openrouter.ai/api/v1/models", async () => {
    const pack = await fetchOpenRouter();
    models.push(...pack.models);
    return pack.items;
  });
  items.push(...openrouter.items);
  sources.push(openrouter.status);

  const hfModels = await runSource("hf-models", "Hugging Face Models", "model", "https://huggingface.co/api/models?sort=createdAt", async () => {
    const pack = await fetchHfModels();
    models.push(...pack.models);
    return pack.items;
  });
  items.push(...hfModels.items);
  sources.push(hfModels.status);

  const modelsDev = await runSource("models-dev", "models.dev", "model", "https://models.dev/api.json", async () => {
    const rows = await fetchModelsDev();
    models.push(...rows);
    return rows.map((row) => ({
      id: row.id,
      kind: "model" as const,
      sourceId: "models-dev",
      sourceName: "models.dev",
      title: row.name,
      url: row.url,
      publishedAt: row.releasedAt,
      company: row.vendor,
      topics: ["general"],
      excerpt: `${row.name} from ${row.vendor}`,
      body: `${row.name} ${row.vendor}`,
      lang: "en" as const,
    }));
  });
  items.push(...modelsDev.items);
  sources.push(modelsDev.status);

  for (const rel of [
    { repo: "deepseek-ai/DeepSeek-V3", id: "deepseek-gh", company: "DeepSeek" },
    { repo: "QwenLM/Qwen3", id: "qwen-gh", company: "Qwen" },
    { repo: "moonshotai/Kimi-K2", id: "moonshot-gh", company: "Moonshot" },
  ]) {
    const result = await runSource(rel.id, `${rel.company} GitHub`, "model", `https://github.com/${rel.repo}/releases`, () =>
      fetchGithubReleases(rel.repo, rel.id, rel.company),
    );
    items.push(...result.items);
    sources.push(result.status);
  }

  const hn = await runSource("hn", "Hacker News", "tech", "https://hn.algolia.com/api/v1/search_by_date?tags=story&query=LLM", fetchHackerNews);
  items.push(...hn.items);
  sources.push(hn.status);

  const gh = await runSource("github-search", "GitHub Search", "tech", "https://api.github.com/search/repositories", fetchGithubRising);
  items.push(...gh.items);
  sources.push(gh.status);

  const jobs = [
    { id: "ashby-openai", name: "OpenAI jobs", fn: () => fetchAshby("openai", "OpenAI"), url: "https://api.ashbyhq.com/posting-api/job-board/openai" },
    { id: "ashby-cohere", name: "Cohere jobs", fn: () => fetchAshby("cohere", "Cohere"), url: "https://api.ashbyhq.com/posting-api/job-board/cohere" },
    { id: "greenhouse-anthropic", name: "Anthropic jobs", fn: () => fetchGreenhouse("anthropic", "Anthropic"), url: "https://boards-api.greenhouse.io/v1/boards/anthropic/jobs" },
  ];
  for (const job of jobs) {
    const result = await runSource(job.id, job.name, "job", job.url, job.fn);
    items.push(...result.items);
    sources.push(result.status);
  }

  for (const skip of SKIPPED_SOURCES) {
    sources.push({
      id: skip.id,
      name: skip.name,
      kind: "skipped",
      url: skip.url,
      lastRunAt: new Date().toISOString(),
      ok: false,
      itemCount: 0,
      error: skip.reason,
    });
  }

  const unique = dedupe(items);
  const cache = await readJson<Record<string, HubItem["summaryAi"] & object>>(path.join(DATA, "summary-cache.json"), {});
  const cap = Number(process.env.LLM_DAILY_TOKEN_CAP || 200000);
  const summarized = await summarizeItems(unique, cache as never, { used: 0, cap });
  const radarPack = extractRadar(summarized.items);
  const now = Date.now();
  const paperCount14d = summarized.items.filter((item) => item.kind === "paper" && now - new Date(item.publishedAt).getTime() <= 14 * 86400000).length;
  const modelCount90d = models.filter((model) => now - new Date(model.releasedAt).getTime() <= 90 * 86400000).length;

  const catalog: Catalog = {
    meta: {
      generatedAt: new Date().toISOString(),
      llmUsed: llmConfigured(),
      tokensUsed: summarized.used,
      tokenCap: cap,
      paperCount14d,
      modelCount90d,
      radarCount: radarPack.radar.length,
      sourceOk: sources.filter((s) => s.ok).length,
      sourceFail: sources.filter((s) => !s.ok).length,
    },
    items: summarized.items,
    models,
    radar: radarPack.radar,
    clusters: radarPack.clusters,
    trends: buildTrends(summarized.items),
    sources,
  };

  await writeFile(path.join(DATA, "catalog.json"), JSON.stringify(catalog));
  await writeFile(path.join(DATA, "summary-cache.json"), JSON.stringify(summarized.cache));
  await writeFile(
    path.join(DATA, "status.json"),
    JSON.stringify({ generatedAt: catalog.meta.generatedAt, sources, meta: catalog.meta }, null, 2),
  );
  return catalog;
}
