/**
 * The syntax highlighting palette: TextMate scope selectors mapped to the classes their tokens get.
 * Selectors follow TextMate rules ("string" matches "string.quoted.double.php" and anything nested in it;
 * the most specific selector wins), and the naming convention is shared across grammars, so one table covers every language.
 * A token whose scopes match nothing gets no class and inherits the text colour.
 * Modelled on VS Code's Light+ / Dark+ themes, each colour moved to the stock Tailwind shade of the same hue and lightness.
 * @type {Record<string, string[]>}
 */
export default {
  "comment": ["text-green-700", "dark:text-lime-600"],

  "keyword, storage, constant.language, variable.language, constant.character, constant.other.option": ["text-blue-800", "dark:text-sky-400"],
  "keyword.operator.new, keyword.operator.expression, keyword.operator.instanceof, keyword.operator.wordlike": ["text-blue-800", "dark:text-sky-400"],
  "keyword.control": ["text-fuchsia-800", "dark:text-fuchsia-300"],
  "keyword.operator": [],
  "punctuation.section.embedded.begin.php, punctuation.section.embedded.end.php": ["text-red-900", "dark:text-sky-400"],

  "string": ["text-orange-900", "dark:text-orange-300"],
  "string.regexp": ["text-pink-900", "dark:text-red-500"],
  "constant.character.escape": ["text-red-600", "dark:text-yellow-200"],
  "constant.numeric": ["text-teal-700", "dark:text-emerald-200"],

  "variable, support.variable, entity.name.variable": ["text-blue-950", "dark:text-sky-200"],
  "variable.other.constant, variable.other.enummember": ["text-sky-700", "dark:text-sky-300"],
  "support.type.property-name": ["text-blue-800", "dark:text-sky-300"],

  "entity.name.function, support.function": ["text-yellow-800", "dark:text-yellow-100"],
  "entity.name.type, entity.name.class, entity.name.namespace, entity.other.inherited-class, entity.other.attribute, support.class, support.type": ["text-cyan-700", "dark:text-teal-400"],

  "invalid": ["text-red-600", "dark:text-red-500"],
}
