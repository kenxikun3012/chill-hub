import { View } from "react-native";
import { Text } from "./text";
import type { Profile, Reputation } from "../lib/profile";
import { Muted, SectionTitle, Tag } from "./ui";

/** Initials in a square. Photo uploads arrive with file storage in a later increment. */
export function Avatar({ name, large }: { name: string; large?: boolean }) {
  return (
    <View accessibilityElementsHidden importantForAccessibility="no" className={`items-center justify-center bg-ink ${large ? "h-20 w-20" : "h-10 w-10"}`}>
      <Text className={`font-display text-page ${large ? "text-[50px] leading-[42px]" : "text-2xl leading-6"}`}>{name.slice(0, 2)}</Text>
    </View>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <View className="gap-1">
      <SectionTitle>{title}</SectionTitle>
      {children}
    </View>
  );
}

/** One line of a player's record: what it counts on the left, the number in the pixel face on the right. */
function Stat({ value, label }: { value: string; label: string }) {
  return (
    <View className="flex-row items-center justify-between border-b border-line py-2">
      <Text className="text-ink">{label}</Text>
      <Text className="font-display text-[40px] leading-[34px] text-ink">{value}</Text>
    </View>
  );
}

/** The parts of a profile everyone can see (PRO-01, PRO-02). Never includes email or student ID (PRO-04). */
export function ProfileDetails({ profile, reputation }: { profile: Profile; reputation: Reputation | null }) {
  const study = [profile.department, profile.year ? `Year ${profile.year}` : null].filter(Boolean).join(", ");
  return (
    <>
      <View className="flex-row items-center gap-4">
        <Avatar name={profile.displayName} large />
        <View className="flex-1 gap-0.5">
          <Text className="font-display text-[40px] leading-[34px] text-ink">{profile.displayName}</Text>
          {study ? <Muted>{study}</Muted> : null}
          {profile.bio ? <Text className="text-sm text-ink">{profile.bio}</Text> : null}
        </View>
      </View>

      <Section title="Games">
        {profile.inGameAccounts.length ? (
          profile.inGameAccounts.map((account) => (
            <View key={account.id} className="gap-2 border-b border-line py-3">
              <View className="flex-row items-center gap-2">
                <View className="flex-1">
                  <Text className="font-semibold text-ink">{account.game.name}</Text>
                  <Muted>{account.inGameName}</Muted>
                </View>
                {account.rank ? (
                  <View className="bg-accent px-2 py-0.5">
                    <Text className="text-sm font-semibold text-on-accent">{account.rank.name}</Text>
                  </View>
                ) : null}
              </View>
              {account.preferredRoles.length ? (
                <View className="flex-row flex-wrap gap-1">
                  {account.preferredRoles.map((role) => (
                    <Tag key={role.id}>{role.name}</Tag>
                  ))}
                </View>
              ) : null}
            </View>
          ))
        ) : (
          <Muted>No games added yet.</Muted>
        )}
      </Section>

      {reputation ? (
        <Section title="Reputation">
          <View>
            <Stat value={`${reputation.good}`} label="Thumbs-up" />
            <Stat value={`${reputation.noShowRate}%`} label="No-show rate" />
            <Stat value={`${reputation.lobbiesPlayed}`} label="Lobbies played" />
          </View>
        </Section>
      ) : null}
    </>
  );
}
