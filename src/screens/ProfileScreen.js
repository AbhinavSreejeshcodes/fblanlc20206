import React, { useEffect, useState, useRef } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  ScrollView as RNScrollView,
  Animated,
  Easing,
  Dimensions,
  StyleSheet,
  Alert,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Svg, { Circle } from "react-native-svg";
import { Ionicons } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";
import { useUser, useAuth } from "@clerk/clerk-expo";
import { getProfile } from "../services/profile";
import { Font } from "../constants/fonts";

const { width: W } = Dimensions.get("window");

// ─── Design tokens ─────────────────────────────────────────────────────────────
const C = {
  blue:    "#003F87",
  yellow:  "#FFC72C",
  yellowDark: "#B8860B",
  tint:    "#007AFF",
  label:   "#1A1A1A",
  label2:  "#3C3C43",
  label3:  "#8E8E93",
  sep:     "rgba(60,60,67,0.1)",
  bg:      "#F2F2F7",
  surface: "#FFFFFF",
  fill:    "rgba(120,120,128,0.12)",
  red:     "#FF3B30",
  green:   "#34C759",
};

const SP_PRESS    = { damping: 15, stiffness: 120, mass: 1,   useNativeDriver: true };
const SP_ENTRANCE = { damping: 20, stiffness: 90,  mass: 1,   useNativeDriver: true };

const CARD_R  = 12;
const CARD_SH = {
  shadowColor:   "#000",
  shadowOffset:  { width: 0, height: 1 },
  shadowOpacity: 0.04,
  shadowRadius:  4,
  elevation:     2,
};

// ─── Progress ring (SVG) ───────────────────────────────────────────────────────
const RING_SIZE    = 100;
const RING_STROKE  = 3;
const RING_RADIUS  = (RING_SIZE - RING_STROKE) / 2;
const CIRCUMFERENCE = 2 * Math.PI * RING_RADIUS;

function ProgressRing({ progress = 0.68 }) {
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(anim, {
      toValue: progress,
      duration: 900,
      delay: 200,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: false,
    }).start();
  }, []);

  const dashOffset = anim.interpolate({
    inputRange:  [0, 1],
    outputRange: [CIRCUMFERENCE, 0],
  });

  // Animated.Circle doesn't exist natively — drive strokeDashoffset via state
  const [offset, setOffset] = useState(CIRCUMFERENCE);
  useEffect(() => {
    const id = anim.addListener(({ value }) => {
      setOffset(CIRCUMFERENCE * (1 - value));
    });
    return () => anim.removeListener(id);
  }, []);

  return (
    <Svg width={RING_SIZE} height={RING_SIZE} style={{ position: "absolute" }}>
      {/* Track */}
      <Circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        stroke="rgba(0,63,135,0.1)"
        strokeWidth={RING_STROKE}
        fill="none"
      />
      {/* Progress arc */}
      <Circle
        cx={RING_SIZE / 2}
        cy={RING_SIZE / 2}
        r={RING_RADIUS}
        stroke={C.blue}
        strokeWidth={RING_STROKE}
        fill="none"
        strokeDasharray={CIRCUMFERENCE}
        strokeDashoffset={offset}
        strokeLinecap="round"
        transform={`rotate(-90 ${RING_SIZE / 2} ${RING_SIZE / 2})`}
      />
      {/* Yellow tip dot */}
      <Circle
        cx={RING_SIZE / 2 + RING_RADIUS * Math.sin(2 * Math.PI * progress)}
        cy={RING_SIZE / 2 - RING_RADIUS * Math.cos(2 * Math.PI * progress)}
        r={4}
        fill={C.yellow}
      />
    </Svg>
  );
}

// ─── Staggered entrance ────────────────────────────────────────────────────────
function FadeUp({ children, delay = 0 }) {
  const opacity = useRef(new Animated.Value(0)).current;
  const ty      = useRef(new Animated.Value(20)).current;
  useEffect(() => {
    const cfg = { duration: 380, easing: Easing.out(Easing.cubic), useNativeDriver: true };
    Animated.parallel([
      Animated.timing(opacity, { toValue: 1, delay, ...cfg }),
      Animated.timing(ty,      { toValue: 0, delay, ...cfg }),
    ]).start();
  }, []);
  return (
    <Animated.View style={{ opacity, transform: [{ translateY: ty }] }}>
      {children}
    </Animated.View>
  );
}

// ─── Section label ─────────────────────────────────────────────────────────────
function SectionLabel({ title }) {
  return <Text style={s.secLabel}>{title}</Text>;
}

// ─── Pressable card wrapper ────────────────────────────────────────────────────
function Tap({ children, style, onPress }) {
  const scale = useRef(new Animated.Value(1)).current;
  const press = () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.sequence([
      Animated.spring(scale, { toValue: 0.97, ...SP_PRESS }),
      Animated.spring(scale, { toValue: 1.0,  ...SP_PRESS }),
    ]).start();
    onPress?.();
  };
  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity activeOpacity={1} onPress={press}>
        {children}
      </TouchableOpacity>
    </Animated.View>
  );
}

// ─── Profile task card ─────────────────────────────────────────────────────────
function TaskCard({ icon, title, subtitle, status, done, urgent }) {
  return (
    <Tap style={[s.taskCard, CARD_SH]}>
      {urgent && <View style={s.taskDot} />}
      <View style={[s.taskIconWrap, done && s.taskIconDone]}>
        <Ionicons name={icon} size={19} color={done ? C.green : C.blue} />
      </View>
      <Text style={s.taskTitle} numberOfLines={1}>{title}</Text>
      {subtitle ? <Text style={s.taskSub} numberOfLines={1}>{subtitle}</Text> : null}
      <View style={[
        s.taskPill,
        done
          ? s.taskPillDone
          : urgent
            ? { borderColor: C.yellow, borderWidth: 1 }
            : { borderColor: C.blue,   borderWidth: 1 },
      ]}>
        <Text style={[
          s.taskPillTxt,
          done ? { color: C.green } : urgent ? { color: C.yellowDark } : { color: C.blue },
        ]}>
          {done ? "Done" : status}
        </Text>
      </View>
    </Tap>
  );
}

// ─── Member info row ───────────────────────────────────────────────────────────
function InfoRow({ icon, label, value, alert, isLast }) {
  return (
    <TouchableOpacity
      activeOpacity={0.7}
      onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
      accessibilityRole="button"
      accessibilityLabel={label}
    >
      <View style={[s.infoRow, !isLast && s.infoSep]}>
        <View style={s.infoIconWrap}>
          <Ionicons name={icon} size={17} color={C.blue} />
        </View>
        <Text style={s.infoLabel}>{label}</Text>
        <View style={{ flex: 1 }} />
        <Text style={s.infoValue} numberOfLines={1}>{value}</Text>
        {alert && <View style={s.infoDot} />}
        <Ionicons name="chevron-forward" size={15} color={C.label3} style={{ marginLeft: 4 }} />
      </View>
    </TouchableOpacity>
  );
}

// ─── Tool tile ─────────────────────────────────────────────────────────────────
function ToolTile({ icon, label, badge, badgeRed }) {
  return (
    <Tap style={[s.toolCard, CARD_SH]}>
      <View style={s.toolIconWrap}>
        <Ionicons name={icon} size={24} color={C.blue} />
      </View>
      <Text style={s.toolLabel}>{label}</Text>
      <View style={[s.toolBadge, badgeRed && { backgroundColor: C.red + "18" }]}>
        <Text style={[s.toolBadgeTxt, badgeRed && { color: C.red }]}>{badge}</Text>
      </View>
    </Tap>
  );
}

// ─── Achievement badge ─────────────────────────────────────────────────────────
function AchievementBadge({ emoji, name, unlocked }) {
  return (
    <Tap style={[s.achieveCard, CARD_SH, !unlocked && { opacity: 0.3 }]}>
      <View style={[s.achieveRing, unlocked && { borderColor: C.yellow, borderWidth: 1.5 }]}>
        <Text style={s.achieveEmoji}>{emoji}</Text>
      </View>
      <Text style={s.achieveName} numberOfLines={2}>{name}</Text>
    </Tap>
  );
}

// ─── ProfileScreen ─────────────────────────────────────────────────────────────
export default function ProfileScreen({ navigation }) {
  const { user }    = useUser();
  const { signOut } = useAuth();
  const [profile, setProfile] = useState(null);

  useEffect(() => {
    if (user) getProfile(user.id).then(setProfile).catch(() => {});
  }, [user]);

  const fullName    = profile?.full_name ?? user?.fullName ?? "Member";
  const firstName   = fullName.split(" ")[0];
  const chapterName = profile?.school_name ?? "Your Chapter";
  const chapterNum  = profile?.chapter_number ?? "247";
  const role        = profile?.role ?? "Member";
  const grade       = profile?.grade_level ?? "—";
  const state       = profile?.state ?? "—";
  const avatarUrl   = user?.imageUrl;
  const initial     = firstName.charAt(0).toUpperCase();

  const COMPLETION = 0.68;

  return (
    <View style={{ flex: 1, backgroundColor: C.bg }}>
      {/* ── Subtle background orbs ── */}
      <View style={StyleSheet.absoluteFill} pointerEvents="none">
        <LinearGradient
          colors={["#F2F5FA", "#F7F5F2", "#F2F6FB"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={StyleSheet.absoluteFill}
        />
        <View style={s.orbBlue} />
        <View style={s.orbYellow} />
      </View>

      <SafeAreaView style={{ flex: 1 }}>
        <RNScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={s.scroll}
        >

          {/* ── Header bar ────────────────────────────────────────────────── */}
          <FadeUp delay={0}>
            <View style={s.headerBar}>
              <TouchableOpacity
                onPress={() => navigation.goBack()}
                style={s.iconBtn}
                accessibilityRole="button"
                accessibilityLabel="Back"
              >
                <Ionicons name="chevron-back" size={22} color={C.label} />
              </TouchableOpacity>

              <View style={{ flex: 1 }} />

              {/* Points badge */}
              <View style={s.ptsBadge}>
                <Ionicons name="trophy-outline" size={13} color={C.yellowDark} />
                <Text style={s.ptsTxt}>240 pts</Text>
              </View>

              <TouchableOpacity
                style={[s.iconBtn, { marginLeft: 8 }]}
                accessibilityRole="button"
                accessibilityLabel="Settings"
              >
                <Ionicons name="settings-outline" size={20} color={C.label2} />
              </TouchableOpacity>
            </View>
          </FadeUp>

          {/* ── Identity block ────────────────────────────────────────────── */}
          <FadeUp delay={60}>
            <View style={s.identity}>
              {/* Avatar + ring */}
              <View style={{ width: RING_SIZE, height: RING_SIZE, alignItems: "center", justifyContent: "center" }}>
                <ProgressRing progress={COMPLETION} />
                {avatarUrl ? (
                  <Image source={{ uri: avatarUrl }} style={s.avatar} />
                ) : (
                  <View style={[s.avatar, s.avatarFallback]}>
                    <Text style={s.avatarInitial}>{initial}</Text>
                  </View>
                )}
              </View>

              {/* Completion pill */}
              <View style={s.completionPill}>
                <Text style={s.completionTxt}>{Math.round(COMPLETION * 100)}% complete</Text>
              </View>

              {/* Name + handle */}
              <View style={s.nameRow}>
                <Text style={s.name}>{fullName}</Text>
                <Ionicons name="checkmark-circle" size={16} color={C.blue} style={{ marginLeft: 5 }} />
              </View>
              <Text style={s.handle}>@{firstName.toLowerCase()} · Chapter {chapterNum}</Text>

              {/* Complete profile CTA */}
              <Tap style={s.ctaWrap} onPress={() => {}}>
                <View style={s.cta}>
                  <Ionicons name="pencil-outline" size={14} color={C.label2} />
                  <Text style={s.ctaTxt}>Complete your profile</Text>
                  <View style={s.ctaDot} />
                </View>
              </Tap>
            </View>
          </FadeUp>

          {/* ── Profile tasks ─────────────────────────────────────────────── */}
          <FadeUp delay={120}>
            <SectionLabel title="PROFILE TASKS" />
            <RNScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4, gap: 10 }}
            >
              <TaskCard icon="camera-outline"    title="Profile Photo"  done={!!avatarUrl}            status="Add"     />
              <TaskCard icon="share-social-outline" title="Social Media" subtitle="0 of 3 connected"   status="Connect" />
              <TaskCard icon="trophy-outline"    title="Register Event" subtitle="No events yet"       status="Browse"  />
              <TaskCard icon="shield-checkmark-outline" title="Get Verified" urgent status="Verify"   />
            </RNScrollView>
          </FadeUp>

          {/* ── Member info ───────────────────────────────────────────────── */}
          <FadeUp delay={180}>
            <SectionLabel title="MEMBER INFO" />
            <View style={[s.surface, CARD_SH]}>
              <InfoRow icon="person-outline"      label="Role"          value={role}        />
              <InfoRow icon="school-outline"       label="School"        value={chapterName} />
              <InfoRow icon="location-outline"     label="State"         value={state}       />
              <InfoRow icon="ribbon-outline"        label="Grade"         value={grade}       />
              <InfoRow icon="megaphone-outline"    label="Events"        value="3 registered" alert />
              <InfoRow icon="card-outline"         label="Member ID"     value="#FL-20847"   isLast />
            </View>
          </FadeUp>

          {/* ── FBLA tools ────────────────────────────────────────────────── */}
          <FadeUp delay={240}>
            <SectionLabel title="FBLA TOOLS" />
            <View style={s.toolGrid}>
              <ToolTile icon="clipboard-outline"  label="Prep"  badge="3 tasks" />
              <ToolTile icon="book-outline"        label="Study" badge="8 docs"  />
              <ToolTile icon="newspaper-outline"   label="Feed"  badge="5 new"   badgeRed />
            </View>
          </FadeUp>

          {/* ── Achievements ──────────────────────────────────────────────── */}
          <FadeUp delay={300}>
            <SectionLabel title="ACHIEVEMENTS" />
            <RNScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginHorizontal: -20 }}
              contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 4, gap: 10 }}
            >
              <AchievementBadge emoji="🏆" name="Regional Winner"    unlocked />
              <AchievementBadge emoji="🎯" name="Goal Setter"        unlocked />
              <AchievementBadge emoji="⭐" name="Top Contributor"    unlocked />
              <AchievementBadge emoji="🥇" name="State Qualifier"    unlocked={false} />
              <AchievementBadge emoji="🎤" name="Public Speaker"     unlocked={false} />
            </RNScrollView>
          </FadeUp>

          <View style={{ height: 130 }} />
        </RNScrollView>
      </SafeAreaView>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────
const s = StyleSheet.create({
  scroll:    { paddingHorizontal: 20, paddingTop: 4 },
  orbBlue:   { position: "absolute", top: -60,  right: -60, width: 300, height: 300, borderRadius: 9999, backgroundColor: "rgba(0,63,135,0.055)" },
  orbYellow: { position: "absolute", bottom: 120, left: -80, width: 250, height: 250, borderRadius: 9999, backgroundColor: "rgba(255,199,44,0.045)" },

  // ── Header ─────────────────────────────────────────────────────────────────
  headerBar: { flexDirection: "row", alignItems: "center", paddingVertical: 8, marginBottom: 8 },
  iconBtn:   { width: 36, height: 36, borderRadius: 18, backgroundColor: C.fill, alignItems: "center", justifyContent: "center" },
  ptsBadge:  { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 10, paddingVertical: 5, borderRadius: 20, backgroundColor: "rgba(255,199,44,0.15)", borderWidth: 0.5, borderColor: "rgba(255,199,44,0.3)" },
  ptsTxt:    { fontSize: 13, fontWeight: "600", color: C.yellowDark, fontFamily: Font.sans },

  // ── Identity ───────────────────────────────────────────────────────────────
  identity:       { alignItems: "center", paddingBottom: 28 },
  avatar:         { width: 88, height: 88, borderRadius: 44 },
  avatarFallback: { backgroundColor: C.blue, alignItems: "center", justifyContent: "center" },
  avatarInitial:  { fontSize: 32, fontWeight: "700", color: "#FFF", fontFamily: Font.sans },
  completionPill: { marginTop: 10, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, backgroundColor: "rgba(255,199,44,0.15)", borderWidth: 0.5, borderColor: "rgba(255,199,44,0.3)" },
  completionTxt:  { fontSize: 12, fontWeight: "600", color: C.yellowDark, fontFamily: Font.sans },
  nameRow:        { flexDirection: "row", alignItems: "center", marginTop: 12 },
  name:           { fontSize: 26, fontWeight: "700", color: C.label, letterSpacing: -0.5, fontFamily: Font.sans },
  handle:         { fontSize: 13, color: C.label3, marginTop: 3, fontFamily: Font.sans },
  ctaWrap:        { marginTop: 14 },
  cta:            { flexDirection: "row", alignItems: "center", gap: 7, paddingHorizontal: 16, paddingVertical: 9, borderRadius: 20, backgroundColor: "rgba(255,255,255,0.72)", borderWidth: 0.5, borderColor: "rgba(255,255,255,0.5)", ...CARD_SH },
  ctaTxt:         { fontSize: 14, fontWeight: "500", color: C.label, fontFamily: Font.sans },
  ctaDot:         { width: 6, height: 6, borderRadius: 3, backgroundColor: C.red, position: "absolute", top: 6, right: 6 },

  // ── Section label ──────────────────────────────────────────────────────────
  secLabel: { fontSize: 12, fontWeight: "600", color: C.label3, textTransform: "uppercase", letterSpacing: 0.6, marginBottom: 10, marginTop: 24, fontFamily: Font.sans },

  // ── Grouped surface ────────────────────────────────────────────────────────
  surface: { backgroundColor: C.surface, borderRadius: CARD_R, overflow: "hidden", marginBottom: 0 },

  // ── Task cards ─────────────────────────────────────────────────────────────
  taskCard:    { width: 152, backgroundColor: C.surface, borderRadius: CARD_R, padding: 14, gap: 6 },
  taskDot:     { position: "absolute", top: 10, right: 10, width: 6, height: 6, borderRadius: 3, backgroundColor: C.red },
  taskIconWrap:{ width: 38, height: 38, borderRadius: 10, backgroundColor: "rgba(0,63,135,0.08)", alignItems: "center", justifyContent: "center" },
  taskIconDone:{ backgroundColor: "rgba(52,199,89,0.1)" },
  taskTitle:   { fontSize: 14, fontWeight: "600", color: C.label, fontFamily: Font.sans },
  taskSub:     { fontSize: 12, color: C.label3, fontFamily: Font.sans },
  taskPill:    { alignSelf: "flex-start", paddingHorizontal: 8, paddingVertical: 3, borderRadius: 999, marginTop: 2 },
  taskPillDone:{ backgroundColor: "rgba(52,199,89,0.12)", borderWidth: 0 },
  taskPillTxt: { fontSize: 11, fontWeight: "600", fontFamily: Font.sans },

  // ── Info rows ──────────────────────────────────────────────────────────────
  infoRow:    { flexDirection: "row", alignItems: "center", paddingHorizontal: 14, paddingVertical: 12, gap: 12 },
  infoSep:    { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: C.sep, marginLeft: 58 },
  infoIconWrap:{ width: 32, height: 32, borderRadius: 8, backgroundColor: "rgba(0,63,135,0.07)", alignItems: "center", justifyContent: "center" },
  infoLabel:  { fontSize: 15, fontWeight: "500", color: C.label, fontFamily: Font.sans },
  infoValue:  { fontSize: 14, color: C.label3, maxWidth: W * 0.35, fontFamily: Font.sans },
  infoDot:    { width: 6, height: 6, borderRadius: 3, backgroundColor: C.red, marginLeft: 6 },

  // ── Tool grid ──────────────────────────────────────────────────────────────
  toolGrid:    { flexDirection: "row", gap: 8 },
  toolCard:    { flex: 1, backgroundColor: C.surface, borderRadius: CARD_R, paddingVertical: 14, paddingHorizontal: 8, alignItems: "center", gap: 6 },
  toolIconWrap:{ width: 44, height: 44, borderRadius: 22, backgroundColor: "rgba(0,63,135,0.08)", alignItems: "center", justifyContent: "center" },
  toolLabel:   { fontSize: 13, fontWeight: "500", color: C.label2, fontFamily: Font.sans },
  toolBadge:   { paddingHorizontal: 7, paddingVertical: 2, borderRadius: 999, backgroundColor: "rgba(255,199,44,0.15)" },
  toolBadgeTxt:{ fontSize: 11, fontWeight: "600", color: C.yellowDark, fontFamily: Font.sans },

  // ── Achievements ───────────────────────────────────────────────────────────
  achieveCard: { width: 80, backgroundColor: C.surface, borderRadius: CARD_R, paddingVertical: 12, alignItems: "center", gap: 8 },
  achieveRing: { width: 48, height: 48, borderRadius: 24, backgroundColor: "rgba(0,63,135,0.06)", alignItems: "center", justifyContent: "center", borderColor: "transparent", borderWidth: 1.5 },
  achieveEmoji:{ fontSize: 22 },
  achieveName: { fontSize: 11, fontWeight: "500", color: C.label3, textAlign: "center", lineHeight: 14, paddingHorizontal: 6, fontFamily: Font.sans },
});
