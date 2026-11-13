import { Ionicons } from "@expo/vector-icons";
import * as Clipboard from "expo-clipboard";
import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useEffect, useRef, useState, type ComponentRef } from "react";
import { Pressable, ScrollView, TextInput, View } from "react-native";
import { Text } from "../../src/components/text";
import { Avatar } from "../../src/components/profile";
import { ThumbsUp } from "../../src/components/lobby";
import { ScrambleText } from "../../src/components/motion";
import { Banner, Button, Muted, Screen, SectionTitle, Segmented, SlotBar } from "../../src/components/ui";
import { api, errorMessage } from "../../src/lib/api";
import { isActive, rankRange, startLabel, type ChatMessage, type JoinRequest, type LobbyDetail, type Page } from "../../src/lib/lobby";
import { useLiveReload, useWatchLobby } from "../../src/lib/realtime";
import { useSession } from "../../src/lib/session";
import { useColors, useWide } from "../../src/lib/theme";

function CodeBar({ code, visibility, waiting }: { code: string | null; visibility: string; waiting: boolean }) {
  const [copied, setCopied] = useState(false);
  const colors = useColors();
  if (!code) {
    return (
      <View className="flex-row items-center gap-2 border-2 border-dashed border-line px-3 py-3">
        <Ionicons name="lock-closed-outline" size={18} color={colors.muted} />
        <Text className="flex-1 text-sm text-muted">
          {waiting ? "Lobby codes are shown after an admin approves your account." : "The code is shown after the host accepts you."}
        </Text>
      </View>
    );
  }
  return (
    <View className="flex-row items-center gap-3 bg-accent px-4 py-4">
      <View className="flex-1 gap-1">
        <Text className="text-sm font-semibold text-on-accent">Lobby code · {visibility}</Text>
        <ScrambleText text={code} className="font-mono text-3xl tracking-widest text-on-accent" />
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={copied ? "Code copied" : "Copy lobby code"}
        onPress={async () => {
          await Clipboard.setStringAsync(code);
          setCopied(true);
        }}
        className="min-h-[44px] flex-row items-center gap-1.5 border-2 border-on-accent px-3 active:opacity-70"
      >
        <Ionicons name={copied ? "checkmark" : "copy-outline"} size={18} color={colors.onAccent} />
        <Text className="font-semibold text-on-accent">{copied ? "Copied" : "Copy"}</Text>
      </Pressable>
    </View>
  );
}

/** Two taps, because a native confirm dialog doesn't exist on web. */
function ConfirmButton({ title, confirm, onConfirm, primary }: { title: string; confirm: string; onConfirm: () => void; primary?: boolean }) {
  const [armed, setArmed] = useState(false);
  return <Button title={armed ? confirm : title} variant={primary ? "primary" : "secondary"} onPress={() => (armed ? onConfirm() : setArmed(true))} />;
}

function Chat({ lobbyId, readOnly }: { lobbyId: string; readOnly: boolean }) {
  const { account } = useSession();
  const colors = useColors();
  const [messages, setMessages] = useState<ChatMessage[]>([]); // oldest first
  const [olderCursor, setOlderCursor] = useState<string | null>(null);
  const [text, setText] = useState("");
  const [error, setError] = useState<string>();
  const [sending, setSending] = useState(false);
  const scroller = useRef<ComponentRef<typeof ScrollView>>(null);
  const atBottom = useRef(true);

  const merge = useCallback((incoming: ChatMessage[]) => {
    setMessages((current) => {
      const byId = new Map([...current, ...incoming].map((m) => [m.id, m]));
      return [...byId.values()].sort((a, b) => a.createdAt.localeCompare(b.createdAt));
    });
  }, []);

  const poll = useCallback(async () => {
    try {
      const page = await api<Page<ChatMessage>>(`/lobbies/${lobbyId}/messages`);
      merge(page.items);
      setOlderCursor((c) => c ?? page.nextCursor);
    } catch {
      // The next change or reconnect tries again; sending shows its own errors.
    }
  }, [lobbyId, merge]);

  useFocusEffect(
    useCallback(() => {
      void poll();
    }, [poll]),
  );
  useLiveReload(["chat:message"], () => void poll());

  async function loadOlder() {
    if (!olderCursor) return;
    atBottom.current = false;
    const page = await api<Page<ChatMessage>>(`/lobbies/${lobbyId}/messages?cursor=${olderCursor}`);
    merge(page.items);
    setOlderCursor(page.nextCursor);
  }

  async function send() {
    const body = text.trim();
    if (!body) return;
    setSending(true);
    setError(undefined);
    try {
      merge([await api<ChatMessage>(`/lobbies/${lobbyId}/messages`, { method: "POST", body: { body } })]);
      setText("");
      atBottom.current = true;
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSending(false);
    }
  }

  return (
    <View className="flex-1 gap-2">
      <ScrollView
        ref={scroller}
        className="flex-1"
        contentContainerClassName="gap-2 py-1"
        onContentSizeChange={() => {
          if (atBottom.current) scroller.current?.scrollToEnd({ animated: false });
        }}
        onScroll={(e) => {
          const { contentOffset, contentSize, layoutMeasurement } = e.nativeEvent;
          atBottom.current = contentOffset.y + layoutMeasurement.height >= contentSize.height - 40;
        }}
        scrollEventThrottle={200}
      >
        {olderCursor ? <Button title="Load earlier messages" variant="ghost" onPress={loadOlder} /> : null}
        {!messages.length ? <Muted center>No messages yet. Say hi!</Muted> : null}
        {messages.map((m) => {
          if (m.kind === "system" || !m.sender) {
            return (
              <Text key={m.id} className="text-center text-xs text-muted">
                {m.body}
              </Text>
            );
          }
          const mine = m.sender.userId === account?.id;
          return (
            <View key={m.id} className={`max-w-[85%] gap-0.5 p-2 ${mine ? "self-end bg-accent" : "self-start bg-raised"}`}>
              {mine ? null : <Text className="text-xs font-semibold text-muted">{m.sender.displayName ?? "Player"}</Text>}
              <Text selectable className={mine ? "text-on-accent" : "text-ink"}>
                {m.body}
              </Text>
            </View>
          );
        })}
      </ScrollView>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {readOnly ? (
        <Muted center>This lobby has ended, so the chat is read-only.</Muted>
      ) : (
        <View className="flex-row items-end gap-2">
          <TextInput
            accessibilityLabel="Message the lobby"
            placeholder="Message the lobby…"
            placeholderTextColor={colors.muted}
            style={{ fontFamily: "Inter_400Regular" }}
            value={text}
            onChangeText={setText}
            onSubmitEditing={send}
            maxLength={1000}
            className="min-h-[48px] flex-1 border-2 border-line bg-card px-3 text-base text-ink"
          />
          <Button title="Send" onPress={send} busy={sending} disabled={!text.trim()} />
        </View>
      )}
    </View>
  );
}

/** One lobby: everything a visitor, member or host can see and do (LOB-04, 05, 07, 10, 11). */
export default function LobbyPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { account, stage } = useSession();
  const waiting = stage === "pending"; // can look, but not join or see codes (ACC-06)
  const desktop = useWide();
  const [lobby, setLobby] = useState<LobbyDetail>();
  const [requests, setRequests] = useState<JoinRequest[]>([]);
  const [tab, setTab] = useState<"details" | "chat">("details");
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const next = await api<LobbyDetail>(`/lobbies/${id}`);
      setLobby(next);
      setRequests(next.viewer.isHost && isActive(next) ? await api<JoinRequest[]>(`/lobbies/${id}/join-requests`) : []);
    } catch (err) {
      setError(errorMessage(err));
    }
  }, [id]);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );
  useWatchLobby(id);
  useLiveReload(["lobby:changed"], () => void load());

  const inLobby = !!lobby && (lobby.viewer.isMember || lobby.viewer.isHost);
  useEffect(() => {
    if (!inLobby) setTab("details"); // removed from the lobby while on the chat tab
  }, [inLobby]);

  async function act(action: () => Promise<unknown>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
      await load();
    } catch (err) {
      setError(errorMessage(err));
      void load(); // a slot may have just gone, so show the latest state
    } finally {
      setBusy(false);
    }
  }

  const title = lobby ? `${lobby.game.name} · ${lobby.mode.name}` : "Lobby";
  if (!lobby) {
    return (
      <Screen title={title} back>
        {error ? <Banner tone="bad">{error}</Banner> : null}
      </Screen>
    );
  }

  const active = isActive(lobby);
  const isHost = lobby.viewer.isHost;
  const hasSlot = lobby.memberCount < lobby.capacity;
  const openSlots = active ? Math.max(0, lobby.capacity - lobby.memberCount) : 0;
  const tabs = inLobby ? (
    <Segmented
      options={[
        { value: "details", label: "Details" },
        { value: "chat", label: "Chat" },
      ]}
      value={tab}
      onChange={setTab}
    />
  ) : null;

  const sideChat = desktop && inLobby;
  if (tab === "chat" && !sideChat) {
    return (
      <Screen title={title} back fixed>
        {tabs}
        {active ? <CodeBar code={lobby.lobbyCode} visibility={lobby.visibility} waiting={waiting} /> : null}
        <Chat lobbyId={lobby.id} readOnly={!active} />
      </Screen>
    );
  }

  return (
    <Screen title={title} back wide={sideChat}>
      <View className={sideChat ? "flex-row items-start gap-10" : "gap-4"}>
      <View className={sideChat ? "flex-1 gap-4" : "gap-4"}>
      {sideChat ? null : tabs}
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {waiting ? <Banner>Waiting for approval. You can look around, but you can't join a lobby yet.</Banner> : null}
      {active ? (
        <CodeBar code={lobby.lobbyCode} visibility={lobby.visibility} waiting={waiting} />
      ) : (
        <Banner tone="bad">This lobby has {lobby.status === "expired" ? "expired" : "closed"}. Its code is no longer shown.</Banner>
      )}
      {!active && inLobby && !waiting && lobby.memberCount > 1 ? (
        <View className="gap-3 border-2 border-accent bg-accent-soft p-4">
          <View className="gap-1">
            <SectionTitle>How was your team?</SectionTitle>
            <Text className="text-sm leading-5 text-ink">Give each teammate a thumbs-up or mark a no-show. Ratings are anonymous.</Text>
          </View>
          <Button title="Rate your team" onPress={() => router.push(`/rate/${id}`)} />
        </View>
      ) : null}
      <Muted>
        {startLabel(lobby.startsAt)} · {lobby.visibility === "private" ? "Private" : "Public"} · {lobby.status.replace("_", " ")}
      </Muted>

      {isHost && requests.length ? (
        <View className="gap-2">
          <SectionTitle>Join requests ({requests.length})</SectionTitle>
          {requests.map((r) => {
            const a = r.player.inGameAccount;
            const about = [a?.rank?.name, a?.preferredRoles.map((role) => role.name).join(", "), r.player.reputation ? `${r.player.reputation.good} thumbs-up` : null, r.player.reputation?.noShow ? `${r.player.reputation.noShow} no-shows` : null]
              .filter(Boolean)
              .join(" · ");
            return (
              <View key={r.id} className="gap-2 border-2 border-line p-3">
                <Text className="font-semibold text-ink" onPress={() => router.push(`/players/${r.player.userId}`)}>
                  {r.player.displayName ?? "Player"}
                </Text>
                {about ? <Muted>{about}</Muted> : null}
                <View className="flex-row justify-end gap-2">
                  <Button title="Decline" variant="secondary" disabled={busy} onPress={() => act(() => api(`/lobbies/${id}/join-requests/${r.id}`, { method: "PATCH", body: { status: "declined" } }))} />
                  <Button title="Accept" disabled={busy || !hasSlot} onPress={() => act(() => api(`/lobbies/${id}/join-requests/${r.id}`, { method: "PATCH", body: { status: "accepted" } }))} />
                </View>
              </View>
            );
          })}
        </View>
      ) : null}

      <View className="gap-3">
        <View className="flex-row items-end justify-between border-b-2 border-ink pb-2">
          <SectionTitle>Players</SectionTitle>
          <View className="items-end gap-1.5">
            <Text className="font-display text-[50px] leading-[40px] text-ink">
              {lobby.memberCount}
              <Text className="font-display text-[50px] leading-[40px] text-muted">/{lobby.capacity}</Text>
            </Text>
            <SlotBar taken={lobby.memberCount} total={lobby.capacity} />
          </View>
        </View>
        {lobby.members.map((m) => {
          const name = m.displayName ?? "Player";
          const you = m.userId === account?.id;
          return (
            <View key={m.userId} className="flex-row items-center gap-2">
              <Pressable accessibilityRole="link" accessibilityLabel={`View ${name}`} onPress={() => router.push(you ? "/profile" : `/players/${m.userId}`)} className="flex-1 flex-row items-center gap-2">
                <Avatar name={name} />
                <Text className="flex-1 text-ink">
                  {name}
                  {you ? " (you)" : ""}
                  {m.isHost ? " · Host" : ""}
                </Text>
                {m.isHost ? <ThumbsUp count={lobby.host.good} /> : null}
              </Pressable>
              {isHost && active && !m.isHost ? (
                <ConfirmButton title="Remove" confirm="Tap again" onConfirm={() => act(() => api(`/lobbies/${id}/members/${m.userId}`, { method: "DELETE" }))} />
              ) : null}
            </View>
          );
        })}
        {openSlots ? (
          <Muted>
            {openSlots} open slot{openSlots === 1 ? "" : "s"}
            {lobby.neededRoles.length ? ` · ${lobby.neededRoles.map((r) => r.name).join(", ")} wanted` : ""}
          </Muted>
        ) : null}
      </View>

      <View>
        {[
          ["Rank", rankRange(lobby)],
          ["Voice", lobby.voiceChat ? "On" : "No voice"],
          ...(lobby.note ? [["Note", lobby.note]] : []),
        ].map(([label, value]) => (
          <View key={label} className="flex-row gap-4 border-b border-line py-2">
            <Text className="w-14 text-sm text-muted">{label}</Text>
            <Text className="flex-1 text-sm text-ink">{value}</Text>
          </View>
        ))}
      </View>

      {active && !waiting && !inLobby && lobby.visibility === "public" ? (
        <Button title={hasSlot ? "Take a slot" : "Lobby is full"} disabled={!hasSlot} busy={busy} onPress={() => act(() => api(`/lobbies/${id}/members`, { method: "POST" }))} />
      ) : null}
      {active && !waiting && !inLobby && lobby.visibility === "private" ? (
        lobby.viewer.joinRequestStatus === "pending" && lobby.viewer.joinRequestId ? (
          <>
            <Banner>Request sent. Waiting for the host.</Banner>
            <Button title="Cancel request" variant="secondary" busy={busy} onPress={() => act(() => api(`/lobbies/${id}/join-requests/${lobby.viewer.joinRequestId}`, { method: "PATCH", body: { status: "cancelled" } }))} />
          </>
        ) : (
          <>
            {lobby.viewer.joinRequestStatus === "declined" ? <Banner tone="bad">The host declined your last request.</Banner> : null}
            <Button title={hasSlot ? "Request to join" : "Lobby is full"} disabled={!hasSlot} busy={busy} onPress={() => act(() => api(`/lobbies/${id}/join-requests`, { method: "POST" }))} />
          </>
        )
      ) : null}
      {active && lobby.viewer.isMember && !isHost ? (
        <ConfirmButton title="Leave lobby" confirm="Tap again to leave" onConfirm={() => act(() => api(`/lobbies/${id}/members/${account?.id}`, { method: "DELETE" }))} />
      ) : null}
      {active && isHost ? (
        <>
          <Button title="Edit lobby" variant="secondary" onPress={() => router.push({ pathname: "/edit-lobby", params: { id } })} />
          <ConfirmButton title="Close lobby" confirm="Tap again to close" onConfirm={() => act(() => api(`/lobbies/${id}`, { method: "PATCH", body: { status: "closed" } }))} />
        </>
      ) : null}
      </View>
      {sideChat ? (
        <View className="h-[620px] w-[400px] gap-3 border-l-2 border-ink pl-10">
          <SectionTitle>Chat</SectionTitle>
          <Chat lobbyId={lobby.id} readOnly={!active} />
        </View>
      ) : null}
      </View>
    </Screen>
  );
}
