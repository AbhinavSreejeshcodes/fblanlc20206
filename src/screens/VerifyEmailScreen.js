import React, { useState } from "react";
import { View, Text } from "react-native";
import { useSignUp } from "@clerk/clerk-expo";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { InputField } from "../components/Input";
import { PrimaryButton, TextLink } from "../components/Button";

export default function VerifyEmailScreen({ navigation, route }) {
  const { email } = route.params || {};
  const { signUp, setActive, isLoaded } = useSignUp();

  const [code, setCode] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleVerify = async () => {
    if (!isLoaded || code.length < 6) return;
    setLoading(true);
    setError("");
    try {
      const result = await signUp.attemptEmailAddressVerification({ code });
      if (result.status === "complete") {
        await setActive({ session: result.createdSessionId });
        navigation.navigate("RoleSelection");
      } else {
        setError("Verification incomplete. Please try again.");
      }
    } catch (e) {
      setError(e.errors?.[0]?.longMessage ?? "Invalid code. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!isLoaded) return;
    try {
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
    } catch {}
  };

  return (
    <ScreenWrapper>
      <View style={{ flexDirection: "row", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8 }}>
        Check your email
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 32 }}>
        We sent a 6-digit code to{" "}
        <Text style={{ color: Colors.textPrimary, fontWeight: "500" }}>{email}</Text>
      </Text>

      <InputField
        label="Verification code"
        placeholder="000000"
        value={code}
        onChangeText={(t) => {
          setCode(t.replace(/\D/g, "").slice(0, 6));
          setError("");
        }}
        error={error}
        keyboardType="number-pad"
        returnKeyType="done"
        onSubmitEditing={handleVerify}
      />

      <PrimaryButton
        label={loading ? "Verifying…" : "Verify Email"}
        onPress={handleVerify}
        disabled={code.length < 6 || loading}
        style={{ marginBottom: 20 }}
      />

      <View style={{ flexDirection: "row", justifyContent: "center", gap: 4 }}>
        <Text style={{ fontSize: 15, color: Colors.textSecondary }}>Didn't receive it?</Text>
        <TextLink label="Resend code" onPress={handleResend} />
      </View>
    </ScreenWrapper>
  );
}
