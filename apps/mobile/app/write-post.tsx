import { postCreateSchema, type PostKind } from "@chill-hub/shared";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { View } from "react-native";
import { ChipGroup, toOptions } from "../src/components/lobby";
import { Markdown } from "../src/components/markdown";
import { Banner, Button, Field, Muted, Screen, Segmented } from "../src/components/ui";
import { api, errorMessage } from "../src/lib/api";
import type { Named } from "../src/lib/lobby";
import { KIND_LABEL, type Post } from "../src/lib/posts";

/** Write a new guide or news post (?kind=), or edit one of your own (?id=). The text is Markdown, with a preview (KNO-01, KNO-04, KNO-06). */
export default function WritePost() {
  const params = useLocalSearchParams<{ kind?: PostKind; id?: string }>();
  const [kind, setKind] = useState<PostKind>(params.kind === "news" ? "news" : "guide");
  const [games, setGames] = useState<Named[]>([]);
  const [gameId, setGameId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [view, setView] = useState<"write" | "preview">("write");
  const [errors, setErrors] = useState<{ title?: string; body?: string }>({});
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api<Named[]>("/games").then(setGames).catch(() => undefined); // the game tag is optional
  }, []);

  useEffect(() => {
    if (!params.id) return;
    api<Post>(`/posts/${params.id}`)
      .then((post) => {
        setKind(post.kind);
        setTitle(post.title);
        setBody(post.body ?? "");
        setGameId(post.game?.id ?? null);
      })
      .catch((err) => setError(errorMessage(err)));
  }, [params.id]);

  async function save() {
    const parsed = postCreateSchema.safeParse({ kind, title, body, gameId });
    if (!parsed.success) {
      const issue = (field: string) => parsed.error.issues.find((i) => i.path[0] === field)?.message;
      setErrors({ title: issue("title"), body: issue("body") });
      setView("write");
      return;
    }
    setErrors({});
    setError(undefined);
    setBusy(true);
    try {
      const { kind: _kind, ...fields } = parsed.data;
      const post = params.id
        ? await api<Post>(`/posts/${params.id}`, { method: "PATCH", body: fields })
        : await api<Post>("/posts", { method: "POST", body: parsed.data });
      if (params.id) router.back();
      else router.replace(`/post/${post.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  const noun = KIND_LABEL[kind].toLowerCase();
  return (
    <Screen title={params.id ? `Edit ${noun}` : kind === "guide" ? "Write a guide" : "Publish news"} back>
      {error ? <Banner tone="bad">{error}</Banner> : null}
      <Field label="Title" value={title} onChangeText={setTitle} error={errors.title} maxLength={120} />
      <ChipGroup label="Game (optional)" options={toOptions(games)} value={gameId} onChange={setGameId} />
      <Segmented
        options={[
          { value: "write", label: "Write" },
          { value: "preview", label: "Preview" },
        ]}
        value={view}
        onChange={setView}
      />
      {view === "write" ? (
        <Field
          label="Text"
          value={body}
          onChangeText={setBody}
          error={errors.body}
          multiline
          maxLength={20000}
          autoCapitalize="sentences"
          hint={"Formatting: # Heading, ## Smaller heading, - list item, 1. numbered item, **bold**, *italic*, `code`, [link text](https://…)"}
          style={{ minHeight: 260, fontFamily: "Inter_400Regular", textAlignVertical: "top" }}
        />
      ) : body.trim() ? (
        <View className="border-2 border-line p-3">
          <Markdown source={body} />
        </View>
      ) : (
        <Muted>Nothing to preview yet.</Muted>
      )}
      <Button title={params.id ? "Save changes" : kind === "guide" ? "Publish guide" : "Publish news"} onPress={save} busy={busy} />
    </Screen>
  );
}
