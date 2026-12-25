import Validator from "./article/validator.mjs";

/** @param {string} filePath */
export default async function gatherData(filePath) {
  return new Validator(filePath).extractData();
}
