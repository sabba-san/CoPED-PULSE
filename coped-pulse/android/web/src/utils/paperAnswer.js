// Same rules as the website: resources/js/Utils/paperAnswer.js
const tidy = (value) =>
  String(value ?? '')
    .toLowerCase()
    .replace(/[−–]/g, '-')
    .replace(/(\d),(?=\d{3}(?!\d))/g, '$1')
    .replace(/(\d\.\d*?)0+(?!\d)/g, '$1')
    .replace(/(\d)\.(?!\d)/g, '$1');

const escapeRegExp = (char) => char.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&');

/**
 * True when the learner's typed answer contains the expected one as a whole number or phrase.
 * Spaces and capitals are ignored. "18", "-8", "8.5" and "8/3" do not count as "8"; "8.0" does.
 */
export function containsAnswer(typed, expected) {
  const chars = [...tidy(expected).replace(/\s+/g, '')];
  if (chars.length === 0) {
    return false;
  }

  const isDigit = (char) => /\d/.test(char);
  const before = isDigit(chars[0]) ? '(?<!\\d)(?<!\\d\\.)(?<!\\d\\s*/\\s*)(?<!(?:^|[^\\w)\\s])\\s*-\\s*)' : '';
  const after = isDigit(chars.at(-1)) ? '(?!\\d)(?!\\.\\d)(?!\\s*/\\s*\\d)' : '';

  return new RegExp(before + chars.map(escapeRegExp).join('\\s*') + after).test(tidy(typed));
}

/** True when every part of a multi-part answer is there. */
export const containsAllAnswers = (typed, parts) => parts.every((part) => containsAnswer(typed, part));
