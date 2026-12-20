import Ejs from "ejs"
import Path from "node:path"
import MarkdownIt from "markdown-it";
import markdownItClass from "markdown-it-class";

const md = new MarkdownIt().use(markdownItClass, {
  h1: ['text-5xl', 'text-violet-500', 'dark:text-emerald-300'],
  h2: ['text-4xl', 'text-violet-500', 'dark:text-emerald-300'],
  h3: ['text-3xl', 'text-violet-500', 'dark:text-emerald-300'],
  h4: ['text-2xl', 'text-violet-500', 'dark:text-emerald-300'],
  h5: ['text-xl',  'text-violet-500', 'dark:text-emerald-300'],
  h6: ['text-lg',  'text-violet-500', 'dark:text-emerald-300'],
  p: ['text-base'],
  a: [
    "font-bold", "text-blue-600", "dark:text-sky-400", "underline",
    "focus-visible:bg-black", "focus-visible:text-white", "focus-visible:dark:bg-white", "focus-visible:dark:text-black"
  ]
});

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

/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {
  const tokenized = md.parse(data.article.body, {})
  // Title first: once it's gone, the first paragraph is the description; [1] is each block's inline token
  const title = extractBlock(tokenized, tokenized.findIndex(t => t.type === 'heading_open' && t.tag === 'h1'));
  const description = extractBlock(tokenized, tokenized.findIndex(t => t.type === 'paragraph_open'));

  data.article.title = title[1]?.content || "NO TITLE";
  data.article.description = description[1]?.content || "NO DESCRIPTION";
  data.article.body = md.renderer.render(tokenized, md.options, {})
  let result = await Ejs.renderFile(Path.resolve(import.meta.dirname, "default/index.ejs"), {
    ...data,
    md
  });

  // let rendered = parseHTML(result);

  return result;
}