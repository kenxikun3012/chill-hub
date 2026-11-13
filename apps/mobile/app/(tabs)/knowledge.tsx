import { router, useFocusEffect } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { Pressable, RefreshControl, View } from "react-native";
import { ChipGroup, toOptions } from "../../src/components/lobby";
import { Text } from "../../src/components/text";
import { Banner, Button, Empty, Field, Screen, Segmented, Tag } from "../../src/components/ui";
import { api, errorMessage } from "../../src/lib/api";
import type { Named, Page } from "../../src/lib/lobby";
import { ago, canWrite, type Post } from "../../src/lib/posts";
import { useSession } from "../../src/lib/session";
import { useWide } from "../../src/lib/theme";

type Kind = Post["kind"];
type Sort = "new" | "top";

/** One guide or news post in the list: its upvotes as the number on the left, then what it is about. */
function PostRow({ post }: { post: Post }) {
  const by = [post.game?.name, post.author.displayName ?? "Deleted user", ago(post.createdAt)].filter(Boolean).join(" · ");
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Open ${post.title}, ${post.voteCount} upvotes`}
      onPress={() => router.push(`/post/${post.id}`)}
      className="flex-row items-start gap-3 border-b border-line py-3 active:bg-raised"
    >
      <View className="w-12 items-center">
        <Text className={`font-display text-[40px] leading-[34px] ${post.viewer.voted ? "text-accent-text" : "text-ink"}`}>{post.voteCount}</Text>
        <Text className="text-[11px] text-muted">{post.voteCount === 1 ? "upvote" : "upvotes"}</Text>
      </View>
      <View className="flex-1 gap-1">
        <View className="flex-row items-center gap-2">
          <Text numberOfLines={2} className="shrink text-[15px] font-semibold leading-5 text-ink">
            {post.title}
          </Text>
          {post.hidden ? <Tag>Hidden</Tag> : null}
        </View>
        {post.excerpt ? (
          <Text numberOfLines={2} className="text-sm leading-5 text-muted">
            {post.excerpt}
          </Text>
        ) : null}
        <Text numberOfLines={1} className="text-xs text-muted">
          {by}
        </Text>
      </View>
    </Pressable>
  );
}

/** Guides and news (KNO-01, KNO-04, KNO-05). Q&A joins as a third view in its own increment. */
export default function Knowledge() {
  const { account } = useSession();
  const desktop = useWide();
  const [kind, setKind] = useState<Kind>("guide");
  const [games, setGames] = useState<Named[]>([]);
  const [gameId, setGameId] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("new");
  const [search, setSearch] = useState("");
  const [q, setQ] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [posts, setPosts] = useState<Post[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string>();

  // Wait for a pause in typing before searching.
  useEffect(() => {
    const id = setTimeout(() => setQ(search.trim()), 300);
    return () => clearTimeout(id);
  }, [search]);

  const query = new URLSearchParams({ kind, sort, ...(gameId ? { gameId } : {}), ...(q ? { q } : {}) }).toString();

  const load = useCallback(async () => {
    try {
      const page = await api<Page<Post>>(`/posts?${query}`);
      setPosts(page.items);
      setNextCursor(page.nextCursor);
      setError(undefined);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoaded(true);
    }
  }, [query]);

  useEffect(() => {
    api<Named[]>("/games").then(setGames).catch(() => undefined); // the list still works without the game filter
  }, []);

  useFocusEffect(
    useCallback(() => {
      void load();
    }, [load]),
  );

  async function loadMore() {
    if (!nextCursor) return;
    try {
      const page = await api<Page<Post>>(`/posts?${query}&cursor=${nextCursor}`);
      setPosts((current) => [...current, ...page.items]);
      setNextCursor(page.nextCursor);
    } catch (err) {
      setError(errorMessage(err));
    }
  }

  async function refresh() {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  }

  const writable = canWrite(account, kind);
  const write = () => router.push({ pathname: "/write-post", params: { kind } });
  const filtered = !!gameId || !!q;
  const activeCount = (gameId ? 1 : 0) + (sort === "top" ? 1 : 0);

  return (
    <Screen title="Knowledge" wide refreshControl={<RefreshControl refreshing={refreshing} onRefresh={refresh} />}>
      <View className="max-w-[560px] gap-4">
        <Segmented<Kind>
          options={[
            { value: "guide", label: "Guides" },
            { value: "news", label: "News" },
          ]}
          value={kind}
          onChange={setKind}
        />
        <Field label={kind === "guide" ? "Search guides" : "Search news"} value={search} onChangeText={setSearch} autoCapitalize="none" autoCorrect={false} returnKeyType="search" />
        <View className="flex-row gap-2">
          <View className="flex-1">
            <Button title={activeCount ? `Filters · ${activeCount}` : "Filters"} variant="secondary" onPress={() => setShowFilters(!showFilters)} />
          </View>
          {writable ? (
            <View className="flex-1">
              <Button title={kind === "guide" ? "Write a guide" : "Publish news"} onPress={write} />
            </View>
          ) : null}
        </View>
        {showFilters ? (
          <View className="gap-4 border-2 border-ink p-3">
            <ChipGroup label="Game" options={toOptions(games)} value={gameId} onChange={setGameId} />
            <ChipGroup<Sort>
              label="Order"
              options={[
                { value: "new", label: "Newest" },
                { value: "top", label: "Most upvoted" },
              ]}
              value={sort}
              onChange={(value) => setSort(value ?? "new")}
            />
          </View>
        ) : null}
        {error ? <Banner tone="bad">{error}</Banner> : null}
      </View>

      {posts.length ? (
        <View className={desktop ? "flex-row flex-wrap justify-between" : ""}>
          {posts.map((post) => (
            <View key={post.id} className={desktop ? "w-[48%]" : ""}>
              <PostRow post={post} />
            </View>
          ))}
        </View>
      ) : null}
      {loaded && !posts.length && !error ? (
        <View className="max-w-[560px]">
          {filtered ? (
            <Empty title="No match">Try another word, or clear the game filter.</Empty>
          ) : kind === "guide" ? (
            <Empty title="No guides yet" action={writable ? <Button title="Write the first guide" onPress={write} /> : undefined}>
              Share what you know about a game: a role, a map, a strategy that works.
            </Empty>
          ) : (
            <Empty title="No news yet" action={writable ? <Button title="Publish news" onPress={write} /> : undefined}>
              Club announcements and patch notes will appear here.
            </Empty>
          )}
        </View>
      ) : null}
      {nextCursor ? <Button title="Load more" variant="secondary" onPress={loadMore} /> : null}
    </Screen>
  );
}
