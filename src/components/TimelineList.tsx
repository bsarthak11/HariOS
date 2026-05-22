import React, { useMemo } from "react";
import { FlatList, StyleSheet, Text, View } from "react-native";
import { HariEvent } from "../types/event";
import { EventItem } from "./EventItem";

type Group = {
  title: string;
  items: HariEvent[];
};

function dayTitle(iso: string): string {
  const eventDate = new Date(iso);
  const today = new Date();
  const eventDay = eventDate.toDateString();
  const todayDay = today.toDateString();
  if (eventDay === todayDay) {
    return "Today";
  }
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);
  if (eventDay === yesterday.toDateString()) {
    return "Yesterday";
  }
  return eventDate.toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
}

export function TimelineList({ events }: { events: HariEvent[] }) {
  const groups = useMemo<Group[]>(() => {
    const map = new Map<string, HariEvent[]>();
    for (const event of events) {
      const title = dayTitle(event.timestamp);
      if (!map.has(title)) {
        map.set(title, []);
      }
      map.get(title)?.push(event);
    }
    return Array.from(map.entries()).map(([title, items]) => ({ title, items }));
  }, [events]);

  return (
    <FlatList
      contentContainerStyle={styles.content}
      data={groups}
      keyExtractor={(item) => item.title}
      renderItem={({ item }) => (
        <View style={styles.group}>
          <Text style={styles.groupTitle}>{item.title}</Text>
          {item.items.map((event) => (
            <EventItem key={event.id} event={event} />
          ))}
        </View>
      )}
      ListEmptyComponent={<Text style={styles.empty}>No events yet.</Text>}
    />
  );
}

const styles = StyleSheet.create({
  content: {
    padding: 16,
    paddingBottom: 40
  },
  group: {
    marginBottom: 16
  },
  groupTitle: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: "#111"
  },
  empty: {
    color: "#666",
    marginTop: 20
  }
});
