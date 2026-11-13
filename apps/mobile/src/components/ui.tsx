import { Ionicons } from "@expo/vector-icons";
import { router, useSegments } from "expo-router";
import { useState, type ReactNode } from "react";
import { ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, TextInput, View, type ScrollViewProps, type TextInputProps } from "react-native";
import { Text } from "./text";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRealtime } from "../lib/realtime";
import { useColors, useWide } from "../lib/theme";
import { Press, SlotBarSeat } from "./motion";

/** A page: safe area, keyboard handling, scrolling, and the page header. Tab pages get the big pixel title; pages you go back from get a smaller one. */
export function Screen({
  title,
  back,
  right,
  count,
  wide,
  fixed,
  refreshControl,
  children,
}: {
  title?: string;
  back?: boolean;
  right?: ReactNode;
  /** A number shown beside a tab page's title, such as how many lobbies are open. */
  count?: number;
  /** Uses the full desktop width, for lists and the admin pages. */
  wide?: boolean;
  /** Fills the screen without scrolling, for pages that scroll a part of themselves (chat). */
  fixed?: boolean;
  refreshControl?: ScrollViewProps["refreshControl"];
  children: ReactNode;
}) {
  const colors = useColors();
  const desktop = useWide();
  const inTabs = useSegments()[0] === "(tabs)";
  // Beside the desktop side rail the page starts at the left; everywhere else it is a centred column.
  const railed = inTabs && desktop;
  const column = `w-full ${wide ? "max-w-[1100px]" : railed ? "max-w-[640px]" : "max-w-[520px]"} ${railed ? "px-10" : "mx-auto px-4"}`;
  const header =
    inTabs && !back ? (
      <View className={`${column} gap-3 pt-3`}>
        {!desktop || right ? (
          <View className="min-h-[44px] flex-row items-center justify-between">
            {desktop ? <View /> : <Text className="font-display text-2xl text-ink">Chill Hub</Text>}
            {right}
          </View>
        ) : null}
        {title ? (
          <View className="flex-row items-end justify-between border-b-2 border-ink pb-2">
            <Text accessibilityRole="header" className="font-display text-[80px] leading-[64px] text-ink">
              {title}
            </Text>
            {count !== undefined ? (
              <Text accessibilityLabel={`${count} in total`} className="font-display text-[50px] leading-[40px] text-accent-text">
                {String(count).padStart(2, "0")}
              </Text>
            ) : null}
          </View>
        ) : null}
      </View>
    ) : title || back ? (
      <View className={`${column} flex-row items-center gap-3 py-3`}>
        {back ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Back"
            onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
            className="h-11 w-11 items-center justify-center border-2 border-ink active:bg-raised"
          >
            <Ionicons name="arrow-back" size={22} color={colors.ink} />
          </Pressable>
        ) : null}
        <Text accessibilityRole="header" className="flex-1 font-display text-[40px] leading-[34px] text-ink">
          {title}
        </Text>
        {right}
      </View>
    ) : null;
  return (
    <SafeAreaView className="flex-1 bg-page" edges={inTabs ? ["top", "left", "right"] : undefined}>
      <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === "ios" ? "padding" : undefined}>
        {fixed ? (
          <>
            {header}
            <View className={`${column} flex-1 gap-3 pb-3 pt-3`}>{children}</View>
          </>
        ) : (
          <ScrollView contentContainerClassName="grow" keyboardShouldPersistTaps="handled" refreshControl={refreshControl}>
            {header}
            <View className={`${column} grow gap-4 pb-8 pt-4`}>{children}</View>
          </ScrollView>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

/** Opens the inbox, showing the unread count (NOT-04). */
export function NotificationBell() {
  const { unread } = useRealtime();
  const colors = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={unread ? `Notifications, ${unread} unread` : "Notifications"}
      onPress={() => router.push("/notifications")}
      className={`h-11 flex-row items-center gap-2 px-3 ${unread ? "bg-accent" : "border-2 border-ink"}`}
    >
      <Ionicons name={unread ? "notifications" : "notifications-outline"} size={20} color={unread ? colors.onAccent : colors.ink} />
      {unread ? <Text className="font-display text-2xl text-on-accent">{unread > 99 ? "99+" : unread} new</Text> : null}
    </Press>
  );
}

/** Seats taken in a lobby, as a row of square pixels. */
export function SlotBar({ taken, total }: { taken: number; total: number }) {
  return (
    <View accessibilityRole="image" accessibilityLabel={`${taken} of ${total} slots taken`} className="flex-row gap-[3px]">
      {Array.from({ length: total }, (_, i) => (
        <SlotBarSeat key={i} on={i < taken} index={i} />
      ))}
    </View>
  );
}

/** A small label such as a rank or a needed role. */
export function Tag({ children }: { children: ReactNode }) {
  return (
    <View className="border border-line px-2 py-0.5">
      <Text className="text-xs font-semibold text-muted">{children}</Text>
    </View>
  );
}

/** A heading for a part of a page, in the pixel face. */
export function SectionTitle({ children }: { children: ReactNode }) {
  return (
    <Text accessibilityRole="header" className="mt-2 font-display text-[30px] leading-[26px] text-ink">
      {children}
    </Text>
  );
}

/** What a page shows when it has nothing to list: a pixel headline, one line of help, and the next step. */
export function Empty({ title, children, action }: { title: string; children?: ReactNode; action?: ReactNode }) {
  return (
    <View className="gap-3 border-2 border-dashed border-line p-5">
      <Text className="font-display text-[40px] leading-[34px] text-ink">{title}</Text>
      {children ? <Muted>{children}</Muted> : null}
      {action}
    </View>
  );
}

/** Extra details that are never required. Closed by default so the form stays short. */
export function Disclosure({ title, children, openByDefault = false }: { title: string; children: ReactNode; openByDefault?: boolean }) {
  const [open, setOpen] = useState(openByDefault);
  const colors = useColors();
  return (
    <View className="border-2 border-line">
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${title}, optional`}
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(!open)}
        className="min-h-[52px] flex-row items-center gap-2 px-4 active:bg-raised"
      >
        <Text className="flex-1 font-semibold text-ink">{title}</Text>
        <Tag>Optional</Tag>
        <Ionicons name={open ? "remove" : "add"} size={20} color={colors.ink} />
      </Pressable>
      {open ? <View className="gap-4 border-t-2 border-line p-4">{children}</View> : null}
    </View>
  );
}

export function Heading({ children }: { children: ReactNode }) {
  return <Text accessibilityRole="header" className="font-display text-[50px] leading-[42px] text-ink">{children}</Text>;
}

export function Muted({ children, center }: { children: ReactNode; center?: boolean }) {
  return <Text className={`text-sm leading-5 text-muted ${center ? "text-center" : ""}`}>{children}</Text>;
}

export function Link({ children, onPress }: { children: ReactNode; onPress: () => void }) {
  return (
    <Text accessibilityRole="link" onPress={onPress} className="font-semibold text-accent-text underline">
      {children}
    </Text>
  );
}

interface FieldProps extends TextInputProps {
  label: string;
  hint?: string;
  error?: string;
}

export function Field({ label, hint, error, onFocus, onBlur, multiline, ...input }: FieldProps) {
  const colors = useColors();
  const [focused, setFocused] = useState(false);
  return (
    <View className="gap-1.5">
      <Text className="text-sm font-semibold text-ink">{label}</Text>
      <TextInput
        accessibilityLabel={label}
        placeholderTextColor={colors.muted}
        cursorColor={colors.accentText}
        selectionColor={colors.accent}
        multiline={multiline}
        className={`min-h-[48px] border-2 bg-card px-3 text-base text-ink ${multiline ? "min-h-[96px] py-3" : ""} ${error ? "border-bad" : focused ? "border-accent" : "border-line"}`}
        style={{ fontFamily: "Inter_400Regular", textAlignVertical: multiline ? "top" : "center" }}
        onFocus={(e) => {
          setFocused(true);
          onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocused(false);
          onBlur?.(e);
        }}
        {...input}
      />
      {error ? <Text className="text-sm font-medium text-bad">{error}</Text> : hint ? <Muted>{hint}</Muted> : null}
    </View>
  );
}

export function PasswordField(props: FieldProps) {
  const [visible, setVisible] = useState(false);
  return (
    <View>
      <Field {...props} secureTextEntry={!visible} autoCapitalize="none" autoCorrect={false} />
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={visible ? "Hide password" : "Show password"}
        onPress={() => setVisible(!visible)}
        className="absolute right-0.5 top-[26px] h-12 justify-center px-3"
      >
        <Text className="text-sm font-semibold text-accent-text">{visible ? "Hide" : "Show"}</Text>
      </Pressable>
    </View>
  );
}

export function Button({
  title,
  onPress,
  variant = "primary",
  busy,
  disabled,
}: {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "ghost";
  busy?: boolean;
  disabled?: boolean;
}) {
  const colors = useColors();
  const styles = {
    primary: { box: "border-2 border-accent bg-accent", text: "text-on-accent" },
    secondary: { box: "border-2 border-ink", text: "text-ink" },
    ghost: { box: "border-2 border-transparent", text: "text-accent-text underline" },
  }[variant];
  const off = busy || disabled;
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!off, busy: !!busy }}
      disabled={off}
      onPress={onPress}
      className={`min-h-[48px] items-center justify-center px-4 ${styles.box} ${off ? "opacity-40" : ""}`}
    >
      {busy ? (
        <ActivityIndicator color={variant === "primary" ? colors.onAccent : colors.accentText} />
      ) : (
        <Text className={`text-base font-semibold ${styles.text}`}>{title}</Text>
      )}
    </Press>
  );
}

/** One choice among several. Chosen is inverted (ink on page becomes page on ink), leaving violet for the main action. */
export function Chip({ label, selected, onPress }: { label: string; selected?: boolean; onPress: () => void }) {
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected: !!selected }}
      onPress={onPress}
      className={`min-h-[44px] justify-center border-2 px-3.5 ${selected ? "border-ink bg-ink" : "border-line"}`}
    >
      <Text className={selected ? "font-semibold text-page" : "font-medium text-ink"}>{label}</Text>
    </Press>
  );
}

/** Switches between views of one page. */
export function Segmented<T extends string>({ options, value, onChange }: { options: { value: T; label: string }[]; value: T; onChange: (value: T) => void }) {
  return (
    <View accessibilityRole="tablist" className="flex-row border-2 border-ink">
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Pressable
            key={o.value}
            accessibilityRole="tab"
            accessibilityLabel={o.label}
            accessibilityState={{ selected: on }}
            onPress={() => onChange(o.value)}
            className={`min-h-[44px] flex-1 items-center justify-center ${on ? "bg-ink" : "active:bg-raised"}`}
          >
            <Text className={`font-semibold ${on ? "text-page" : "text-ink"}`}>{o.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Banner({ tone = "info", children }: { tone?: "info" | "ok" | "bad"; children: ReactNode }) {
  const box = { info: "border-accent bg-accent-soft", ok: "border-ok bg-ok-soft", bad: "border-bad bg-bad-soft" }[tone];
  return (
    <View accessibilityRole={tone === "bad" ? "alert" : undefined} className={`border-2 p-3 ${box}`}>
      <Text className="text-sm leading-5 text-ink">{children}</Text>
    </View>
  );
}

/** Progress through the three sign-up steps. */
export function Steps({ current, label }: { current: 1 | 2 | 3; label: string }) {
  return (
    <View className="flex-row items-center gap-3">
      <Text className="font-display text-[30px] leading-[26px] text-ink">
        {current}
        <Text className="font-display text-[30px] leading-[26px] text-muted">/3</Text>
      </Text>
      <View accessibilityElementsHidden importantForAccessibility="no" className="flex-row gap-1">
        {[1, 2, 3].map((step) => (
          <View key={step} className={`h-3 w-3 ${step <= current ? "bg-accent" : "bg-raised"}`} />
        ))}
      </View>
      <Text className="flex-1 text-sm text-muted">{label}</Text>
    </View>
  );
}

/** One box for the 6-digit code, so pasting and phone autofill just work. */
export function CodeField({ value, onChangeText, error }: { value: string; onChangeText: (code: string) => void; error?: string }) {
  return (
    <Field
      label="6-digit code"
      value={value}
      onChangeText={(text) => onChangeText(text.replace(/\D/g, "").slice(0, 6))}
      error={error}
      keyboardType="number-pad"
      autoComplete="one-time-code"
      textContentType="oneTimeCode"
      maxLength={6}
    />
  );
}
