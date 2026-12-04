import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TRANSLATIONS } from './translations';

const LANG_STORAGE_KEY = 'coped_pulse_lang_v2';
const VALID_LANGS = new Set(['en', 'ms']);

const I18nContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key) => key,
});

export function I18nProvider({ children }) {
  const [lang, setLangState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      if (saved && VALID_LANGS.has(saved)) return saved;
    } catch {
      // ignore
    }
    return 'en';
  });

  const setLang = useCallback((nextLang) => {
    const resolved = VALID_LANGS.has(nextLang) ? nextLang : 'en';
    setLangState(resolved);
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

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  return useContext(I18nContext);
}
