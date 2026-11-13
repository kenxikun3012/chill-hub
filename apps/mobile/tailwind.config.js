/**
 * Pixel Specimen theme (Nov 2026): flat colour, square corners, a pixel face for headings and numbers.
 * Colours are "R G B" CSS variables in global.css, so opacity modifiers work and they switch with the phone's
 * light or dark setting. The hex values for icons and other non-class props live in src/lib/theme.ts.
 */
const c = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;

module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // "class" stops NativeWind throwing on web when something changes <html>'s class. Dark still follows the phone: the colours switch in global.css with prefers-color-scheme.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        page: c("page"),
        card: c("card"),
        raised: c("raised"),
        line: c("line"),
        ink: c("ink"),
        muted: c("muted"),
        accent: c("accent"),
        "accent-text": c("accent-text"),
        "accent-soft": c("accent-soft"),
        "soft-text": c("soft-text"),
        "on-accent": c("on-accent"),
        ok: c("ok"),
        "ok-soft": c("ok-soft"),
        warn: c("warn"),
        "warn-soft": c("warn-soft"),
        bad: c("bad"),
        "bad-soft": c("bad-soft"),
      },
      fontFamily: { display: ["Jersey10_400Regular"], mono: ["JetBrainsMono_700Bold"] },
    },
  },
  plugins: [],
};
