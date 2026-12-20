import { describe, it, before, after } from "node:test";
import Assert from "node:assert/strict";
import Fs from "node:fs/promises";
import Os from "node:os";
import Path from "node:path";
import gatherData from "./from-document.mjs";

describe("gathering an article's data from its markdown", () => {
  /** @type {string} */
  let folder;
  before(async () => { folder = await Fs.mkdtemp(Path.join(Os.tmpdir(), "from-document-")); });
  after(() => Fs.rm(folder, { recursive: true, force: true }));

  /**
   * Writes a fixture article and gathers its data.
   * @param {string} name
   * @param {string} source
   */
  async function gather(name, source) {
    const file = Path.join(folder, `${name}.md`);
    await Fs.writeFile(file, source);
    return gatherData(Path.parse(file));
  }

  it("takes the h1 as title, the paragraph after it as description, and leaves the rest as markdown", async () => {
    const data = await gather("plain", [
      "# The raven *among* crows",
      "",
      "A story about [birds](https://example.com).",
      "",
      "## Chapter one",
      "",
      "It was a dark night.",
    ].join("\n"));

    Assert.equal(data.title, "The raven *among* crows");
    Assert.equal(data.description, "A story about [birds](https://example.com).");
    Assert.equal(data.content, "\n## Chapter one\n\nIt was a dark night.");
  });

  it("takes as description the paragraph right after the h1, not the first one in the document", async () => {
    const data = await gather("preamble", "A preamble.\n\n# Title\nThe description.\n\nThe body.");

    Assert.equal(data.description, "The description.");
    Assert.equal(data.content, "A preamble.\n\n\nThe body.");
  });

  it("keeps a multi-line description and a setext h1 whole", async () => {
    const data = await gather("setext", "Title\n=====\n\nFirst line\nsecond line.\n\nBody.");

    Assert.equal(data.title, "Title");
    Assert.equal(data.description, "First line\nsecond line.");
    Assert.equal(data.content, "\nBody.");
  });

  it("keeps reference link definitions in the body, so links pointing at them still resolve", async () => {
    const data = await gather("references", "# Title\n\nSee [the docs][docs].\n\nBody.\n\n[docs]: https://example.com");

    Assert.equal(data.content, "\nBody.\n\n[docs]: https://example.com");
  });

  it("counts lines the way markdown-it does on Windows line endings", async () => {
    const data = await gather("crlf", "# Title\r\n\r\nDescription.\r\n\r\nBody.");

    Assert.equal(data.description, "Description.");
    Assert.equal(data.content, "\nBody.");
  });

  it("refuses an article without an h1", async () => {
    await Assert.rejects(gather("no-h1", "## Not a title\n\nText."), /expected exactly one h1, found 0/);
  });

  it("refuses an article with more than one h1", async () => {
    await Assert.rejects(gather("two-h1", "# One\n\nText.\n\n# Two"), /expected exactly one h1, found 2/);
  });

  it("refuses an h1 followed by anything other than a paragraph", async () => {
    await Assert.rejects(gather("list", "# Title\n\n- not\n- a description"), /must be followed by a paragraph/);
    await Assert.rejects(gather("nothing", "# Title"), /must be followed by a paragraph/);
  });
});
