import * as SQLite from "expo-sqlite";
import { HariEvent, NewEventInput } from "../types/event";

const db = SQLite.openDatabaseSync("harios.db");

function createId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

export function initDatabase(): void {
  db.execSync(`
    CREATE TABLE IF NOT EXISTS events (
      id TEXT PRIMARY KEY,
      type TEXT,
      timestamp TEXT,
      content TEXT,
      metadata TEXT
    );
    CREATE TABLE IF NOT EXISTS seen_media (
      asset_id TEXT PRIMARY KEY,
      seen_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS usage_baseline (
      package_name TEXT PRIMARY KEY,
      total_ms INTEGER NOT NULL,
      updated_at TEXT NOT NULL
    );
    CREATE TABLE IF NOT EXISTS daily_summaries (
      date TEXT PRIMARY KEY,
      content TEXT NOT NULL,
      updated_at TEXT NOT NULL
    );
  `);
}

export function insertSummary(date: string, content: string): void {
  db.runSync(
    "INSERT OR REPLACE INTO daily_summaries (date, content, updated_at) VALUES (?, ?, ?)",
    [date, content, new Date().toISOString()]
  );
}

export function getSummaryForDate(date: string): string | null {
  const row = db.getFirstSync<{ content: string }>(
    "SELECT content FROM daily_summaries WHERE date = ?",
    [date]
  );
  return row?.content ?? null;
}

export function insertEvent(input: NewEventInput): HariEvent {
  const event: HariEvent = {
    id: createId(),
    type: input.type,
    timestamp: input.timestamp ?? new Date().toISOString(),
    content: input.content.trim(),
    metadata: JSON.stringify(input.metadata ?? {})
  };

  db.runSync(
    "INSERT INTO events (id, type, timestamp, content, metadata) VALUES (?, ?, ?, ?, ?)",
    [event.id, event.type, event.timestamp, event.content, event.metadata]
  );

  return event;
}

export function getEvents(): HariEvent[] {
  return db.getAllSync<HariEvent>(
    "SELECT id, type, timestamp, content, metadata FROM events ORDER BY timestamp DESC"
  );
}

export function searchEvents(query: string): HariEvent[] {
  const cleaned = query.trim();
  if (!cleaned) {
    return getEvents();
  }

  const likeQuery = `%${cleaned}%`;
  return db.getAllSync<HariEvent>(
    "SELECT id, type, timestamp, content, metadata FROM events WHERE content LIKE ? OR metadata LIKE ? ORDER BY timestamp DESC",
    [likeQuery, likeQuery]
  );
}

export function isMediaSeen(assetId: string): boolean {
  const row = db.getFirstSync<{ n: number }>(
    "SELECT 1 AS n FROM seen_media WHERE asset_id = ? LIMIT 1",
    [assetId]
  );
  return row != null;
}

export function markMediaSeen(assetId: string): void {
  db.runSync("INSERT OR REPLACE INTO seen_media (asset_id, seen_at) VALUES (?, ?)", [
    assetId,
    new Date().toISOString()
  ]);
}

export function usageBaselineIsEmpty(): boolean {
  const row = db.getFirstSync<{ n: number }>("SELECT COUNT(*) AS n FROM usage_baseline");
  return (row?.n ?? 0) === 0;
}

export function getUsageBaseline(): Map<string, number> {
  const rows = db.getAllSync<{ package_name: string; total_ms: number }>(
    "SELECT package_name, total_ms FROM usage_baseline"
  );
  return new Map(rows.map((r) => [r.package_name, r.total_ms]));
}

export function upsertUsageBaselineRow(packageName: string, totalMs: number): void {
  db.runSync(
    "INSERT OR REPLACE INTO usage_baseline (package_name, total_ms, updated_at) VALUES (?, ?, ?)",
    [packageName, totalMs, new Date().toISOString()]
  );
}

export function debugInsertPastEvent(): void {
  const sevenDaysAgo = new Date();
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

  insertEvent({
    type: "note",
    content: "Reflection from last week: Need to focus more on deep work.",
    timestamp: sevenDaysAgo.toISOString()
  });
}
