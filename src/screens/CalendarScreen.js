import React, { useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Animated,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import * as Haptics from "expo-haptics";
import {
  ClockIcon,
  MapPinIcon,
  UserGroupIcon,
  CalendarDaysIcon,
  ChevronDownIcon,
} from "react-native-heroicons/outline";
import { Font } from "../constants/fonts";

const fR  = { fontFamily: Font.sans };
const fM  = { fontFamily: Font.sansMedium };
const fSB = { fontFamily: Font.sansSemiBold };
const fB  = { fontFamily: Font.sansBold };

const DAY_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const DAY_FULL  = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

// ─── Date helpers ─────────────────────────────────────────────────────────────
function isSameDay(a, b) {
  return (
    a.getDate()     === b.getDate()     &&
    a.getMonth()    === b.getMonth()    &&
    a.getFullYear() === b.getFullYear()
  );
}

/** Returns the 7 days of the week that contains today (Sun → Sat). */
function getWeekDays() {
  const today = new Date();
  const sunday = new Date(today);
  sunday.setDate(today.getDate() - today.getDay());
  return Array.from({ length: 7 }, (_, i) => {
    const d = new Date(sunday);
    d.setDate(sunday.getDate() + i);
    return d;
  });
}

/**
 * Returns all full weeks in the current month that do NOT contain today,
 * sorted chronologically.
 */
function getOtherMonthWeeks() {
  const today   = new Date();
  const year    = today.getFullYear();
  const month   = today.getMonth();

  // First Sunday on or before the 1st of the month
  const firstOfMonth = new Date(year, month, 1);
  const cursor = new Date(firstOfMonth);
  cursor.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());

  const lastOfMonth = new Date(year, month + 1, 0);
  const weeks = [];

  while (cursor <= lastOfMonth) {
    const week = Array.from({ length: 7 }, (_, i) => {
      const d = new Date(cursor);
      d.setDate(cursor.getDate() + i);
      return d;
    });

    const hasThisMonth = week.some(d => d.getMonth() === month);
    const hasToday     = week.some(d => isSameDay(d, today));

    if (hasThisMonth && !hasToday) weeks.push(week);

    cursor.setDate(cursor.getDate() + 7);
  }

  return weeks;
}

// ─── Fake events anchored to today ────────────────────────────────────────────
const _now = new Date();
function dPlus(n) {
  const d = new Date(_now);
  d.setDate(_now.getDate() + n);
  return d;
}

const EVENTS = [
  { id: "1", title: "State Leadership Conference",    date: dPlus(2), time: "8:00am – 6:00pm", location: "Orlando, FL", going: 48, tag: "Conference" },
  { id: "2", title: "Regional Comp. Prep Session",    date: dPlus(0), time: "3:00pm – 5:00pm", location: "Room 204",    going: 12, tag: "Meeting"    },
  { id: "3", title: "Chapter Officer Meeting",         date: dPlus(0), time: "5:30pm",          location: "Library B2", going: 8,  tag: "Internal"   },
  { id: "4", title: "Business Presentation Workshop", date: dPlus(4), time: "4:00pm – 6:00pm", location: "Library B2", going: 8,  tag: "Workshop"   },
  { id: "5", title: "FBLA Fundraiser Planning",       date: dPlus(1), time: "2:00pm – 3:30pm", location: "Room 101",   going: 15, tag: "Planning"   },
];

const TAG_COLORS = {
  Conference: "#003F87",
  Meeting:    "#007AFF",
  Internal:   "#AF52DE",
  Workshop:   "#FF9500",
  Planning:   "#34C759",
};

// ─── WeekRow ──────────────────────────────────────────────────────────────────
function WeekRow({ days, selected, today, currentMonth, onDayPress, events }) {
  return (
    <View style={{ flexDirection: "row", paddingHorizontal: 12, marginBottom: 4 }}>
      {days.map((day, i) => {
        const isSelected   = isSameDay(day, selected);
        const isToday      = isSameDay(day, today);
        const isOtherMonth = day.getMonth() !== currentMonth;
        const eventCount   = isOtherMonth
          ? 0
          : events.filter(e => isSameDay(e.date, day)).length;
        const hasEvents    = eventCount > 0;

        return (
          <TouchableOpacity
            key={i}
            style={{ flex: 1, alignItems: "center" }}
            onPress={() => onDayPress(day)}
            activeOpacity={0.7}
            disabled={isOtherMonth}
          >
            {/* Abbreviated day name */}
            <Text
              style={[
                fR,
                {
                  fontSize: 12,
                  marginBottom: 6,
                  color: isOtherMonth ? "#D1D1D6"
                       : isSelected   ? "#003F87"
                       : "#8E8E93",
                },
              ]}
            >
              {DAY_SHORT[day.getDay()]}
            </Text>

            {/* Date circle */}
            <View
              style={[
                { width: 36, height: 36, borderRadius: 18, alignItems: "center", justifyContent: "center" },
                isSelected             ? { backgroundColor: "#003F87" }
                : hasEvents            ? { backgroundColor: "rgba(0,63,135,0.10)" }
                : null,
              ]}
            >
              <Text
                style={[
                  fB,
                  {
                    fontSize: 16,
                    color: isOtherMonth            ? "#D1D1D6"
                         : isSelected             ? "#FFFFFF"
                         : hasEvents || isToday   ? "#003F87"
                         : "#000000",
                  },
                ]}
              >
                {day.getDate()}
              </Text>
            </View>

            {/*
              Fixed-height slot below the circle.
              Shows event count for days that have events, keeping all columns
              the same total height so the grid stays aligned.
            */}
            <View style={{ height: 14, marginTop: 3, alignItems: "center", justifyContent: "center" }}>
              {hasEvents && (
                <Text
                  style={[
                    fSB,
                    {
                      fontSize: 9,
                      letterSpacing: 0.2,
                      color: isSelected ? "rgba(255,255,255,0.75)" : "#003F87",
                    },
                  ]}
                >
                  {eventCount}
                </Text>
              )}
            </View>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

// ─── EventCard ────────────────────────────────────────────────────────────────
function EventCard({ event }) {
  const tagColor = TAG_COLORS[event.tag] ?? "#003F87";
  const tagBg    = tagColor + "18";

  return (
    <View
      className="mx-5 mb-3 rounded-[18px]"
      style={{
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 10,
        elevation: 3,
      }}
    >
      <View className="rounded-[18px] overflow-hidden bg-ios-surface flex-row">
        <View style={{ width: 4, backgroundColor: tagColor }} />
        <View className="flex-1 px-4 py-4">

          <View className="flex-row items-center justify-between mb-[10px]">
            <View className="rounded-full px-[10px] py-[3px]" style={{ backgroundColor: tagBg }}>
              <Text style={[fM, { fontSize: 11, color: tagColor }]}>{event.tag}</Text>
            </View>
            <View className="flex-row items-center">
              <ClockIcon size={12} color="#8E8E93" />
              <Text className="text-[12px] text-ios-label3 ml-1" style={fR}>{event.time}</Text>
            </View>
          </View>

          <Text
            className="text-[16px] text-ios-label mb-3"
            style={[fB, { lineHeight: 21 }]}
            numberOfLines={2}
          >
            {event.title}
          </Text>

          <View className="flex-row items-center">
            <MapPinIcon size={13} color="#8E8E93" />
            <Text className="text-[12px] text-ios-label3 ml-1 flex-1" style={fR} numberOfLines={1}>
              {event.location}
            </Text>
            <UserGroupIcon size={13} color="#8E8E93" />
            <Text className="text-[12px] text-ios-label3 ml-1 mr-3" style={fR}>{event.going}</Text>
            <TouchableOpacity
              className="bg-fbla rounded-full px-4 py-[6px]"
              activeOpacity={0.82}
              onPress={() => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light)}
            >
              <Text className="text-[12px] text-white" style={fB}>RSVP</Text>
            </TouchableOpacity>
          </View>

        </View>
      </View>
    </View>
  );
}

// ─── CalendarScreen ───────────────────────────────────────────────────────────
export default function CalendarScreen() {
  const insets       = useSafeAreaInsets();
  const today        = new Date();
  const currentMonth = today.getMonth();
  const weekDays     = getWeekDays();
  const otherWeeks   = getOtherMonthWeeks();

  const [selected,      setSelected]      = useState(today);
  const [isExpanded,    setIsExpanded]    = useState(false);
  const [extraContentH, setExtraContentH] = useState(0);

  // Single animated value drives height, opacity, and chevron rotation
  const expandAnim = useRef(new Animated.Value(0)).current;

  const extraHeight = expandAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: [0, extraContentH > 0 ? extraContentH : 1],
  });

  // Content fades in after the height starts opening (delay at 0→0.35)
  const contentOpacity = expandAnim.interpolate({
    inputRange:  [0, 0.35, 1],
    outputRange: [0, 0,    1],
    extrapolate: "clamp",
  });

  const chevronRotation = expandAnim.interpolate({
    inputRange:  [0, 1],
    outputRange: ["0deg", "180deg"],
  });

  const toggleExpand = () => {
    const next = !isExpanded;
    setIsExpanded(next);
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    Animated.spring(expandAnim, {
      toValue:         next ? 1 : 0,
      stiffness:       160,
      damping:         28,
      mass:            1.1,
      useNativeDriver: false,
    }).start();
  };

  const handleDayPress = (day) => {
    Haptics.selectionAsync();
    setSelected(day);
  };

  const eventsForDay = EVENTS.filter(e => isSameDay(e.date, selected));

  return (
    <View className="flex-1 bg-ios-bg">

      {/* ── Fixed header ────────────────────────────────────────────────── */}
      <View style={{ paddingTop: insets.top }}>

        {/* Title row + toggle */}
        <View className="flex-row items-center justify-between px-5 pt-4 pb-5">
          <Text className="text-[28px] text-ios-label" style={[fB, { letterSpacing: -0.5 }]}>
            Calendar
          </Text>

          {otherWeeks.length > 0 && (
            <TouchableOpacity
              onPress={toggleExpand}
              activeOpacity={0.7}
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Text className="text-[14px] text-ios-tint" style={fR}>
                {isExpanded ? "Week" : "Month"}
              </Text>
              <Animated.View style={{ transform: [{ rotate: chevronRotation }] }}>
                <ChevronDownIcon size={15} color="#007AFF" />
              </Animated.View>
            </TouchableOpacity>
          )}
        </View>

        {/* Current week — always visible */}
        <WeekRow
          days={weekDays}
          selected={selected}
          today={today}
          currentMonth={currentMonth}
          onDayPress={handleDayPress}
          events={EVENTS}
        />

        {/*
          Expandable area: clips to 0 height when collapsed.
          Inner view is measured via onLayout so the interpolation is exact.
        */}
        <Animated.View
          style={{ height: extraHeight, overflow: "hidden" }}
          pointerEvents={isExpanded ? "auto" : "none"}
        >
          <Animated.View
            style={{ opacity: contentOpacity, paddingTop: 4 }}
            onLayout={e => {
              const h = e.nativeEvent.layout.height;
              if (h > 0 && h !== extraContentH) setExtraContentH(h);
            }}
          >
            {otherWeeks.map((week, i) => (
              <WeekRow
                key={i}
                days={week}
                selected={selected}
                today={today}
                currentMonth={currentMonth}
                onDayPress={handleDayPress}
                events={EVENTS}
              />
            ))}
          </Animated.View>
        </Animated.View>

        {/* Divider — shifts down with the expanding header */}
        <View className="mx-5 mt-3 h-px" style={{ backgroundColor: "rgba(0,0,0,0.08)" }} />
      </View>

      {/* ── Scrollable events ────────────────────────────────────────────── */}
      <ScrollView
        className="flex-1"
        contentContainerStyle={{ paddingTop: 22, paddingBottom: 48 }}
        showsVerticalScrollIndicator={false}
      >
        <Text
          className="text-[12px] text-ios-label3 text-center mb-5"
          style={[fSB, { letterSpacing: 1.5 }]}
        >
          {DAY_FULL[selected.getDay()].toUpperCase()}
        </Text>

        {eventsForDay.length > 0 ? (
          eventsForDay.map(event => <EventCard key={event.id} event={event} />)
        ) : (
          <View className="items-center mt-10">
            <CalendarDaysIcon size={44} color="#C7C7CC" />
            <Text className="text-[15px] text-ios-label3 mt-3" style={fR}>
              No events this day
            </Text>
          </View>
        )}
      </ScrollView>

    </View>
  );
}
