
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

  const allArticles = await Promise.all(
    fileNames.filter(file => file.endsWith(".md")).
      map(fileName => Path.resolve(inFolder, fileName)).
      map(filePath => gatherData(filePath))
  );
  await allArticles.map((_article, i) => renderFile(allArticles, i));
} 

/** @param {Array<ReturnType<gatherData>>} allData @param {number} index */
async function renderFile(allData, index) {
  const articles = await Promise.all(allData);
  const data = articles[index];

  let output = "";

  switch(data.layout) {
    case 'default': {
      output = await renderAsDefault({
        article: {
          title: data.title,
          description: data.description,
          // git log lists newest first: the oldest commit is the one that published the post
          publishedAt: data.history.all.length > 0
            ? DateTime.fromISO(data.history.all[data.history.all.length - 1].date)
            : DateTime.now(),
          body: data.content,
          authors: data.history.all.length > 0
            ? data.history.all.map(
              entry => ({ name: entry.author, address: new URL(entry.author, "https://github.com/")})
            )
            : [{name: "Unpublished", address: new URL("http://localhost")}],
          tags: data.tags.length > 0 
            ? data.tags
            : ["uncategorized"]
        },
        navbar: {
          articles: articles.map(
            article => ({title: article.title, address: new URL(article.slug, "http://localhost")})
          )
        },
        page: {
          title: data.title,
          description: data.description,
          author: data.history.all.length > 0
            ? data.history.all[0].author
            : "Unpublished",
          header: Package.description,
          language: data.language ?? "en",
          address: data.slug,
          footer: license,
        },
      });
      break;
    }
    default: {
      throw new TypeError(`Error while process file ${data.resource.name}: layout ${data.layout} isn't valid`);
    }
  }
  return Fs.writeFile(
    Path.resolve(import.meta.dirname, "..", `dist/${data.resource.name}.html`),
    output
  )
}



await main();