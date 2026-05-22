import React from "react";
import { StyleSheet, Text, View } from "react-native";
import { HariEvent } from "../types/event";
import { Icon } from "./Icon";

const typeIcon: Record<string, "note" | "image" | "phone"> = {
  note: "note",
  screenshot: "image",
  app_usage: "phone"
};

export function EventItem({ event }: { event: HariEvent }) {
  return (
    <View style={styles.container}>
      <View style={styles.contentRow}>
        <Icon name={typeIcon[event.type] ?? "note"} color="#555" size={18} style={styles.icon} />
        <Text style={styles.content}>{event.content}</Text>
      </View>
      <Text style={styles.time}>{new Date(event.timestamp).toLocaleTimeString()}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#ececec"
  },
  contentRow: {
    flexDirection: "row",
    alignItems: "flex-start"
  },
  icon: {
    marginRight: 8,
    marginTop: 1
  },
  content: {
    flex: 1,
    fontSize: 16,
    color: "#151515"
  },
  time: {
    fontSize: 12,
    color: "#666",
    marginTop: 4,
    marginLeft: 26
  }
});
