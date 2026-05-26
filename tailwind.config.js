/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./App.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        // FBLA brand
        fbla: "#003F87",
        "fbla-yellow": "#FFC72C",
        "fbla-yellow-dark": "#B8860B",
        // iOS system palette
        "ios-label":   "#000000",
        "ios-label3":  "#8E8E93",
        "ios-bg":      "#F2F2F7",
        "ios-surface": "#FFFFFF",
        "ios-tint":    "#007AFF",
        "ios-red":     "#FF3B30",
        "ios-green":   "#34C759",
        "ios-purple":  "#AF52DE",
        "ios-orange":  "#FF9500",
      },
    },
  },
  plugins: [],
};
