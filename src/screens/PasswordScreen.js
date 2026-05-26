import React, { useState } from "react";
import { View, Text } from "react-native";
import { useSignIn, useSignUp } from "@clerk/clerk-expo";
import { Colors } from "../constants/colors";
import { ScreenWrapper } from "../components/ScreenWrapper";
import { BackButton } from "../components/BackButton";
import { InputField, PasswordStrengthBar } from "../components/Input";
import { PrimaryButton } from "../components/Button";

export default function PasswordScreen({ navigation, route }) {
  const { email, isNewUser } = route.params || {};

  const { signIn, setActive: setSignInActive, isLoaded: signInLoaded } = useSignIn();
  const { signUp, setActive: setSignUpActive, isLoaded: signUpLoaded } = useSignUp();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordTouched, setPasswordTouched] = useState(false);
  const [confirmTouched, setConfirmTouched] = useState(false);
  const [loading, setLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  const passwordError =
    passwordTouched && password.length < 8
      ? "Password must be at least 8 characters"
      : "";

  const confirmError =
    confirmTouched && password !== confirmPassword
      ? "Passwords do not match"
      : "";

  const isValid = isNewUser
    ? password.length >= 8 && password === confirmPassword
    : password.length >= 8;

  const handleSignIn = async () => {
    if (!signInLoaded) return;
    setLoading(true);
    setAuthError("");
    try {
      const result = await signIn.create({ identifier: email, password });
      if (result.status === "complete") {
        await setSignInActive({ session: result.createdSessionId });
        navigation.navigate("Main");
      }
    } catch (e) {
      setAuthError(e.errors?.[0]?.longMessage ?? "Incorrect email or password.");
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async () => {
    if (!signUpLoaded) return;
    setLoading(true);
    setAuthError("");
    try {
      await signUp.create({ emailAddress: email, password });
      await signUp.prepareEmailAddressVerification({ strategy: "email_code" });
      navigation.navigate("VerifyEmail", { email });
    } catch (e) {
      setAuthError(e.errors?.[0]?.longMessage ?? "Sign up failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = () => {
    setPasswordTouched(true);
    if (isNewUser) setConfirmTouched(true);
    if (!isValid) return;
    isNewUser ? handleSignUp() : handleSignIn();
  };

  return (
    <ScreenWrapper>
      <View style={{ flexDirection: "row", marginBottom: 32 }}>
        <BackButton onPress={() => navigation.goBack()} />
      </View>

      <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 4 }}>
        {isNewUser ? "Create your password" : "Welcome back"}
      </Text>
      <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 8 }}>{email}</Text>
      <View style={{ height: 24 }} />

      <InputField
        label="Password"
        placeholder="Enter your password"
        value={password}
        onChangeText={(t) => { setPassword(t); setAuthError(""); }}
        onBlur={() => setPasswordTouched(true)}
        error={passwordError}
        secureTextEntry
        autoComplete="password"
        returnKeyType={isNewUser ? "next" : "done"}
        onSubmitEditing={isNewUser ? undefined : handleSubmit}
      />

      {isNewUser && <PasswordStrengthBar password={password} />}

      {isNewUser && (
        <InputField
          label="Confirm Password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChangeText={setConfirmPassword}
          onBlur={() => setConfirmTouched(true)}
          error={confirmError}
          secureTextEntry
          autoComplete="password"
          returnKeyType="done"
          onSubmitEditing={handleSubmit}
        />
      )}

      {authError ? (
        <Text style={{ color: Colors.error, fontSize: 14, marginBottom: 12 }}>{authError}</Text>
      ) : null}

      <View style={{ height: 8 }} />

      <PrimaryButton
        label={loading ? "Please wait…" : isNewUser ? "Create Account" : "Sign In"}
        onPress={handleSubmit}
        disabled={!isValid || loading}
      />
    </ScreenWrapper>
  );
}
