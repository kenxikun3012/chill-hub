import { parseMarkdown, type MarkdownSpan } from "@chill-hub/shared";
import * as Linking from "expo-linking";
import { View } from "react-native";
import { Text } from "./text";

function Spans({ spans }: { spans: MarkdownSpan[] }) {
  return (
    <>
      {spans.map((s, i) =>
        s.href ? (
          <Text key={i} accessibilityRole="link" onPress={() => void Linking.openURL(s.href!)} className="font-semibold text-accent-text underline">
            {s.text}
          </Text>
        ) : s.bold || s.italic || s.code ? (
          <Text key={i} className={s.bold ? "font-bold text-ink" : s.code ? "bg-raised font-mono text-sm text-ink" : ""} style={s.italic ? { fontStyle: "italic" } : undefined}>
            {s.text}
          </Text>
        ) : (
          // Plain text stays a bare string so it keeps the font of the heading or paragraph around it.
          s.text
        ),
      )}
    </>
  );
}

const HEADING = ["font-display text-[40px] leading-[34px]", "font-display text-[30px] leading-[26px]", "text-lg font-bold leading-6"];

/** Draws a guide or news text. See parseMarkdown for what is supported. */
export function Markdown({ source }: { source: string }) {
  return (
    <View className="gap-3">
      {parseMarkdown(source).map((block, i) =>
        block.type === "heading" ? (
          <Text key={i} accessibilityRole="header" className={`mt-2 text-ink ${HEADING[block.level - 1]}`}>
            <Spans spans={block.spans} />
          </Text>
        ) : block.type === "list" ? (
          <View key={i} className="gap-1.5">
            {block.items.map((item, n) => (
              <View key={n} className="flex-row gap-2">
                <Text className="w-5 text-base leading-6 text-muted">{block.ordered ? `${n + 1}.` : "•"}</Text>
                <Text selectable className="flex-1 text-base leading-6 text-ink">
                  <Spans spans={item} />
                </Text>
              </View>
            ))}
          </View>
        ) : (
          <Text key={i} selectable className="text-base leading-6 text-ink">
            <Spans spans={block.spans} />
          </Text>
        ),
      )}
    </View>
  );
}
