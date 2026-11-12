import { Text as RNText, type TextProps } from "react-native";

/**
 * Text in the app's fonts: Inter for reading, Space Grotesk for headings (add `font-display`), JetBrains Mono for codes (`font-mono`).
 * One font file per weight, so the weight classes pick the file instead of setting fontWeight.
 */
export function Text({ className = "", style, ...props }: TextProps & { className?: string }) {
  const family = className.includes("font-display")
    ? "SpaceGrotesk_600SemiBold"
    : className.includes("font-mono")
      ? "JetBrainsMono_700Bold"
      : /\bfont-(bold|extrabold)\b/.test(className)
        ? "Inter_700Bold"
        : /\bfont-semibold\b/.test(className)
          ? "Inter_600SemiBold"
          : /\bfont-medium\b/.test(className)
            ? "Inter_500Medium"
            : "Inter_400Regular";
  return <RNText {...props} className={className} style={[{ fontFamily: family, fontWeight: "normal" }, style]} />;
}
