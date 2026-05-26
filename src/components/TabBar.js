import React, { useRef, useEffect } from "react";
import {
  View,
  TouchableOpacity,
  Animated,
  Dimensions,
  StyleSheet,
  Image,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  HomeIcon as HomeOutline,
  CalendarDaysIcon as CalendarOutline,
  MegaphoneIcon as MegaphoneOutline,
  BookOpenIcon as BookOutline,
  UserCircleIcon as UserOutline,
} from "react-native-heroicons/outline";
import {
  HomeIcon as HomeSolid,
  CalendarDaysIcon as CalendarSolid,
  MegaphoneIcon as MegaphoneSolid,
  BookOpenIcon as BookSolid,
  UserCircleIcon as UserSolid,
} from "react-native-heroicons/solid";
import * as Haptics from "expo-haptics";
import { useUser } from "@clerk/clerk-expo";
import { Colors } from "../constants/colors";

const { width: SCREEN_W } = Dimensions.get("window");

const H_MARGIN   = 20;
const COMPACT_W  = 310;
const FULL_W     = SCREEN_W - H_MARGIN * 2;
const COMPACT_H  = 56;
const FULL_H     = 68;
const RADIUS     = 50;   // always forces pill shape across both height states
const ICON_SIZE  = 24;
const AVATAR_SZ  = 28;

const ICONS = {
  Home:      { Active: HomeSolid,      Inactive: HomeOutline      },
  Calendar:  { Active: CalendarSolid,  Inactive: CalendarOutline  },
  Feed:      { Active: MegaphoneSolid, Inactive: MegaphoneOutline },
  Resources: { Active: BookSolid,      Inactive: BookOutline      },
  Profile:   { Active: UserSolid,      Inactive: UserOutline      },
};

// Pill expand: smooth, unhurried open
const EXPAND = { stiffness: 220, damping: 32, mass: 1.0, useNativeDriver: false };
// Pill shrink: slow, gentle settle back
const SHRINK = { stiffness: 80,  damping: 24, mass: 1.3, useNativeDriver: false };
// Icon tap
const ICON_SNAP   = { stiffness: 800, damping: 20, useNativeDriver: true };
const ICON_SETTLE = { stiffness: 300, damping: 26, useNativeDriver: true };

export function CustomTabBar({ state, navigation }) {
  const insets       = useSafeAreaInsets();
  const { user }     = useUser();
  const bottomOffset = Math.max(insets.bottom, 12) + 8;

  const pillW  = useRef(new Animated.Value(COMPACT_W)).current;
  const pillH  = useRef(new Animated.Value(COMPACT_H)).current;
  const scales = useRef(
    state.routes.map((_, i) => new Animated.Value(i === state.index ? 1.05 : 1))
  ).current;

  // Keep icon scales correct on programmatic navigation
  useEffect(() => {
    scales.forEach((anim, i) => {
      Animated.spring(anim, {
        toValue: i === state.index ? 1.05 : 1,
        stiffness: 500,
        damping: 28,
        useNativeDriver: true,
      }).start();
    });
  }, [state.index]);

  const handlePress = (index, routeName) => {
    if (state.index === index) return;

    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);

    // Stop any in-progress size animation before restarting
    pillW.stopAnimation();
    pillH.stopAnimation();

    // Expand → contract on both axes in parallel
    Animated.parallel([
      Animated.sequence([
        Animated.spring(pillW, { toValue: FULL_W,    ...EXPAND }),
        Animated.spring(pillW, { toValue: COMPACT_W, ...SHRINK }),
      ]),
      Animated.sequence([
        Animated.spring(pillH, { toValue: FULL_H,    ...EXPAND }),
        Animated.spring(pillH, { toValue: COMPACT_H, ...SHRINK }),
      ]),
    ]).start();

    // Tapped icon: compress → release
    Animated.sequence([
      Animated.spring(scales[index], { toValue: 0.7,  ...ICON_SNAP   }),
      Animated.spring(scales[index], { toValue: 1.05, ...ICON_SETTLE }),
    ]).start();

    navigation.navigate(routeName);
  };

  return (
    <View style={[styles.wrapper, { bottom: bottomOffset }]}>
      {/*
        Outer Animated.View owns the animated dimensions + shadow.
        No overflow:hidden here so the shadow renders correctly on iOS.
      */}
      <Animated.View style={[styles.pillShadow, { width: pillW, height: pillH }]}>
        {/*
          Inner View fills the outer via absoluteFill.
          overflow:hidden clips the gloss + icons to the pill shape.
        */}
        <View style={styles.pillInner}>
          <View style={styles.gloss} pointerEvents="none" />

          {/* Icon row — flex:1 tabs spread naturally as pill width changes */}
          <View style={styles.iconRow}>
            {state.routes.map((route, index) => {
              const focused    = state.index === index;
              const isProfile  = route.name === "Profile";
              const avatarUrl  = user?.imageUrl;
              const { Active: ActiveIcon, Inactive: InactiveIcon } = ICONS[route.name];
              const Icon       = focused ? ActiveIcon : InactiveIcon;

              return (
                <TouchableOpacity
                  key={route.key}
                  onPress={() => handlePress(index, route.name)}
                  style={styles.tab}
                  activeOpacity={1}
                  accessibilityRole="tab"
                  accessibilityLabel={route.name}
                  accessibilityState={{ selected: focused }}
                >
                  <Animated.View style={{ transform: [{ scale: scales[index] }] }}>
                    {isProfile && avatarUrl ? (
                      <View style={[
                        styles.avatarRing,
                        focused && { borderColor: Colors.primary },
                      ]}>
                        <Image source={{ uri: avatarUrl }} style={styles.avatarImg} />
                      </View>
                    ) : (
                      <Icon
                        size={ICON_SIZE}
                        color={focused ? Colors.primary : "#000000"}
                      />
                    )}
                  </Animated.View>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: "absolute",
    left: H_MARGIN,
    right: H_MARGIN,
    alignItems: "center",   // keeps the compact pill centered horizontally
  },

  // Outer: carries shadow, no overflow clip
  pillShadow: {
    borderRadius: RADIUS,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.13,
    shadowRadius: 22,
    elevation: 12,
  },

  // Inner: clips content to pill shape
  pillInner: {
    ...StyleSheet.absoluteFillObject,
    borderRadius: RADIUS,
    backgroundColor: "rgba(255,255,255,0.72)",
    borderWidth: 1,
    borderColor: "rgba(255,255,255,0.92)",
    overflow: "hidden",
  },

  gloss: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "50%",
    backgroundColor: "rgba(255,255,255,0.52)",
    borderTopLeftRadius: RADIUS,
    borderTopRightRadius: RADIUS,
  },

  iconRow: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },

  tab: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    alignSelf: "stretch",
  },

  avatarRing: {
    width: AVATAR_SZ + 4,
    height: AVATAR_SZ + 4,
    borderRadius: (AVATAR_SZ + 4) / 2,
    borderWidth: 2,
    borderColor: "transparent",
    overflow: "hidden",
  },
  avatarImg: {
    width: "100%",
    height: "100%",
  },
});
