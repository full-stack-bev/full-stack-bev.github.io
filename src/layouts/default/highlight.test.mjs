import { describe, it } from "node:test";
import Assert from "node:assert/strict";
import { parseHTML } from "linkedom";
import highlight from "./highlight.mjs";
import syntaxClasses from "./syntax-classes.mjs";

/**
 * Highlights a snippet and parses the result back into a DOM.
 * @param {string} code
 * @param {string} language
 */
function render(code, language) {
  const { document } = parseHTML(`<html><body>${highlight(code, language)}</body></html>`);
  const pre = document.querySelector("pre");
  if (pre === null) throw new Error("highlight produced no <pre>");
  return pre;
}

/**
 * Finds the span holding exactly the given token text.
 * @param {Element} pre
 * @param {string} text
 */
function tokenSpan(pre, text) {
  const span = [...pre.querySelectorAll("span")].find(el => el.textContent === text);
  if (span === undefined) throw new Error(`no span holds exactly "${text}"`);
  return span;
}

describe("highlighting fenced code at build time", () => {
  it("shows the code verbatim, markup in it included", () => {
    const code = '$html = "<b>bold</b>"; // <i>not italic</i>';
    const pre = render(code, "php");

    Assert.equal(pre.textContent, code);
    Assert.equal(pre.querySelector("b, i"), null);
  });

  it("dresses each token with the classes its scope maps to", () => {
    const pre = render("function foo($a) { return 'x'; } // done", "php");

    Assert.deepEqual([...tokenSpan(pre, "function").classList], syntaxClasses["storage"]);
    Assert.deepEqual([...tokenSpan(pre, "foo").classList], syntaxClasses["entity.name.function"]);
    Assert.deepEqual([...tokenSpan(pre, "$a").classList], syntaxClasses["variable"]);
    Assert.deepEqual([...tokenSpan(pre, "'x'").classList], syntaxClasses["string"]);
    Assert.deepEqual([...tokenSpan(pre, "// done").classList], syntaxClasses["comment"]);
  });

  it("leaves no inline styles behind, colour comes from classes only", () => {
    const pre = render('{"a": [1, true]}', "json");

    Assert.equal(pre.querySelector("[style]"), null);
    Assert.equal(pre.hasAttribute("style"), false);
  });

  it("accepts the fence language in any case", () => {
    Assert.deepEqual([...tokenSpan(render('{"a": 1}', "JSON"), "1").classList], syntaxClasses["constant"]);
  });

  it("renders a fence without language as plain, unclassed text", () => {
    const pre = render("just words", "");

    Assert.equal(pre.textContent, "just words");
    Assert.equal(pre.querySelector("span[class]:not(.line)"), null);
  });

  it("fails the build on an unknown fence language", () => {
    Assert.throws(() => highlight("x", "phpp"), /Unknown code fence language "phpp"/);
  });
});
