import { glass } from "../src/lib/theme";
import { router } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Text } from "../src/components/text";
import { Banner, Button, Chip, Field, Heading, Muted, Screen } from "../src/components/ui";
import { api, errorMessage } from "../src/lib/api";
import type { Lobby } from "../src/lib/lobby";

interface Person {
  id: string;
  name: string;
  email: string;
  studentIdNumber: string | null;
  status: "pending" | "approved" | "rejected" | "suspended" | "banned";
  suspendedUntil: string | null;
  roles: string[];
  profile: { displayName: string } | null;
}

type Action = "suspend" | "ban" | "reinstate" | "remove";
type Tab = "people" | "lobbies";

const DAY = 86_400_000;
const when = (date: string) => new Date(date).toLocaleString();

/** A destructive button asks twice: the first press arms it, the second does it. */
function Confirmed({ title, confirm, onConfirm, disabled }: { title: string; confirm: string; onConfirm: () => void; disabled?: boolean }) {
  const [armed, setArmed] = useState(false);
  return armed ? (
    <View className="flex-row gap-2">
      <Button title={confirm} onPress={onConfirm} disabled={disabled} />
      <Button title="Cancel" variant="ghost" onPress={() => setArmed(false)} />
    </View>
  ) : (
    <Button title={title} variant="secondary" onPress={() => setArmed(true)} disabled={disabled} />
  );
}

function PersonRow({ person, onAct, busy }: { person: Person; onAct: (action: Action, person: Person) => void; busy: boolean }) {
  const staff = person.roles.includes("admin") || person.roles.includes("moderator");
  const canSuspend = person.status === "approved" && !staff;
  const canReinstate = person.status === "suspended" || person.status === "banned";
  return (
    <View className={`gap-2 rounded-2xl border border-line bg-card p-3 ${glass}`}>
      <Text className="font-semibold text-ink">{person.profile?.displayName ?? person.name}</Text>
      <Muted>
        {person.name} · {person.email}
        {person.studentIdNumber ? ` · ${person.studentIdNumber}` : ""}
      </Muted>
      <Muted>
        {person.status}
        {person.status === "suspended" && person.suspendedUntil ? ` until ${when(person.suspendedUntil)}` : ""}
        {person.roles.length ? ` · ${person.roles.join(", ")}` : ""}
      </Muted>
      <View className="flex-row flex-wrap gap-2">
        {canSuspend ? <Confirmed title="Suspend 7 days" confirm="Confirm suspend" disabled={busy} onConfirm={() => onAct("suspend", person)} /> : null}
        {canSuspend ? <Confirmed title="Ban" confirm="Confirm ban" disabled={busy} onConfirm={() => onAct("ban", person)} /> : null}
        {canReinstate ? <Button title="Reinstate" variant="secondary" disabled={busy} onPress={() => onAct("reinstate", person)} /> : null}
      </View>
    </View>
  );
}

function People() {
  const [query, setQuery] = useState("");
  const [items, setItems] = useState<Person[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();

  const load = useCallback(async (q: string, cursor?: string) => {
    setLoading(true);
    setError(undefined);
    try {
      const params = new URLSearchParams();
      if (q.trim()) params.set("q", q.trim());
      if (cursor) params.set("cursor", cursor);
      const page = await api<{ items: Person[]; nextCursor: string | null }>(`/users?${params}`);
      setItems((current) => (cursor ? [...current, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => void load(query), 300);
    return () => clearTimeout(timer);
  }, [load, query]);

  async function act(action: Action, person: Person) {
    const body =
      action === "suspend"
        ? { status: "suspended", suspendedUntil: new Date(Date.now() + 7 * DAY).toISOString() }
        : action === "ban"
          ? { status: "banned" }
          : { status: "approved" };
    setBusy(true);
    try {
      const updated = await api<Person>(`/users/${person.id}`, { method: "PATCH", body });
      setItems((current) => current.map((p) => (p.id === person.id ? updated : p)));
      setNotice(`${person.name} is now ${updated.status}.`);
      setError(undefined);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Field label="Search name, email, student ID or in-game name" value={query} onChangeText={setQuery} autoCapitalize="none" autoCorrect={false} />
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {notice ? <Banner tone="ok">{notice}</Banner> : null}
      {items.map((p) => (
        <PersonRow key={p.id} person={p} onAct={act} busy={busy} />
      ))}
      {!loading && !items.length ? <Muted>No one found.</Muted> : null}
      {nextCursor ? <Button title="Load more" variant="secondary" busy={loading} onPress={() => load(query, nextCursor)} /> : null}
    </>
  );
}

function Lobbies() {
  const [items, setItems] = useState<Lobby[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();

  const load = useCallback(async (cursor?: string) => {
    setLoading(true);
    try {
      const page = await api<{ items: Lobby[]; nextCursor: string | null }>(`/lobbies/moderation${cursor ? `?cursor=${cursor}` : ""}`);
      setItems((current) => (cursor ? [...current, ...page.items] : page.items));
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function remove(lobby: Lobby) {
    try {
      await api(`/lobbies/${lobby.id}`, { method: "DELETE" });
      setItems((current) => current.filter((l) => l.id !== lobby.id));
      setNotice("Lobby removed.");
      setError(undefined);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      <Muted>Open lobbies, soonest first. Lobby codes are hidden from staff. Removing a lobby deletes it and its chat for everyone.</Muted>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {notice ? <Banner tone="ok">{notice}</Banner> : null}
      {items.map((l) => (
        <View key={l.id} className={`gap-2 rounded-2xl border border-line bg-card p-3 ${glass}`}>
          <Text className="font-semibold text-ink">
            {l.game.name} · {l.mode.name}
          </Text>
          <Muted>
            Host {l.host.displayName ?? "unknown"} · {l.memberCount}/{l.capacity} · {l.visibility} · {when(l.startsAt)}
          </Muted>
          {l.note ? <Muted>{l.note}</Muted> : null}
          <Confirmed title="Remove lobby" confirm="Confirm remove" onConfirm={() => remove(l)} />
        </View>
      ))}
      {!loading && !items.length ? <Muted>No open lobbies.</Muted> : null}
      {nextCursor ? <Button title="Load more" variant="secondary" busy={loading} onPress={() => load(nextCursor)} /> : null}
    </>
  );
}

/** Staff tools for a small beta (ACC-09, ADM-03): find people, suspend or ban them, and remove bad lobbies. */
export default function AdminPeople() {
  const [tab, setTab] = useState<Tab>("people");
  return (
    <Screen title="Admin" back wide>
      <Heading>{tab === "people" ? "People" : "Lobbies"}</Heading>
      <View className="flex-row gap-2">
        <Chip label="People" selected={tab === "people"} onPress={() => setTab("people")} />
        <Chip label="Lobbies" selected={tab === "lobbies"} onPress={() => setTab("lobbies")} />
      </View>
      {tab === "people" ? <People /> : <Lobbies />}
      <Button title="Back to home" variant="ghost" onPress={() => router.replace("/home")} />
    </Screen>
  );
}
