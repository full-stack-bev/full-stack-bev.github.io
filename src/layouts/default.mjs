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



/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {

  let result = await Ejs.renderFile(Path.resolve(import.meta.dirname, "default/index.ejs"), {
    ...data,
    md
  });

  // let rendered = parseHTML(result);

  return result;
}