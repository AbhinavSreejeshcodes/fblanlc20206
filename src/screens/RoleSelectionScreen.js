import React, { useState, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { PrimaryButton } from "../components/Button";

const ROLES = [
  {
    id: "member",
    iconName: "trophy-outline",
    title: "Member",
    subtitle: "Compete, connect, and grow with FBLA",
  },
  {
    id: "officer",
    iconName: "ribbon-outline",
    title: "Chapter Officer",
    subtitle: "Lead your chapter and manage events",
  },
  {
    id: "adviser",
    iconName: "school-outline",
    title: "Adviser",
    subtitle: "Guide your chapter and support members",
  },
];

function RoleCard({ role, selected, onSelect }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const checkmarkScale = useRef(new Animated.Value(0)).current;
  const iconBounce = useRef(new Animated.Value(1)).current;
  const borderAnim = useRef(new Animated.Value(selected ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(borderAnim, {
      toValue: selected ? 1 : 0,
      duration: 120,
      useNativeDriver: false,
    }).start();

    if (selected) {
      Animated.spring(checkmarkScale, {
        toValue: 1,
        stiffness: 700,
        damping: 28,
        useNativeDriver: true,
      }).start();

      Animated.sequence([
        Animated.spring(iconBounce, {
          toValue: 1.18,
          stiffness: 900,
          damping: 18,
          useNativeDriver: true,
        }),
        Animated.spring(iconBounce, {
          toValue: 1,
          stiffness: 600,
          damping: 20,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      Animated.timing(checkmarkScale, {
        toValue: 0,
        duration: 80,
        useNativeDriver: true,
      }).start();
    }
  }, [selected]);

  const handlePress = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        stiffness: 800,
        damping: 30,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        stiffness: 500,
        damping: 22,
        useNativeDriver: true,
      }),
    ]).start();
    onSelect(role.id);
  };

  const borderColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.border, Colors.primary],
  });

  const backgroundColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.white, Colors.lightBlue],
  });

  const iconBgColor = borderAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [Colors.background, Colors.primary],
  });

  return (
    <Animated.View style={{ transform: [{ scale: scaleAnim }], marginBottom: 12 }}>
      <TouchableOpacity
        onPress={handlePress}
        accessibilityLabel={`Select role: ${role.title}`}
        accessibilityRole="radio"
        accessibilityState={{ selected }}
        activeOpacity={1}
      >
        <Animated.View
          style={{
            borderRadius: 12,
            borderWidth: 1.5,
            borderColor,
            backgroundColor,
            padding: 16,
            flexDirection: "row",
            alignItems: "center",
            gap: 16,
          }}
        >
          {/* Outer: JS-driver color. Inner: native-driver scale. Never mix on one node. */}
          <Animated.View
            style={{
              width: 48,
              height: 48,
              borderRadius: 24,
              backgroundColor: iconBgColor,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Animated.View style={{ transform: [{ scale: iconBounce }] }}>
              <Ionicons
                name={role.iconName}
                size={24}
                color={selected ? Colors.white : Colors.textSecondary}
              />
            </Animated.View>
          </Animated.View>

          <View style={{ flex: 1 }}>
            <Text style={{ fontSize: 16, fontWeight: "600", color: Colors.textPrimary, marginBottom: 2 }}>
              {role.title}
            </Text>
            <Text style={{ fontSize: 14, color: Colors.textSecondary }}>{role.subtitle}</Text>
          </View>

          <Animated.View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              backgroundColor: Colors.primary,
              alignItems: "center",
              justifyContent: "center",
              transform: [{ scale: checkmarkScale }],
            }}
          >
            <Ionicons name="checkmark" size={14} color={Colors.white} />
          </Animated.View>
        </Animated.View>
      </TouchableOpacity>
    </Animated.View>
  );
}

export default function RoleSelectionScreen({ navigation, route }) {
  const params = route.params || {};
  const [selectedRole, setSelectedRole] = useState(null);

  return (
    <ScreenWrapper>
      <View style={{ flexDirection: "row", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 }}>
        What's your role in FBLA?
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 32 }}>
        This helps us personalize your experience.
      </Text>

      {ROLES.map((role) => (
        <RoleCard
          key={role.id}
          role={role}
          selected={selectedRole === role.id}
          onSelect={setSelectedRole}
        />
      ))}

      <View style={{ flex: 1, minHeight: 24 }} />

      <PrimaryButton
        label="Continue"
        onPress={() => navigation.navigate("ProfileSetup", { ...params, role: selectedRole })}
        disabled={!selectedRole}
      />
    </ScreenWrapper>
  );
}
