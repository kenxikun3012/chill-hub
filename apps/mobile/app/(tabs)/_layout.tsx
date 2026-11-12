import { Ionicons } from "@expo/vector-icons";
import { BlurView } from "expo-blur";
import { Tabs } from "expo-router";
import { StyleSheet, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { isStaffAccount, useSession } from "../../src/lib/session";
import { useColors } from "../../src/lib/theme";

/** Main navigation: a floating glass dock. Students waiting for approval only get Home and Lobbies, to look around. Knowledge joins when it's built. */
export default function TabsLayout() {
  const { account, stage } = useSession();
  const approved = stage === "approved";
  const colors = useColors();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        animation: "fade",
        sceneStyle: { backgroundColor: colors.page },
        tabBarActiveTintColor: colors.accentText,
        tabBarInactiveTintColor: colors.muted,
        tabBarActiveBackgroundColor: colors.glassHi,
        tabBarStyle: {
          position: "absolute",
          left: 12,
          right: 12,
          bottom: Math.max(insets.bottom, 10),
          height: 64,
          paddingTop: 6,
          paddingBottom: 6,
          paddingHorizontal: 6,
          borderRadius: 22,
          borderTopWidth: 1,
          borderWidth: 1,
          borderColor: colors.line,
          borderTopColor: colors.line,
          backgroundColor: "transparent",
          elevation: 0,
          overflow: "hidden",
        },
        tabBarItemStyle: { borderRadius: 16, marginHorizontal: 2, overflow: "hidden" },
        tabBarBackground: () => (
          <View style={StyleSheet.absoluteFill}>
            <BlurView tint={colors.blurTint} intensity={60} style={StyleSheet.absoluteFill} />
            <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.dock }]} />
          </View>
        ),
        // Icons only; each tab still has its name for screen readers.
        tabBarShowLabel: false,
        tabBarIconStyle: { marginTop: 0 },
      }}
    >
      <Tabs.Screen
        name="home"
        options={{ title: "Home", tabBarIcon: ({ color, size }) => <Ionicons name="home-outline" color={color as string} size={size} /> }}
      />
      <Tabs.Protected guard={!isStaffAccount(account)}>
        <Tabs.Screen
          name="lobbies"
          options={{ title: "Lobbies", tabBarIcon: ({ color, size }) => <Ionicons name="game-controller-outline" color={color as string} size={size} /> }}
        />
      </Tabs.Protected>
      <Tabs.Protected guard={approved && !isStaffAccount(account)}>
        <Tabs.Screen
          name="create"
          options={{ title: "Create", tabBarIcon: ({ color, size }) => <Ionicons name="add-circle-outline" color={color as string} size={size} /> }}
        />
      </Tabs.Protected>
      <Tabs.Protected guard={approved}>
        <Tabs.Screen
          name="profile"
          options={{ title: "Profile", tabBarIcon: ({ color, size }) => <Ionicons name="person-outline" color={color as string} size={size} /> }}
        />
      </Tabs.Protected>
    </Tabs>
  );
}
