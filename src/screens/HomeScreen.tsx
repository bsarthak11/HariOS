import { useFocusEffect } from "@react-navigation/native";
import * as MediaLibrary from "expo-media-library";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import {
  hasUsageStatsPermission,
  isUsageModuleAvailable,
  openUsageAccessSettings
} from "harios-usage";
import { EventItem } from "../components/EventItem";
import { Icon } from "../components/Icon";
import { useEvents } from "../state/EventContext";
import { generateDailySummary } from "../services/aiService";

export function HomeScreen() {
  const { events, triggerDebugMemory } = useEvents();
  const [photosAllowed, setPhotosAllowed] = useState<boolean | null>(null);
  const [usageAllowed, setUsageAllowed] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>("Generating summary...");

  const today = useMemo(() => new Date().toDateString(), []);

  const todaysEvents = useMemo(() => {
    return events.filter((event) => new Date(event.timestamp).toDateString() === today);
  }, [events, today]);

  const memoryFrom7DaysAgo = useMemo(() => {
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() - 7);
    const targetString = targetDate.toDateString();
    return events.find((event) => new Date(event.timestamp).toDateString() === targetString);
  }, [events]);

  useEffect(() => {
    if (todaysEvents.length > 0) {
      void generateDailySummary(todaysEvents).then(setAiSummary);
    } else {
      setAiSummary("No events yet today.");
    }
  }, [todaysEvents]);

  useFocusEffect(
    useCallback(() => {
      if (Platform.OS !== "android") {
        return;
      }
      void MediaLibrary.getPermissionsAsync().then((r) => setPhotosAllowed(r.granted));
      setUsageAllowed(isUsageModuleAvailable() && hasUsageStatsPermission());
    }, [])
  );

  const latestEvents = events.slice(0, 5);

  const showSetup =
    Platform.OS === "android" &&
    (photosAllowed === false || (isUsageModuleAvailable() && !usageAllowed));

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <Text style={styles.header}>Today Summary</Text>
      <View style={styles.summaryCard}>
        <Text style={styles.summaryText}>{aiSummary}</Text>
        <Text style={styles.countText}>{todaysEvents.length} events captured today.</Text>
      </View>

      {memoryFrom7DaysAgo && (
        <View style={styles.resurfacingCard}>
          <Text style={styles.resurfacingTitle}>7 days ago you were...</Text>
          <EventItem event={memoryFrom7DaysAgo} />
        </View>
      )}

      <Pressable style={styles.debugBtn} onPress={triggerDebugMemory}>
        <Icon name="test" color="#666" size={16} style={styles.buttonIcon} />
        <Text style={styles.debugBtnText}>Inject 7-Day Memory</Text>
      </Pressable>

      {showSetup ? (
        <View style={styles.setupBox}>
          <Text style={styles.setupTitle}>Automatic memory (Android)</Text>
          {photosAllowed === false ? (
            <Pressable
              style={styles.setupBtn}
              onPress={() => void MediaLibrary.requestPermissionsAsync().then((r) => setPhotosAllowed(r.granted))}
            >
              <Icon name="image" color="#fff" size={16} style={styles.buttonIcon} />
              <Text style={styles.setupBtnText}>Allow photos (screenshots)</Text>
            </Pressable>
          ) : null}
          {isUsageModuleAvailable() && !usageAllowed ? (
            <Pressable style={styles.setupBtn} onPress={() => void openUsageAccessSettings()}>
              <Icon name="phone" color="#fff" size={16} style={styles.buttonIcon} />
              <Text style={styles.setupBtnText}>Open usage access (app time)</Text>
            </Pressable>
          ) : null}
          <Text style={styles.setupHint}>Then return here; the timeline updates when you open the app.</Text>
        </View>
      ) : null}

      <Text style={styles.latestTitle}>Latest Events</Text>
      <View style={styles.latestList}>
        {latestEvents.map((event) => (
          <EventItem key={event.id} event={event} />
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa"
  },
  content: {
    paddingTop: 12,
    paddingBottom: 40
  },
  header: {
    fontSize: 20,
    fontWeight: "700",
    paddingHorizontal: 16,
    color: "#111"
  },
  summaryCard: {
    margin: 16,
    padding: 16,
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#eee",
    elevation: 1,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2
  },
  summaryText: {
    fontSize: 16,
    lineHeight: 22,
    color: "#333",
    fontStyle: "italic"
  },
  countText: {
    fontSize: 12,
    color: "#999",
    marginTop: 8
  },
  resurfacingCard: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 12,
    backgroundColor: "#f0f4f8",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d1e1f0"
  },
  resurfacingTitle: {
    fontSize: 13,
    fontWeight: "600",
    color: "#4a6a8a",
    marginBottom: 8,
    textTransform: "uppercase",
    letterSpacing: 0.5
  },
  latestTitle: {
    fontSize: 16,
    fontWeight: "600",
    paddingHorizontal: 16,
    color: "#111",
    marginBottom: 8
  },
  latestList: {
    paddingHorizontal: 16
  },
  setupBox: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 12,
    backgroundColor: "#fff",
    borderRadius: 10,
    borderWidth: 1,
    borderColor: "#e6e6e6"
  },
  setupTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#222",
    marginBottom: 8
  },
  setupBtn: {
    backgroundColor: "#111",
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 8,
    alignSelf: "flex-start",
    alignItems: "center",
    flexDirection: "row"
  },
  setupBtnText: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "600"
  },
  setupHint: {
    fontSize: 12,
    color: "#666",
    marginTop: 4
  },
  debugBtn: {
    marginHorizontal: 16,
    marginBottom: 24,
    padding: 10,
    backgroundColor: "#eee",
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    borderStyle: "dashed",
    borderWidth: 1,
    borderColor: "#ccc"
  },
  buttonIcon: {
    marginRight: 8
  },
  debugBtnText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "500"
  }
});
