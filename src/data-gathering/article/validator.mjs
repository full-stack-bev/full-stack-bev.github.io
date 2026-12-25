import { unified } from "unified";
import remarkParse from "remark-parse";
import remarkGfm from "remark-gfm";
import remarkStringify from "remark-stringify";
import remarkDirective from "remark-directive";
import { select } from "unist-util-select";
import { filter } from "unist-util-filter";
import { toString } from "mdast-util-to-string";
import { reporter } from "vfile-reporter";
import { read } from "to-vfile";
import { VFile } from "vfile";

import remarkPresetLintConsistent from "remark-preset-lint-consistent";
import remarkPresetLintRecommended from "remark-preset-lint-recommended";

import getGitOutput from "./from-git.mjs";

export default class Article {
  #articleFile;
  /** @type { import('mdast').Node | undefined } */
  #articleAst;

  #baseParser;

  constructor(path = "") {
    this.#articleFile = new VFile({
      path,
      content: "",
    });
    this.#baseParser = unified().use(remarkParse).use(remarkGfm).use(remarkDirective);
  }
  async extractData() {
    let [fromGit] = await Promise.all([this.#extractGitData(), this.#parse()]);

    let fromDocument = this.#extractInternalData();

    return {
      fromGit,
      fromDocument,
      file: this.#articleFile,
    };
  }

  async #parse() {
    this.#articleFile = await read(this.#articleFile?.path || "");
    this.#articleAst = this.#baseParser.parse(this.#articleFile);
  }

  async #extractGitData() {
    if (!this.#articleFile) {
      throw new TypeError("You didn't parse anything");
    }
    return getGitOutput(this.#articleFile);
  }

  /** @return {Record<"title" | "description" | "content" | "entire", {raw: string, text: string, tree: import('mdast').Node}>} */
  #extractInternalData() {
    if (!this.#articleFile?.path) {
      throw new Error("???");
    }
    if (!this.#articleAst) {
      throw new Error(`File ${this.#articleFile.basename} wasn't parsed`);
    }

    let title = select(`root > heading[depth="1"]`, this.#articleAst);
    let description = select(`root > heading[depth="1"] + paragraph`, this.#articleAst);
    let content = filter(this.#articleAst, { cascade: true }, (node) => node !== title && node !== description);

    this.#baseParser()
      .use(remarkPresetLintConsistent)
      .use(remarkPresetLintRecommended)
      .run(this.#articleAst, this.#articleFile);

    if (!title) {
      throw new TypeError(`Document ${this.#articleFile?.basename} has no valid title`);
    }
    if (!description) {
      throw new TypeError(`Document ${this.#articleFile?.basename} has no valid description`);
    }
    if (!content) {
      throw new TypeError(`Document ${this.#articleFile?.basename} has no valid content`);
    }
    console.error(reporter(this.#articleFile));

    return {
      title: {
        raw: String(this.#baseParser().use(remarkStringify).stringify(title)),
        text: toString(title),
        tree: title,
      },
      description: {
        raw: String(this.#baseParser().use(remarkStringify).stringify(description)),
        text: toString(title),
        tree: description,
      },
      content: {
        raw: String(this.#baseParser().use(remarkStringify).stringify(content)),
        text: toString(content),
        tree: content,
      },
      entire: {
        raw: String(this.#articleFile?.value),
        text: toString(content),
        tree: this.#articleAst,
      },
    };
  }
}
