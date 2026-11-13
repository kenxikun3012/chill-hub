import { Redirect, router, type Href } from "expo-router";
import { View } from "react-native";
import { Text } from "../src/components/text";
import { Button, Muted, Screen } from "../src/components/ui";
import { useSession, type Stage } from "../src/lib/session";

const STAGE_SCREENS: Record<Exclude<Stage, "loading" | "guest">, Href> = {
  details: "/sign-up-details",
  pending: "/home",
  rejected: "/rejected",
  setup: "/setup-profile",
  approved: "/home",
};

/** The entry point: the welcome page for guests. Anyone else goes to the screen for their account stage. */
export default function Index() {
  const { stage } = useSession();
  if (stage === "loading") return null;
  if (stage !== "guest") return <Redirect href={STAGE_SCREENS[stage]} />;
  return (
    <Screen>
      <View className="grow justify-center gap-4 py-8">
        <Text accessibilityRole="header" className="font-display text-[120px] leading-[88px] text-ink">
          Chill{"\n"}Hub
        </Text>
        <View accessibilityElementsHidden importantForAccessibility="no" className="flex-row gap-1">
          {[0, 1, 2, 3, 4].map((i) => (
            <View key={i} className={`h-3 w-3 ${i < 3 ? "bg-accent" : "bg-line"}`} />
          ))}
        </View>
        <Text className="text-lg leading-7 text-ink">Find teammates. Share game knowledge. Play together on campus.</Text>
      </View>
      <Button title="Create account" onPress={() => router.push("/sign-up")} />
      <Button title="Log in" variant="secondary" onPress={() => router.push("/log-in")} />
      <Muted>Only for students of our college. Every account is checked by an admin.</Muted>
    </Screen>
  );
}
