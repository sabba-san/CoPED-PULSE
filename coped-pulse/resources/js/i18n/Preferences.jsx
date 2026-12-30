import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import ms from './ms';
import { pagesEn, pagesMs } from './pages';

const EN = { ...en, ...pagesEn };
const DICTIONARIES = { en: EN, ms: { ...ms, ...pagesMs } };
const LANG_KEY = 'coped.lang';
const THEME_KEY = 'coped.theme';

const readStored = (key, allowed, fallback) => {
    try {
        const value = window.localStorage.getItem(key);
        return allowed.includes(value) ? value : fallback;
    } catch {
        return fallback;
    }
};

const PreferencesContext = createContext({ lang: 'en', theme: 'light', setLang: () => {}, setTheme: () => {}, t: (key) => key });

/** Holds the learner/instructor's language (EN/BM) and theme (light/dark), remembered in the browser. */
export function PreferencesProvider({ children }) {
    const [lang, setLangState] = useState(() => readStored(LANG_KEY, ['en', 'ms'], 'en'));
    const [theme, setThemeState] = useState(() => readStored(THEME_KEY, ['light', 'dark'], 'light'));

    useEffect(() => {
        document.documentElement.lang = lang === 'ms' ? 'ms' : 'en';
    }, [lang]);

    useEffect(() => {
        document.documentElement.classList.toggle('dark', theme === 'dark');
        const meta = document.querySelector('meta[name="theme-color"]');
        if (meta) meta.setAttribute('content', theme === 'dark' ? '#0F1729' : '#111827');
    }, [theme]);

    const setLang = useCallback((next) => {
        setLangState(next);
        try { window.localStorage.setItem(LANG_KEY, next); } catch { /* storage unavailable */ }
    }, []);

    const setTheme = useCallback((next) => {
        setThemeState(next);
        try { window.localStorage.setItem(THEME_KEY, next); } catch { /* storage unavailable */ }
    }, []);

    const t = useCallback((key, vars = {}) => {
        const text = DICTIONARIES[lang]?.[key] ?? EN[key] ?? key;
        return text.replace(/:(\w+)/g, (match, name) => (vars[name] !== undefined ? vars[name] : match));
    }, [lang]);

    const value = useMemo(() => ({ lang, theme, setLang, setTheme, t }), [lang, theme, setLang, setTheme, t]);

    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export const usePreferences = () => useContext(PreferencesContext);

/** Translate a dictionary key; `:name` placeholders are filled from the second argument. */
export const useT = () => useContext(PreferencesContext).t;
