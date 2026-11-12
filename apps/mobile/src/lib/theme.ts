import { useColorScheme } from "react-native";

/** The liquid glass palette as plain colours, for props that can't take a class name (icons, placeholders, switches, the tab bar). Keep in step with global.css. */
const palette = {
  light: {
    ink: "#0f172a",
    muted: "#475569",
    accent: "#7e22ce",
    accentText: "#7e22ce",
    accentGlass: "rgba(126,34,206,0.86)",
    line: "rgba(15,23,42,0.10)",
    ok: "#047857",
    live: "#0e7490",
    bad: "#be123c",
    card: "rgba(255,255,255,0.66)",
    dock: "rgba(255,255,255,0.72)",
    glassHi: "rgba(255,255,255,0.78)",
    codeGlass: "rgba(243,232,255,0.85)",
    codeLine: "rgba(126,34,206,0.30)",
    page: "#eef0f8",
    onAccent: "#ffffff",
    glow: ["rgba(168,85,247,0.22)", "rgba(0,190,210,0.16)", "rgba(168,85,247,0.14)"],
    blurTint: "light" as const,
  },
  dark: {
    ink: "#f0f4fc",
    muted: "#94a3b8",
    accent: "#a855f7",
    accentText: "#c084fc",
    accentGlass: "rgba(168,85,247,0.78)",
    line: "rgba(255,255,255,0.08)",
    ok: "#00ffa3",
    live: "#00f0ff",
    bad: "#ff4f81",
    card: "rgba(17,22,34,0.72)",
    dock: "rgba(11,14,20,0.70)",
    glassHi: "rgba(255,255,255,0.10)",
    codeGlass: "rgba(46,32,70,0.88)",
    codeLine: "rgba(192,132,252,0.28)",
    page: "#0b0e14",
    onAccent: "#ffffff",
    glow: ["rgba(168,85,247,0.34)", "rgba(0,240,255,0.16)", "rgba(168,85,247,0.22)"],
    blurTint: "dark" as const,
  },
};

export function useColors() {
  return useColorScheme() === "dark" ? palette.dark : palette.light;
}

/**
 * Frosted look for glass surfaces. Phones get the see-through fill and hairline only (real blur is costly on Android);
 * the website also gets the blur and the light top edge.
 */
export const glass = "web:shadow-glass web:backdrop-blur-[20px]";
