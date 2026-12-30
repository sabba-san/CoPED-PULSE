import { router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { useT } from '@/i18n/Preferences';

const INPUT_CLASS =
    'block w-full px-3 py-2 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] focus:bg-white focus:border-[#10B981] focus:outline-none';

function DateForm({ course, date = null, onDone }) {
    const t = useT();
    const { data, setData, post, put, processing, errors, reset } = useForm({
        title: date?.title || '',
        description: date?.description || '',
        due_on: date?.due_on || '',
    });

    const submit = (e) => {
        e.preventDefault();
        const options = {
            preserveScroll: true,
            onSuccess: () => {
                reset();
                onDone?.();
            },
        };

        if (date) {
            put(route('staff.courses.dates.update', [course.id, date.id]), options);
        } else {
            post(route('staff.courses.dates.store', course.id), options);
        }
    };

    return (
        <form onSubmit={submit} className="grid grid-cols-1 sm:grid-cols-6 gap-3 p-4 rounded-md border-2 border-[#E5E7EB] bg-[#F9FAFB]">
            <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('studio.dates.titleLabel')}</label>
                <input
                    type="text"
                    value={data.title}
                    onChange={(e) => setData('title', e.target.value)}
                    placeholder={t('studio.dates.titlePh')}
                    maxLength={255}
                    required
                    className={INPUT_CLASS}
                />
                {errors.title && <p className="mt-1 text-xs font-semibold text-red-600">{errors.title}</p>}
            </div>
            <div className="sm:col-span-3">
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('studio.dates.dateLabel')}</label>
                <input
                    type="date"
                    value={data.due_on}
                    onChange={(e) => setData('due_on', e.target.value)}
                    required
                    className={INPUT_CLASS}
                />
                {errors.due_on && <p className="mt-1 text-xs font-semibold text-red-600">{errors.due_on}</p>}
            </div>
            <div className="sm:col-span-6">
                <label className="block text-xs font-bold text-[#111827] mb-1">{t('studio.dates.noteLabel')}</label>
                <textarea
                    rows={2}
                    value={data.description}
                    onChange={(e) => setData('description', e.target.value)}
                    placeholder={t('studio.dates.notePh')}
                    maxLength={1000}
                    className={`${INPUT_CLASS} resize-y`}
                />
            </div>
            <div className="sm:col-span-6 flex justify-end gap-2">
                {onDone && (
                    <button
                        type="button"
                        onClick={onDone}
                        className="px-4 py-2 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-md"
                    >
                        {t('common.cancel')}
                    </button>
                )}
                <button
                    type="submit"
                    disabled={processing}
                    className="px-4 py-2 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md disabled:opacity-50"
                >
                    {date ? t('common.save') : t('studio.dates.add')}
                </button>
            </div>
        </form>
    );
}

function LearnerPreview({ dates }) {
    const t = useT();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const longDay = (value) =>
        value.toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' });

    const Dot = ({ className }) => (
        <span className={`absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white ${className}`} />
    );
    const Label = ({ children }) => (
        <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">{children}</span>
    );

    return (
        <div className="rounded-md border-2 border-[#E5E7EB] bg-white p-5">
            <div className="flex items-center justify-between gap-2 mb-1">
                <h3 className="font-display font-extrabold text-lg text-[#111827]">{t('learn.dates.title')}</h3>
                <span className="text-[10px] font-black uppercase tracking-wider bg-[#F3F4F6] border border-[#E5E7EB] text-gray-700 px-2 py-0.5 rounded">
                    {t('studio.dates.previewBadge')}
                </span>
            </div>
            <p className="text-xs text-gray-500">{t('studio.dates.previewHelp')}</p>

            <div className="relative border-l-2 border-[#CBD5E1] ml-4 pl-6 space-y-6 my-6">
                <div className="relative">
                    <Dot className="bg-[#2563EB]" />
                    <Label>{t('learn.dates.enrolled')}</Label>
                    <p className="font-display font-bold text-sm text-[#0F172A]">{t('studio.dates.previewEnrolled')}</p>
                </div>
                <div className="relative">
                    <Dot className="bg-[#F59E0B]" />
                    <Label>{t('learn.dates.current')}</Label>
                    <p className="font-display font-bold text-sm text-[#0F172A]">{longDay(today)}</p>
                </div>
                {dates.map((item) => {
                    const dueDay = new Date(`${item.due_on}T00:00:00`);
                    const daysLeft = Math.round((dueDay - today) / 86400000);
                    const badge = daysLeft < 0
                        ? t('learn.dates.passed')
                        : daysLeft === 0
                        ? t('learn.dates.dueToday')
                        : t('learn.dates.dueIn', { count: daysLeft });

                    return (
                        <div key={item.id} className="relative">
                            <Dot className={daysLeft < 0 ? 'bg-gray-400' : 'bg-[#10B981]'} />
                            <div className="flex flex-wrap items-center gap-2">
                                <Label>{t('learn.dates.deadline')}</Label>
                                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded border bg-[#ECFDF5] text-[#065F46] border-[#A7F3D0]">{badge}</span>
                            </div>
                            <p className="font-display font-bold text-sm text-[#0F172A]">{item.title}</p>
                            <p className="text-xs font-semibold text-[#475569]">{longDay(dueDay)}</p>
                            {item.description && <p className="text-xs text-[#64748B]">{item.description}</p>}
                        </div>
                    );
                })}
                <div className="relative">
                    <Dot className="bg-[#3B82F6]" />
                    <Label>{t('learn.dates.gate')}</Label>
                    <p className="font-display font-bold text-sm text-[#0F172A]">{t('learn.dates.gateTitle')}</p>
                </div>
                <div className="relative">
                    <Dot className="bg-gray-300" />
                    <Label>{t('learn.dates.certUnlocked')}</Label>
                    <p className="font-display font-bold text-sm text-[#0F172A]">{t('learn.dates.verified')}</p>
                </div>
            </div>
        </div>
    );
}

export default function CourseDatesPanel({ course, dates = [] }) {
    const t = useT();
    const [ask, confirmDialog] = useConfirmDialog();
    const [editingId, setEditingId] = useState(null);

    const formatDay = (value) =>
        new Date(`${value}T00:00:00`).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });

    const remove = (date) =>
        ask({
            title: t('studio.dates.deleteQ'),
            message: t('studio.dates.deleteMsg', { title: date.title }),
            confirmLabel: t('studio.dates.delete'),
            onConfirm: () =>
                router.delete(route('staff.courses.dates.destroy', [course.id, date.id]), { preserveScroll: true }),
        });

    return (
        <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8 space-y-6">
            <div className="pb-4 border-b-2 border-[#E5E7EB]">
                <h2 className="text-2xl font-extrabold text-[#111827] font-display">{t('studio.dates.title')}</h2>
                <p className="text-xs text-gray-500 mt-0.5">{t('studio.dates.sub')}</p>
            </div>

            <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
            <div className="space-y-6">
            <DateForm course={course} />

            <div className="space-y-3">
                {dates.length === 0 ? (
                    <div className="text-center py-8 bg-[#F9FAFB] rounded-md border-2 border-[#E5E7EB] border-dashed">
                        <p className="text-gray-500 font-medium text-xs">{t('studio.dates.empty')}</p>
                    </div>
                ) : (
                    dates.map((date) =>
                        editingId === date.id ? (
                            <DateForm key={date.id} course={course} date={date} onDone={() => setEditingId(null)} />
                        ) : (
                            <div key={date.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-md border-2 border-[#E5E7EB]">
                                <div className="min-w-0">
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#10B981]">{formatDay(date.due_on)}</p>
                                    <p className="text-sm font-extrabold text-[#111827]">{date.title}</p>
                                    {date.description && <p className="text-xs text-gray-500 mt-0.5">{date.description}</p>}
                                </div>
                                <div className="flex gap-2 shrink-0">
                                    <button
                                        type="button"
                                        onClick={() => setEditingId(date.id)}
                                        className="px-3 py-1.5 text-xs font-bold text-[#111827] bg-white border border-[#D1D5DB] hover:bg-[#F3F4F6] rounded-md"
                                    >
                                        {t('studio.dates.edit')}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => remove(date)}
                                        className="px-3 py-1.5 text-xs font-bold text-red-600 bg-white border border-red-300 hover:bg-red-50 rounded-md"
                                    >
                                        {t('studio.dates.delete')}
                                    </button>
                                </div>
                            </div>
                        )
                    )
                )}
            </div>
            </div>
            <LearnerPreview dates={dates} />
            </div>
            {confirmDialog}
        </div>
    );
}
