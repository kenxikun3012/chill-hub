/**
 * The small part of Markdown that guides and news use: headings, lists, paragraphs, bold, italic, inline code and links.
 * Text is parsed into plain data and drawn with ordinary text components, so nothing a user types is ever run as HTML.
 * shortcut: no tables, images, quotes, code blocks or nested lists; swap in a full Markdown library if authors need them.
 */
export interface MarkdownSpan {
  text: string;
  bold?: true;
  italic?: true;
  code?: true;
  /** Only http and https links are kept; anything else stays plain text. */
  href?: string;
}

export type MarkdownBlock =
  | { type: "heading"; level: 1 | 2 | 3; spans: MarkdownSpan[] }
  | { type: "list"; ordered: boolean; items: MarkdownSpan[][] }
  | { type: "paragraph"; spans: MarkdownSpan[] };

const INLINE = /\*\*([^*\n]+)\*\*|\*([^*\n]+)\*|`([^`\n]+)`|\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g;

export function parseInline(text: string): MarkdownSpan[] {
  const spans: MarkdownSpan[] = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) spans.push({ text: text.slice(last, m.index) });
    if (m[1]) spans.push({ text: m[1], bold: true });
    else if (m[2]) spans.push({ text: m[2], italic: true });
    else if (m[3]) spans.push({ text: m[3], code: true });
    else spans.push({ text: m[4]!, href: m[5]! });
    last = m.index + m[0].length;
  }
  if (last < text.length) spans.push({ text: text.slice(last) });
  return spans;
}

export function parseMarkdown(source: string): MarkdownBlock[] {
  const blocks: MarkdownBlock[] = [];
  let paragraph: string[] = [];
  const flush = () => {
    if (paragraph.length) blocks.push({ type: "paragraph", spans: parseInline(paragraph.join(" ")) });
    paragraph = [];
  };
  for (const raw of source.replace(/\r\n?/g, "\n").split("\n")) {
    const line = raw.trim();
    const heading = line.match(/^(#{1,3})\s+(.+)$/);
    const item = line.match(/^(?:([-*])|\d+[.)])\s+(.+)$/);
    if (!line) {
      flush();
    } else if (heading) {
      flush();
      blocks.push({ type: "heading", level: heading[1]!.length as 1 | 2 | 3, spans: parseInline(heading[2]!) });
    } else if (item) {
      flush();
      const ordered = !item[1];
      const previous = blocks[blocks.length - 1];
      if (previous?.type === "list" && previous.ordered === ordered) previous.items.push(parseInline(item[2]!));
      else blocks.push({ type: "list", ordered, items: [parseInline(item[2]!)] });
    } else {
      paragraph.push(line);
    }
  }
  flush();
  return blocks;
}
