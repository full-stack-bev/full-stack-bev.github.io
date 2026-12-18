/**
 * Types for markdown-it-class 1.0.0, which ships none (and has no @types package).
 * Derived from its source: a CommonJS markdown-it plugin that adds classes to every opening tag of the mapped kinds.
 */
declare module "markdown-it-class" {
  import type { MarkdownIt } from "markdown-it";

  /** Tag name (`h1`, `p`, `a`...) → class, or classes, appended to that tag's `class` attribute. */
  type TagClassMapping = Record<string, string | string[]>;

  function markdownItClass(md: MarkdownIt, mapping?: TagClassMapping): void;

  export = markdownItClass;
}
