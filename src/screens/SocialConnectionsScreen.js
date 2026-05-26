import React, { useState } from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { PrimaryButton } from "../components/Button";

const PLATFORMS = [
  { id: "instagram", iconName: "logo-instagram", label: "Instagram", color: "#E1306C" },
  { id: "twitter", iconName: "logo-twitter", label: "X / Twitter", color: "#1D9BF0" },
  { id: "facebook", iconName: "logo-facebook", label: "Facebook", color: "#1877F2" },
];

function PlatformRow({ platform, connected, onConnect, onDisconnect }) {
  return (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: Colors.border,
      }}
    >
      <View
        style={{
          width: 44,
          height: 44,
          borderRadius: 22,
          backgroundColor: connected ? `${platform.color}18` : Colors.background,
          alignItems: "center",
          justifyContent: "center",
          marginRight: 14,
        }}
      >
        <Ionicons
          name={platform.iconName}
          size={22}
          color={connected ? platform.color : Colors.textSecondary}
        />
      </View>

      <Text style={{ flex: 1, fontSize: 16, fontWeight: "500", color: Colors.textPrimary }}>
        {platform.label}
      </Text>

      {connected ? (
        <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Ionicons name="checkmark-circle" size={16} color={Colors.green} />
          <Text style={{ color: Colors.green, fontSize: 14, fontWeight: "500" }}>Connected</Text>
          <TouchableOpacity onPress={onDisconnect} accessibilityLabel={`Disconnect ${platform.label}`} style={{ marginLeft: 4 }}>
            <Ionicons name="close-circle-outline" size={18} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          onPress={onConnect}
          accessibilityLabel={`Connect ${platform.label}`}
          accessibilityRole="button"
          style={{
            borderWidth: 1.5,
            borderColor: Colors.primary,
            borderRadius: 999,
            paddingHorizontal: 16,
            paddingVertical: 8,
          }}
        >
          <Text style={{ color: Colors.primary, fontSize: 14, fontWeight: "600" }}>Connect</Text>
        </TouchableOpacity>
      )}
    </View>
  );
}

export default function SocialConnectionsScreen({ navigation, route }) {
  const params = route.params || {};
  const [connected, setConnected] = useState({});

  const toggleConnect = (id) => setConnected((prev) => ({ ...prev, [id]: !prev[id] }));

  const handleContinue = () => {
    navigation.navigate("Loading", { ...params, social: connected });
  };

  return (
    <ScreenWrapper>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
        <TouchableOpacity onPress={handleContinue} accessibilityLabel="Skip social media" accessibilityRole="button">
          <Text style={{ fontSize: 15, color: Colors.textSecondary, fontWeight: "500" }}>Skip</Text>
        </TouchableOpacity>
      </View>

      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 }}>
        Connect your chapter's social media
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 32 }}>
        We'll show your chapter's posts in your news feed
      </Text>

      <View style={{ backgroundColor: Colors.white, borderRadius: 12, borderWidth: 1, borderColor: Colors.border, overflow: "hidden", marginBottom: 32 }}>
        {PLATFORMS.map((platform) => (
          <View key={platform.id} style={{ paddingHorizontal: 16 }}>
            <PlatformRow
              platform={platform}
              connected={!!connected[platform.id]}
              onConnect={() => toggleConnect(platform.id)}
              onDisconnect={() => toggleConnect(platform.id)}
            />
          </View>
        ))}
      </View>

      <PrimaryButton label="Continue" onPress={handleContinue} />
    </ScreenWrapper>
  );
}
