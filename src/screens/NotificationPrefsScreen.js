import React, { useState } from "react";
import { View, Text, Switch } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { PrimaryButton } from "../components/Button";

const NOTIFICATIONS = [
  {
    id: "competitions",
    iconName: "alarm-outline",
    label: "Competition reminders",
    description: "Get alerts before deadlines and events",
  },
  {
    id: "announcements",
    iconName: "megaphone-outline",
    label: "Chapter announcements",
    description: "Stay updated with your chapter's news",
  },
  {
    id: "national",
    iconName: "globe-outline",
    label: "National news & updates",
    description: "FBLA national news and announcements",
  },
  {
    id: "social",
    iconName: "share-social-outline",
    label: "Social media activity",
    description: "Activity from your chapter's social pages",
  },
];

function ToggleRow({ item, value, onChange }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 14,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
      }}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 19,
          backgroundColor: value ? Colors.lightBlue : Colors.background,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 14,
        }}
      >
        <Ionicons
          name={item.iconName}
          size={19}
          color={value ? Colors.primary : Colors.textSecondary}
        />
      </View>
      <View style={{ flex: 1, marginRight: 12 }}>
        <Text style={{ fontSize: 15, fontWeight: "500", color: Colors.textPrimary, marginBottom: 2 }}>
          {item.label}
        </Text>
        <Text style={{ fontSize: 13, color: Colors.textSecondary }}>{item.description}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: Colors.border, true: Colors.primary }}
        thumbColor={Colors.white}
        accessibilityLabel={item.label}
        accessibilityRole="switch"
        accessibilityState={{ checked: value }}
      />
    </View>
  );
}

export default function NotificationPrefsScreen({ navigation, route }) {
  const params = route.params || {};
  const [prefs, setPrefs] = useState({
    competitions: true,
    announcements: true,
    national: true,
    social: false,
  });

  const togglePref = (id) => setPrefs((prev) => ({ ...prev, [id]: !prev[id] }));

  return (
    <ScreenWrapper>
      <View style={{ flexDirection: "row", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 }}>
        Stay in the loop
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 32 }}>
        Choose what you want to be notified about
      </Text>

      <View style={{ backgroundColor: Colors.white, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, overflow: "hidden", marginBottom: 32 }}>
        {NOTIFICATIONS.map((item) => (
          <View key={item.id} style={{ paddingHorizontal: 16 }}>
            <ToggleRow item={item} value={prefs[item.id]} onChange={() => togglePref(item.id)} />
          </View>
        ))}
      </View>

      <PrimaryButton
        label="Continue"
        onPress={() => navigation.navigate("SocialConnections", { ...params, notifications: prefs })}
      />
    </ScreenWrapper>
  );
}
