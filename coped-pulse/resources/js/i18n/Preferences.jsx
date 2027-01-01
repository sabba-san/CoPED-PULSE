import { usePage } from '@inertiajs/react';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import en from './en';
import ms from './ms';
import { pagesEn, pagesMs } from './pages';
import { filledMalay } from './pages/course';

const EN = { ...en, ...pagesEn };
const MS = { ...ms, ...pagesMs };
// Pages may pass the English text instead of a key, so every text that has a key is also found by its English.
const MS_BY_TEXT = Object.fromEntries(Object.entries(EN).map(([key, text]) => [text, MS[key]]));
const DICTIONARIES = { en: EN, ms: { ...MS_BY_TEXT, ...MS } };

/** Server messages arrive with their numbers already filled in. */
const fromFilledText = (text) => {
    const filled = filledMalay.find(([pattern]) => pattern.test(text));
    return filled ? text.replace(...filled) : undefined;
};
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

const makeT = (lang) => {
    const t = (key, vars = {}) => {
        const text = DICTIONARIES[lang][key] ?? (lang === 'ms' ? fromFilledText(key) : undefined) ?? EN[key] ?? key;
        return text.replace(/:(\w+)/g, (match, name) => (vars[name] !== undefined ? vars[name] : match));
    };
    // t.isMalay lets a page pick a date format.
    return Object.assign(t, { isMalay: lang === 'ms' });
};
const TRANSLATORS = { en: makeT('en'), ms: makeT('ms') };

/** Matematik Tahun 2 course pages start in Malay, until the learner picks a language. */
const startsInMalay = ({ component, props }) => {
    const title = props.course?.title ?? '';
    return (
        component.startsWith('design_v1/Learner/Course/') &&
        /matematik/i.test(title) &&
        /tahun\s*2\b/i.test(`${title} ${props.course.academic_year ?? ''}`)
    );
};

const PreferencesContext = createContext({ chosenLang: null, theme: 'light', setLang: () => {}, setTheme: () => {} });

/** Holds the learner/instructor's language (EN/BM) and theme (light/dark), remembered in the browser. */
export function PreferencesProvider({ children }) {
    const [chosenLang, setLangState] = useState(() => readStored(LANG_KEY, ['en', 'ms'], null));
    const [theme, setThemeState] = useState(() => readStored(THEME_KEY, ['light', 'dark'], 'light'));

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

    const value = useMemo(() => ({ chosenLang, theme, setLang, setTheme }), [chosenLang, theme, setLang, setTheme]);

    return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export const usePreferences = () => {
    const { chosenLang, ...preferences } = useContext(PreferencesContext);
    const page = usePage();
    const lang = chosenLang ?? (startsInMalay(page) ? 'ms' : 'en');

    useEffect(() => {
        document.documentElement.lang = lang;
    }, [lang]);

    return { ...preferences, lang, t: TRANSLATORS[lang] };
};

/** Translate a dictionary key; `:name` placeholders are filled from the second argument. */
export const useT = () => usePreferences().t;
