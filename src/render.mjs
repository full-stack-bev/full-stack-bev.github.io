import path from "node:path";
import fs from "node:fs/promises";
import { simpleGit } from 'simple-git';
import { renderAsDefault } from "./layouts/index.mjs";
import { DateTime } from "luxon";


const git = simpleGit({ strict: true });

/** @param {string} filePath */
async function renderFile(filePath) {
  const [
    data, content
  ] = await Promise.all([
    gatherData(filePath),
    fs.readFile(filePath, "utf-8")
  ])
  switch(data.layout) {
    case '': {
      return renderAsDefault({
        article: {
          title: "lol",
          description: "lol",
          publishedAt: DateTime.fromISO(data.history.all[0].date),
          body: content,
          authors: [],
          tags: []
        },
        navbar: {
          articles: []
        },
        page: {
          title: 'lol',
          description: 'lol',
          author: data.history.all[0].author,
        },
      })
      break;
    }
    default: {
      throw new TypeError(`Error while process file ${filePath}: layout ${data.layout} isn't valid`)
    }
  }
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
      format: {
        author: "%aN",
        message: "%s",
        date: "%aI"
      },
    })
  ])
  return {
    layout: gitAttributes["blog-layout"] || "default",
    tags: Object.keys(gitAttributes).
      filter(tag => tag.startsWith("blog-tag-")).
      map(tag => tag.replace(/^blog-tag-/, "")
    ),
    language: gitAttributes["blog-lang"] || "en-EN",
    history: gitHistory,
  }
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