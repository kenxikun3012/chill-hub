import { Ionicons } from "@expo/vector-icons";
import { router, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import Animated from "react-native-reanimated";
import { Avatar } from "../../src/components/profile";
import { Press, rise } from "../../src/components/motion";
import { Text } from "../../src/components/text";
import { Banner, Button, Muted, Screen, Tag } from "../../src/components/ui";
import { api, errorMessage } from "../../src/lib/api";
import { useColors } from "../../src/lib/theme";

type Value = "good" | "no_show";

interface Teammate {
  userId: string;
  displayName: string | null;
  isHost: boolean;
  rating: { value: Value; editableUntil: string } | null;
}

interface Sheet {
  lobby: { id: string; game: { name: string }; mode: { name: string } };
  /** New ratings are taken until then (as long as the chat is kept). */
  openUntil: string | null;
  teammates: Teammate[];
}

const when = (iso: string) => new Date(iso).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "numeric", minute: "2-digit" });

const CHOICES: { value: Value; label: string; icon: keyof typeof Ionicons.glyphMap }[] = [
  { value: "good", label: "Good teammate", icon: "thumbs-up" },
  { value: "no_show", label: "No-show", icon: "close-circle" },
];

function Choice({ value, label, icon, selected, disabled, onPress }: (typeof CHOICES)[number] & { selected: boolean; disabled: boolean; onPress: () => void }) {
  const colors = useColors();
  const look = !selected
    ? { box: "border-line bg-card", text: "text-ink", icon: colors.muted }
    : value === "good"
      ? { box: "border-accent bg-accent", text: "text-on-accent", icon: colors.onAccent }
      : { box: "border-bad bg-bad-soft", text: "text-bad", icon: colors.bad };
  return (
    <Press
      accessibilityRole="radio"
      accessibilityLabel={label}
      accessibilityState={{ checked: selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      className={`min-h-[48px] flex-row items-center justify-center gap-2 rounded-[10px] border px-3 ${look.box} ${disabled && !selected ? "opacity-50" : ""}`}
    >
      <Ionicons name={selected ? icon : (`${icon}-outline` as keyof typeof Ionicons.glyphMap)} size={18} color={look.icon} />
      <Text className={`font-semibold ${look.text}`}>{label}</Text>
    </Press>
  );
}

function TeammateRow({ mate, index, closed, onRate }: { mate: Teammate; index: number; closed: boolean; onRate: (value: Value) => Promise<void> }) {
  const [saving, setSaving] = useState(false);
  const name = mate.displayName ?? "Deleted user";
  const locked = !!mate.rating && new Date(mate.rating.editableUntil) < new Date();
  const disabled = saving || locked || (!mate.rating && closed) || !mate.displayName;

  async function choose(value: Value) {
    if (value === mate.rating?.value) return;
    setSaving(true);
    await onRate(value);
    setSaving(false);
  }

  let note = "Not rated yet";
  if (locked) note = "Locked";
  else if (mate.rating) note = `You can change this until ${when(mate.rating.editableUntil)}`;
  else if (closed) note = "Rating has closed";

  return (
    <Animated.View entering={rise(index)}>
    <View className="gap-3 rounded-[10px] border border-line bg-card p-3">
      <Press
        accessibilityRole="link"
        accessibilityLabel={`View ${name}`}
        disabled={!mate.displayName}
        onPress={() => router.push(`/players/${mate.userId}`)}
        className="flex-row items-center gap-3"
      >
        <Avatar name={name} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-2">
            <Text className="font-bold text-ink">{name}</Text>
            {mate.isHost ? <Tag>Host</Tag> : null}
          </View>
          <Muted>{note}</Muted>
        </View>
      </Press>
      <View accessibilityRole="radiogroup" accessibilityLabel={`Rate ${name}`} className="flex-row gap-2">
        {CHOICES.map((c) => (
          <View key={c.value} className="flex-1">
            <Choice {...c} selected={mate.rating?.value === c.value} disabled={disabled} onPress={() => void choose(c.value)} />
          </View>
        ))}
      </View>
    </View>
    </Animated.View>
  );
}

/** REP-01 to REP-03: rate each teammate from an ended lobby once; changes are allowed for 24 hours. */
export default function RateTeam() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [sheet, setSheet] = useState<Sheet>();
  const [error, setError] = useState<string>();

  const load = useCallback(async () => {
    try {
      setSheet(await api<Sheet>(`/lobbies/${id}/ratings`));
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id]);
  useEffect(() => void load(), [load]);

  async function rate(userId: string, value: Value) {
    setError(undefined);
    try {
      const saved = await api<{ value: Value; editableUntil: string }>(`/lobbies/${id}/ratings/${userId}`, { method: "PUT", body: { value } });
      setSheet((s) => s && { ...s, teammates: s.teammates.map((m) => (m.userId === userId ? { ...m, rating: { value: saved.value, editableUntil: saved.editableUntil } } : m)) });
    } catch (err) {
      setError(errorMessage(err));
      void load();
    }
  }

  const closed = !!sheet?.openUntil && new Date(sheet.openUntil) < new Date();
  const done = sheet?.teammates.filter((m) => m.rating).length ?? 0;

  return (
    <Screen title="Rate your team" back>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {sheet ? (
        <>
          <View className="gap-1">
            <Text className="font-display text-lg uppercase tracking-wide text-ink">
              {sheet.lobby.game.name} · {sheet.lobby.mode.name}
            </Text>
            <Muted>
              {sheet.teammates.length ? `${done} of ${sheet.teammates.length} rated` : ""}
              {sheet.teammates.length && sheet.openUntil && !closed ? " · " : ""}
              {sheet.openUntil && !closed ? `Open until ${when(sheet.openUntil)}` : ""}
            </Muted>
          </View>
          <Banner>Ratings are anonymous. Players only see their totals, never who rated them.</Banner>
          {sheet.teammates.length ? (
            sheet.teammates.map((m, i) => <TeammateRow key={m.userId} mate={m} index={i} closed={closed} onRate={(v) => rate(m.userId, v)} />)
          ) : (
            <Muted center>Nobody else was in this lobby when it ended, so there's no one to rate.</Muted>
          )}
          <Button title="Back to the lobby" variant="secondary" onPress={() => router.replace(`/lobby/${id}`)} />
        </>
      ) : null}
    </Screen>
  );
}
