import { useColorScheme, useWindowDimensions } from "react-native";

/** The palette as plain colours, for props that can't take a class name (icons, placeholders, switches, the tab bar). Keep in step with global.css. */
const palette = {
  light: {
    page: "#ececea",
    card: "#f7f7f5",
    raised: "#dfdfdc",
    line: "#bebeb9",
    ink: "#0e0e0e",
    muted: "#52524c",
    accent: "#6d28d9",
    accentText: "#6d28d9",
    onAccent: "#ffffff",
    ok: "#0b6e38",
    bad: "#ba183c",
  },
  dark: {
    page: "#0e0e0e",
    card: "#181817",
    raised: "#242422",
    line: "#3a3a37",
    ink: "#ececea",
    muted: "#a3a3a0",
    accent: "#b57bff",
    accentText: "#b57bff",
    onAccent: "#0e0e0e",
    ok: "#5be38c",
    bad: "#ff7a8f",
  },
};

export function useColors() {
  return useColorScheme() === "dark" ? palette.dark : palette.light;
}

/** True on a desktop-sized browser window, where the app uses a side rail and wider layouts. */
export function useWide() {
  return useWindowDimensions().width >= 900;
}
