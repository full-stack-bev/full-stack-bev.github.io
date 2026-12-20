import Path from "node:path";
import Fs from "node:fs/promises";
import { simpleGit } from 'simple-git';
import { renderAsDefault } from "./layouts/index.mjs";
import { DateTime } from "luxon";
import Package from "../package.json" with { type: "json" };

const ROOT = Path.resolve(import.meta.dirname, "..");
// Anchored on the repo, not on process.cwd(): git must resolve paths from the same place fs does
const git = simpleGit({ baseDir: ROOT, strict: true });
const license = await Fs.readFile(Path.resolve(import.meta.dirname, "..", "LICENSE"), "utf-8");

async function main() {
  const inFolder = Path.resolve(import.meta.dirname, "..", "resources/articles");
  const fileNames = await Fs.readdir(inFolder);

  return fileNames.filter(file => file.endsWith(".md")).
    map(fileName => Path.resolve(inFolder, fileName)).
    map(file => renderFile(file))
} 

/** @param {string} filePath */
async function renderFile(filePath) {
  let [
    data, content
  ] = await Promise.all([
    gatherData(filePath),
    Fs.readFile(filePath, "utf-8")
  ])
  let output;
  const parsed = Path.parse(filePath);

  switch(data.layout) {
    case 'default': {
      output = await renderAsDefault({
        article: {
          title: "",
          description: "",
          // git log lists newest first: the oldest commit is the one that published the post
          publishedAt: DateTime.fromISO(data.history.all[data.history.all.length - 1].date),
          body: content,
          authors: data.history.all.map(
            entry => ({ name: entry.author, address: new URL(entry.author, "https://github.com/")})
          ),
          tags: data.tags
        },
        navbar: {
          articles: [
            { name: "bufo", address: new URL("http://localhost") },
            { name: "bafo", address: new URL("http://localhost") }
          ]
        },
        page: {
          title: 'lol',
          description: 'lol',
          author: data.history.all[0].author,
          header: Package.description,
          language: data.language ?? "en",
          address: parsed.name.replace(" ", "-"),
          footer: license,
        },
      });
      break;
    }
    default: {
      throw new TypeError(`Error while process file ${filePath}: layout ${data.layout} isn't valid`);
    }
  }
  return Fs.writeFile(
    Path.resolve(import.meta.dirname, "..", `dist/${Path.parse(filePath).name}.html`),
    output
  )
}

/** @param {string} filePath */
async function gatherData(filePath) {
  const [
    gitAttributes,
    gitHistory,
  ] = await Promise.all([
    getGitAttributes(filePath),
    git.log({
      file: filePath,
      // Without it the history stops at the last rename, and moving a post would reset its publish date
      "--follow": null,
      format: {
        author: "%aN",
        message: "%s",
        date: "%aI"
      },
    })
  ]);
  return {
    layout: gitAttributes["blog-layout"] || "default",
    tags: Object.keys(gitAttributes).
      filter(tag => tag.startsWith("blog-tag-")).
      map(tag => tag.replace(/^blog-tag-/, "")
    ),
    language: gitAttributes["blog-lang"] || null,
    history: gitHistory,
  };
}

/**
 * Reads every git attribute set on a file, as git's own `check-attr` reports it.
 * Flags come back as "set" / "unset", `name=value` attributes as their value; unspecified attributes are absent.
 * @param {string} filePath absolute, or relative to the git instance's base dir
 */
async function getGitAttributes(filePath) {
  const output = await git.raw(["check-attr", "-z", "--all", "--", filePath]);
  // -z output is a flat NUL-separated list of (path, attribute, value) triples, plus a trailing NUL
  const fields = output.split("\0").slice(0, -1);
  /** @type {Record<string, string>} */
  const attributes = {};
  for (let i = 0; i < fields.length; i += 3) {
    attributes[fields[i + 1]] = fields[i + 2];
  }
  return attributes;
}

await main();