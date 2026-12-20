import { Head, Link, router, usePage } from '@inertiajs/react';
import { useState } from 'react';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import StaffLayout from '@/Layouts/design_v1/StaffLayout';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import QuestionCard from '../Partials/QuestionCard';
import QuestionEditForm from '../Partials/QuestionEditForm';
import QuestionForm from '../Partials/QuestionForm';

export default function Index({ course, assessments = [] }) {
    const { flash } = usePage().props;
    const [editingId, setEditingId] = useState(null);
    const [editErrors, setEditErrors] = useState({});
    const [editSaving, setEditSaving] = useState(false);
    const [ask, confirmDialog] = useConfirmDialog();

    const deleteQuiz = (assessment) => {
        ask({
            title: 'Delete question?',
            message: 'This final exam question will be removed. This cannot be undone.',
            confirmLabel: 'Delete question',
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
            <Head title={`Final Quiz: ${course.title}`} />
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
                        label="Back to Course"
                    />

                    <div className="mt-4 mb-6 overflow-hidden rounded-lg border-2 border-[#E5E7EB] bg-white">
                        <div className="p-4 sm:p-5">
                            <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
                                <CourseLogoBadge
                                    category={course.category_logo || 'general'}
                                    size="tile"
                                    courseId={course.id}
                                    coverImage={course.cover_image_url}
                                    coverZoom={course.cover_zoom}
                                    coverX={course.cover_x}
                                    coverY={course.cover_y}
                                    className="hidden !h-28 !w-28 !shrink-0 !rounded-lg !border-0 !p-0 md:flex"
                                />
                                <div className="min-w-0 flex-1 space-y-1.5">
                                    <h2 className="break-words font-display text-xl font-extrabold leading-snug text-[#111827] sm:text-2xl">
                                        {course.title}
                                    </h2>
                                    <p className="text-[11px] font-bold text-[#64748B]">
                                        {course.instructor?.name
                                            ? `Instructed by ${course.instructor.name}`
                                            : 'Instructed by Faculty Instructor'}
                                    </p>
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className={`inline-flex items-center rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                                            course.status === 'published'
                                                ? 'border-[#10B981] bg-[#ECFDF5] text-[#065F46]'
                                                : 'border-[#D1D5DB] bg-[#F3F4F6] text-gray-700'
                                        }`}>
                                            {course.status === 'published' ? 'Published' : 'Draft'}
                                        </span>
                                        <span className="inline-flex items-center rounded-md border border-[#BFDBFE] bg-[#EFF6FF] px-2 py-0.5 text-[10px] font-bold text-[#1E40AF]">
                                            {course.academic_year || '2026 / 2027'}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <h1 className="text-3xl sm:text-4xl font-extrabold text-[#111827] tracking-tight font-display">
                        Final Course Quiz
                    </h1>
                    <p className="mt-2 text-gray-600">
                        {assessments.length} {assessments.length === 1 ? 'question' : 'questions'} · learners need 100% to pass.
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
                                <p className="text-gray-500 font-medium text-sm">No final quiz questions yet. Add the first one below.</p>
                            </div>
                        )}
                    </div>

                    <QuestionForm course={course} moduleId={null} title="Add Final Quiz Question" />
                </div>
            </div>
        </StaffLayout>
    );
}
