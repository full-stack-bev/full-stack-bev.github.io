
import Fs from "node:fs/promises";
import Path from "node:path";
import { renderAsDefault } from "./layouts/index.mjs";
import { DateTime } from "luxon";
import Package from "../package.json" with { type: "json" };
import gatherData from "./data-gathering/index.mjs";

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
  let data = await gatherData(filePath)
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



await main();