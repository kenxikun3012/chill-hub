import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useId, useState } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Svg, { Defs, Pattern, Rect } from "react-native-svg";
import { Text } from "./text";
import { nextOccurrence, rankRange, startLabel, type Lobby, type LobbyGame, type Named } from "../lib/lobby";
import { useColors } from "../lib/theme";
import { Press } from "./motion";
import { Button, Chip, Field, Muted, SlotBar } from "./ui";

/** "VAL" for Valorant, "ML" for Mobile Legends: a short mark for the game tile. */
const GAME_MARKS: Record<string, string> = { "PUBG Mobile": "PUBG", "Chess.com": "CC", "Dota 2": "D2", "Mobile Legends: Bang Bang": "ML", "Honor of Kings": "HOK", "League of Legends": "LOL" };

function gameMark(name: string) {
  if (GAME_MARKS[name]) return GAME_MARKS[name];
  const words = name.trim().split(/\s+/);
  return (words.length > 1 ? words.map((w) => w[0]).join("") : name.slice(0, 3)).toUpperCase().slice(0, 4);
}

/**
 * The square that stands for a game: its short mark on a field of dither dots, violet while the lobby is live.
 * When the club has artwork for a game, this is the one place to show it instead.
 */
export function GameTile({ name, live, size = 60 }: { name: string; live?: boolean; size?: number }) {
  const colors = useColors();
  const uid = useId().replace(/[^a-zA-Z0-9]/g, "");
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size }} className={`items-center justify-center ${live ? "bg-accent" : "bg-ink"}`}>
      <Svg width={size} height={size} style={StyleSheet.absoluteFill}>
        <Defs>
          <Pattern id={uid} width={6} height={6} patternUnits="userSpaceOnUse">
            <Rect x={0} y={0} width={2} height={2} fill={live ? colors.onAccent : colors.page} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width={size} height={size} fill={`url(#${uid})`} />
      </Svg>
      <View className={`px-1 ${live ? "bg-accent" : "bg-ink"}`}>
        <Text className={`font-display text-[30px] leading-[26px] ${live ? "text-on-accent" : "text-page"}`}>{gameMark(name)}</Text>
      </View>
    </View>
  );
}

/** A player's thumbs-up total (REP-02), shown beside a host's name. */
export function ThumbsUp({ count }: { count: number }) {
  const colors = useColors();
  return (
    <View accessible accessibilityLabel={`${count} thumbs-up`} className="flex-row items-center gap-1 border border-line px-1.5">
      <Ionicons name="thumbs-up" size={11} color={colors.accentText} />
      <Text className="text-xs font-bold text-ink">{count}</Text>
    </View>
  );
}

/** One lobby in a list: the game, who it needs, when it starts, and the seat count as the loudest thing in the row. */
export function LobbyCard({ lobby }: { lobby: Lobby; index?: number }) {
  const title = `${lobby.game.name} · ${lobby.mode.name}`;
  const colors = useColors();
  const when = startLabel(lobby.startsAt);
  const live = ["Started", "Starts now"].includes(when);
  const needs = [rankRange(lobby), ...lobby.neededRoles.map((r) => `needs ${r.name}`), lobby.voiceChat ? "voice" : "no voice"].join(" · ");
  const host = lobby.viewer.isHost ? "You're the host" : `Host ${lobby.host.displayName ?? "unknown"}${lobby.viewer.isMember ? " · you're in" : ""}`;
  return (
    <View>
      <Press
        accessibilityRole="button"
        accessibilityLabel={`Open ${title}, ${lobby.memberCount} of ${lobby.capacity} players, ${when}`}
        onPress={() => router.push(`/lobby/${lobby.id}`)}
        className="flex-row items-center gap-3 border-b border-line py-3 active:bg-raised"
      >
        <GameTile name={lobby.game.name} live={live} />
        <View className="flex-1 gap-0.5">
          <View className="flex-row items-center gap-1.5">
            <Text numberOfLines={2} className="shrink text-[15px] font-semibold leading-5 text-ink">
              {title}
            </Text>
            {lobby.visibility === "private" ? <Ionicons name="lock-closed" size={13} color={colors.muted} accessibilityLabel="Private" /> : null}
          </View>
          <Text numberOfLines={1} className="text-xs leading-4 text-muted">
            {needs}
          </Text>
          <View className="flex-row items-center gap-2">
            <Text numberOfLines={1} className="shrink text-xs leading-4 text-muted">
              {host}
            </Text>
            <ThumbsUp count={lobby.host.good} />
          </View>
          <View className="mt-1 flex-row items-center gap-2">
            {live ? (
              <View className="bg-accent px-1.5">
                <Text className="font-display text-xl leading-5 text-on-accent">Live now</Text>
              </View>
            ) : (
              <Text className="font-display text-xl leading-5 text-ink">{when}</Text>
            )}
            {lobby.viewer.isMember && lobby.lobbyCode ? (
              <Text selectable className="font-mono text-sm text-accent-text">
                {lobby.lobbyCode}
              </Text>
            ) : null}
          </View>
        </View>
        <View className="items-end gap-1.5">
          <Text className="font-display text-[60px] leading-[46px] text-ink">
            {lobby.memberCount}
            <Text className="font-display text-[60px] leading-[46px] text-muted">/{lobby.capacity}</Text>
          </Text>
          <SlotBar taken={lobby.memberCount} total={lobby.capacity} />
        </View>
      </Press>
    </View>
  );
}

export function ChipGroup<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { value: T; label: string }[];
  /** The selected value; tap it again to clear. */
  value: T | null;
  onChange: (value: T | null) => void;
}) {
  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-ink">{label}</Text>
      <View className="flex-row flex-wrap gap-2">
        {options.map((o) => (
          <Chip key={o.value} label={o.label} selected={o.value === value} onPress={() => onChange(o.value === value ? null : o.value)} />
        ))}
      </View>
    </View>
  );
}

const toOptions = (items: Named[]) => items.map((i) => ({ value: i.id, label: i.name }));

export { toOptions };

/** Who the host needs: shared by create step 3 and the edit screen. */
export interface LobbyNeeds {
  playersNeeded: number;
  minRankId: string | null;
  maxRankId: string | null;
  neededRoleIds: string[];
  voiceChat: boolean;
  note: string;
}

export function LobbyNeedsFields({
  game,
  needs,
  onChange,
  minPlayersNeeded = 1,
}: {
  game: LobbyGame;
  needs: LobbyNeeds;
  onChange: (needs: LobbyNeeds) => void;
  /** Can't drop below the players already in the lobby. */
  minPlayersNeeded?: number;
}) {
  const max = game.maxLobbySize - 1;
  const set = (patch: Partial<LobbyNeeds>) => onChange({ ...needs, ...patch });
  return (
    <>
      <View className="gap-2">
        <Text className="text-sm font-semibold text-ink">Players needed (besides you)</Text>
        <View className="flex-row items-center gap-3">
          <Button title="−" variant="secondary" disabled={needs.playersNeeded <= minPlayersNeeded} onPress={() => set({ playersNeeded: needs.playersNeeded - 1 })} />
          <Text accessibilityLiveRegion="polite" className="w-8 text-center text-lg font-semibold text-ink">
            {needs.playersNeeded}
          </Text>
          <Button title="+" variant="secondary" disabled={needs.playersNeeded >= max} onPress={() => set({ playersNeeded: needs.playersNeeded + 1 })} />
        </View>
        <Muted>Up to {max} for {game.name}.</Muted>
      </View>
      {game.ranks.length ? (
        <>
          <ChipGroup label="Lowest rank" options={toOptions(game.ranks)} value={needs.minRankId} onChange={(minRankId) => set({ minRankId })} />
          <ChipGroup label="Highest rank" options={toOptions(game.ranks)} value={needs.maxRankId} onChange={(maxRankId) => set({ maxRankId })} />
        </>
      ) : null}
      {game.roles.length ? (
      <View className="gap-2">
        <Text className="text-sm font-semibold text-ink">Roles needed</Text>
        <View className="flex-row flex-wrap gap-2">
          {game.roles.map((role) => (
            <Chip
              key={role.id}
              label={role.name}
              selected={needs.neededRoleIds.includes(role.id)}
              onPress={() =>
                set({
                  neededRoleIds: needs.neededRoleIds.includes(role.id) ? needs.neededRoleIds.filter((id) => id !== role.id) : [...needs.neededRoleIds, role.id],
                })
              }
            />
          ))}
        </View>
      </View>
      ) : null}
      <View className="flex-row flex-wrap items-center gap-2">
        <Text className="text-sm font-semibold text-ink">Voice chat</Text>
        <Chip label={needs.voiceChat ? "Voice on" : "No voice"} selected={needs.voiceChat} onPress={() => set({ voiceChat: !needs.voiceChat })} />
      </View>
      <Field label="Note" value={needs.note} onChangeText={(note) => set({ note })} maxLength={300} multiline placeholder="e.g. Chill games, mic required" />
    </>
  );
}

/** Now, or a clock time within the next 24 hours. Returns null while a typed time can't be read. */
export function StartTimeField({ onChange, keepLabel }: { onChange: (start: { kind: "now" | "keep" } | { kind: "at"; date: Date } | null) => void; keepLabel?: string }) {
  const first = keepLabel ? "keep" : "now";
  const [mode, setMode] = useState<"now" | "keep" | "at">(first);
  const [text, setText] = useState("");
  const parsed = mode === "at" ? nextOccurrence(text) : null;

  function choose(next: "now" | "keep" | "at") {
    setMode(next);
    onChange(next === "at" ? nextOccurrence(text) && { kind: "at", date: nextOccurrence(text)! } : { kind: next });
  }

  return (
    <View className="gap-2">
      <Text className="text-sm font-semibold text-ink">Start</Text>
      <View className="flex-row flex-wrap gap-2">
        {keepLabel ? <Chip label={keepLabel} selected={mode === "keep"} onPress={() => choose("keep")} /> : null}
        <Chip label="Now" selected={mode === "now"} onPress={() => choose("now")} />
        <Chip label="Schedule" selected={mode === "at"} onPress={() => choose("at")} />
      </View>
      {mode === "at" ? (
        <Field
          label="Start time"
          value={text}
          placeholder="e.g. 8:30 PM or 20:30"
          autoCapitalize="none"
          autoCorrect={false}
          onChangeText={(value) => {
            setText(value);
            const date = nextOccurrence(value);
            onChange(date ? { kind: "at", date } : null);
          }}
          error={text && !parsed ? "Enter a time like 8:30 PM or 20:30" : undefined}
          hint={parsed ? startLabel(parsed.toISOString()) : "Lobbies can be scheduled up to 24 hours ahead."}
        />
      ) : null}
    </View>
  );
}

/** The "Games" dropdown button: shows how many games are picked. */
export function GamesButton({ count, open, onPress }: { count: number; open: boolean; onPress: () => void }) {
  const colors = useColors();
  return (
    <Press
      accessibilityRole="button"
      accessibilityLabel={count ? `Games, ${count} selected` : "Games, all"}
      accessibilityState={{ expanded: open }}
      onPress={onPress}
      grow
      className={`h-12 flex-row items-center gap-2 border-2 px-3.5 ${count ? "border-accent" : "border-ink"}`}
    >
      <Text className="flex-1 font-semibold text-ink">{count ? "Games" : "All games"}</Text>
      {count ? (
        <View className="h-[22px] min-w-[22px] items-center justify-center bg-accent px-1.5">
          <Text className="text-xs font-bold text-on-accent">{count}</Text>
        </View>
      ) : null}
      <View className="h-5 w-5 items-center justify-center">
        <Ionicons name={open ? "chevron-up" : "chevron-down"} size={16} color={colors.ink} />
      </View>
    </Press>
  );
}

/** A multi-select list of games. Tapping a row picks or clears it right away. */
export function GamesPanel({ games, selected, onChange, onDone }: { games: { id: string; name: string }[]; selected: string[]; onChange: (ids: string[]) => void; onDone: () => void }) {
  const colors = useColors();
  return (
    <View accessibilityRole="menu" className="border-2 border-ink bg-card">
      {games.map((g) => {
        const on = selected.includes(g.id);
        return (
          <Pressable
            key={g.id}
            accessibilityRole="checkbox"
            accessibilityLabel={g.name}
            accessibilityState={{ checked: on }}
            onPress={() => onChange(on ? selected.filter((id) => id !== g.id) : [...selected, g.id])}
            className="min-h-[48px] flex-row items-center gap-3 border-b border-line px-3.5 active:bg-raised"
          >
            <View className={`h-[22px] w-[22px] items-center justify-center border-2 ${on ? "border-accent bg-accent" : "border-ink"}`}>
              {on ? <Ionicons name="checkmark" size={16} color={colors.onAccent} /> : null}
            </View>
            <Text className={`flex-1 ${on ? "font-bold text-ink" : "font-medium text-ink"}`}>{g.name}</Text>
          </Pressable>
        );
      })}
      <View className="flex-row gap-2 p-3">
        <View>
          <Button title="Clear" variant="secondary" disabled={!selected.length} onPress={() => onChange([])} />
        </View>
        <View className="flex-1">
          <Button title="Done" onPress={onDone} />
        </View>
      </View>
    </View>
  );
}
