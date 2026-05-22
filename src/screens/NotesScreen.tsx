import React, { useState } from "react";
import { Alert, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Icon } from "../components/Icon";
import { useEvents } from "../state/EventContext";

export function NotesScreen() {
  const { addEvent } = useEvents();
  const [noteText, setNoteText] = useState("");

  const onSave = () => {
    const cleaned = noteText.trim();
    if (!cleaned) {
      return;
    }
    addEvent({
      type: "note",
      content: cleaned
    });
    setNoteText("");
    Alert.alert("Saved", "Note added to your timeline.");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Quick Note</Text>
      <TextInput
        style={styles.input}
        placeholder="Write something worth remembering..."
        multiline
        value={noteText}
        onChangeText={setNoteText}
      />
      <Pressable style={styles.button} onPress={onSave}>
        <Icon name="save" color="#fff" size={18} style={styles.buttonIcon} />
        <Text style={styles.buttonText}>Save Note</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 16,
    backgroundColor: "#fafafa"
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 12,
    color: "#111"
  },
  input: {
    minHeight: 140,
    borderColor: "#ddd",
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    textAlignVertical: "top",
    backgroundColor: "#fff"
  },
  button: {
    marginTop: 16,
    backgroundColor: "#111",
    paddingVertical: 12,
    paddingHorizontal: 14,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    borderRadius: 8
  },
  buttonIcon: {
    marginRight: 8
  },
  buttonText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "600"
  }
});
