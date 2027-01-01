import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { setContentLanguage } from '../data/courseStore';
import { TRANSLATIONS } from './translations';

const LANG_STORAGE_KEY = 'coped_pulse_lang_v2';
const VALID_LANGS = new Set(['en', 'ms']);

const LENGTH_WORDS = {
  en: { jam: 'hrs', bab: 'chapters', modul: 'modules' },
  ms: { hrs: 'jam', hr: 'jam' },
};

/** Course lengths are stored as text ("3.3 hrs", "13 Bab"), so swap the unit for the screen's language. */
export function localizeLength(text, lang) {
  return String(text ?? '').replace(/[a-z]+/gi, (word) => LENGTH_WORDS[lang]?.[word.toLowerCase()] ?? word);
}

function readSavedLang() {
  try {
    const saved = localStorage.getItem(LANG_STORAGE_KEY);
    if (VALID_LANGS.has(saved)) return saved;
  } catch {
    // ignore
  }
  return 'en';
}

// Before the first screen, so course text never starts in the other language.
setContentLanguage(readSavedLang());

const I18nContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key) => key,
  len: (text) => text,
});

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(readSavedLang);

  const setLang = useCallback((nextLang) => {
    const resolved = VALID_LANGS.has(nextLang) ? nextLang : 'en';
    setLangState(resolved);
    setContentLanguage(resolved);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, resolved);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (typeof document !== 'undefined') {
      document.documentElement.lang = lang;
    }
  }, [lang]);

  const t = useCallback(
    (key, vars = null) => {
      const dict = TRANSLATIONS[lang] || TRANSLATIONS.en;
      let text = dict[key] ?? TRANSLATIONS.en[key] ?? key;
      if (vars && typeof text === 'string') {
        Object.entries(vars).forEach(([varKey, val]) => {
          text = text.replaceAll(`{${varKey}}`, String(val ?? ''));
        });
      }
      return text;
    },
    [lang]
  );

  const len = useCallback((text) => localizeLength(text, lang), [lang]);

  const value = useMemo(() => ({ lang, setLang, t, len }), [lang, setLang, t, len]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
