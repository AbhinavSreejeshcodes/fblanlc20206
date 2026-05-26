import React, { useEffect } from "react";
import { View, Text, ActivityIndicator } from "react-native";
import { useUser } from "@clerk/clerk-expo";
import { upsertProfile } from "../services/profile";
import { Colors } from "../constants/colors";

export default function LoadingScreen({ navigation, route }) {
  const params = route.params || {};
  const { user } = useUser();

  useEffect(() => {
    let cancelled = false;

    async function setup() {
      if (user) {
        try {
          await upsertProfile(user.id, {
            email: user.primaryEmailAddress?.emailAddress,
            role: params.role,
            full_name: params.profile?.fullName,
            school_name: params.profile?.schoolName,
            chapter_number: params.profile?.chapterNumber,
            grade_level: params.profile?.gradeLevel,
            state: params.profile?.state,
            events: params.events ?? [],
            notifications: params.notifications ?? {},
          });
        } catch (e) {
          console.error("Profile save failed:", e);
        }
      }
      if (!cancelled) navigation.navigate("FeatureTips", params);
    }

    const timer = setTimeout(setup, 1500);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [user]);

  return (
    <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.5)", alignItems: "center", justifyContent: "center" }}>
      <View
        style={{
          backgroundColor: Colors.white,
          borderRadius: 20,
          padding: 40,
          alignItems: "center",
          width: "80%",
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.15,
          shadowRadius: 12,
          elevation: 8,
        }}
      >
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginBottom: 20 }} />
        <Text style={{ fontSize: 18, fontWeight: "600", color: Colors.textPrimary, textAlign: "center" }}>
          Setting up your FBLA experience…
        </Text>
      </View>
    </View>
  );
}
