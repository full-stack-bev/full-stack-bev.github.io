/**
 * Just a home for the classes to use with all the various "iterable elements" -as in, the ones you can have many instances of in a page-
 * Mapping every selector to its classes; just style, please, layout belongs to the ejs files if possible
 * @type {Record<string, string[]>}
 */
export default {
  "article h1": ['text-5xl', 'dark:text-emerald-300'],
  "article h2": ['text-4xl', 'dark:text-emerald-300'],
  "article h3": ['text-3xl', 'dark:text-emerald-300'],
  "article h4": ['text-2xl', 'dark:text-emerald-300'],
  "article h5": ['text-xl', 'dark:text-emerald-300'],
  "article h6": ['text-lg', 'dark:text-emerald-300'],
  "article p": ['text-base'],
  "article pre": ["overflow-x-auto", "border", "m-2", "p-2"],
  a: ["font-bold", "text-blue-600", "dark:text-sky-400", "underline"]
}