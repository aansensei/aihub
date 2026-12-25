import { fetchJson } from "./http";
import { itemId } from "../lib/hash";
import { inferTopics } from "./topics";
import { clip, stripHtml } from "../lib/sanitize";
import type { HubItem } from "../lib/types";

type AshbyJob = { id: string; title: string; jobUrl?: string; publishedAt?: string; department?: string; descriptionPlain?: string };
type GhJob = { id: number; title: string; absolute_url: string; updated_at: string; content?: string };

export async function fetchAshby(board: string, company: string): Promise<HubItem[]> {
  const data = await fetchJson<{ jobs: AshbyJob[] }>(`https://api.ashbyhq.com/posting-api/job-board/${board}`);
  return (data.jobs ?? []).slice(0, 25).map((job) => {
    const url = job.jobUrl || `https://jobs.ashbyhq.com/${board}/${job.id}`;
    const body = stripHtml(job.descriptionPlain || job.title);
    return {
      id: itemId(`ashby-${board}`, url),
      kind: "job" as const,
      sourceId: `ashby-${board}`,
      sourceName: `${company} jobs`,
      title: job.title,
      url,
      publishedAt: job.publishedAt || new Date().toISOString(),
      company,
      topics: inferTopics(`${job.title} ${body}`),
      excerpt: clip(body, 420),
      body: clip(body, 2500),
      lang: "en" as const,
      hiringSignal: true,
    };
  });
}

export async function fetchGreenhouse(board: string, company: string): Promise<HubItem[]> {
  const data = await fetchJson<{ jobs: GhJob[] }>(`https://boards-api.greenhouse.io/v1/boards/${board}/jobs`);
  return (data.jobs ?? []).slice(0, 25).map((job) => {
    const body = stripHtml(job.content || job.title);
    return {
      id: itemId(`greenhouse-${board}`, job.absolute_url),
      kind: "job" as const,
      sourceId: `greenhouse-${board}`,
      sourceName: `${company} jobs`,
      title: job.title,
      url: job.absolute_url,
      publishedAt: job.updated_at,
      company,
      topics: inferTopics(`${job.title} ${body}`),
      excerpt: clip(body, 420),
      body: clip(body, 2500),
      lang: "en" as const,
      hiringSignal: true,
    };
  });
}
