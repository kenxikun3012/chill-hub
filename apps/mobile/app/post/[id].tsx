import { router, useFocusEffect, useLocalSearchParams } from "expo-router";
import { useCallback, useState } from "react";
import { View } from "react-native";
import { Markdown } from "../../src/components/markdown";
import { Text } from "../../src/components/text";
import { Banner, Button, Heading, Link, Muted, Screen } from "../../src/components/ui";
import { api, errorMessage } from "../../src/lib/api";
import { ago, KIND_LABEL, type Post } from "../../src/lib/posts";
import { useSession } from "../../src/lib/session";

/** One guide or news post: read it, upvote it, and (author or staff) edit, hide or delete it (KNO-03, KNO-06). */
export default function PostPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { account } = useSession();
  const [post, setPost] = useState<Post>();
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);

  useFocusEffect(
    useCallback(() => {
      api<Post>(`/posts/${id}`)
        .then(setPost)
        .catch((err) => setError(errorMessage(err)));
    }, [id]),
  );

  async function act(action: () => Promise<void>) {
    setBusy(true);
    setError(undefined);
    try {
      await action();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (!post) {
    return (
      <Screen title="Knowledge" back>
        {error ? <Banner tone="bad">{error}</Banner> : null}
      </Screen>
    );
  }

  const mine = post.author.userId === account?.id;
  const canVote = account?.status === "approved" && !mine;
  const vote = () =>
    act(async () => {
      const res = await api<{ voted: boolean; voteCount: number }>(`/posts/${id}/vote`, { method: post.viewer.voted ? "DELETE" : "PUT" });
      setPost({ ...post, voteCount: res.voteCount, viewer: { ...post.viewer, voted: res.voted } });
    });

  return (
    <Screen title={KIND_LABEL[post.kind]} back>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      {post.hidden ? <Banner tone="bad">A moderator has hidden this. Only you and the staff can see it.</Banner> : null}
      <View className="gap-2">
        <Heading>{post.title}</Heading>
        <Muted>
          {post.game ? `${post.game.name} · ` : ""}
          {post.author.displayName ? <Link onPress={() => router.push(mine ? "/profile" : `/players/${post.author.userId}`)}>{post.author.displayName}</Link> : "Deleted user"}
          {` · ${ago(post.createdAt)}`}
          {post.updatedAt !== post.createdAt ? " · edited" : ""}
        </Muted>
      </View>
      <Markdown source={post.body ?? ""} />

      <View className="flex-row items-center gap-4 border-t-2 border-ink pt-4">
        <View className="items-center">
          <Text accessibilityLabel={`${post.voteCount} upvotes`} className={`font-display text-[50px] leading-[40px] ${post.viewer.voted ? "text-accent-text" : "text-ink"}`}>
            {post.voteCount}
          </Text>
          <Text className="text-xs text-muted">{post.voteCount === 1 ? "upvote" : "upvotes"}</Text>
        </View>
        {canVote ? (
          <View className="flex-1">
            <Button title={post.viewer.voted ? "Upvoted · take it back" : "Upvote"} variant={post.viewer.voted ? "secondary" : "primary"} busy={busy} onPress={vote} />
          </View>
        ) : null}
      </View>

      {post.viewer.canEdit ? <Button title="Edit" variant="secondary" onPress={() => router.push({ pathname: "/write-post", params: { id } })} /> : null}
      {post.viewer.canHide ? (
        <Button
          title={post.hidden ? "Show again" : "Hide from everyone"}
          variant="secondary"
          disabled={busy}
          onPress={() => act(async () => setPost(await api<Post>(`/posts/${id}/hidden`, { method: "PATCH", body: { hidden: !post.hidden } })))}
        />
      ) : null}
      {post.viewer.canDelete ? (
        <Button
          title={confirmDelete ? "Tap again to delete for good" : "Delete"}
          variant="secondary"
          disabled={busy}
          onPress={() =>
            confirmDelete
              ? act(async () => {
                  await api(`/posts/${id}`, { method: "DELETE" });
                  router.back();
                })
              : setConfirmDelete(true)
          }
        />
      ) : null}
    </Screen>
  );
}
