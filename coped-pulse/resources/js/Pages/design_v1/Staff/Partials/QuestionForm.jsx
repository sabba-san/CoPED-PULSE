import { useForm } from '@inertiajs/react';
import { useT } from '@/i18n/Preferences';

export default function QuestionForm({ course, moduleId = null, quizId = null, allowAddAnother = false, onDone = null, onSaved = null, title = null }) {
    const t = useT();
    const { data, setData, post, processing, errors, reset } = useForm({
        module_id: moduleId,
        module_quiz_id: quizId,
        question: '',
        option_a: '',
        option_b: '',
        option_c: '',
        option_d: '',
        correct_option: 'b',
    });

    const submit = (e, closeAfter = true) => {
        e?.preventDefault();
        // Ensure scoped module_id is sent: null = final exam, id = mini-quiz
        setData('module_id', moduleId);
        post(route('staff.courses.assessments.store', course.id), {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => {
                reset();
                setData('module_id', moduleId);
                setData('module_quiz_id', quizId);
                onSaved?.(t('qf.miniSaved'));
                if (closeAfter && onDone) onDone();
            },
        });
    };

    return (
        <form onSubmit={(e) => submit(e, true)} className="pt-6 border-t-2 border-[#E5E7EB] space-y-4">
            <h3 className="font-display font-bold text-base text-[#111827]">{title ?? t('qf.addQuestion')}</h3>
            <div>
                <label htmlFor="question-text" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1.5">
                    {t('qf.questionText')}
                </label>
                <textarea
                    id="question-text"
                    rows={2}
                    value={data.question}
                    onChange={(e) => setData('question', e.target.value)}
                    required
                    placeholder={t('qf.enterText')}
                    className="block w-full p-3 bg-white border-2 border-[#E5E7EB] rounded-md text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:border-[#111827] resize-none"
                />
                {errors.question && <p className="mt-1 text-red-600 text-xs font-bold">{errors.question}</p>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {['a', 'b', 'c', 'd'].map((key) => (
                    <div key={key}>
                        <label htmlFor={`option-${key}`} className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1.5">
                            {t('qf.option', { letter: key.toUpperCase() })}
                            {data.correct_option === key && <span className="ml-1 text-[#10B981] font-black">{t('qf.checkCorrect')}</span>}
                        </label>
                        <input
                            id={`option-${key}`}
                            type="text"
                            value={data[`option_${key}`]}
                            onChange={(e) => setData(`option_${key}`, e.target.value)}
                            required={key === 'a' || key === 'b'}
                            placeholder={key === 'c' || key === 'd' ? `${t('qf.option', { letter: key.toUpperCase() })} (${t('qf.optional')})` : t('qf.option', { letter: key.toUpperCase() })}
                            className="block w-full p-2.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm text-[#111827] placeholder:text-gray-400 focus:outline-none focus:border-[#111827]"
                        />
                        {errors[`option_${key}`] && <p className="mt-1 text-red-600 text-xs font-bold">{errors[`option_${key}`]}</p>}
                    </div>
                ))}
            </div>

            <div>
                <label htmlFor="correct-option-select" className="block text-xs font-bold text-[#111827] uppercase tracking-wider mb-1.5">
                    {t('qf.correctOption')}
                </label>
                <select
                    id="correct-option-select"
                    value={data.correct_option}
                    onChange={(e) => setData('correct_option', e.target.value)}
                    className="block w-full p-2.5 bg-white border-2 border-[#E5E7EB] rounded-md text-sm text-[#111827] font-bold focus:outline-none focus:border-[#111827] cursor-pointer"
                >
                    <option value="a">{t('qf.option', { letter: 'A' })}</option>
                    <option value="b">{t('qf.option', { letter: 'B' })}</option>
                    {data.option_c && <option value="c">{t('qf.option', { letter: 'C' })}</option>}
                    {data.option_d && <option value="d">{t('qf.option', { letter: 'D' })}</option>}
                </select>
                {errors.correct_option && <p className="mt-1 text-red-600 text-xs font-bold">{errors.correct_option}</p>}
            </div>

            <div className="flex items-center justify-between gap-2 pt-2">
                {onDone ? (
                    <button
                        type="button"
                        disabled={processing}
                        onClick={onDone}
                        className="px-4 py-2.5 text-xs font-bold text-[#111827] bg-white hover:bg-[#F3F4F6] border-2 border-[#E5E7EB] rounded-md transition-colors disabled:opacity-50"
                    >
                        {t('common.cancel')}
                    </button>
                ) : (
                    <span />
                )}
                <div className="flex justify-end gap-2">
                {allowAddAnother && (
                    <button
                        type="button"
                        disabled={processing}
                        onClick={(e) => submit(e, false)}
                        className="px-4 py-2.5 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 border-2 border-[#E5E7EB] rounded-md transition-colors disabled:opacity-50"
                    >
                        {processing ? t('profile.saving') : t('qf.saveAnother')}
                    </button>
                )}
                <button
                    type="submit"
                    disabled={processing}
                    className="px-5 py-2.5 text-xs font-bold text-white bg-[#10B981] hover:bg-[#059669] rounded-md transition-transform active:scale-[0.98] disabled:opacity-50"
                >
                    {processing ? t('profile.saving') : allowAddAnother ? t('qf.saveDone') : t('qf.addQuestion')}
                </button>
                </div>
            </div>
        </form>
    );
}
