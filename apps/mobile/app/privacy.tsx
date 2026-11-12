import { TERMS_VERSION } from "@chill-hub/shared";
import { router } from "expo-router";
import { useState } from "react";
import { LegalPage, Section } from "../src/components/legal";
import { Banner, Button } from "../src/components/ui";
import { api, errorMessage } from "../src/lib/api";
import { useSession } from "../src/lib/session";

function DeleteAccount() {
  const { logOut } = useSession();
  const [armed, setArmed] = useState(false);
  const [error, setError] = useState<string>();

  async function remove() {
    try {
      await api("/me", { method: "DELETE" });
      await logOut();
      router.replace("/");
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  return (
    <>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {armed ? (
        <>
          <Banner tone="bad">This removes your account and personal details for good. It can't be undone.</Banner>
          <Button title="Yes, delete my account" onPress={remove} />
          <Button title="Cancel" variant="ghost" onPress={() => setArmed(false)} />
        </>
      ) : (
        <Button title="Delete my account" variant="secondary" onPress={() => setArmed(true)} />
      )}
    </>
  );
}

export default function Privacy() {
  const { account } = useSession();
  return (
    <LegalPage title="Privacy policy" updated={TERMS_VERSION}>
      <Section title="What we keep">
        Your name, email address, student ID number, password (stored scrambled, never readable), in-game names, ranks and roles, the lobbies you join, lobby chat messages, ratings you give and get, your notification settings, and your phone's push token if you turn push on.
      </Section>
      <Section title="Who sees it">
        Only admins can see your student ID number, real name and email. Other players see your display name, in-game names, ranks, roles and teammate ratings, never who gave a rating. Lobby codes are shown only to people allowed to see that lobby.
      </Section>
      <Section title="Why">
        To check you belong to the club, to run lobbies, chat and notifications, and to keep the community safe. We don't sell your data or use it for ads.
      </Section>
      <Section title="How long">
        Lobby chat is removed 7 days after a lobby closes. Your account details stay until you delete your account. Ratings you gave and got stay without your name.
      </Section>
      <Section title="Where it lives">
        On servers run for the club by its admins. Emails go out through an email provider, and push notifications through Expo.
      </Section>
      <Section title="Your choices">
        You can change your profile and notification settings in the app, and delete your account below.
      </Section>
      {account ? <DeleteAccount /> : null}
    </LegalPage>
  );
}
