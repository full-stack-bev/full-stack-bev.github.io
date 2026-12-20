import Ejs from "ejs"
import Path from "node:path"
import MarkdownIt from "markdown-it";
const md = new MarkdownIt();

/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {

  let result = await Ejs.renderFile(Path.resolve(import.meta.dirname, "default/index.ejs"), {
    ...data,
    md
  });

  // let rendered = parseHTML(result);

  return result;
}