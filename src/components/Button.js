import React from "react";
import { TouchableOpacity, Text, ActivityIndicator } from "react-native";
import { Colors } from "../constants/colors";

export function PrimaryButton({ label, onPress, disabled, loading, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[
        {
          backgroundColor: disabled ? Colors.border : Colors.primary,
          borderRadius: 999,
          paddingVertical: 16,
          alignItems: "center",
          justifyContent: "center",
          opacity: disabled ? 0.5 : 1,
        },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={Colors.white} />
      ) : (
        <Text
          style={{
            color: Colors.white,
            fontSize: 16,
            fontWeight: "600",
          }}
        >
          {label}
        </Text>
      )}
    </TouchableOpacity>
  );
}

export function OutlineButton({ label, onPress, icon, style }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={[
        {
          backgroundColor: Colors.white,
          borderRadius: 999,
          borderWidth: 1,
          borderColor: Colors.border,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "center",
          gap: 10,
        },
        style,
      ]}
    >
      {icon}
      <Text
        style={{
          color: Colors.textPrimary,
          fontSize: 16,
          fontWeight: "500",
        }}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function TextLink({ label, onPress, style }) {
  return (
    <TouchableOpacity onPress={onPress} accessibilityLabel={label} accessibilityRole="link">
      <Text
        style={[
          {
            color: Colors.primary,
            fontSize: 15,
            fontWeight: "500",
          },
          style,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );
}
