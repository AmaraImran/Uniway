import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  Modal,
  StyleSheet
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const PlacePicker = ({ places = [], value, onChange, placeholder }) => {
  const [visible, setVisible] = useState(false);
  const [query, setQuery] = useState("");

  const filteredPlaces = places.filter((place) =>
    place.name.toLowerCase().includes(query.toLowerCase())
  );

  const selectPlace = (place) => {
    onChange(place);
    setVisible(false);
    setQuery("");
  };

  return (
    <View>
      <TouchableOpacity style={styles.input} onPress={() => setVisible(true)}>
        <Text style={value ? styles.selectedText : styles.placeholderText}>
          {value?.name || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color="#666" />
      </TouchableOpacity>

      <Modal visible={visible} animationType="slide" onRequestClose={() => setVisible(false)}>
        <View style={styles.modal}>
          <View style={styles.header}>
            <Text style={styles.title}>{placeholder}</Text>
            <TouchableOpacity onPress={() => setVisible(false)}>
              <Ionicons name="close" size={24} color="#333" />
            </TouchableOpacity>
          </View>

          <TextInput
            style={styles.search}
            value={query}
            onChangeText={setQuery}
            placeholder="Search places"
          />

          <FlatList
            data={filteredPlaces}
            keyExtractor={(item) => item.id.toString()}
            keyboardShouldPersistTaps="handled"
            renderItem={({ item }) => (
              <TouchableOpacity style={styles.placeRow} onPress={() => selectPlace(item)}>
                <View style={styles.placeInfo}>
                  <Text style={styles.placeName}>{item.name}</Text>
                </View>
                <Ionicons name="chevron-forward" size={18} color="#999" />
              </TouchableOpacity>
            )}
          />
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  input: {
    backgroundColor: "#f0f0f0",
    padding: 12,
    borderRadius: 5,
    marginBottom: 10,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center"
  },
  selectedText: { color: "#222" },
  placeholderText: { color: "#777" },
  modal: { flex: 1, backgroundColor: "#fff", padding: 15, paddingTop: 45 },
  header: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 12 },
  title: { fontSize: 18, fontWeight: "bold" },
  search: { backgroundColor: "#f0f0f0", borderRadius: 6, padding: 12, marginBottom: 8 },
  error: { color: "red", marginBottom: 8 },
  addToggle: { flexDirection: "row", alignItems: "center", paddingVertical: 10 },
  addToggleText: { color: "#8c52ff", marginLeft: 5, fontWeight: "600" },
  addForm: { backgroundColor: "#fafafa", borderRadius: 8, padding: 10, marginBottom: 8 },
  field: { backgroundColor: "#fff", borderWidth: 1, borderColor: "#ddd", borderRadius: 5, padding: 10, marginBottom: 8 },
  coordinateRow: { flexDirection: "row", gap: 8 },
  coordinate: { flex: 1 },
  actions: { flexDirection: "row", justifyContent: "flex-end", gap: 8 },
  cancelButton: { padding: 10 },
  saveButton: { backgroundColor: "#8c52ff", borderRadius: 6, padding: 10 },
  saveText: { color: "#fff", fontWeight: "bold" },
  placeRow: { paddingVertical: 14, borderBottomWidth: 1, borderBottomColor: "#eee", flexDirection: "row", alignItems: "center" },
  placeInfo: { flex: 1 },
  placeName: { fontSize: 15, fontWeight: "600" },
  placeAddress: { color: "#777", marginTop: 3 }
});

export default PlacePicker;
