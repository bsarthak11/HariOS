import { Platform } from "react-native";
import { requireNativeModule } from "expo-modules-core";

export type UsageTotal = {
  packageName: string;
  label: string;
  totalForegroundMs: number;
  lastTimeUsed: number;
};

type NativeModule = {
  hasPermission: () => boolean;
  openSettings: () => Promise<void>;
  getUsageTotals: (startMs: number, endMs: number) => Promise<UsageTotal[]>;
};

function getNative(): NativeModule | null {
  if (Platform.OS !== "android") {
    return null;
  }
  try {
    return requireNativeModule<NativeModule>("HariOSUsage");
  } catch {
    return null;
  }
}

const native = getNative();

export function isUsageModuleAvailable(): boolean {
  return native != null;
}

export function hasUsageStatsPermission(): boolean {
  return native?.hasPermission() ?? false;
}

export async function openUsageAccessSettings(): Promise<void> {
  if (!native) {
    return;
  }
  await native.openSettings();
}

export async function getUsageTotals(startMs: number, endMs: number): Promise<UsageTotal[]> {
  if (!native) {
    return [];
  }
  return native.getUsageTotals(startMs, endMs);
}
