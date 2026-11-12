/**
 * Liquid glass theme (Stitch handover, Nov 2026). Solid colours are "R G B" CSS variables so opacity modifiers work;
 * the glass surfaces are full rgba() variables. All live in global.css and switch with the phone's light or dark setting.
 * The hex values for icons and other non-class props live in src/lib/theme.ts.
 */
const c = (name) => `rgb(var(--c-${name}) / <alpha-value>)`;
const g = (name) => `var(--g-${name})`;

module.exports = {
  content: ["./app/**/*.{ts,tsx}", "./src/**/*.{ts,tsx}"],
  presets: [require("nativewind/preset")],
  // "class" stops NativeWind throwing on web when something changes <html>'s class. Dark still follows the phone: the colours switch in global.css with prefers-color-scheme.
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        page: c("page"),
        ink: c("ink"),
        muted: c("muted"),
        accent: c("accent"),
        "accent-text": c("accent-text"),
        "soft-text": c("soft-text"),
        "on-accent": c("on-accent"),
        ok: c("ok"),
        live: c("live"),
        warn: c("warn"),
        bad: c("bad"),
        "bad-solid": c("bad-solid"),
        // Glass surfaces
        card: g("card"),
        raised: g("raised"),
        line: g("line"),
        "accent-soft": g("soft"),
        "glass-hi": g("hi"),
        "hi-line": g("hi-line"),
        "accent-glass": g("accent"),
        "accent-line": g("accent-line"),
        "ok-soft": g("ok"),
        "warn-soft": g("warn"),
        "bad-soft": g("bad"),
        "code-glass": g("code"),
        "code-line": g("code-line"),
      },
      fontFamily: { display: ["SpaceGrotesk_600SemiBold"], mono: ["JetBrainsMono_700Bold"] },
      boxShadow: {
        glass: "inset 0 1px 1px 0 var(--g-rim), 0 8px 32px 0 var(--g-drop)",
        hi: "inset 0 1px 1px 0 var(--g-rim)",
        button: "inset 0 1px 1px 0 rgba(255,255,255,0.30), 0 6px 18px 0 var(--g-drop)",
      },
      borderRadius: { tag: "6px" },
    },
  },
  plugins: [],
};
