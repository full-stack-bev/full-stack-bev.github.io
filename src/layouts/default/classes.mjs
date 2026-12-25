/**
 * Just a home for the classes to use with all the various "iterable elements" -as in, the ones you can have many instances of in a page-
 * Mapping every selector to its classes; just style, please, layout belongs to the ejs files if possible
 * @type {Record<string, string[]>}
 */
export default {
  "article section": ["flex", "flex-col", "gap-2"],
  "article h1": ['text-5xl', 'dark:text-emerald-300'],
  "article h2": ['text-4xl', 'dark:text-emerald-300'],
  "article h3": ['text-3xl', 'dark:text-emerald-300'],
  "article h4": ['text-2xl', 'dark:text-emerald-300'],
  "article h5": ['text-xl', 'dark:text-emerald-300'],
  "article h6": ['text-lg', 'dark:text-emerald-300'],
  "article p": ['text-base'],
  "article img": ["self-center", "max-w-xl"],
  "article blockquote": ["border-l-1", "pl-2", "ml-2", "text-zinc-600", "dark:text-zinc-400"],
  "article pre": [
    "overflow-x-auto",
    "border", "rounded-none",
    "m-2", "p-2",
    "focus:outline-white", "focus-visible:outline-2", "focus-visible:outline-offset-2", "focus-visible:outline-black", "dark:focus-visible:outline-white"],
  "strong": ["text-gray-100"],
  "article ul": ["pl-2", "ml-2"],
  a: ["font-bold", "text-white", "underline", "focus-visible:bg-black", "focus-visible:text-white", "focus-visible:dark:bg-white", "focus-visible:dark:text-black"]
}