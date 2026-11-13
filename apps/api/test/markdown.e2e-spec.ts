import { parseMarkdown } from "@chill-hub/shared";

// No database needed; it lives here because this is the project's only test runner.
describe("parseMarkdown", () => {
  it("reads headings, lists, paragraphs and inline styles", () => {
    expect(parseMarkdown("# Title\n\nSome **bold**, *soft* and `code`.\nSame paragraph.\n\n- one\n- two\n\n1. first\n2. second")).toEqual([
      { type: "heading", level: 1, spans: [{ text: "Title" }] },
      {
        type: "paragraph",
        spans: [{ text: "Some " }, { text: "bold", bold: true }, { text: ", " }, { text: "soft", italic: true }, { text: " and " }, { text: "code", code: true }, { text: ". Same paragraph." }],
      },
      { type: "list", ordered: false, items: [[{ text: "one" }], [{ text: "two" }]] },
      { type: "list", ordered: true, items: [[{ text: "first" }], [{ text: "second" }]] },
    ]);
  });

  it("keeps only http and https links, and treats HTML as plain text", () => {
    expect(parseMarkdown("[ok](https://example.com) [bad](javascript:alert(1)) <script>x</script>")).toEqual([
      { type: "paragraph", spans: [{ text: "ok", href: "https://example.com" }, { text: " [bad](javascript:alert(1)) <script>x</script>" }] },
    ]);
  });
});
