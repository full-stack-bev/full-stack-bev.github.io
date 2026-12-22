import Ejs from "ejs";
import Path from "node:path";
import MarkdownIt from "markdown-it";
import classes from "./default/classes.mjs";
import markdownItClass from "markdown-it-class";
import { parseHTML } from "linkedom";
const md = new MarkdownIt();
md.use(markdownItClass, classes);

/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {

  let result = await Ejs.renderFile(Path.resolve(import.meta.dirname, "default/index.ejs"), {
    ...data,
    md
  });

  let rendered = parseHTML(result);

  Object.keys(classes).forEach(selector => {
    rendered.document.querySelectorAll(selector).forEach(el => el.classList.add(...(classes[selector])));
  })

  return rendered.document.toString();
}