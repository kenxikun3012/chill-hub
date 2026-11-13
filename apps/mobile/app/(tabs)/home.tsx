import { router, useFocusEffect } from "expo-router";
import { useCallback, useState } from "react";
import { Platform, View } from "react-native";
import { LobbyCard } from "../../src/components/lobby";
import { Banner, Button, Empty, Muted, NotificationBell, Screen, SectionTitle } from "../../src/components/ui";
import { WaitingCard } from "../../src/components/waiting";
import { useLiveReload } from "../../src/lib/realtime";
import { api, errorMessage } from "../../src/lib/api";
import type { Lobby, Page } from "../../src/lib/lobby";
import { isStaffAccount, useSession } from "../../src/lib/session";

/** Home: the player's active lobbies come first, since that's the most urgent thing. */
export default function Home() {
  const { account, stage, logOut } = useSession();
  const staff = isStaffAccount(account);
  const waiting = stage === "pending";
  const [lobbies, setLobbies] = useState<Lobby[]>();
  const [error, setError] = useState<string>();

  const load = useCallback(() => {
    if (staff || waiting) return;
    api<Page<Lobby>>("/lobbies?mine=true")
      .then((page) => {
        setLobbies(page.items);
        setError(undefined);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [staff, waiting]);

  useFocusEffect(load);
  useLiveReload(["lobbies:changed"], load, 500);

  if (waiting) {
    return (
      <Screen title="Home" right={<Button title="Log out" variant="ghost" onPress={logOut} />}>
        <WaitingCard />
        <Button title="Look at the lobbies" onPress={() => router.push("/lobbies")} />
      </Screen>
    );
  }

  return (
    <Screen title="Home" right={<NotificationBell />}>
      {account?.status === "suspended" ? (
        <Banner tone="bad">
          Your account is suspended{account.suspendedUntil ? ` until ${new Date(account.suspendedUntil).toLocaleString()}` : ""}. You can
          view content but not change anything.
        </Banner>
      ) : null}
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {staff ? <Muted>This is a staff account, so lobbies aren't available.</Muted> : <SectionTitle>My lobbies</SectionTitle>}
      {lobbies?.length ? (
        <View>
          {lobbies.map((lobby, i) => (
            <LobbyCard key={lobby.id} lobby={lobby} index={i} />
          ))}
        </View>
      ) : null}
      {lobbies && !lobbies.length ? (
        <Empty
          title="No lobby yet"
          action={
            <View className="gap-2">
              <Button title="Find a lobby" onPress={() => router.push("/lobbies")} />
              <Button title="Create a lobby" variant="secondary" onPress={() => router.push("/create")} />
            </View>
          }
        >
          Take an open slot in someone's lobby, or post your own with the in-game code.
        </Empty>
      ) : null}
      {Platform.OS === "web" && account?.roles.includes("admin") ? (
        <>
          <SectionTitle>Admin</SectionTitle>
          <Button title="Sign-up approvals" variant="secondary" onPress={() => router.push("/admin")} />
          <Button title="People and lobbies" variant="secondary" onPress={() => router.push("/admin-people")} />
        </>
      ) : null}
    </Screen>
  );
}
