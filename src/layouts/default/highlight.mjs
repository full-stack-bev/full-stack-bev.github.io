/**
 * Build-time syntax highlighting for fenced code blocks, shaped as markdown-it's `highlight` option.
 * Shiki tokenizes the code with TextMate grammars; each token is then dressed with the classes
 * syntax-classes.mjs assigns to its scope, so the output carries no inline styles at all.
 * An unknown fence language fails the build instead of quietly rendering as plain text.
 */
import { createHighlighter } from "shiki";
import syntaxClasses from "./syntax-classes.mjs";

const languages = ["php", "bash", "json"];

// Shiki merges adjacent tokens of equal colour and reports the outcome of TextMate's scope matching
// only as a colour, so the colour is the channel: selector i of the table is painted #00000(i+1),
// and the theme's #000000 foreground means "no selector matched". Merging then only ever joins
// tokens that would get the same classes anyway.
const selectors = Object.keys(syntaxClasses);
/**
 * Shiki hands token colours back upper-cased, so the encoding is upper-cased too or lookups past #000009 miss.
 * @param {number} index
 */
const colourOf = index => `#${(index + 1).toString(16).toUpperCase().padStart(6, "0")}`;
const classesByColour = new Map(selectors.map((selector, i) => [colourOf(i), syntaxClasses[selector]]));

const themeName = "syntax-classes";
const highlighter = await createHighlighter({
  themes: [{
    name: themeName,
    type: "light",
    fg: "#000000",
    bg: "#ffffff",
    settings: selectors.map((scope, i) => ({ scope, settings: { foreground: colourOf(i) } })),
  }],
  langs: languages,
});

/**
 * Renders a fenced block as a classed <pre>; an empty language means plain text.
 * @param {string} code
 * @param {string} fenceLanguage the fence's info word, any case
 * @returns {string}
 */
export default function highlight(code, fenceLanguage) {
  const lang = fenceLanguage.toLowerCase() || "text";
  if (lang !== "text" && !highlighter.getLoadedLanguages().includes(lang)) {
    throw new TypeError(`Unknown code fence language "${fenceLanguage}", expected one of: text, ${languages.join(", ")}`);
  }
  return highlighter.codeToHtml(code, {
    lang,
    theme: themeName,
    // by default whitespace joins the next token and wears its classes
    mergeWhitespaces: false,
    transformers: [{
      pre(node) {
        delete node.properties.style;
      },
      span(node, _line, _column, _lineElement, token) {
        delete node.properties.style;
        const classes = token.color === undefined ? undefined : classesByColour.get(token.color);
        if (classes) this.addClassToHast(node, classes);
      },
    }],
  });
}
