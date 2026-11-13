import { Ionicons } from "@expo/vector-icons";
import { Tabs } from "expo-router";
import type { ComponentProps } from "react";
import { Pressable, View } from "react-native";
import { Text } from "../../src/components/text";
import { isStaffAccount, useSession } from "../../src/lib/session";
import { useColors, useWide } from "../../src/lib/theme";

type BottomTabBarProps = Parameters<NonNullable<ComponentProps<typeof Tabs>["tabBar"]>>[0];

const ICONS: Record<string, [off: keyof typeof Ionicons.glyphMap, on: keyof typeof Ionicons.glyphMap]> = {
  home: ["home-outline", "home"],
  lobbies: ["game-controller-outline", "game-controller"],
  create: ["add-circle-outline", "add-circle"],
  knowledge: ["book-outline", "book"],
  profile: ["person-outline", "person"],
};

/** The main navigation: a labelled bar along the bottom on phones, a side rail on a desktop browser. The current tab is a solid violet block. */
function TabBar({ state, descriptors, navigateToTab, insets }: BottomTabBarProps) {
  const colors = useColors();
  const desktop = useWide();
  const items = state.routes.map((route, index) => {
    const on = state.index === index;
    const label = descriptors[route.key]?.options.title ?? route.name;
    const icon = ICONS[route.name] ?? ICONS.home!;
    return (
      <Pressable
        key={route.key}
        accessibilityRole="tab"
        accessibilityLabel={label}
        accessibilityState={{ selected: on }}
        onPress={() => navigateToTab(route.key)}
        className={
          desktop
            ? `h-12 flex-row items-center gap-3 px-4 ${on ? "bg-accent" : "hover:bg-raised"}`
            : `h-[60px] flex-1 items-center justify-center gap-1 ${on ? "bg-accent" : "active:bg-raised"}`
        }
      >
        <Ionicons name={on ? icon[1] : icon[0]} size={desktop ? 20 : 22} color={on ? colors.onAccent : colors.muted} />
        <Text className={`${desktop ? "text-[15px]" : "text-[11px]"} font-semibold ${on ? "text-on-accent" : "text-muted"}`}>{label}</Text>
      </Pressable>
    );
  });
  if (desktop) {
    return (
      <View accessibilityRole="tablist" className="w-[232px] gap-1 border-r-2 border-ink bg-page px-4 py-6">
        <Text className="mb-6 px-2 font-display text-[50px] leading-[38px] text-ink">Chill{"\n"}Hub</Text>
        {items}
      </View>
    );
  }
  return (
    <View accessibilityRole="tablist" style={{ paddingBottom: insets.bottom }} className="flex-row border-t-2 border-ink bg-page">
      {items}
    </View>
  );
}

/** Students waiting for approval only get Home, Lobbies and Knowledge, to look around. */
export default function TabsLayout() {
  const { account, stage } = useSession();
  const approved = stage === "approved";
  const colors = useColors();
  const desktop = useWide();
  return (
    <Tabs
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{
        headerShown: false,
        animation: "none",
        sceneStyle: { backgroundColor: colors.page },
        tabBarPosition: desktop ? "left" : "bottom",
      }}
    >
      <Tabs.Screen name="home" options={{ title: "Home" }} />
      <Tabs.Protected guard={!isStaffAccount(account)}>
        <Tabs.Screen name="lobbies" options={{ title: "Lobbies" }} />
      </Tabs.Protected>
      <Tabs.Protected guard={approved && !isStaffAccount(account)}>
        <Tabs.Screen name="create" options={{ title: "Create" }} />
      </Tabs.Protected>
      <Tabs.Screen name="knowledge" options={{ title: "Knowledge" }} />
      <Tabs.Protected guard={approved}>
        <Tabs.Screen name="profile" options={{ title: "Profile" }} />
      </Tabs.Protected>
    </Tabs>
  );
}
