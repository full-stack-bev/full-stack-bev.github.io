import Path from "node:path"
import MarkdownIt from "markdown-it";
import markdownItClass from "markdown-it-class";

/**
 * Removes a whole block (opener → matching closer, everything nested inside) from the stream and returns it.
 * @param {import("markdown-it").Token[]} tokens
 * @param {number} start index of the block's opening token
 */
function extractBlock(tokens, start) {
  if (start === -1) return [];
  let depth = 0, end = start;
  do { depth += tokens[end].nesting; end++; } while (depth > 0);
  return tokens.splice(start, end - start);
}

/** @param {Path.ParsedPath} fromPath */
export default async function gatherData(fromPath) {
  const tokenized = md.parse(data.article.body, {})
  // Title first: once it's gone, the first paragraph is the description; [1] is each block's inline token
  const title = extractBlock(tokenized, tokenized.findIndex(t => t.type === 'heading_open' && t.tag === 'h1'));
  const description = extractBlock(tokenized, tokenized.findIndex(t => t.type === 'paragraph_open'));

  data.article.title = title[1]?.content || "NO TITLE";
  data.article.description = description[1]?.content || "NO DESCRIPTION";
  data.article.body = md.renderer.render(tokenized, md.options, {});
  return {
    description:,
    title: ,
    content:,
  }
}