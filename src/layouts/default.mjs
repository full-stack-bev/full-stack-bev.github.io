/** @type {Record<string, {label: string, class: string[]}>} */
const QUOTE_TOKENS = {
  "❯": {
    label: "Bev: ",
    class: ["text-black", "bg-indigo-400", "dark:text-white", "dark:bg-zinc-600"],
  },
  ">>>": {
    label: "Bev: ",
    class: ["text-black", "dark:text-white"],
  },
  "✢": {
    label: "Claude status: ",
    class: ["text-red-600", "dark:text-red-500"],
  },
  "⏺": {
    label: "Claude: ",
    class: ["text-black", "dark:text-white"],
  },
};

import Ejs from "ejs";
import Path from "node:path";
import classes from "./default/classes.mjs";
import { parseHTML } from "linkedom";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkDirective from "remark-directive";
import { unified } from "unified";
import remarkRehype from "remark-rehype";
import rehypePresetMinify from "rehype-preset-minify";
import rehypeStringify from "rehype-stringify";
import figure from "./directives/figure.mjs";

const Renderer = unified()
  .use(remarkParse)
  .use(remarkGfm)
  .use(remarkDirective)
  .use(figure)
  .use(remarkRehype)
  // .use(rehypePresetMinify)
  .use(rehypeStringify);

/** @param {Omit<import('./default.js').IRenderDefaultArticle, "md">} data */
export async function renderAsDefault(data) {
  let result = await Ejs.renderFile(Path.resolve(import.meta.dirname, "default/index.ejs"), {
    ...data,
    renderer: Renderer,
  });
  return postProcess(result);
}

function postProcess(document = "") {
  let rendered = parseHTML(document);

  rewriteQuotes(rendered);
  applyClasses(rendered);

  return rendered.document.toString();
}

/**
 * Modifies the rendered document in place, to assign classes
 * To the untrained eye, this looks like SCSS with extra steps
 * But a real professional would know I started the pipeline with tailwind and I don't feel like swapping halfway through the design
 * Which means the untrained eye is right and this is just SCSS with extra steps
 *
 * @param {ReturnType<parseHTML>} parsedDoc */
function applyClasses(parsedDoc) {
  Object.keys(classes).forEach((selector) => {
    parsedDoc.document.querySelectorAll(selector).forEach((el) => el.classList.add(...classes[selector]));
  });
}

/**
 * Modifies the rendered document in place, to change all the flavor symbols in quotes
 * -the ones used to signal the speech from every LLM- so that they're actually used by screen readers-
 */
/** @param {ReturnType<parseHTML>} parsedDoc */
function rewriteQuotes(parsedDoc) {
  // Every element in article > blockquote > p that contains one of the "needs new voice" markers
  const toProcess = Array.from(parsedDoc.document.querySelectorAll("article blockquote p"))
    .map((pWithMaybeMarkers) =>
      Array.from(pWithMaybeMarkers.querySelectorAll("*")).filter((singleQuotable) =>
        Object.keys(QUOTE_TOKENS).includes(singleQuotable?.textContent),
      ),
    )
    .flat();

  toProcess.forEach((tokenElement) => {
    // Find the token archetype
    const token = QUOTE_TOKENS[tokenElement.textContent];

    // Create and style new main container
    const newContainer = tokenElement.closest("p");
    if (!newContainer) {
      return;
    }
    newContainer.classList.add(...token.class);

    // Grab whatever comes after the token; they must be styled together
    /** @type {Array<Node>} */
    let whateverComesAfterTheToken = [];
    /** @type {Node | null} */
    let next = tokenElement;
    while (next && Reflect.get(next, "tagName") !== "BR") {
      whateverComesAfterTheToken.push(next);
      next = next.nextSibling;
    }
    if (!whateverComesAfterTheToken.length) {
      return;
    }

    // Push everything in the new container

    // Mute the token and push it
    tokenElement.setAttribute("aria-hidden", "true");
    newContainer.appendChild(tokenElement);
    // Give voice to the token and push it
    const label = parsedDoc.document.createElement("span");
    label.classList.add("sr-only");
    label.textContent = token.label;
    newContainer.appendChild(label);

    // Push whatever comes after the token
    whateverComesAfterTheToken.forEach((el) => newContainer.appendChild(el));
  });
}
