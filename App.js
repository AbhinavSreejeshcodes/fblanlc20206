import "./global.css";
import React, { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { ClerkProvider, useAuth } from "@clerk/clerk-expo";
import { useFonts } from "expo-font";
import {
  SpaceGrotesk_300Light,
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from "@expo-google-fonts/space-grotesk";
import { tokenCache } from "./src/lib/clerk";
import { getProfile } from "./src/services/profile";
import AppNavigator from "./src/navigation/AppNavigator";
import { Colors } from "./src/constants/colors";

const CUSTOM_FONTS = {
  "SpaceGrotesk-Light":    SpaceGrotesk_300Light,
  "SpaceGrotesk-Regular":  SpaceGrotesk_400Regular,
  "SpaceGrotesk-Medium":   SpaceGrotesk_500Medium,
  "SpaceGrotesk-SemiBold": SpaceGrotesk_600SemiBold,
  "SpaceGrotesk-Bold":     SpaceGrotesk_700Bold,
};

const CLERK_KEY = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY ?? "";

function AppRoot() {
  const { isLoaded, isSignedIn, userId } = useAuth();
  const [initialRoute, setInitialRoute] = useState(null);
  const [fontsLoaded] = useFonts(CUSTOM_FONTS);

  useEffect(() => {
    if (!isLoaded) return;

    if (!isSignedIn) {
      setInitialRoute("Landing");
      return;
    }

    getProfile(userId)
      .then((profile) => {
        setInitialRoute(profile?.onboarding_complete ? "Main" : "RoleSelection");
      })
      .catch(() => setInitialRoute("RoleSelection"));
  }, [isLoaded, isSignedIn, userId]);

  if (!initialRoute || !fontsLoaded) {
    return (
      <View style={{ flex: 1, backgroundColor: Colors.white, alignItems: "center", justifyContent: "center" }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return <AppNavigator initialRoute={initialRoute} />;
}

export default function App() {
  return (
    <ClerkProvider publishableKey={CLERK_KEY} tokenCache={tokenCache}>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <AppRoot />
      </GestureHandlerRootView>
    </ClerkProvider>
  );
}
