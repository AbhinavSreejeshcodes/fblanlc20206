import React from "react";
import { View, Image, StyleSheet } from "react-native";

export function FBLALogo({ size = "md" }) {
  const heights = { sm: 32, md: 44, lg: 60 };
  const h = heights[size];
  return (
    <Image
      source={require("../../assets/FBLA-Symbol.png")}
      style={{ width: h, height: h, alignSelf: "flex-start" }}
      resizeMode="contain"
    />
  );
}

export function HeroIllustration() {
  return (
    <View style={styles.container}>
      <Image
        source={require("../../assets/hero.png")}
        style={styles.image}
        resizeMode="contain"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    height: 220,
    alignItems: "center",
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
  },
});
