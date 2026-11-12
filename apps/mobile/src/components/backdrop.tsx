import { useId } from "react";
import { StyleSheet, View } from "react-native";
import Svg, { Defs, Rect, RadialGradient, Stop } from "react-native-svg";
import { useColors } from "../lib/theme";

const SPOTS = [
  { id: "a", cx: "88%", cy: "4%", rx: "95%", ry: "40%" },
  { id: "b", cx: "-6%", cy: "50%", rx: "85%", ry: "36%" },
  { id: "c", cx: "80%", cy: "98%", rx: "100%", ry: "40%" },
];

/** Soft violet and cyan light behind every screen, so the glass has something to frost. Purely decorative. */
export function Backdrop() {
  const colors = useColors();
  // Each screen in the stack stays mounted, so gradient ids must be unique or a hidden screen's would be used.
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={StyleSheet.absoluteFill}>
    <Svg width="100%" height="100%">
      <Defs>
        {SPOTS.map((s, i) => (
          <RadialGradient key={s.id} id={uid + s.id} cx={s.cx} cy={s.cy} rx={s.rx} ry={s.ry} fx={s.cx} fy={s.cy} gradientUnits="userSpaceOnUse">
            <Stop offset="0" stopColor={colors.glow[i]} />
            <Stop offset="1" stopColor={colors.glow[i]} stopOpacity={0} />
          </RadialGradient>
        ))}
      </Defs>
      {SPOTS.map((s) => (
        <Rect key={s.id} x="0" y="0" width="100%" height="100%" fill={`url(#${uid}${s.id})`} />
      ))}
    </Svg>
    </View>
  );
}
