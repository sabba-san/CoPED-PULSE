import { useState } from 'react';
import { router } from '@inertiajs/react';
import { useT } from '@/i18n/Preferences';

const OPTION_KEYS = ['a', 'b', 'c', 'd'];

export const formatCheckpointTime = (seconds) => {
    const total = Math.max(0, Math.round(Number(seconds) || 0));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
};

/** Accepts "1:30", "90" or "1m30s"-less plain seconds; returns whole seconds or null when invalid. */
const parseCheckpointTime = (text) => {
    const value = String(text ?? '').trim();
    if (/^\d+$/.test(value)) return Number(value);
    const match = value.match(/^(\d+):([0-5]?\d)$/);
    return match ? Number(match[1]) * 60 + Number(match[2]) : null;
};

const toDraft = (checkpoint) => ({
    time: formatCheckpointTime(checkpoint.time),
    question: checkpoint.question || '',
    option_a: checkpoint.option_a || '',
    option_b: checkpoint.option_b || '',
    option_c: checkpoint.option_c || '',
    option_d: checkpoint.option_d || '',
    correct_option: checkpoint.correct_option || 'a',
});

const blankDraft = () => toDraft({ time: 0 });

/**
 * Optional in-video quiz checkpoints for one video: the video pauses at the chosen time and
 * the learner must answer before it continues.
 */
export default function VideoCheckpointEditor({ checkpoints = [], saveUrl, onSave = null }) {
    const t = useT();
    const saved = checkpoints || [];
    const [open, setOpen] = useState(false);
    const [drafts, setDrafts] = useState(null);
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    // Hiding keeps unsaved edits; saving or cancelling discards them.
    const closeEditor = () => {
        setDrafts(null);
        setOpen(false);
    };

    const startEditing = () => {
        if (drafts === null) {
            setDrafts(saved.length > 0 ? saved.map(toDraft) : [blankDraft()]);
        }
        setErrors({});
        setOpen(true);
    };

    const updateDraft = (index, key, value) => {
        setDrafts((current) => current.map((draft, i) => (i === index ? { ...draft, [key]: value } : draft)));
    };

    const save = () => {
        const nextErrors = {};
        const payload = drafts.map((draft, index) => {
            const time = parseCheckpointTime(draft.time);
            if (time === null) nextErrors[`${index}.time`] = t('cp.errTime');
            if (!draft.question.trim()) nextErrors[`${index}.question`] = t('cp.errQuestion');
            if (!draft.option_a.trim() || !draft.option_b.trim()) nextErrors[`${index}.options`] = t('cp.errOptions');
            if (!draft[`option_${draft.correct_option}`].trim()) nextErrors[`${index}.correct`] = t('cp.errCorrect');
            return { ...draft, time: time ?? 0 };
        });

        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        // Without a save URL the parent keeps the questions and sends them with its own form.
        if (onSave) {
            onSave(payload);
            closeEditor();
            return;
        }

        setSaving(true);
        router.put(saveUrl, { checkpoints: payload }, {
            preserveScroll: true,
            onSuccess: closeEditor,
            onError: (serverErrors) => setErrors({ server: Object.values(serverErrors)[0] }),
            onFinish: () => setSaving(false),
        });
    };

    const clearAll = () => {
        if (onSave) {
            onSave([]);
            closeEditor();
            return;
        }

        setSaving(true);
        router.put(saveUrl, { checkpoints: [] }, {
            preserveScroll: true,
            onSuccess: closeEditor,
            onFinish: () => setSaving(false),
        });
    };

    if (!open) {
        return (
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
                <button
                    type="button"
                    onClick={startEditing}
                    className="px-2.5 py-1 font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded transition-colors text-[#111827]"
                >
                    {drafts !== null ? t('cp.showUnsaved') : saved.length > 0 ? t('cp.edit') : t('cp.add')}
                </button>
                {saved.length > 0 ? (
                    <span className="font-semibold text-gray-600">
                        {t(saved.length === 1 ? 'cp.questionsAtOne' : 'cp.questionsAtMany', { count: saved.length, times: saved.map((c) => formatCheckpointTime(c.time)).join(', ') })}
                    </span>
                ) : (
                    <span className="text-gray-500">{t('cp.hint')}</span>
                )}
            </div>
        );
    }

    return (
        <div className="mt-3 bg-white border-2 border-[#E5E7EB] rounded-md p-4 space-y-4">
            <div className="flex items-start justify-between gap-3">
                <div>
                    <p className="text-sm font-extrabold text-[#111827]">{t('cp.title')}</p>
                    <p className="text-xs text-gray-500 mt-0.5">
                        {t('cp.intro')}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen(false)}
                    className="px-2.5 py-1 text-xs font-semibold bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded shrink-0 text-[#111827]"
                >
                    {t('cp.hide')}
                </button>
            </div>

            {drafts.map((draft, index) => (
                <div key={index} className="border border-[#E5E7EB] rounded-md p-3 space-y-3 bg-[#F9FAFB]">
                    <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-extrabold text-[#111827] uppercase tracking-wide">{t('cp.question', { n: index + 1 })}</p>
                        <button
                            type="button"
                            onClick={() => setDrafts((current) => current.filter((_, i) => i !== index))}
                            className="text-xs font-semibold text-[#DC2626] hover:underline"
                        >
                            {t('assignment.remove')}
                        </button>
                    </div>

                    <div className="flex items-center gap-2">
                        <label className="text-xs font-bold text-gray-700 shrink-0" htmlFor={`cp-time-${saveUrl}-${index}`}>
                            {t('cp.askAt')}
                        </label>
                        <input
                            id={`cp-time-${saveUrl}-${index}`}
                            type="text"
                            inputMode="numeric"
                            value={draft.time}
                            onChange={(e) => updateDraft(index, 'time', e.target.value)}
                            placeholder="0:30"
                            className="w-24 px-2.5 py-1.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm font-bold focus:border-[#10B981] focus:outline-none"
                        />
                        {errors[`${index}.time`] && <span className="text-xs font-medium text-red-600">{errors[`${index}.time`]}</span>}
                    </div>

                    <div>
                        <input
                            type="text"
                            value={draft.question}
                            onChange={(e) => updateDraft(index, 'question', e.target.value)}
                            placeholder={t('cp.questionPh')}
                            className="block w-full px-3 py-2 bg-white border-2 border-[#E5E7EB] rounded-md text-sm font-semibold focus:border-[#10B981] focus:outline-none"
                        />
                        {errors[`${index}.question`] && <p className="text-xs font-medium text-red-600 mt-1">{errors[`${index}.question`]}</p>}
                    </div>

                    <div className="space-y-2">
                        {OPTION_KEYS.map((key) => (
                            <div key={key} className="flex items-center gap-2">
                                <input
                                    type="radio"
                                    name={`cp-correct-${saveUrl}-${index}`}
                                    checked={draft.correct_option === key}
                                    onChange={() => updateDraft(index, 'correct_option', key)}
                                    className="accent-[#10B981] shrink-0"
                                    aria-label={t('cp.optionCorrect', { key: key.toUpperCase() })}
                                />
                                <span className="w-5 text-xs font-black uppercase text-[#111827]">{key}</span>
                                <input
                                    type="text"
                                    value={draft[`option_${key}`]}
                                    onChange={(e) => updateDraft(index, `option_${key}`, e.target.value)}
                                    placeholder={key === 'c' || key === 'd' ? t('cp.optionOptPh', { key: key.toUpperCase() }) : t('cp.optionPh', { key: key.toUpperCase() })}
                                    className="flex-1 px-3 py-1.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm focus:border-[#10B981] focus:outline-none"
                                />
                            </div>
                        ))}
                        <p className="text-[11px] text-gray-500">{t('cp.selectHint')}</p>
                        {errors[`${index}.options`] && <p className="text-xs font-medium text-red-600">{errors[`${index}.options`]}</p>}
                        {errors[`${index}.correct`] && <p className="text-xs font-medium text-red-600">{errors[`${index}.correct`]}</p>}
                    </div>
                </div>
            ))}

            {drafts.length < 20 && (
                <button
                    type="button"
                    onClick={() => setDrafts((current) => [...current, blankDraft()])}
                    className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-md"
                >
                    {t('cp.addAnother')}
                </button>
            )}

            {errors.server && <p className="text-xs font-medium text-red-600">{errors.server}</p>}

            <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                    type="button"
                    onClick={save}
                    disabled={saving}
                    className="px-3 py-1.5 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                >
                    {saving ? t('assignment.saving') : drafts.length === 0 ? t('cp.saveNone') : t('cp.save')}
                </button>
                <button
                    type="button"
                    onClick={closeEditor}
                    className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded-md"
                >
                    {t('common.cancel')}
                </button>
                {saved.length > 0 && (
                    <button
                        type="button"
                        onClick={clearAll}
                        disabled={saving}
                        className="ml-auto px-3 py-1.5 text-xs font-bold text-[#DC2626] hover:bg-[#FEF2F2] rounded-md"
                    >
                        {t('cp.removeAll')}
                    </button>
                )}
            </div>
        </div>
    );
}
