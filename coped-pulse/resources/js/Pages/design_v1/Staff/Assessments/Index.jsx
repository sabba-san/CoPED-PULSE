import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import QuestionCard from '../Partials/QuestionCard';
import QuestionEditForm from '../Partials/QuestionEditForm';
import QuestionForm from '../Partials/QuestionForm';
import { useT } from '@/i18n/Preferences';

export default function Index({ course, assessments = [] }) {
    const t = useT();
    const { flash } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const [editErrors, setEditErrors] = useState({});
    const [editSaving, setEditSaving] = useState(false);
    const [ask, confirmDialog] = useConfirmDialog();

    const deleteQuiz = (assessment) => {
        ask({
            title: t('qa.deleteTitle'),
            message: t('qa.deleteMsg'),
            confirmLabel: t('qa.deleteConfirm'),
            onConfirm: () =>
                router.delete(route('staff.courses.assessments.destroy', [course.id, assessment.id]), {
                    preserveScroll: true,
                }),
        });
    };

    const startEdit = (q) => {
        setEditingId(q.id);
        setEditErrors({});
    };

    const saveEdit = (q, data) => {
        setEditSaving(true);
        setEditErrors({});
        router.put(route('staff.courses.assessments.update', [course.id, q.id]), {
            module_id: null,
            ...data,
        }, {
            preserveScroll: true,
            preserveState: true,
            onSuccess: () => setEditingId(null),
            onError: (errs) => setEditErrors(errs),
            onFinish: () => setEditSaving(false),
        });
    };

    return (
        <StaffLayout>
            <Head title={t('qa.headTitle', { title: course.title })} />
            {confirmDialog}

            <div className="max-w-4xl mx-auto space-y-8">
                {flash?.success && (
                    <div className="bg-emerald-50 border-2 border-emerald-200 text-emerald-800 rounded-md px-6 py-4 text-sm font-medium">
                        {flash.success}
                    </div>
                )}

                <div>
                    <CourseBackLink
                        href={route('staff.courses.edit', course.id)}
                        label={t('qa.backCourse')}
                    />

                    <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight font-display">
                        {t('qa.finalQuiz')}
                    </h1>
                    <p className="mt-2 text-gray-600">
                        {assessments.length === 1 ? t('qa.questionOne') : t('qa.questionMany', { count: assessments.length })} · {t('qa.need100')}
                    </p>
                </div>

                <div className="bg-white rounded-md border-2 border-[#E5E7EB] p-6 sm:p-8">
                    <div className="space-y-4 mb-8">
                        {assessments.length > 0 ? (
                            assessments.map((q, index) => (
                                editingId === q.id ? (
                                    <QuestionEditForm
                                        key={q.id}
                                        initial={q}
                                        saving={editSaving}
                                        errors={editErrors}
                                        onCancel={() => setEditingId(null)}
                                        onSave={(data) => saveEdit(q, data)}
                                    />
                                ) : (
                                    <QuestionCard
                                        key={q.id}
                                        q={q}
                                        index={index}
                                        onEdit={() => startEdit(q)}
                                        onDelete={() => deleteQuiz(q)}
                                    />
                                )
                            ))
                        ) : (
                            <div className="text-center py-10 bg-[#F9FAFB] rounded-md border-2 border-[#E5E7EB] border-dashed">
                                <p className="text-gray-500 font-medium text-sm">{t('qa.none')}</p>
                            </div>
                        )}
                    </div>

                    <QuestionForm course={course} moduleId={null} title={t('qa.addQuestion')} />
                </div>
            </div>
        </StaffLayout>
    );
}
