import { Text as RNText, type TextProps } from "react-native";

/**
 * Text in the app's fonts: Inter for reading, Jersey 10 (a pixel face) for headings and big numbers (add `font-display`),
 * JetBrains Mono for lobby codes (`font-mono`). One font file per weight, so the weight classes pick the file instead of
 * setting fontWeight. The pixel face is always set in capitals and never below 20px, where its pixels stop reading.
 */
export function Text({ className = "", style, ...props }: TextProps & { className?: string }) {
  const display = className.includes("font-display");
  const family = display
    ? "Jersey10_400Regular"
    : className.includes("font-mono")
      ? "JetBrainsMono_700Bold"
      : /\bfont-(bold|extrabold)\b/.test(className)
        ? "Inter_700Bold"
        : /\bfont-semibold\b/.test(className)
          ? "Inter_600SemiBold"
          : /\bfont-medium\b/.test(className)
            ? "Inter_500Medium"
            : "Inter_400Regular";
  return <RNText {...props} className={className} style={[{ fontFamily: family, fontWeight: "normal" }, display ? { textTransform: "uppercase" } : null, style]} />;
}
