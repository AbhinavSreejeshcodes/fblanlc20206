import React, { useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView,
  Animated,
  Easing,
  StyleSheet,
  Platform,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { KeyboardAvoidingView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Colors } from "../constants/colors";
import { BackButton } from "../components/BackButton";
import { InputField } from "../components/Input";
import { PrimaryButton } from "../components/Button";
import { GRADE_LEVELS, US_STATES } from "../constants";

const SHEET_HEIGHT = 420;

function DropdownField({ label, value, onSelect, options, placeholder }) {
  const [modalVisible, setModalVisible] = useState(false);
  const backdropAnim = useRef(new Animated.Value(0)).current;
  const sheetAnim = useRef(new Animated.Value(SHEET_HEIGHT)).current;

  const openModal = useCallback(() => {
    // Reset positions before mounting
    backdropAnim.setValue(0);
    sheetAnim.setValue(SHEET_HEIGHT);
    setModalVisible(true);

    Animated.parallel([
      Animated.timing(backdropAnim, {
        toValue: 1,
        duration: 220,
        easing: Easing.out(Easing.ease),
        useNativeDriver: true,
      }),
      Animated.spring(sheetAnim, {
        toValue: 0,
        stiffness: 700,
        damping: 68,
        mass: 1,
        overshootClamping: true,
        useNativeDriver: true,
      }),
    ]).start();
  }, [backdropAnim, sheetAnim]);

  const closeModal = useCallback(
    (afterClose) => {
      Animated.parallel([
        Animated.timing(backdropAnim, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.ease),
          useNativeDriver: true,
        }),
        Animated.timing(sheetAnim, {
          toValue: SHEET_HEIGHT,
          duration: 220,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
      ]).start(() => {
        setModalVisible(false);
        afterClose && afterClose();
      });
    },
    [backdropAnim, sheetAnim]
  );

  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={{ fontSize: 13, color: Colors.textSecondary, marginBottom: 6, fontWeight: "500" }}>
        {label}
      </Text>
      <TouchableOpacity
        onPress={openModal}
        accessibilityLabel={`Select ${label}`}
        accessibilityRole="combobox"
        style={{
          height: 52,
          borderWidth: 1.5,
          borderColor: Colors.border,
          borderRadius: 12,
          paddingHorizontal: 16,
          backgroundColor: Colors.white,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={{ fontSize: 15, color: value ? Colors.textPrimary : Colors.textSecondary }}>
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={Colors.textSecondary} />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        transparent
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => closeModal()}
      >
        <View style={StyleSheet.absoluteFill}>
          {/* Backdrop — fades independently */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: "rgba(0,0,0,0.45)", opacity: backdropAnim },
            ]}
          >
            <TouchableOpacity
              style={{ flex: 1 }}
              onPress={() => closeModal()}
              activeOpacity={1}
              accessibilityLabel="Close dropdown"
            />
          </Animated.View>

          {/* Sheet — slides independently */}
          <Animated.View
            style={{
              position: "absolute",
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: Colors.white,
              borderTopLeftRadius: 20,
              borderTopRightRadius: 20,
              maxHeight: SHEET_HEIGHT,
              transform: [{ translateY: sheetAnim }],
              shadowColor: "#000",
              shadowOffset: { width: 0, height: -3 },
              shadowOpacity: 0.08,
              shadowRadius: 10,
              elevation: 12,
            }}
          >
            {/* Handle */}
            <View style={{ alignItems: "center", paddingTop: 12, paddingBottom: 4 }}>
              <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: Colors.border }} />
            </View>
            {/* Title */}
            <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: Colors.border }}>
              <Text style={{ fontSize: 16, fontWeight: "600", color: Colors.textPrimary, textAlign: "center" }}>
                {label}
              </Text>
            </View>
            {/* Options list */}
            <FlatList
              data={options}
              keyExtractor={(item) => item}
              keyboardShouldPersistTaps="handled"
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => closeModal(() => onSelect(item))}
                  accessibilityLabel={item}
                  style={{
                    paddingVertical: 14,
                    paddingHorizontal: 20,
                    borderBottomWidth: 1,
                    borderBottomColor: Colors.background,
                    flexDirection: "row",
                    justifyContent: "space-between",
                    alignItems: "center",
                    backgroundColor: item === value ? Colors.lightBlue : Colors.white,
                  }}
                >
                  <Text
                    style={{
                      fontSize: 15,
                      color: item === value ? Colors.primary : Colors.textPrimary,
                      fontWeight: item === value ? "600" : "400",
                    }}
                  >
                    {item}
                  </Text>
                  {item === value && (
                    <Ionicons name="checkmark" size={18} color={Colors.primary} />
                  )}
                </TouchableOpacity>
              )}
            />
          </Animated.View>
        </View>
      </Modal>
    </View>
  );
}

export default function ProfileSetupScreen({ navigation, route }) {
  const params = route.params || {};

  const [fullName, setFullName] = useState("");
  const [schoolName, setSchoolName] = useState("");
  const [chapterNumber, setChapterNumber] = useState("");
  const [gradeLevel, setGradeLevel] = useState("");
  const [state, setState] = useState("");

  const [nameTouched, setNameTouched] = useState(false);
  const [schoolTouched, setSchoolTouched] = useState(false);
  const [chapterTouched, setChapterTouched] = useState(false);

  const nameError = nameTouched && !fullName.trim() ? "Full name is required" : "";
  const schoolError = schoolTouched && !schoolName.trim() ? "School/Chapter name is required" : "";
  const chapterError =
    chapterTouched && chapterNumber && !/^\d+$/.test(chapterNumber)
      ? "Chapter number must be numeric"
      : "";

  const isValid = fullName.trim() && schoolName.trim() && !chapterError;

  const handleContinue = () => {
    setNameTouched(true);
    setSchoolTouched(true);
    if (!isValid) return;
    navigation.navigate("EventsSelection", {
      ...params,
      profile: { fullName, schoolName, chapterNumber, gradeLevel, state },
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.white }}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : "height"} style={{ flex: 1 }}>
        <ScrollView
          contentContainerStyle={{ flexGrow: 1, padding: 24 }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ flexDirection: "row", marginBottom: 32 }}>
            <BackButton onPress={() => navigation.goBack()} />
          </View>

          <Text style={{ fontSize: 26, fontWeight: "700", color: Colors.textPrimary, marginBottom: 32 }}>
            Set up your profile
          </Text>

          {/* Avatar */}
          <View style={{ alignItems: "center", marginBottom: 32 }}>
            <View
              style={{
                width: 96,
                height: 96,
                borderRadius: 48,
                backgroundColor: Colors.lightBlue,
                borderWidth: 3,
                borderColor: Colors.accent,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons name="person" size={44} color={Colors.primary} />
              <View
                style={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  width: 28,
                  height: 28,
                  borderRadius: 14,
                  backgroundColor: Colors.accent,
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 2,
                  borderColor: Colors.white,
                }}
              >
                <Ionicons name="camera" size={13} color={Colors.primary} />
              </View>
            </View>
            <Text style={{ fontSize: 13, color: Colors.primary, marginTop: 8, fontWeight: "500" }}>
              Upload photo
            </Text>
          </View>

          {/* Fields */}
          <InputField
            label="Full Name *"
            placeholder="Jane Smith"
            value={fullName}
            onChangeText={setFullName}
            onBlur={() => setNameTouched(true)}
            error={nameError}
            autoCapitalize="words"
            autoComplete="name"
            returnKeyType="next"
          />
          <InputField
            label="School / Chapter Name *"
            placeholder="Lincoln High School"
            value={schoolName}
            onChangeText={setSchoolName}
            onBlur={() => setSchoolTouched(true)}
            error={schoolError}
            autoCapitalize="words"
            returnKeyType="next"
          />
          <InputField
            label="Chapter Number (optional)"
            placeholder="e.g. 1042"
            value={chapterNumber}
            onChangeText={setChapterNumber}
            onBlur={() => setChapterTouched(true)}
            error={chapterError}
            keyboardType="numeric"
            returnKeyType="next"
          />

          <DropdownField
            label="Grade Level"
            value={gradeLevel}
            onSelect={setGradeLevel}
            options={GRADE_LEVELS}
            placeholder="Select grade level"
          />
          <DropdownField
            label="State / Region"
            value={state}
            onSelect={setState}
            options={US_STATES}
            placeholder="Select your state"
          />

          <View style={{ height: 24 }} />
          <PrimaryButton label="Continue" onPress={handleContinue} disabled={!isValid} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
