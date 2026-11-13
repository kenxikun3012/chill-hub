import { useEffect, useState } from "react";
import { Pressable, View, type PressableProps } from "react-native";
import { useReducedMotion } from "react-native-reanimated";
import { Text } from "./text";

/**
 * Motion here moves in steps, like the pixels it sits beside: things switch on, they don't glide or fade.
 * The two authored moments are seats filling one by one and the lobby code resolving.
 */

/** A Pressable that drops two pixels while held, with no easing. Feedback stays even with Reduce Motion, since it confirms the tap. */
export function Press({ children, onPressIn, onPressOut, grow, ...rest }: PressableProps & { className?: string; grow?: boolean }) {
  const [down, setDown] = useState(false);
  return (
    <View style={[grow ? { flex: 1 } : null, { transform: [{ translateY: down ? 2 : 0 }] }]}>
      <Pressable
        {...rest}
        onPressIn={(e) => {
          setDown(true);
          onPressIn?.(e);
        }}
        onPressOut={(e) => {
          setDown(false);
          onPressOut?.(e);
        }}
      >
        {children}
      </Pressable>
    </View>
  );
}

/** One seat in a lobby: a square pixel. Taken seats switch on one after another. */
export function SlotBarSeat({ on, index }: { on: boolean; index: number }) {
  const reduce = useReducedMotion();
  const [lit, setLit] = useState(reduce || !on);
  useEffect(() => {
    if (!on || reduce) {
      setLit(true);
      return;
    }
    const id = setTimeout(() => setLit(true), 120 + index * 70);
    return () => clearTimeout(id);
  }, [on, index, reduce]);
  return <View className={`h-[9px] w-[9px] ${on && lit ? "bg-accent" : "bg-line"}`} />;
}

const GLYPHS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

/** The lobby code resolving left to right. A screen reader always gets the real code. */
export function ScrambleText({ text, className }: { text: string; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(reduce ? text : text.replace(/[^- ]/g, "•"));
  useEffect(() => {
    if (reduce) {
      setShown(text);
      return;
    }
    let frame = 0;
    const id = setInterval(() => {
      frame += 1;
      const locked = Math.floor(frame / 2);
      if (locked >= text.length) {
        clearInterval(id);
        setShown(text);
        return;
      }
      setShown(
        [...text].map((ch, i) => (i < locked || ch === "-" || ch === " " ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)])).join(""),
      );
    }, 40);
    return () => clearInterval(id);
  }, [text, reduce]);
  return (
    <Text selectable accessibilityLabel={text} className={className}>
      {shown}
    </Text>
  );
}

