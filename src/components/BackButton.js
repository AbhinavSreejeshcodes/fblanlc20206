import React from "react";
import { TouchableOpacity, View, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";

export function BackButton({ onPress }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel="Go back"
      accessibilityRole="button"
      style={styles.button}
      activeOpacity={0.75}
    >
      {/* top-half gloss highlight */}
      <View style={styles.gloss} pointerEvents="none" />
      <Ionicons name="chevron-back" size={22} color="rgba(26,26,26,0.85)" />
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "rgba(255, 255, 255, 0.55)",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.75)",
    alignItems: "center",
    justifyContent: "center",
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  gloss: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255, 255, 255, 0.6)",
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
  },
});
