import { simpleGit } from "simple-git";
import Path from "node:path";
import { VFile } from "vfile";
const ROOT = Path.resolve(import.meta.dirname, "..", "..");
const git = simpleGit({ baseDir: ROOT, strict: true });

/** @param {VFile} filePath */
export default async function getGitOutput(filePath) {
  const [gitAttributes, gitHistory] = await Promise.all([
    getGitAttributes(filePath),
    git.log({
      file: filePath.path,
      // Without it the history stops at the last rename, and moving a post would reset its publish date
      "--follow": null,
      format: {
        author: "%aN",
        message: "%s",
        date: "%aI",
      },
    }),
  ]);
  return {
    layout: gitAttributes["blog-layout"] || "default",
    tags: Object.keys(gitAttributes)
      .filter((tag) => tag.startsWith("blog-tag-"))
      .map((tag) => tag.replace(/^blog-tag-/, "")),
    language: gitAttributes["blog-lang"] || null,
    history: gitHistory,
  };
}

/**
 * Reads every git attribute set on a file, as git's own `check-attr` reports it.
 * Flags come back as "set" / "unset", `name=value` attributes as their value; unspecified attributes are absent.
 * @param {VFile} filePath absolute, or relative to the git instance's base dir
 */
async function getGitAttributes(filePath) {
  const output = await git.raw(["check-attr", "-z", "--all", "--", filePath.path]);
  // -z output is a flat NUL-separated list of (path, attribute, value) triples, plus a trailing NUL
  const fields = output.split("\0").slice(0, -1);
  /** @type {Record<string, string>} */
  const attributes = {};
  for (let i = 0; i < fields.length; i += 3) {
    attributes[fields[i + 1]] = fields[i + 2];
  }
  return attributes;
}
