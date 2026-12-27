import Fs from "node:fs/promises";
import Path from "node:path";
import { renderAsDefault } from "./layouts/index.mjs";
import { DateTime } from "luxon";
import Package from "../package.json" with { type: "json" };
import gatherData from "./data-gathering/article.mjs";

const license = await Fs.readFile(Path.resolve(import.meta.dirname, "..", "LICENSE"), "utf-8");

async function main() {
  const inFolder = Path.resolve(import.meta.dirname, "..", "resource/article");
  const fileNames = await Fs.readdir(inFolder);
  // dist/ is gitignored, so a fresh checkout (CI) doesn't have it
  await Fs.mkdir(Path.resolve(import.meta.dirname, "..", "dist"), { recursive: true });

  const allArticles = await Promise.all(
    fileNames
      .filter((file) => file.endsWith(".md"))
      .map((fileName) => Path.resolve(inFolder, fileName))
      .map((filePath) => gatherData(filePath)),
  );
  await allArticles.map((_article, i) => renderFile(allArticles, i));
}

/** @param {Array<ReturnType<gatherData>>} allData @param {number} index */
async function renderFile(allData, index) {
  const articles = await Promise.all(allData);
  const data = articles[index];

  let output = "";

  switch (data.fromGit.layout) {
    case "default": {
      output = await renderAsDefault({
        article: {
          title: data.fromDocument.title.raw,
          description: data.fromDocument.description.raw,
          // git log lists newest first: the oldest commit is the one that published the post
          publishedAt:
            data.fromGit.history.all.length > 0
              ? DateTime.fromISO(data.fromGit.history.all[data.fromGit.history.all.length - 1].date)
              : DateTime.now(),
          body: data.fromDocument.content.raw,
          authors:
            data.fromGit.history.all.length > 0
              ? data.fromGit.history.all.map((entry) => ({
                  name: entry.author,
                  address: new URL(entry.author, "https://github.com/"),
                }))
              : [{ name: "Unpublished", address: new URL("http://localhost") }],
          tags: data.fromGit.tags.length > 0 ? data.fromGit.tags : ["uncategorized"],
        },
        navbar: {
          articles: articles.map((article) => ({
            title: article.fromDocument.title.text,
            address: new URL(article.fromDocument.title.text.replace(/\s/g, "-"), "http://localhost"),
          })),
        },
        page: {
          title: data.fromDocument.title.text,
          description: data.fromDocument.description.text,
          author: data.fromGit.history.all.length > 0 ? data.fromGit.history.all[0].author : "Unpublished",
          header: Package.description,
          language: data.fromGit.language ?? "en",
          address: data.fromDocument.title.text.replace(/\s/g, "-"),
          footer: license,
        },
      });
      break;
    }
    default: {
      throw new TypeError(`Error while process file ${data.file.basename}: layout ${data.fromGit.layout} isn't valid`);
    }
  }
  return Fs.writeFile(Path.resolve(import.meta.dirname, "..", `dist/${data.file.stem}.html`), output);
}

await main();
