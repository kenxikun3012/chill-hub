import { TERMS_VERSION } from "@chill-hub/shared";
import { LegalPage, Section } from "../src/components/legal";

export default function Terms() {
  return (
    <LegalPage title="Terms of use" updated={TERMS_VERSION}>
      <Section title="Who can use Chill Hub">
        Chill Hub is for students of our college who are in the esports club. An admin approves each account by checking the student ID number you give.
      </Section>
      <Section title="Be a good teammate">
        Post real lobby codes only, never share another person's code or details, and treat other players with respect. Admins can remove lobbies and suspend or ban accounts that break these rules.
      </Section>
      <Section title="Your account">
        Keep your password to yourself. You are responsible for what happens on your account. You can delete it at any time from the Privacy Policy page.
      </Section>
      <Section title="No guarantees">
        Chill Hub is run by students for the club during a closed beta. It may change, break or reset without warning. We aren't responsible for what happens inside the games or between players outside the app.
      </Section>
      <Section title="Questions">Ask an admin of the esports club.</Section>
    </LegalPage>
  );
}
