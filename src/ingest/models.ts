import { fetchJson, fetchText } from "./http";
import { itemId } from "../lib/hash";
import { inferTopics } from "./topics";
import { clip, stripHtml } from "../lib/sanitize";
import type { HubItem, ModelRecord } from "../lib/types";
import Parser from "rss-parser";

type OpenRouterModel = {
  id: string;
  name?: string;
  created?: number;
  context_length?: number;
  pricing?: { prompt?: string; completion?: string };
  architecture?: { modality?: string };
};

type HfModel = {
  id?: string;
  modelId?: string;
  createdAt?: string;
  pipeline_tag?: string;
  tags?: string[];
  cardData?: { license?: string };
};

type ModelsDev = Record<string, { name?: string; models?: Record<string, { name?: string; release_date?: string; limit?: { context?: number }; cost?: { input?: number; output?: number } }> }>;

const parser = new Parser({ timeout: 25000 });

function daysAgo(iso: string, days: number): boolean {
  return Date.now() - new Date(iso).getTime() <= days * 24 * 3600 * 1000;
}

export async function fetchOpenRouter(): Promise<{ items: HubItem[]; models: ModelRecord[] }> {
  const payload = await fetchJson<{ data: OpenRouterModel[] }>("https://openrouter.ai/api/v1/models");
  const models: ModelRecord[] = [];
  const items: HubItem[] = [];
  for (const row of payload.data ?? []) {
    const releasedAt = row.created ? new Date(row.created * 1000).toISOString() : new Date().toISOString();
    if (!daysAgo(releasedAt, 90)) continue;
    const url = `https://openrouter.ai/${row.id}`;
    const vendor = row.id.split("/")[0] || "unknown";
    const rec: ModelRecord = {
      id: itemId("openrouter", row.id),
      name: row.name || row.id,
      vendor,
      releasedAt,
      kind: row.architecture?.modality || "text",
      contextTokens: row.context_length,
      priceIn: row.pricing?.prompt ? Number(row.pricing.prompt) * 1_000_000 : undefined,
      priceOut: row.pricing?.completion ? Number(row.pricing.completion) * 1_000_000 : undefined,
      openWeights: undefined,
      benchmarks: [],
      url,
      sourceId: "openrouter",
    };
    models.push(rec);
    items.push({
      id: rec.id,
      kind: "model",
      sourceId: "openrouter",
      sourceName: "OpenRouter",
      title: rec.name,
      url,
      publishedAt: releasedAt,
      company: vendor,
      topics: inferTopics(rec.name),
      excerpt: `${rec.name} from ${vendor}. Context ${rec.contextTokens ?? "unknown"}.`,
      body: `${rec.name} ${vendor} ${rec.kind}`,
      lang: "en",
    });
  }
  return { items, models };
}

export async function fetchHfModels(): Promise<{ items: HubItem[]; models: ModelRecord[] }> {
  const rows = await fetchJson<HfModel[]>("https://huggingface.co/api/models?sort=createdAt&direction=-1&limit=80");
  const models: ModelRecord[] = [];
  const items: HubItem[] = [];
  for (const row of rows) {
    const name = row.modelId || row.id;
    if (!name) continue;
    const releasedAt = row.createdAt ? new Date(row.createdAt).toISOString() : new Date().toISOString();
    if (!daysAgo(releasedAt, 90)) continue;
    const url = `https://huggingface.co/${name}`;
    const vendor = name.split("/")[0] || "huggingface";
    const rec: ModelRecord = {
      id: itemId("hf-models", name),
      name,
      vendor,
      releasedAt,
      kind: row.pipeline_tag || "model",
      license: row.cardData?.license,
      openWeights: true,
      benchmarks: [],
      url,
      sourceId: "hf-models",
    };
    models.push(rec);
    items.push({
      id: rec.id,
      kind: "model",
      sourceId: "hf-models",
      sourceName: "Hugging Face Models",
      title: name,
      url,
      publishedAt: releasedAt,
      company: vendor,
      topics: inferTopics(`${name} ${row.pipeline_tag ?? ""}`),
      excerpt: `${name} (${row.pipeline_tag || "model"})`,
      body: `${name} ${(row.tags ?? []).join(" ")}`,
      lang: "en",
    });
  }
  return { items, models };
}

export async function fetchModelsDev(): Promise<ModelRecord[]> {
  const data = await fetchJson<ModelsDev>("https://models.dev/api.json");
  const out: ModelRecord[] = [];
  for (const [vendor, pack] of Object.entries(data)) {
    for (const [id, model] of Object.entries(pack.models ?? {})) {
      if (!model.release_date) continue;
      const releasedAt = new Date(model.release_date).toISOString();
      if (!daysAgo(releasedAt, 90)) continue;
      out.push({
        id: itemId("models-dev", `${vendor}/${id}`),
        name: model.name || id,
        vendor: pack.name || vendor,
        releasedAt,
        kind: "api",
        contextTokens: model.limit?.context,
        priceIn: model.cost?.input,
        priceOut: model.cost?.output,
        benchmarks: [],
        url: `https://models.dev/${vendor}/${id}`,
        sourceId: "models-dev",
      });
    }
  }
  return out;
}

export async function fetchGithubReleases(repo: string, sourceId: string, company: string): Promise<HubItem[]> {
  const xml = await fetchText(`https://github.com/${repo}/releases.atom`);
  const feed = await parser.parseString(xml);
  return (feed.items ?? []).slice(0, 12).flatMap((entry) => {
    const url = entry.link;
    const title = entry.title?.trim();
    if (!url || !title) return [];
    const body = stripHtml(entry.contentSnippet || entry.content || title);
    return [{
      id: itemId(sourceId, url),
      kind: "model" as const,
      sourceId,
      sourceName: `${company} releases`,
      title: `${company}: ${title}`,
      url,
      publishedAt: new Date(entry.isoDate || entry.pubDate || Date.now()).toISOString(),
      company,
      topics: inferTopics(`${title} ${body}`),
      excerpt: clip(body, 420),
      body: clip(body, 2000),
      lang: "en" as const,
    }];
  });
}
