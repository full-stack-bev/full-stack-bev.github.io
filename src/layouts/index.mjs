import Ejs from "ejs"
import Path from "node:path"
import Fs from "node:fs/promises";
import MarkdownIt from "markdown-it";
import markdownItClass from "markdown-it-class";

const md = new MarkdownIt().use(markdownItClass, {
  h1: ['text-5xl', 'dark:text-emerald-300'],
  h2: ['text-4xl', 'dark:text-emerald-300'],
  h3: ['text-3xl', 'dark:text-emerald-300'],
  h4: ['text-2xl', 'dark:text-emerald-300'],
  h5: ['text-xl', 'dark:text-emerald-300'],
  h6: ['text-lg', 'dark:text-emerald-300'],
  p: ['text-base'],
  a: ["font-bold", "text-blue-600", "dark:text-sky-400", "underline"]
});

/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {
  const template = await Fs.readFile(
    Path.resolve(import.meta.dirname, "default.ejs"),
    "utf-8"
  );
  return Ejs.render(template, {
    ...data,
    md
  });
}

/**
 * @param {Omit<import('./abstract-page.js').default, "md">} data
 * @param {"default"} [layout="default"]
 */
export default async function renderAs(data, layout = "default") {
  const template = await Fs.readFile(
    Path.resolve(import.meta.dirname, `${layout.toLowerCase()}.ejs`),
    "utf-8"
  );
  return Ejs.render(
    template,
    {
      ...data,
      md
    }
  )
}