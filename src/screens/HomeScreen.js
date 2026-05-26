import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  Animated,
  Dimensions,
  Alert,
  PanResponder,
  ScrollView,
} from "react-native";
import { BlurView } from "expo-blur";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  BuildingOffice2Icon,
  BellIcon,
  ArrowRightOnRectangleIcon,
  HeartIcon,
  ChatBubbleOvalLeftIcon,
  ArrowUpOnSquareIcon,
  EllipsisHorizontalIcon,
} from "react-native-heroicons/outline";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { getProfile } from "../services/profile";
import { Font } from "../constants/fonts";

const { width: W } = Dimensions.get("window");

const fR = { fontFamily: Font.sans };
const fB = { fontFamily: Font.sansBold };

const BOUNCE = { damping: 14, stiffness: 280, mass: 1.1, useNativeDriver: false };

const MAX_DRAG  = 260;
const THRESHOLD = 0.35;

const POST_SIZE = Math.floor((W - 4) / 3);
const GRID_H    = POST_SIZE * 3 + 4;

// ─── News items ───────────────────────────────────────────────────────────────
const NEWS = [
  {
    id: "1",
    source: "FBLA-PBL",
    sourceInitial: "F",
    sourceColor: "#003F87",
    verified: true,
    category: "National News",
    timeAgo: "2h",
    headline: "FBLA National Leadership Conference 2025 Registration Now Open — Early Bird Pricing Ends March 1",
    imageUrl: "https://images.unsplash.com/photo-1542744173-8e7e53415bb0?w=600&q=80&fit=crop",
    imageSource: "fbla-pbl.org",
    likes: 34,
    comments: 8,
  },
  {
    id: "2",
    source: "Business Insider",
    sourceInitial: "B",
    sourceColor: "#C0392B",
    verified: true,
    category: "Business",
    timeAgo: "5h",
    headline: "Teen Entrepreneurs Are Launching Startups at Record Rates — Here's What's Driving the Trend",
    imageUrl: "https://images.unsplash.com/photo-1573497620053-ea5300f94f21?w=600&q=80&fit=crop",
    imageSource: "businessinsider.com",
    likes: 21,
    comments: 5,
  },
  {
    id: "3",
    source: "Chapter Update",
    sourceInitial: "C",
    sourceColor: "#27AE60",
    verified: false,
    category: "Local",
    timeAgo: "1d",
    headline: "Lincoln High FBLA Places 2nd at Regional Competition — Members Advance to State",
    imageUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=600&q=80&fit=crop",
    imageSource: "chapter.fbla",
    likes: 67,
    comments: 14,
  },
];

// ─── Event cards ─────────────────────────────────────────────────────────────
const EVENTS = [
  { id: "1", month: "MAR", day: "15", title: "State Leadership Conference",    time: "Mar 15 · 8:00am – 6:00pm", location: "Orlando, FL",  going: 48 },
  { id: "2", month: "FEB", day: "28", title: "Regional Competition Day",        time: "Feb 28 · 9:00am – 5:00pm", location: "Tampa, FL",    going: 23 },
  { id: "3", month: "FEB", day: "20", title: "Chapter Officer Meeting",         time: "Feb 20 · 3:00pm",          location: "Room 204",     going: 12 },
  { id: "4", month: "MAR", day: "05", title: "Business Presentation Workshop",  time: "Mar 5 · 4:00pm – 6:00pm",  location: "Library B2",   going: 8  },
];

function EventCard({ event }) {
  return (
    // Outer view carries shadow — BlurView needs overflow:hidden which clips shadows on iOS
    <View
      className="mr-[14px] rounded-[20px]"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.02,
        shadowRadius: 24,
        elevation: 10,
      }}
    >
      <BlurView
        intensity={72}
        tint="light"
        style={{ width: 262, borderRadius: 20, overflow: "hidden", borderWidth: 1, borderColor: "rgba(255,255,255,0.85)" }}
      >
        <View className="p-[14px]">
          {/* Date badge + info */}
          <View className="flex-row gap-3 mb-[14px]">
            <View className="w-[68px] h-[76px] bg-fbla/10 rounded-[14px] items-center justify-center">
              <Text className="text-[11px] text-fbla uppercase" style={[fR, { letterSpacing: 0.5 }]}>
                {event.month}
              </Text>
              <Text className="text-[30px] text-fbla leading-[34px]" style={fB}>
                {event.day}
              </Text>
            </View>

            <View className="flex-1 justify-center">
              <Text className="text-[15px] text-ios-label leading-5 mb-[5px]" style={fB} numberOfLines={2}>
                {event.title}
              </Text>
              <Text className="text-xs text-ios-tint mb-[3px]" style={fR} numberOfLines={1}>
                {event.time}
              </Text>
              <Text className="text-xs text-ios-label3" style={fR} numberOfLines={1}>
                {event.location}
              </Text>
            </View>
          </View>

          {/* Going + RSVP */}
          <View className="flex-row items-center justify-between">
            <Text className="text-xs text-ios-label3" style={fR}>
              {event.going} going
            </Text>
            <TouchableOpacity
              activeOpacity={0.82}
              className="bg-fbla rounded-full px-[18px] py-2"
            >
              <Text className="text-[13px] text-white" style={fB}>RSVP</Text>
            </TouchableOpacity>
          </View>
        </View>
      </BlurView>
    </View>
  );
}

// ─── NewsCard ─────────────────────────────────────────────────────────────────
function NewsCard({ item }) {
  return (
    // Outer carries shadow; inner clips image edge-to-edge
    <View
      className="mx-5 mb-4 rounded-[20px]"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 3 },
        shadowOpacity: 0.07,
        shadowRadius: 12,
        elevation: 4,
      }}
    >
      <View className="rounded-[20px] overflow-hidden bg-ios-surface">

        {/* Source row */}
        <View className="flex-row items-center px-4 pt-4 pb-3">
          <View
            className="w-10 h-10 rounded-full items-center justify-center mr-3"
            style={{ backgroundColor: item.sourceColor }}
          >
            <Text className="text-white text-[16px]" style={fB}>{item.sourceInitial}</Text>
          </View>

          <View className="flex-1">
            <View className="flex-row items-center gap-[5px] mb-[2px]">
              <Text className="text-[14px] text-ios-label" style={fB}>{item.source}</Text>
              {item.verified && (
                <View className="w-[15px] h-[15px] rounded-full bg-ios-tint items-center justify-center">
                  <Text className="text-white" style={[fB, { fontSize: 9, lineHeight: 13 }]}>✓</Text>
                </View>
              )}
            </View>
            <Text className="text-[12px] text-ios-label3" style={fR}>
              {item.category} · {item.timeAgo}
            </Text>
          </View>

          <TouchableOpacity hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }} activeOpacity={0.7}>
            <EllipsisHorizontalIcon size={22} color="#8E8E93" />
          </TouchableOpacity>
        </View>

        {/* Headline */}
        <Text
          className="text-[15px] text-ios-label px-4 mb-3"
          style={[fB, { lineHeight: 21 }]}
          numberOfLines={3}
        >
          {item.headline}
        </Text>

        {/* Full-bleed image with source tag overlay */}
        <View>
          <Image
            source={{ uri: item.imageUrl }}
            style={{ width: "100%", height: 200 }}
            resizeMode="cover"
          />
          <View
            className="absolute bottom-2 left-3 rounded-full px-[10px] py-[4px]"
            style={{ backgroundColor: "rgba(0,0,0,0.45)" }}
          >
            <Text className="text-white text-[11px]" style={fR}>{item.imageSource}</Text>
          </View>
        </View>

        {/* Action row */}
        <View className="flex-row items-center px-4 py-3">
          <TouchableOpacity className="flex-row items-center mr-4" activeOpacity={0.7}>
            <HeartIcon size={19} color="#8E8E93" />
            <Text className="text-[13px] text-ios-label3 ml-[6px]" style={fR}>{item.likes}</Text>
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center" activeOpacity={0.7}>
            <ChatBubbleOvalLeftIcon size={19} color="#8E8E93" />
            <Text className="text-[13px] text-ios-label3 ml-[6px]" style={fR}>{item.comments}</Text>
          </TouchableOpacity>

          <TouchableOpacity className="ml-auto" activeOpacity={0.7}>
            <ArrowUpOnSquareIcon size={19} color="#8E8E93" />
          </TouchableOpacity>
        </View>

      </View>
    </View>
  );
}

// ─── StatItem ────────────────────────────────────────────────────────────────
function StatItem({ value, label }) {
  return (
    <View className="flex-1 items-center py-[6px]">
      <Text className="text-[22px] text-white" style={[fB, { letterSpacing: -0.5 }]}>{value}</Text>
      <Text className="text-[11px] text-white/55 mt-0.5" style={fR}>{label}</Text>
    </View>
  );
}

// ─── HomeScreen ──────────────────────────────────────────────────────────────
export default function HomeScreen({ navigation }) {
  const insets      = useSafeAreaInsets();
  const { user }    = useUser();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user) getProfile(user.id).then(setProfile).catch(() => {});
  }, [user]);

  const firstName   = profile?.full_name?.split(" ")[0] ?? user?.firstName ?? "Member";
  const chapterName = profile?.school_name ?? "Your Chapter";
  const hour        = new Date().getHours();
  const greeting    = hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";
  const avatarUrl   = user?.imageUrl;
  const initial     = firstName.charAt(0).toUpperCase();

  const HEADER_H  = 88;
  const COLLAPSED = insets.top + HEADER_H;
  const EXPANDED  = COLLAPSED + 1 + 20 + 64 + 16 + GRID_H + 24;

  // ── Animated values ───────────────────────────────────────────────────────
  const progress    = useRef(new Animated.Value(0)).current;
  const expandedRef = useRef(false);
  const scrollY     = useRef(new Animated.Value(0)).current;

  const headerTranslateY = scrollY.interpolate({
    inputRange:  [0, COLLAPSED],
    outputRange: [0, -COLLAPSED],
    extrapolate: "clamp",
  });

  const cardH  = progress.interpolate({ inputRange: [0, 1], outputRange: [COLLAPSED, EXPANDED] });
  const cardBg = progress.interpolate({
    inputRange:  [0, 1],
    outputRange: ["rgba(0,63,135,0)", "rgba(0,63,135,1)"],
  });

  // Text colors animate dark → white as blue arrives
  const greetingColor = progress.interpolate({
    inputRange: [0, 0.5], outputRange: ["#8E8E93", "rgba(255,255,255,0.6)"], extrapolate: "clamp",
  });
  const nameColor = progress.interpolate({
    inputRange: [0, 0.5], outputRange: ["#000000", "#FFFFFF"], extrapolate: "clamp",
  });
  const chapterColor = progress.interpolate({
    inputRange: [0, 0.5], outputRange: ["#8E8E93", "rgba(255,255,255,0.5)"], extrapolate: "clamp",
  });

  const spin       = progress.interpolate({ inputRange: [0, 1], outputRange: ["0deg", "180deg"] });
  const darkBellOp = progress.interpolate({ inputRange: [0, 0.4],  outputRange: [1, 0], extrapolate: "clamp" });
  const logoutOp   = progress.interpolate({ inputRange: [0.6, 1],  outputRange: [0, 1], extrapolate: "clamp" });
  const contentOp  = progress.interpolate({ inputRange: [0.45, 0.85], outputRange: [0, 1], extrapolate: "clamp" });

  // ── PanResponder ──────────────────────────────────────────────────────────
  const pan = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, { dy, dx }) => {
        const canOpen  = !expandedRef.current && dy >  8;
        const canClose =  expandedRef.current && dy < -8;
        return (canOpen || canClose) && Math.abs(dy) > Math.abs(dx) * 1.5;
      },
      onPanResponderGrant: () => { progress.stopAnimation(); },
      onPanResponderMove: (_, { dy }) => {
        const base = expandedRef.current ? 1 : 0;
        progress.setValue(Math.max(0, Math.min(1, base + dy / MAX_DRAG)));
      },
      onPanResponderRelease: (_, { dy, vy }) => {
        const base = expandedRef.current ? 1 : 0;
        const cur  = Math.max(0, Math.min(1, base + dy / MAX_DRAG));
        const shouldOpen =
          !expandedRef.current
            ? cur > THRESHOLD || vy > 0.4
            : !(cur < 1 - THRESHOLD || vy < -0.4);
        expandedRef.current = shouldOpen;
        Animated.spring(progress, { toValue: shouldOpen ? 1 : 0, ...BOUNCE }).start();
      },
    })
  ).current;

  const handleSignOut = () =>
    Alert.alert("Sign Out", "Are you sure?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Sign Out",
        style: "destructive",
        onPress: async () => {
          await signOut();
          navigation.getParent()?.reset({ index: 0, routes: [{ name: "Landing" }] });
        },
      },
    ]);

  return (
    <View className="flex-1 bg-ios-bg">

      {/* ── Scrollable content ──────────────────────────────────────────── */}
      <Animated.ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: COLLAPSED + 20, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
        scrollEventThrottle={16}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { y: scrollY } } }],
          { useNativeDriver: false }
        )}
      >
        {/* Upcoming events */}
        <View className="mb-7">
          <View className="flex-row justify-between items-center px-5 mb-[14px]">
            <Text className="text-[18px] text-ios-label" style={[fB, { letterSpacing: -0.3 }]}>
              Upcoming
            </Text>
            <TouchableOpacity activeOpacity={0.7} onPress={() => navigation.navigate("Calendar")}>
              <Text className="text-[14px] text-ios-tint" style={fR}>See all</Text>
            </TouchableOpacity>
          </View>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 8 }}
            nestedScrollEnabled
          >
            {EVENTS.map(event => <EventCard key={event.id} event={event} />)}
          </ScrollView>
        </View>

        {/* Chapter News */}
        <View>
          <View className="flex-row justify-between items-center px-5 mb-[14px]">
            <Text className="text-[18px] text-ios-label" style={[fB, { letterSpacing: -0.3 }]}>
              Chapter News
            </Text>
            <TouchableOpacity activeOpacity={0.7}>
              <Text className="text-[14px] text-ios-tint" style={fR}>See all</Text>
            </TouchableOpacity>
          </View>
          {NEWS.map(item => <NewsCard key={item.id} item={item} />)}
        </View>
      </Animated.ScrollView>

      {/* ── Modal card ──────────────────────────────────────────────────── */}
      {/* Outer carries shadow; no overflow:hidden so shadow isn't clipped  */}
      <Animated.View
        className="absolute top-0 left-0 right-0 rounded-bl-[28px] rounded-br-[28px]"
        style={{
          height: cardH,
          transform: [{ translateY: headerTranslateY }],
          shadowColor: "#001A3D",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.18,
          shadowRadius: 20,
          elevation: 14,
        }}
      >
        {/* Inner clips content + carries animated background */}
        <Animated.View
          className="flex-1 rounded-bl-[28px] rounded-br-[28px] overflow-hidden"
          style={{ backgroundColor: cardBg }}
        >
          <View style={{ paddingTop: insets.top }} {...pan.panHandlers}>

            {/* Header row */}
            <View className="flex-row items-center px-5 pt-[10px] pb-[18px]">
              {avatarUrl ? (
                <Image source={{ uri: avatarUrl }} className="w-14 h-14 rounded-full" />
              ) : (
                <View
                  className="w-14 h-14 rounded-full items-center justify-center"
                  style={{ backgroundColor: "#1A6FC4" }}
                >
                  <Text className="text-[22px] text-white" style={fB}>{initial}</Text>
                </View>
              )}

              <View className="flex-1 ml-3">
                <Animated.Text style={[fR, { fontSize: 13, marginBottom: 1, color: greetingColor }]}>
                  {greeting}
                </Animated.Text>
                <Animated.Text style={[fB, { fontSize: 21, letterSpacing: -0.3, marginBottom: 3, color: nameColor }]}>
                  {firstName} 👋
                </Animated.Text>
                <View className="flex-row items-center gap-1">
                  <BuildingOffice2Icon size={11} color="#8E8E93" />
                  <Animated.Text
                    style={[fR, { fontSize: 12, maxWidth: W * 0.38, color: chapterColor }]}
                    numberOfLines={1}
                  >
                    {chapterName}
                  </Animated.Text>
                </View>
              </View>

              {/* Bell → spin → Logout */}
              <View className="w-9 h-9 items-center justify-center">
                <Animated.View
                  className="absolute"
                  style={{ opacity: darkBellOp, transform: [{ rotate: spin }] }}
                >
                  <BellIcon size={26} color="#3C3C43" />
                  <View className="absolute top-0 w-[7px] h-[7px] rounded-full bg-ios-red" style={{ right: -1 }} />
                </Animated.View>

                <Animated.View
                  className="absolute"
                  style={{ opacity: logoutOp, transform: [{ rotate: spin }] }}
                >
                  <TouchableOpacity
                    onPress={handleSignOut}
                    hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                  >
                    <ArrowRightOnRectangleIcon size={26} color="rgba(255,255,255,0.9)" />
                  </TouchableOpacity>
                </Animated.View>
              </View>
            </View>

            {/* Profile content — fades in as card expands */}
            <Animated.View style={{ opacity: contentOp }}>
              <View className="h-px bg-white/15 mx-5 mb-5" />

              <View className="flex-row px-5 mb-4">
                <StatItem value="248" label="Followers" />
                <View className="w-px bg-white/20 self-stretch my-1" />
                <StatItem value="136" label="Following" />
                <View className="w-px bg-white/20 self-stretch my-1" />
                <StatItem value="14" label="Posts" />
              </View>

              {/* Posts grid */}
              {[0, 1, 2].map(row => (
                <View key={row} className="flex-row" style={{ marginBottom: row < 2 ? 2 : 0 }}>
                  {[0, 1, 2].map(col => (
                    <View
                      key={col}
                      className="bg-white/10"
                      style={{ width: POST_SIZE, height: POST_SIZE, marginRight: col < 2 ? 2 : 0 }}
                    />
                  ))}
                </View>
              ))}
            </Animated.View>

          </View>

          {/* Drag handle */}
          <View className="absolute bottom-[10px] left-0 right-0 items-center">
            <View className="w-9 h-1 rounded-full bg-white/30" />
          </View>
        </Animated.View>
      </Animated.View>

    </View>
  );
}
