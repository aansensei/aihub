import Database from "better-sqlite3";
import { existsSync, mkdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { extractRadar } from "../ingest/radar";
import type { Catalog, HubItem, ModelRecord, RadarCluster, RadarItem, SourceStatus, TrendPoint } from "./types";

const DB_PATH = path.join(process.cwd(), ".data", "hub.db");
const CATALOG_PATH = path.join(process.cwd(), "data", "catalog.json");

let db: Database.Database | null = null;

function open(): Database.Database {
  mkdirSync(path.dirname(DB_PATH), { recursive: true });
  const instance = new Database(DB_PATH);
  instance.pragma("journal_mode = WAL");
  return instance;
}

export function catalogExists(): boolean {
  return existsSync(CATALOG_PATH);
}

export function loadCatalogFile(): Catalog | null {
  if (!catalogExists()) return null;
  return JSON.parse(readFileSync(CATALOG_PATH, "utf8")) as Catalog;
}

export function ensureIndex(): Database.Database {
  if (!db) db = open();
  // A fresh .data/hub.db has no meta table until schema exists.
  initSchema(db);
  const catalog = loadCatalogFile();
  if (!catalog) {
    return db;
  }
  const catalogMtime = statSync(CATALOG_PATH).mtimeMs;
  const row = db.prepare("SELECT value FROM meta WHERE key = 'catalogMtime'").get() as { value: string } | undefined;
  if (!row || Number(row.value) !== catalogMtime) {
    rebuild(db, catalog, catalogMtime);
  }
  return db;
}

function initSchema(instance: Database.Database) {
  instance.exec(`
    CREATE TABLE IF NOT EXISTS meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS items (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      source_id TEXT NOT NULL,
      source_name TEXT NOT NULL,
      title TEXT NOT NULL,
      url TEXT NOT NULL,
      published_at TEXT NOT NULL,
      company TEXT,
      topics TEXT NOT NULL,
      excerpt TEXT NOT NULL,
      body TEXT NOT NULL,
      payload TEXT NOT NULL
    );
    CREATE VIRTUAL TABLE IF NOT EXISTS items_fts USING fts5(id, title, excerpt, body, company, topics);
    CREATE TABLE IF NOT EXISTS models (id TEXT PRIMARY KEY, payload TEXT NOT NULL, released_at TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS radar (id TEXT PRIMARY KEY, payload TEXT NOT NULL, cluster_id TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS sources (id TEXT PRIMARY KEY, payload TEXT NOT NULL);
    CREATE TABLE IF NOT EXISTS trends (topic TEXT NOT NULL, week TEXT NOT NULL, count INTEGER NOT NULL);
  `);
}

function rebuild(instance: Database.Database, catalog: Catalog, mtime: number) {
  initSchema(instance);
  const tx = instance.transaction(() => {
    instance.exec("DELETE FROM items; DELETE FROM items_fts; DELETE FROM models; DELETE FROM radar; DELETE FROM sources; DELETE FROM trends; DELETE FROM meta;");
    const insertItem = instance.prepare(
      "INSERT INTO items (id, kind, source_id, source_name, title, url, published_at, company, topics, excerpt, body, payload) VALUES (@id, @kind, @source_id, @source_name, @title, @url, @published_at, @company, @topics, @excerpt, @body, @payload)",
    );
    const insertFts = instance.prepare("INSERT INTO items_fts (id, title, excerpt, body, company, topics) VALUES (?, ?, ?, ?, ?, ?)");
    for (const item of catalog.items) {
      insertItem.run({
        id: item.id,
        kind: item.kind,
        source_id: item.sourceId,
        source_name: item.sourceName,
        title: item.title,
        url: item.url,
        published_at: item.publishedAt,
        company: item.company ?? null,
        topics: item.topics.join(" "),
        excerpt: item.excerpt,
        body: item.body,
        payload: JSON.stringify(item),
      });
      insertFts.run(item.id, item.title, item.excerpt, item.body, item.company ?? "", item.topics.join(" "));
    }
    const insertModel = instance.prepare("INSERT INTO models (id, payload, released_at) VALUES (?, ?, ?)");
    for (const model of catalog.models) insertModel.run(model.id, JSON.stringify(model), model.releasedAt);
    const insertRadar = instance.prepare("INSERT INTO radar (id, payload, cluster_id) VALUES (?, ?, ?)");
    // Rebuild cards from stored source text so a tighter extractor does not wait on a new scrape.
    const radarPack = extractRadar(catalog.items);
    for (const card of radarPack.radar) insertRadar.run(card.id, JSON.stringify(card), card.clusterId);
    instance.prepare("INSERT INTO meta (key, value) VALUES ('clusters', ?)").run(JSON.stringify(radarPack.clusters));
    const insertSource = instance.prepare("INSERT INTO sources (id, payload) VALUES (?, ?)");
    for (const source of catalog.sources) insertSource.run(source.id, JSON.stringify(source));
    const insertTrend = instance.prepare("INSERT INTO trends (topic, week, count) VALUES (?, ?, ?)");
    for (const point of catalog.trends) insertTrend.run(point.topic, point.week, point.count);
    instance.prepare("INSERT INTO meta (key, value) VALUES ('catalogMtime', ?)").run(String(mtime));
    instance.prepare("INSERT INTO meta (key, value) VALUES ('catalog', ?)").run(JSON.stringify(catalog.meta));
  });
  tx();
}

export function getMeta() {
  const instance = ensureIndex();
  const row = instance.prepare("SELECT value FROM meta WHERE key = 'catalog'").get() as { value: string } | undefined;
  return row ? JSON.parse(row.value) : null;
}

export function listItems(kind?: string, limit = 80): HubItem[] {
  const instance = ensureIndex();
  const rows = kind
    ? (instance.prepare("SELECT payload FROM items WHERE kind = ? ORDER BY published_at DESC LIMIT ?").all(kind, limit) as { payload: string }[])
    : (instance.prepare("SELECT payload FROM items ORDER BY published_at DESC LIMIT ?").all(limit) as { payload: string }[]);
  return rows.map((row) => JSON.parse(row.payload) as HubItem);
}

export function getItem(id: string): HubItem | null {
  const instance = ensureIndex();
  const row = instance.prepare("SELECT payload FROM items WHERE id = ?").get(id) as { payload: string } | undefined;
  return row ? (JSON.parse(row.payload) as HubItem) : null;
}

export function getItemByUrl(url: string): HubItem | null {
  const instance = ensureIndex();
  const row = instance.prepare("SELECT payload FROM items WHERE url = ? LIMIT 1").get(url) as { payload: string } | undefined;
  return row ? (JSON.parse(row.payload) as HubItem) : null;
}

export function searchItems(q: string, filters: { kind?: string; company?: string; topic?: string; from?: string }): HubItem[] {
  const instance = ensureIndex();
  const match = q.trim() ? q.trim().replace(/["']/g, " ").replace(/[^\p{L}\p{N}\s]/gu, " ") : "";
  let rows: { payload: string }[];
  if (match) {
    rows = instance
      .prepare(
        `SELECT items.payload FROM items_fts JOIN items ON items.id = items_fts.id
         WHERE items_fts MATCH ? ORDER BY items.published_at DESC LIMIT 80`,
      )
      .all(match) as { payload: string }[];
  } else {
    rows = instance.prepare("SELECT payload FROM items ORDER BY published_at DESC LIMIT 80").all() as { payload: string }[];
  }
  return rows
    .map((row) => JSON.parse(row.payload) as HubItem)
    .filter((item) => (filters.kind ? item.kind === filters.kind : true))
    .filter((item) => (filters.company ? (item.company || "").toLowerCase().includes(filters.company.toLowerCase()) : true))
    .filter((item) => (filters.topic ? item.topics.includes(filters.topic) : true))
    .filter((item) => (filters.from ? item.publishedAt >= filters.from : true));
}

export function listModels(): ModelRecord[] {
  const instance = ensureIndex();
  return (instance.prepare("SELECT payload FROM models ORDER BY released_at DESC").all() as { payload: string }[]).map(
    (row) => JSON.parse(row.payload) as ModelRecord,
  );
}

function filledCount(card: RadarItem): number {
  return Number(card.whyPain !== "unknown") + Number(card.tried !== "unknown") + Number(card.missing !== "unknown");
}

export function listRadar(): RadarItem[] {
  const instance = ensureIndex();
  const cards = (instance.prepare("SELECT payload FROM radar").all() as { payload: string }[]).map((row) => JSON.parse(row.payload) as RadarItem);
  return cards.sort((a, b) => {
    const hiring = Number(Boolean(a.hiringSignal)) - Number(Boolean(b.hiringSignal));
    if (hiring) return hiring;
    const filled = filledCount(b) - filledCount(a);
    if (filled) return filled;
    return (b.publishedAt || "").localeCompare(a.publishedAt || "");
  });
}

export function listClusters(): RadarCluster[] {
  const instance = ensureIndex();
  const row = instance.prepare("SELECT value FROM meta WHERE key = 'clusters'").get() as { value: string } | undefined;
  return row ? (JSON.parse(row.value) as RadarCluster[]) : [];
}

export function listSources(): SourceStatus[] {
  const instance = ensureIndex();
  return (instance.prepare("SELECT payload FROM sources").all() as { payload: string }[]).map((row) => JSON.parse(row.payload) as SourceStatus);
}

export function listTrends(): TrendPoint[] {
  const instance = ensureIndex();
  return instance.prepare("SELECT topic, week, count FROM trends ORDER BY week DESC, count DESC").all() as TrendPoint[];
}

export function topicCounts(): { topic: string; count: number }[] {
  const items = listItems(undefined, 2000);
  const map = new Map<string, number>();
  for (const item of items) {
    for (const topic of item.topics) map.set(topic, (map.get(topic) ?? 0) + 1);
  }
  return [...map.entries()].map(([topic, count]) => ({ topic, count })).sort((a, b) => b.count - a.count);
}
