import React, { useState } from "react";
import { View, Text } from "react-native";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { InputField } from "../components/Input";
import { PrimaryButton, TextLink } from "../components/Button";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function EmailSignInScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [touched, setTouched] = useState(false);

  const isValid = EMAIL_REGEX.test(email);
  const error = touched && !isValid ? "Please enter a valid email address" : "";

  const handleContinue = () => {
    if (!isValid) {
      setTouched(true);
      return;
    }
    navigation.navigate("Password", { email });
  };

  return (
    <ScreenWrapper>
      {/* Header */}
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
        <View />
      </View>

      {/* Headline */}
      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 }}>
        What's your email?
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 32 }}>
        We'll use this to sign you in or create your account.
      </Text>

      {/* Email Input */}
      <InputField
        label="Email address"
        placeholder="you@example.com"
        value={email}
        onChangeText={(text) => {
          setEmail(text);
          if (touched) setTouched(true);
        }}
        onBlur={() => setTouched(true)}
        error={error}
        keyboardType="email-address"
        autoComplete="email"
        returnKeyType="done"
        onSubmitEditing={handleContinue}
      />

      {/* Continue Button */}
      <PrimaryButton
        label="Continue"
        onPress={handleContinue}
        disabled={!isValid}
        style={{ marginBottom: 20 }}
      />

      {/* Sign up link */}
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 4 }}>
        <Text style={{ fontSize: 15, color: Colors.textSecondary }}>Don't have an account?</Text>
        <TextLink
          label="Sign up"
          onPress={() => navigation.navigate("Password", { email, isNewUser: true })}
        />
      </View>
    </ScreenWrapper>
  );
}
