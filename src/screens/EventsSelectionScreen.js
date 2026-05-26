import React, { useState } from "react";
import { View, Text, TouchableOpacity, FlatList } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "../constants/colors";
import { BackButton } from "../components/BackButton";
import { PrimaryButton } from "../components/Button";
import { COMPETITIVE_EVENTS } from "../constants";

function EventCard({ event, selected, onToggle }) {
  return (
    <TouchableOpacity
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        onToggle(event.id);
      }}
      accessibilityLabel={`${event.label} event, ${selected ? "selected" : "not selected"}`}
      accessibilityRole="checkbox"
      accessibilityState={{ checked: selected }}
      style={{
        flex: 1,
        margin: 6,
        backgroundColor: selected ? Colors.lightBlue : Colors.white,
        borderRadius: 12,
        borderWidth: 1.5,
        borderColor: selected ? Colors.primary : Colors.border,
        padding: 16,
        alignItems: "center",
        minHeight: 96,
        justifyContent: "center",
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: selected ? Colors.primary : Colors.background,
          alignItems: "center",
          justifyContent: "center",
          marginBottom: 8,
        }}
      >
        <Ionicons
          name={event.iconName}
          size={22}
          color={selected ? Colors.white : Colors.textSecondary}
        />
      </View>
      <Text
        style={{
          fontSize: 12,
          fontWeight: "500",
          color: selected ? Colors.primary : Colors.textPrimary,
          textAlign: "center",
        }}
      >
        {event.label}
      </Text>
    </TouchableOpacity>
  );
}

export default function EventsSelectionScreen({ navigation, route }) {
  const params = route.params || {};
  const [selectedEvents, setSelectedEvents] = useState([]);

  const toggleEvent = (id) => {
    setSelectedEvents((prev) =>
      prev.includes(id) ? prev.filter((e) => e !== id) : [...prev, id]
    );
  };

  const handleContinue = () => {
    navigation.navigate("NotificationPrefs", { ...params, events: selectedEvents });
  };

  const pairs = [];
  for (let i = 0; i < COMPETITIVE_EVENTS.length; i += 2) {
    pairs.push(COMPETITIVE_EVENTS.slice(i, i + 2));
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <View style={{ flex: 1 }}>
        <View style={{ paddingHorizontal: 24, paddingTop: 16, paddingBottom: 12 }}>
          <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <BackButton onPress={() => navigation.goBack()} />
            <TouchableOpacity onPress={handleContinue} accessibilityLabel="Skip events selection" accessibilityRole="button">
              <Text style={{ fontSize: 15, color: Colors.textSecondary, fontWeight: "500" }}>Skip</Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 24, fontWeight: "700", color: Colors.textPrimary, marginBottom: 4 }}>
            Which events are you competing in?
          </Text>
          <Text style={{ fontSize: 15, color: Colors.textSecondary }}>Select as many as you want.</Text>
        </View>

        <FlatList
          data={pairs}
          keyExtractor={(_, i) => String(i)}
          renderItem={({ item }) => (
            <View style={{ flexDirection: "row" }}>
              {item.map((event) => (
                <EventCard
                  key={event.id}
                  event={event}
                  selected={selectedEvents.includes(event.id)}
                  onToggle={toggleEvent}
                />
              ))}
              {item.length === 1 && <View style={{ flex: 1, margin: 6 }} />}
            </View>
          )}
          contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: 16 }}
          showsVerticalScrollIndicator={false}
        />

        <View style={{ paddingHorizontal: 24, paddingBottom: 24, paddingTop: 12, borderTopWidth: 1, borderTopColor: Colors.border, backgroundColor: Colors.white }}>
          <PrimaryButton label="Continue" onPress={handleContinue} />
        </View>
      </View>
    </SafeAreaView>
  );
}
