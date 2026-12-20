import Path from "node:path";
import getGitOutput from "./article/from-git.mjs";
import getDocumentOutput from "./article/from-document.mjs";

/** @param {string} filePath */
export default async function gatherData(filePath) {
  const parsed = Path.parse(filePath)
  const [ fromGit, fromFile ] = await Promise.all([
    getGitOutput(parsed),
    getDocumentOutput(parsed)
  ])
  return {
    ...fromGit,
    ...fromFile,
    resource: parsed
  }
}