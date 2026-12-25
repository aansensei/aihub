export type ItemKind = "paper" | "blog" | "model" | "tech" | "job";

export type SummaryLayers = {
  one: string;
  paragraph: string;
  problem?: string;
  method?: string;
  result?: string;
  limits?: string;
};

export type HubItem = {
  id: string;
  kind: ItemKind;
  sourceId: string;
  sourceName: string;
  title: string;
  url: string;
  publishedAt: string;
  company?: string;
  authors?: string[];
  topics: string[];
  excerpt: string;
  body: string;
  quote?: string;
  lang: "en" | "vi";
  summaryAi?: SummaryLayers;
  summaryVi?: SummaryLayers;
  summaryEn?: SummaryLayers;
  hiringSignal?: boolean;
};

export type ModelRecord = {
  id: string;
  name: string;
  vendor: string;
  releasedAt: string;
  kind: string;
  contextTokens?: number;
  priceIn?: number;
  priceOut?: number;
  license?: string;
  openWeights?: boolean;
  benchmarks: { name: string; score: string; selfReported: true }[];
  url: string;
  sourceId: string;
};

export type RadarClaimKind = "company" | "inferred";

export type RadarItem = {
  id: string;
  clusterId: string;
  company: string;
  problem: string;
  whyPain: string;
  tried: string;
  missing: string;
  skills: string[];
  developerMove: string;
  quote: string;
  url: string;
  sourceId: string;
  itemId: string;
  confidence: "high" | "medium" | "low";
  claimKind: RadarClaimKind;
  hiringSignal?: boolean;
  publishedAt?: string;
};

export type RadarCluster = {
  id: string;
  title: string;
  companies: string[];
  itemIds: string[];
};

export type TrendPoint = {
  topic: string;
  week: string;
  count: number;
};

export type SourceStatus = {
  id: string;
  name: string;
  kind: string;
  url: string;
  lastRunAt: string;
  ok: boolean;
  itemCount: number;
  error?: string;
};

export type CatalogMeta = {
  generatedAt: string;
  llmUsed: boolean;
  tokensUsed: number;
  tokenCap: number;
  paperCount14d: number;
  modelCount90d: number;
  radarCount: number;
  sourceOk: number;
  sourceFail: number;
};

export type Catalog = {
  meta: CatalogMeta;
  items: HubItem[];
  models: ModelRecord[];
  radar: RadarItem[];
  clusters: RadarCluster[];
  trends: TrendPoint[];
  sources: SourceStatus[];
};
