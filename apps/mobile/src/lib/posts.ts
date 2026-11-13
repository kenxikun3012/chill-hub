import type { PostKind } from "@chill-hub/shared";
import type { Account } from "./session";

/** A guide or news post as the API returns it: lists carry `excerpt`, the page itself carries `body`. */
export interface Post {
  id: string;
  kind: PostKind;
  title: string;
  excerpt?: string;
  body?: string;
  game: { id: string; name: string } | null;
  author: { userId: string; displayName: string | null };
  voteCount: number;
  hidden: boolean;
  createdAt: string;
  updatedAt: string;
  viewer: { voted: boolean; canEdit: boolean; canDelete: boolean; canHide: boolean };
}

export const KIND_LABEL: Record<PostKind, string> = { guide: "Guide", news: "News" };

/** Mirrors the API's rule (KNO-01, KNO-04); the API is what enforces it. */
export function canWrite(account: Account | null | undefined, kind: PostKind) {
  if (!account || account.status !== "approved") return false;
  return kind === "guide" || account.roles.some((r) => r === "admin" || r === "organizer" || r === "moderator");
}

export function ago(date: string) {
  const minutes = Math.floor((Date.now() - new Date(date).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)} h ago`;
  return new Date(date).toLocaleDateString();
}
