import Path from "node:path";
import Fs from "node:fs/promises";
import MarkdownIt from "markdown-it";

// Plain parser: only the block structure matters here, rendering (and its classes) belongs to the layout
const md = new MarkdownIt();

/**
 * Reads an article and splits it into its parts, all three still as markdown source:
 *  - title: the inline content of the article's one and only h1
 *  - description: the inline content of the paragraph right after it
 *  - content: the rest of the document, untouched, to be rendered as a whole
 * 
 * An article breaking these rules throws: better a failed build than a published "NO TITLE".
 * @param {Path.ParsedPath} fromPath
 */
export default async function gatherData(fromPath) {
  const file = Path.format(fromPath);
  const source = await Fs.readFile(file, "utf-8");
  // Find the h1 and the paragraph after it in the token stream, then use their line ranges (`map`)
  // to cut them out of the source: rebuilding markdown from tokens would lose things like link definitions
  const tokens = md.parse(source, {});

  const h1s = tokens.filter(token => token.type === "heading_open" && token.tag === "h1");
  if (h1s.length !== 1) {
    throw new Error(`${file}: expected exactly one h1, found ${h1s.length}`);
  }
  // A heading and a paragraph are both opener, inline, closer
  const h1Index = tokens.indexOf(h1s[0]);
  const [h1Open, h1Inline] = tokens.slice(h1Index, h1Index + 2);

  const [paragraphOpen, paragraphInline] = tokens.slice(h1Index + 3, h1Index + 5);
  if (paragraphOpen?.type !== "paragraph_open" || paragraphOpen.level !== h1Open.level) {
    throw new Error(`${file}: the h1 must be followed by a paragraph, the article's description`);
  }

  // Block openers always carry their lines; the check only exists to narrow the type
  if (!h1Open.map || !paragraphOpen.map) {
    throw new Error(`${file}: markdown-it returned a block without line numbers`);
  }

  // markdown-it numbers lines after normalizing line endings, so split the same way
  const lines = source.split(/\r\n?|\n/);
  return {
    title: h1Inline.content,
    description: paragraphInline.content,
    content: [...lines.slice(0, h1Open.map[0]), ...lines.slice(paragraphOpen.map[1])].join("\n"),
    slug: fromPath.name.replace(/\s/g, "-")
  };
}
