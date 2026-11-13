import type { ReactNode } from "react";
import { View } from "react-native";
import { Text } from "./text";
import { Muted, Screen } from "./ui";

export function LegalPage({ title, updated, children }: { title: string; updated: string; children: ReactNode }) {
  return (
    <Screen title={title} back>
      <Muted>Version {updated}. Draft for the closed beta: the club and college may still change it.</Muted>
      {children}
    </Screen>
  );
}

export function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <View className="gap-1">
      <Text accessibilityRole="header" className="font-display text-[30px] leading-[26px] text-ink">{title}</Text>
      <Text className="text-base leading-6 text-ink">{children}</Text>
    </View>
  );
}
