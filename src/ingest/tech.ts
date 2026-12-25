import { fetchJson } from "./http";
import { itemId } from "../lib/hash";
import { inferTopics } from "./topics";
import { clip, stripHtml } from "../lib/sanitize";
import type { HubItem } from "../lib/types";

type HnHit = { objectID: string; title?: string; url?: string; created_at?: string; story_text?: string; points?: number };
type GhRepo = { full_name: string; html_url: string; description?: string; created_at: string; stargazers_count: number; language?: string };

export async function fetchHackerNews(): Promise<HubItem[]> {
  const data = await fetchJson<{ hits: HnHit[] }>("https://hn.algolia.com/api/v1/search_by_date?tags=story&query=LLM&hitsPerPage=40");
  return (data.hits ?? []).flatMap((hit) => {
    if (!hit.title) return [];
    const url = hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`;
    const body = stripHtml(hit.story_text || hit.title);
    // Date search still returns loosely related stories, so keep AI titles only.
    if (!/\b(ai|llm|gpt|model|neural|openai|anthropic|hugging|transformer|machine learning)\b/i.test(`${hit.title} ${body}`)) {
      return [];
    }
    return [{
      id: itemId("hn", url),
      kind: "tech" as const,
      sourceId: "hn",
      sourceName: "Hacker News",
      title: hit.title,
      url,
      publishedAt: hit.created_at || new Date().toISOString(),
      topics: inferTopics(`${hit.title} ${body}`),
      excerpt: clip(`${body} (${hit.points ?? 0} points)`, 420),
      body: clip(body, 2000),
      lang: "en" as const,
    }];
  });
}

export async function fetchGithubRising(): Promise<HubItem[]> {
  const since = new Date(Date.now() - 21 * 24 * 3600 * 1000).toISOString().slice(0, 10);
  const q = encodeURIComponent(`created:>${since} stars:>40 (llm OR "machine learning" OR transformer OR topic:llm OR topic:machine-learning)`);
  const data = await fetchJson<{ items: GhRepo[] }>(`https://api.github.com/search/repositories?q=${q}&sort=stars&order=desc&per_page=30`);
  return (data.items ?? []).map((repo) => ({
    id: itemId("github-search", repo.html_url),
    kind: "tech" as const,
    sourceId: "github-search",
    sourceName: "GitHub Search",
    title: repo.full_name,
    url: repo.html_url,
    publishedAt: repo.created_at,
    topics: inferTopics(`${repo.full_name} ${repo.description ?? ""} ${repo.language ?? ""}`),
    excerpt: clip(repo.description || `${repo.stargazers_count} stars`, 420),
    body: clip(`${repo.description ?? ""} ${repo.language ?? ""} ${repo.stargazers_count} stars`, 2000),
    lang: "en" as const,
  }));
}
