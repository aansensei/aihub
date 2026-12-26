import type { HubItem } from "./types";

export const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

let request: Promise<HubItem[]> | undefined;

export function readBrowserCatalog(): Promise<HubItem[]> {
  if (!request) {
    request = fetch(basePath + "/catalog.json")
      .then((response) => {
        if (!response.ok) throw new Error("Catalog unavailable");
        return response.json() as Promise<{ items: HubItem[] }>;
      })
      .then(({ items }) => items)
      .catch((error) => {
        request = undefined;
        throw error;
      });
  }
  return request;
}

export function itemHref(id: string) {
  return "/item/?id=" + encodeURIComponent(id);
}

type Filters = { kind?: string; company?: string; topic?: string; from?: string; source?: string };

function normalize(value: string) {
  return value.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();
}

export function filterCatalog(items: HubItem[], query: string, filters: Filters = {}, limit = 80) {
  const terms = normalize(query).split(/[^\p{L}\p{N}]+/u).filter(Boolean);
  return items.filter((item) => {
    if (filters.kind && item.kind !== filters.kind) return false;
    if (filters.company && !normalize(item.company ?? "").includes(normalize(filters.company))) return false;
    if (filters.topic && !item.topics.some((topic) => normalize(topic).includes(normalize(filters.topic!)))) return false;
    if (filters.source && !normalize(item.sourceName + " " + item.sourceId).includes(normalize(filters.source))) return false;
    if (filters.from && item.publishedAt < filters.from) return false;
    const text = normalize([item.title, item.excerpt, item.body, item.company, ...item.topics].join(" "));
    return terms.every((term) => text.includes(term));
  }).sort((a, b) => b.publishedAt.localeCompare(a.publishedAt)).slice(0, limit);
}
