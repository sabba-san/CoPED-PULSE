import { usePreferences } from '@/i18n/Preferences';

function Switch({ label, offText, onText, checked, onChange }) {
    return (
        <div className="flex items-center justify-between gap-3 px-3 py-2">
            <span className="text-xs font-bold text-gray-700">{label}</span>
            <button
                type="button"
                role="switch"
                aria-checked={checked}
                aria-label={label}
                onClick={() => onChange(!checked)}
                className="relative inline-flex h-7 w-[84px] shrink-0 items-center rounded-full border-2 border-[#E5E7EB] bg-[#F3F4F6] text-[10px] font-black uppercase transition-colors"
            >
                <span className={`absolute top-0.5 h-5 w-10 rounded-full bg-[#111827] transition-all ${checked ? 'left-[38px]' : 'left-0.5'}`} />
                <span className={`relative z-10 w-1/2 text-center ${checked ? 'text-gray-500' : 'text-white'}`}>{offText}</span>
                <span className={`relative z-10 w-1/2 text-center ${checked ? 'text-white' : 'text-gray-500'}`}>{onText}</span>
            </button>
        </div>
    );
}

/** On/off switches for language (EN / BM) and theme (Light / Dark). */
export default function PreferenceToggles({ className = '' }) {
    const { lang, setLang, theme, setTheme, t } = usePreferences();

    return (
        <div className={className}>
            <Switch label={t('pref.language')} offText="EN" onText="BM" checked={lang === 'ms'} onChange={(on) => setLang(on ? 'ms' : 'en')} />
            <Switch label={t('pref.theme')} offText={t('pref.light')} onText={t('pref.dark')} checked={theme === 'dark'} onChange={(on) => setTheme(on ? 'dark' : 'light')} />
        </div>
    );
}
