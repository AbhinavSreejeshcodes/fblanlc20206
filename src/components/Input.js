import React, { useState } from "react";
import { View, TextInput, Text, TouchableOpacity } from "react-native";
import { Colors } from "../constants/colors";

export function InputField({
  label,
  placeholder,
  value,
  onChangeText,
  onBlur,
  error,
  keyboardType,
  secureTextEntry,
  autoCapitalize = "none",
  autoComplete,
  returnKeyType,
  onSubmitEditing,
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = secureTextEntry !== undefined;

  return (
    <View style={{ marginBottom: 16 }}>
      {label && (
        <Text
          style={{
            fontSize: 13,
            color: Colors.textSecondary,
            marginBottom: 6,
            fontWeight: "500",
          }}
        >
          {label}
        </Text>
      )}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          borderWidth: 1.5,
          borderColor: error ? Colors.error : focused ? Colors.primary : Colors.border,
          borderRadius: 12,
          backgroundColor: Colors.white,
          paddingHorizontal: 16,
        }}
      >
        <TextInput
          style={{
            flex: 1,
            height: 52,
            fontSize: 15,
            color: Colors.textPrimary,
          }}
          placeholder={placeholder}
          placeholderTextColor={Colors.textSecondary}
          value={value}
          onChangeText={onChangeText}
          onFocus={() => setFocused(true)}
          onBlur={() => {
            setFocused(false);
            onBlur && onBlur();
          }}
          keyboardType={keyboardType}
          secureTextEntry={isPassword ? !showPassword : false}
          autoCapitalize={autoCapitalize}
          autoComplete={autoComplete}
          returnKeyType={returnKeyType}
          onSubmitEditing={onSubmitEditing}
          accessibilityLabel={label || placeholder}
        />
        {isPassword && (
          <TouchableOpacity
            onPress={() => setShowPassword(!showPassword)}
            accessibilityLabel={showPassword ? "Hide password" : "Show password"}
          >
            <Text style={{ fontSize: 13, color: Colors.primary, fontWeight: "500" }}>
              {showPassword ? "Hide" : "Show"}
            </Text>
          </TouchableOpacity>
        )}
      </View>
      {error && (
        <Text style={{ fontSize: 12, color: Colors.error, marginTop: 4 }}>{error}</Text>
      )}
    </View>
  );
}

export function PasswordStrengthBar({ password }) {
  const getStrength = (pwd) => {
    if (!pwd) return 0;
    let score = 0;
    if (pwd.length >= 8) score++;
    if (/[A-Z]/.test(pwd)) score++;
    if (/[0-9]/.test(pwd)) score++;
    if (/[^A-Za-z0-9]/.test(pwd)) score++;
    return score;
  };

  const strength = getStrength(password);
  const labels = ["", "Weak", "Fair", "Good", "Strong"];
  const colors = [Colors.border, Colors.error, Colors.accent, Colors.accent, Colors.primary];

  if (!password) return null;

  return (
    <View style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: "row", gap: 4, marginBottom: 4 }}>
        {[1, 2, 3, 4].map((i) => (
          <View
            key={i}
            style={{
              flex: 1,
              height: 4,
              borderRadius: 2,
              backgroundColor: i <= strength ? colors[strength] : Colors.border,
            }}
          />
        ))}
      </View>
      <Text style={{ fontSize: 12, color: colors[strength] }}>{labels[strength]}</Text>
    </View>
  );
}
