/**
 * Per-area dictionaries. Every other file in this folder exports `{ en: {...}, ms: {...} }`
 * and is merged here automatically.
 */
const modules = import.meta.glob(['./*.js', '!./index.js'], { eager: true });

const merge = (lang) => Object.assign({}, ...Object.values(modules).map((module) => module.default?.[lang] ?? {}));

export const pagesEn = merge('en');
export const pagesMs = merge('ms');
