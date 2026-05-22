import React from "react";
import { StyleSheet, View } from "react-native";
import { TimelineList } from "../components/TimelineList";
import { useEvents } from "../state/EventContext";

export function TimelineScreen() {
  const { events } = useEvents();

  return (
    <View style={styles.container}>
      <TimelineList events={events} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa"
  }
});
