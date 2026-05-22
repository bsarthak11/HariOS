import React, { useMemo, useState } from "react";
import { StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "../components/Icon";
import { TimelineList } from "../components/TimelineList";
import { useEvents } from "../state/EventContext";

export function SearchScreen() {
  const { runSearch } = useEvents();
  const [query, setQuery] = useState("");

  const results = useMemo(() => runSearch(query), [query, runSearch]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Search Memory</Text>
      <View style={styles.searchBox}>
        <Icon name="search" color="#777" size={18} style={styles.searchIcon} />
        <TextInput
          style={styles.input}
          placeholder="Search notes, screenshots, app usage..."
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <View style={styles.results}>
        <TimelineList events={results} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fafafa",
    paddingTop: 12
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 10,
    paddingHorizontal: 16,
    color: "#111"
  },
  searchBox: {
    height: 44,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 8,
    marginHorizontal: 16,
    marginBottom: 10,
    paddingHorizontal: 12,
    backgroundColor: "#fff",
    alignItems: "center",
    flexDirection: "row"
  },
  searchIcon: {
    marginRight: 8
  },
  input: {
    flex: 1,
    height: "100%"
  },
  results: {
    flex: 1
  }
});
