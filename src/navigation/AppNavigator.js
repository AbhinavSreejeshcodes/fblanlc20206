import React from "react";
import { NavigationContainer } from "@react-navigation/native";
import {
  createStackNavigator,
  CardStyleInterpolators,
} from "@react-navigation/stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { View, Easing } from "react-native";
import { Colors } from "../constants/colors";
import { CustomTabBar } from "../components/TabBar";

import LandingScreen from "../screens/LandingScreen";
import EmailSignInScreen from "../screens/EmailSignInScreen";
import PasswordScreen from "../screens/PasswordScreen";
import VerifyEmailScreen from "../screens/VerifyEmailScreen";
import RoleSelectionScreen from "../screens/RoleSelectionScreen";
import ProfileSetupScreen from "../screens/ProfileSetupScreen";
import EventsSelectionScreen from "../screens/EventsSelectionScreen";
import NotificationPrefsScreen from "../screens/NotificationPrefsScreen";
import SocialConnectionsScreen from "../screens/SocialConnectionsScreen";
import LoadingScreen from "../screens/LoadingScreen";
import FeatureTipsScreen from "../screens/FeatureTipsScreen";
import HomeScreen from "../screens/HomeScreen";
import CalendarScreen from "../screens/CalendarScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// Spring for pushing forward — snappy settle, no overshoot
const PUSH_TRANSITION = {
  animation: "spring",
  config: {
    stiffness: 850,
    damping: 85,
    mass: 1,
    overshootClamping: true,
    restDisplacementThreshold: 0.01,
    restSpeedThreshold: 0.01,
  },
};

// Ease-in-out timing for popping back — feels deliberate
const POP_TRANSITION = {
  animation: "timing",
  config: {
    duration: 280,
    easing: Easing.bezier(0.4, 0, 0.2, 1), // Material Design standard easing
  },
};

// Modal-style transitions for Loading/FeatureTips
const MODAL_PUSH = {
  animation: "timing",
  config: {
    duration: 380,
    easing: Easing.out(Easing.poly(4)), // ease-out quart
  },
};

function PlaceholderScreen({ route }) {
  const { Text, View } = require("react-native");
  return (
    <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: Colors.background }}>
      <Text style={{ fontSize: 18, color: Colors.textSecondary }}>{route.name} — Coming Soon</Text>
    </View>
  );
}

function MainTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CustomTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Feed" component={PlaceholderScreen} />
      <Tab.Screen name="Resources" component={PlaceholderScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

export default function AppNavigator({ initialRoute }) {
  return (
    <NavigationContainer>
      <Stack.Navigator
        initialRouteName={initialRoute}
        screenOptions={{
          headerShown: false,
          gestureEnabled: true,
          cardStyleInterpolator: CardStyleInterpolators.forHorizontalIOS,
          transitionSpec: {
            open: PUSH_TRANSITION,
            close: POP_TRANSITION,
          },
        }}
      >
        <Stack.Screen name="Landing" component={LandingScreen} />
        <Stack.Screen name="EmailSignIn" component={EmailSignInScreen} />
        <Stack.Screen name="Password" component={PasswordScreen} />
        <Stack.Screen name="VerifyEmail" component={VerifyEmailScreen} />
        <Stack.Screen name="RoleSelection" component={RoleSelectionScreen} />
        <Stack.Screen name="ProfileSetup" component={ProfileSetupScreen} />
        <Stack.Screen name="EventsSelection" component={EventsSelectionScreen} />
        <Stack.Screen name="NotificationPrefs" component={NotificationPrefsScreen} />
        <Stack.Screen name="SocialConnections" component={SocialConnectionsScreen} />

        {/* Loading uses a fade-through so it feels like a state change, not a page push */}
        <Stack.Screen
          name="Loading"
          component={LoadingScreen}
          options={{
            gestureEnabled: false,
            cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter,
            transitionSpec: { open: MODAL_PUSH, close: MODAL_PUSH },
          }}
        />

        {/* Tips slides in from bottom like a modal reveal */}
        <Stack.Screen
          name="FeatureTips"
          component={FeatureTipsScreen}
          options={{
            gestureEnabled: false,
            cardStyleInterpolator: CardStyleInterpolators.forVerticalIOS,
            transitionSpec: { open: MODAL_PUSH, close: POP_TRANSITION },
          }}
        />

        {/* Main tab bar fades in — avoids jarring slide after tips */}
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{
            gestureEnabled: false,
            cardStyleInterpolator: CardStyleInterpolators.forFadeFromCenter,
            transitionSpec: { open: MODAL_PUSH, close: MODAL_PUSH },
          }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
