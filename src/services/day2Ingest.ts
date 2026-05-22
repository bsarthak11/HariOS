import * as MediaLibrary from "expo-media-library";
import Constants from "expo-constants";
import { Platform } from "react-native";
import {
  getUsageBaseline,
  isMediaSeen,
  markMediaSeen,
  upsertUsageBaselineRow,
  usageBaselineIsEmpty
} from "../db/database";
import type { NewEventInput } from "../types/event";
import {
  getUsageTotals,
  hasUsageStatsPermission,
  isUsageModuleAvailable
} from "harios-usage";

async function tryExtractTextFromImage(uri: string): Promise<string> {
  try {
    const { extractTextFromImage, isSupported } = await import("expo-text-extractor");
    if (!isSupported || !uri) {
      return "";
    }
    const parts = await extractTextFromImage(uri);
    return parts.join("\n").trim();
  } catch {
    return "";
  }
}

function ownPackageName(): string | undefined {
  return Constants.expoConfig?.android?.package;
}

const MIN_USAGE_DELTA_MS = 60_000;

export async function ingestScreenshots(insert: (input: NewEventInput) => void): Promise<void> {
  if (Platform.OS !== "android") {
    return;
  }

  const existing = await MediaLibrary.getPermissionsAsync();
  const granted = existing.granted || (await MediaLibrary.requestPermissionsAsync()).granted;
  if (!granted) {
    return;
  }

  const albums = await MediaLibrary.getAlbumsAsync({ includeSmartAlbums: true });
  const screenshots = albums.find((a) => a.title?.toLowerCase() === "screenshots");
  if (!screenshots) {
    return;
  }

  const lookbackMs = 30 * 24 * 60 * 60 * 1000;

  const page = await MediaLibrary.getAssetsAsync({
    album: screenshots,
    first: 80,
    mediaType: MediaLibrary.MediaType.photo,
    sortBy: MediaLibrary.SortBy.creationTime,
    createdAfter: Date.now() - lookbackMs
  });

  for (const asset of page.assets) {
    if (isMediaSeen(asset.id)) {
      continue;
    }

    const info = await MediaLibrary.getAssetInfoAsync(asset, { shouldDownloadFromNetwork: false });
    const uri = info.localUri ?? info.uri;

    const text = uri ? await tryExtractTextFromImage(uri) : "";

    const content = text.length > 0 ? text : "Screenshot captured";

    insert({
      type: "screenshot",
      content,
      metadata: {
        path: uri ?? asset.uri,
        assetId: asset.id
      },
      timestamp: new Date(asset.creationTime * 1000).toISOString()
    });
    markMediaSeen(asset.id);
  }
}

export async function ingestAppUsage(insert: (input: NewEventInput) => void): Promise<void> {
  if (Platform.OS !== "android" || !isUsageModuleAvailable()) {
    return;
  }
  if (!hasUsageStatsPermission()) {
    return;
  }

  const now = Date.now();
  const start = now - 1000 * 60 * 60 * 24 * 2;
  const stats = await getUsageTotals(start, now);
  const own = ownPackageName();

  if (usageBaselineIsEmpty()) {
    for (const s of stats) {
      upsertUsageBaselineRow(s.packageName, s.totalForegroundMs);
    }
    return;
  }

  const prev = getUsageBaseline();

  for (const s of stats) {
    if (own && s.packageName === own) {
      upsertUsageBaselineRow(s.packageName, s.totalForegroundMs);
      continue;
    }

    const oldTotal = prev.get(s.packageName) ?? 0;
    if (s.totalForegroundMs < oldTotal) {
      upsertUsageBaselineRow(s.packageName, s.totalForegroundMs);
      continue;
    }

    const delta = s.totalForegroundMs - oldTotal;
    if (delta >= MIN_USAGE_DELTA_MS) {
      const mins = Math.max(1, Math.round(delta / 60000));
      const minsLabel = mins === 1 ? "1 min" : `${mins} mins`;
      insert({
        type: "app_usage",
        content: `${s.label} used for ${minsLabel}`,
        metadata: {
          package: s.packageName,
          deltaMs: delta
        },
        timestamp: new Date().toISOString()
      });
    }

    upsertUsageBaselineRow(s.packageName, s.totalForegroundMs);
  }
}

export async function runDay2Ingest(insert: (input: NewEventInput) => void): Promise<void> {
  await ingestScreenshots(insert);
  await ingestAppUsage(insert);
}
