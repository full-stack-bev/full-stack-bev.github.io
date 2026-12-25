import Validator from "./article/validator.mjs";

/** @param {string} filePath */
export default async function gatherData(filePath) {
  const validator = new Validator(filePath);
  return validator.extractData();
}
