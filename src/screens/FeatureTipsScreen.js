import React, { useState, useRef } from "react";
import { View, Text, ScrollView, Dimensions } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { useUser } from "@clerk/clerk-expo";
import { markOnboardingComplete } from "../services/profile";
import { Colors } from "../constants/colors";
import { PrimaryButton } from "../components/Button";

const { width } = Dimensions.get("window");

const TIPS = [
  {
    eyebrow: "YOUR CHAPTER FEED",
    iconName: "megaphone",
    headline: "Stay updated with your chapter's latest announcements",
    description: "See posts, updates, and news from your chapter in one place.",
    mockup: {
      label: "Chapter Feed",
      headerIcon: "megaphone-outline",
      items: [
        { iconName: "trophy-outline", text: "Congratulations to our Regional winners!" },
        { iconName: "calendar-outline", text: "Next meeting: Friday at 3PM" },
        { iconName: "ribbon-outline", text: "State conference registration open" },
      ],
    },
  },
  {
    eyebrow: "EVENT CALENDAR",
    iconName: "calendar",
    headline: "Never miss a competition or deadline",
    description: "Track all your events, deadlines, and chapter meetings.",
    mockup: {
      label: "Upcoming Events",
      headerIcon: "calendar-outline",
      items: [
        { iconName: "trophy-outline", text: "Regional Competition — Jun 12" },
        { iconName: "alert-circle-outline", text: "Registration Deadline — Jun 5" },
        { iconName: "mic-outline", text: "Public Speaking Practice — Jun 8" },
      ],
    },
  },
  {
    eyebrow: "RESOURCE LIBRARY",
    iconName: "book",
    headline: "Access official FBLA documents anytime",
    description: "Study guides, rubrics, practice tests — all in one place.",
    mockup: {
      label: "Resources",
      headerIcon: "book-outline",
      items: [
        { iconName: "document-text-outline", text: "Competitive Event Study Guides" },
        { iconName: "people-outline", text: "Chapter Bylaws Template" },
        { iconName: "play-circle-outline", text: "Officer Training Videos" },
      ],
    },
  },
];

function PhoneMockup({ tip }) {
  return (
    <View
      style={{
        width: width * 0.72,
        backgroundColor: Colors.background,
        borderRadius: 24,
        borderWidth: 7,
        borderColor: Colors.textPrimary,
        overflow: "hidden",
        height: 260,
        alignSelf: "center",
      }}
    >
      {/* Mock header bar */}
      <View style={{ backgroundColor: Colors.primary, height: 36, paddingHorizontal: 14, flexDirection: "row", alignItems: "center", justifyContent: "space-between" }}>
        <Text style={{ color: Colors.white, fontSize: 12, fontWeight: "700" }}>{tip.mockup.label}</Text>
        <Ionicons name={tip.mockup.headerIcon} size={14} color={Colors.accent} />
      </View>
      {/* Mock content rows */}
      <View style={{ flex: 1, padding: 8, gap: 6 }}>
        {tip.mockup.items.map((item, i) => (
          <View
            key={i}
            style={{
              flexDirection: "row",
              alignItems: "center",
              backgroundColor: Colors.white,
              borderRadius: 8,
              padding: 10,
              gap: 8,
            }}
          >
            <View style={{ width: 28, height: 28, borderRadius: 14, backgroundColor: Colors.lightBlue, alignItems: "center", justifyContent: "center" }}>
              <Ionicons name={item.iconName} size={14} color={Colors.primary} />
            </View>
            <Text style={{ flex: 1, fontSize: 11, color: Colors.textPrimary, fontWeight: "500" }} numberOfLines={1}>
              {item.text}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

export default function FeatureTipsScreen({ navigation, route }) {
  const params = route.params || {};
  const { user } = useUser();
  const [currentIndex, setCurrentIndex] = useState(0);
  const scrollRef = useRef(null);

  const handleNext = async () => {
    if (currentIndex < TIPS.length - 1) {
      const nextIndex = currentIndex + 1;
      setCurrentIndex(nextIndex);
      scrollRef.current?.scrollTo({ x: nextIndex * width, animated: true });
    } else {
      try {
        if (user) await markOnboardingComplete(user.id);
      } catch (e) {
        console.error("Could not mark onboarding complete:", e);
      }
      navigation.reset({ index: 0, routes: [{ name: "Main", params }] });
    }
  };

  const tip = TIPS[currentIndex];

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      {/* Dot indicators */}
      <View style={{ flexDirection: "row", justifyContent: "center", gap: 8, paddingTop: 20, paddingBottom: 8 }}>
        {TIPS.map((_, i) => (
          <View
            key={i}
            style={{
              width: i === currentIndex ? 24 : 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: i === currentIndex ? Colors.primary : Colors.border,
            }}
          />
        ))}
      </View>

      {/* Slides */}
      <ScrollView
        ref={scrollRef}
        horizontal
        pagingEnabled
        scrollEnabled={false}
        showsHorizontalScrollIndicator={false}
        style={{ flex: 1 }}
      >
        {TIPS.map((t, index) => (
          <View key={index} style={{ width, paddingHorizontal: 24, paddingTop: 24 }}>
            {/* Eyebrow + icon */}
            <View style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 12 }}>
              <Ionicons name={t.iconName} size={14} color={Colors.textSecondary} />
              <Text style={{ fontSize: 12, color: Colors.textSecondary, fontWeight: "600", letterSpacing: 1 }}>
                {t.eyebrow}
              </Text>
            </View>
            <Text style={{ fontSize: 22, fontWeight: "700", color: Colors.textPrimary, marginBottom: 8, lineHeight: 30 }}>
              {t.headline}
            </Text>
            <Text style={{ fontSize: 15, color: Colors.textSecondary, marginBottom: 28 }}>
              {t.description}
            </Text>
            <PhoneMockup tip={t} />
          </View>
        ))}
      </ScrollView>

      <View style={{ paddingHorizontal: 24, paddingBottom: 32, paddingTop: 16 }}>
        <PrimaryButton
          label={currentIndex === TIPS.length - 1 ? "Get Started" : "Continue"}
          onPress={handleNext}
        />
      </View>
    </SafeAreaView>
  );
}
