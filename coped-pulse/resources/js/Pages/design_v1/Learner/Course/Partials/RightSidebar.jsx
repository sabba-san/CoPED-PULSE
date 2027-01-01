import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { useT, usePreferences } from '@/i18n/Preferences';
import { fileNameFromUrl, isVideoUrl, safeUrl } from '@/Utils/mediaUtils';

const extOf = (url) => (String(url).split('?')[0].split('.').pop() || '').toLowerCase();

/**
 * Right sidebar for the learning view: Notes (per-module, manual save,
 * no reload) and Files (every instructor attachment in this course).
 * Keyed by module id from the parent so the editor resets per module.
 */
export default function RightSidebar({
    course,
    module,
    modules = [],
    initialNote = '',
    savedAt = null,
    tab: controlledTab,
    onTabChange,
    onSelectResource,
}) {
    const t = useT();
    const { lang } = usePreferences();
    const [innerTab, setInnerTab] = useState('notes');
    const tab = controlledTab ?? innerTab;
    const setTab = onTabChange ?? setInnerTab;
    const { data, setData, post, processing, errors, wasSuccessful } = useForm({
        content: initialNote,
    });

    const save = (e) => {
        e.preventDefault();
        post(route('learner.course.module.note.store', [course.id, module.id]), {
            preserveScroll: true,
            preserveState: true,
        });
    };

    const [ask, confirmDialog] = useConfirmDialog();

    const clear = () => {
        if (!data.content && !initialNote) return;
        ask({
            title: t('lp.rs.deleteNoteTitle'),
            message: t('lp.rs.deleteNoteMsg'),
            confirmLabel: t('lp.rs.deleteNote'),
            onConfirm: () =>
                router.delete(route('learner.course.module.note.destroy', [course.id, module.id]), {
                    preserveScroll: true,
                    preserveState: true,
                    onSuccess: () => setData('content', ''),
                }),
        });
    };

    const files = [
        ...modules.map((m, i) => m.media_url && {
            key: `m-${m.id}`,
            url: m.media_url,
            name: fileNameFromUrl(m.media_url),
            sub: `${t('lp.rs.topicN', { n: i + 1 })} • ${m.title}`,
            current: m.id === module.id,
        }).filter(Boolean),
        ...modules.flatMap((m) => (m.lessons || [])
            .filter((l) => l.content_url)
            .map((l) => ({
                key: `l-${l.id}`,
                url: l.content_url,
                name: fileNameFromUrl(l.content_url),
                sub: `${m.title} • ${l.title}`,
                current: m.id === module.id,
            }))),
    ];

    return (
        <aside id="study-sidebar" className="bg-white rounded-md border-2 border-[#E5E7EB] overflow-hidden h-fit xl:sticky xl:top-20" aria-label={t('lp.rs.sidebar')}>
            {confirmDialog}
            <div className="grid grid-cols-2 p-1.5 gap-1 bg-[#F9FAFB] border-b-2 border-[#E5E7EB]" role="tablist">
                {['notes', 'files'].map((tabName) => (
                    <button
                        key={tabName}
                        role="tab"
                        aria-selected={tab === tabName}
                        onClick={() => setTab(tabName)}
                        className={`py-2 rounded-md text-sm font-bold capitalize transition-colors ${
                            tab === tabName ? 'bg-[#111827] text-white' : 'text-gray-600 hover:text-[#111827] hover:bg-[#F3F4F6]'
                        }`}
                    >
                        {t(tabName === 'notes' ? 'lp.rs.tabNotes' : 'lp.rs.tabFiles')}
                        {tabName === 'files' && files.length > 0 && (
                            <span className="ml-1.5 inline-flex items-center justify-center min-w-5 h-5 px-1.5 rounded-md bg-[#10B981] text-white text-[11px] font-bold">
                                {files.length}
                            </span>
                        )}
                    </button>
                ))}
            </div>

            {tab === 'notes' ? (
                <form onSubmit={save} className="p-4 space-y-3">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        {t('lp.rs.notes')} · {module.title}
                    </p>
                    <textarea
                        id="module-note-textarea"
                        rows={8}
                        value={data.content}
                        onChange={(e) => setData('content', e.target.value)}
                        placeholder={t('lp.rs.placeholder')}
                        className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#3B82F6] focus:outline-none transition-colors"
                    />
                    {errors.content && <p className="text-red-600 text-xs font-medium">{errors.content}</p>}
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] text-gray-500 font-medium" aria-live="polite">
                            {wasSuccessful ? `✓ ${t('lp.rs.saved')}` : savedAt ? t('lp.rs.savedAt', { date: new Date(savedAt).toLocaleString(lang === 'ms' ? 'ms-MY' : 'en-US') }) : t('lp.rs.notSaved')}
                        </span>
                        <span className="flex gap-2">
                            {(data.content || initialNote) && (
                                <button
                                    type="button"
                                    onClick={clear}
                                    className="px-3 py-2 text-xs font-bold text-red-600 hover:bg-red-50 rounded-md transition-colors"
                                >
                                    {t('lp.rs.delete')}
                                </button>
                            )}
                            <button
                                type="submit"
                                disabled={processing}
                                className="px-4 py-2 text-xs font-bold text-white bg-[#3B82F6] hover:bg-blue-600 rounded-md transition-colors disabled:opacity-50"
                            >
                                {processing ? t('assignment.saving') : t('lp.rs.saveNote')}
                            </button>
                        </span>
                    </div>
                </form>
            ) : (
                <div className="p-4 space-y-2">
                    <p className="text-xs font-bold text-gray-500 uppercase tracking-wider px-1">
                        {t('lp.rs.resources')}
                    </p>
                    {files.length > 0 ? (
                        files.map((f) => {
                            const isVid = isVideoUrl(f.url);
                            const validUrl = safeUrl(f.url);
                            const ext = extOf(f.url);

                            if (isVid) {
                                return (
                                    <button
                                        key={f.key}
                                        type="button"
                                        onClick={() => {
                                            if (onSelectResource && validUrl) {
                                                onSelectResource(validUrl, f.name);
                                            } else if (validUrl) {
                                                window.open(validUrl, '_blank', 'noreferrer');
                                            }
                                        }}
                                        className={`w-full text-left flex items-center gap-3 p-3 rounded-md border-2 transition-all active:scale-[0.98] ${
                                            f.current
                                                ? 'border-[#3B82F6] bg-blue-50/50'
                                                : 'border-[#E5E7EB] hover:border-gray-400 bg-white'
                                        }`}
                                    >
                                        <span className="shrink-0 w-9 h-9 rounded-md bg-[#EF4444] text-white text-[10px] font-black flex items-center justify-center uppercase">
                                            ▶ {t('lp.rs.play')}
                                        </span>
                                        <span className="flex-1 min-w-0">
                                            <span className="block text-xs font-bold text-[#111827] truncate">
                                                {f.name}
                                            </span>
                                            <span className="block text-[11px] text-gray-500 truncate">
                                                {f.sub} · {t('lp.rs.playInSite')}
                                            </span>
                                        </span>
                                        <span className="text-[10px] font-black uppercase text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200 shrink-0">
                                            {t('lp.rs.stage')}
                                        </span>
                                    </button>
                                );
                            }

                            return (
                                <a
                                    key={f.key}
                                    href={validUrl || '#'}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={`flex items-center gap-3 p-3 rounded-md border-2 transition-colors ${
                                        f.current
                                            ? 'border-[#3B82F6] bg-blue-50/50'
                                            : 'border-[#E5E7EB] hover:border-gray-400 bg-white'
                                    }`}
                                >
                                    <span className="shrink-0 w-9 h-9 rounded-md bg-[#111827] text-white text-[10px] font-black flex items-center justify-center uppercase">
                                        {ext.slice(0, 4) || t('lp.rs.file')}
                                    </span>
                                    <span className="flex-1 min-w-0">
                                        <span className="block text-xs font-bold text-[#111827] truncate">
                                            {f.name}
                                        </span>
                                        <span className="block text-[11px] text-gray-500 truncate">
                                            {f.sub}
                                        </span>
                                    </span>
                                    <svg className="w-4 h-4 shrink-0 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                                </a>
                            );
                        })
                    ) : (
                        <p className="text-sm text-gray-400 px-1 py-4 text-center">{t('lp.rs.noFiles')}</p>
                    )}
                </div>
            )}
        </aside>
    );
}
