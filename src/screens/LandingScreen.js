import React, { useState } from "react";
import { View, Text, TouchableOpacity, Linking, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import * as ExpoLinking from "expo-linking";
import { useOAuth } from "@clerk/clerk-expo";
import { Colors } from "../constants/colors";
import { FBLALogo, HeroIllustration } from "../components/FBLALogo";
import { GoogleIcon } from "../components/icons/GoogleIcon";

function AuthButton({ onPress, label, accessibilityLabel, children, loading }) {
  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={loading}
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="button"
      style={{
        backgroundColor: Colors.white,
        borderRadius: 999,
        borderWidth: 1,
        borderColor: Colors.border,
        paddingVertical: 15,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "center",
        gap: 12,
        opacity: loading ? 0.6 : 1,
      }}
    >
      {children}
      <Text style={{ color: Colors.textPrimary, fontSize: 16, fontWeight: "500" }}>{label}</Text>
    </TouchableOpacity>
  );
}

export default function LandingScreen({ navigation }) {
  const [oauthLoading, setOauthLoading] = useState(null);

  const { startOAuthFlow: startGoogleOAuth } = useOAuth({ strategy: "oauth_google" });
  const { startOAuthFlow: startAppleOAuth } = useOAuth({ strategy: "oauth_apple" });

  const handleOAuth = async (strategy, startFlow) => {
    setOauthLoading(strategy);
    try {
      const redirectUrl = ExpoLinking.createURL("/oauth-native-callback");
      const { createdSessionId, signUp, setActive } = await startFlow({ redirectUrl });

      if (createdSessionId) {
        await setActive({ session: createdSessionId });
        // New user (signUp flow completed) → onboarding; existing user → home
        const isNew = !!signUp?.createdUserId;
        navigation.navigate(isNew ? "RoleSelection" : "Main");
      }
    } catch (e) {
      Alert.alert("Sign in failed", e.errors?.[0]?.longMessage ?? "Something went wrong. Please try again.");
    } finally {
      setOauthLoading(null);
    }
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <View style={{ flex: 1, paddingHorizontal: 24 }}>
        {/* Logo */}
        <View style={{ paddingTop: 16, paddingBottom: 8 }}>
          <FBLALogo size="lg" />
        </View>

        <Text
          style={{
            fontSize: 28,
            fontWeight: "600",
            color: Colors.textPrimary,
            marginBottom: 8,
            lineHeight: 36,
          }}
        >
          Lead. Connect. Succeed.
        </Text>
        <Text
          style={{
            fontSize: 20,
            color: Colors.textSecondary,
            marginBottom: 32,
            fontWeight: "500",
          }}
        >
          Sign in to your FBLA account
        </Text>

        <HeroIllustration />

        {/* Auth Buttons */}
        <View style={{ gap: 12, marginTop: 20 }}>
          <AuthButton
            label="Continue with Google"
            accessibilityLabel="Continue with Google"
            loading={oauthLoading === "google"}
            onPress={() => handleOAuth("google", startGoogleOAuth)}
          >
            <GoogleIcon size={20} />
          </AuthButton>

          <AuthButton
            label="Continue with Apple"
            accessibilityLabel="Continue with Apple"
            loading={oauthLoading === "apple"}
            onPress={() => handleOAuth("apple", startAppleOAuth)}
          >
            <Ionicons name="logo-apple" size={22} color="#000000" />
          </AuthButton>

          <AuthButton
            label="Continue with Email"
            accessibilityLabel="Continue with Email"
            onPress={() => navigation.navigate("EmailSignIn")}
          >
            <Ionicons name="mail-outline" size={20} color={Colors.textSecondary} />
          </AuthButton>
        </View>

        {/* Legal */}
        <View
          style={{
            marginTop: 224,
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "center",
          }}
        >
          <Text style={{ fontSize: 12, color: Colors.textSecondary, textAlign: "center" }}>
            By continuing, you agree to the FBLA{" "}
          </Text>
          <TouchableOpacity
            onPress={() => Linking.openURL("https://www.fbla.org/terms")}
            accessibilityLabel="Terms of Service"
          >
            <Text style={{ fontSize: 12, color: Colors.primary }}>Terms of Service</Text>
          </TouchableOpacity>
          <Text style={{ fontSize: 12, color: Colors.textSecondary }}>{" "}and{" "}</Text>
          <TouchableOpacity
            onPress={() => Linking.openURL("https://www.fbla.org/privacy")}
            accessibilityLabel="Privacy Policy"
          >
            <Text style={{ fontSize: 12, color: Colors.primary }}>Privacy Policy</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
}
