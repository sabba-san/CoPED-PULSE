import { Head, Link, useForm } from '@inertiajs/react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import {
    ArrowRightIcon,
    BookOpenIcon,
    ChartColumnIcon,
    CheckIcon,
    ClipboardCheckIcon,
    GraduationCapIcon,
} from '@/Components/flat/icons';
import { COURSE_GROUPS } from '@/Utils/courseGroups';

const GROUP_DETAILS = {
    professional: {
        description: 'Career-focused learning and professional certifications.',
        Icon: GraduationCapIcon,
        iconStyle: 'bg-blue-50 text-blue-700',
    },
    primary: {
        description: 'KSSR learning for primary school pupils.',
        Icon: BookOpenIcon,
        iconStyle: 'bg-emerald-50 text-emerald-700',
    },
    secondary: {
        description: 'KSSM learning for secondary school students.',
        Icon: ClipboardCheckIcon,
        iconStyle: 'bg-amber-50 text-amber-700',
    },
    all: {
        description: 'Explore every course available in the catalog.',
        Icon: ChartColumnIcon,
        iconStyle: 'bg-violet-50 text-violet-700',
    },
};

export default function CourseGroupPreference({ preferredCourseGroup }) {
    const form = useForm({ preferred_course_group: preferredCourseGroup || '' });

    const submit = (event) => {
        event.preventDefault();
        form.post(route('learner.course-group-preference.store'));
    };

    return (
        <LearnerLayout wide>
            <Head title="Choose Your Course Group" />

            <div className="relative mx-auto flex min-h-[calc(100dvh-13rem)] max-w-5xl items-center py-6">
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -left-10 top-16 h-40 w-40 rounded-full bg-blue-100/70 blur-3xl"
                />
                <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-8 bottom-12 h-48 w-48 rounded-full bg-emerald-100/60 blur-3xl"
                />

                <section className="relative w-full overflow-hidden rounded-2xl border border-[#DCE5F2] bg-white shadow-[0_18px_55px_-35px_rgba(15,23,42,0.35)]">
                    <div className="h-1.5 bg-gradient-to-r from-blue-600 via-sky-500 to-emerald-400" />

                    <div className="p-5 sm:p-8 lg:p-10">
                        <header className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-start gap-4">
                                <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-blue-50 text-blue-700 ring-1 ring-blue-100">
                                    <GraduationCapIcon className="h-7 w-7" />
                                </span>
                                <div className="space-y-2">
                                    <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-blue-700">
                                        Welcome to CoPED PULSE
                                    </p>
                                    <h1 className="font-display text-2xl font-extrabold leading-tight tracking-tight text-[#111827] sm:text-3xl">
                                        Choose your learning path
                                    </h1>
                                </div>
                            </div>
                            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-1.5 text-[11px] font-bold text-[#64748B]">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                                STEP 1 OF 1
                            </span>
                        </header>

                        <div className="mt-5 space-y-1">
                            <p className="text-sm leading-relaxed text-[#64748B] sm:text-base">
                                What type of courses are you looking for? Choose a group to personalize your catalog.
                            </p>
                            <p className="text-xs leading-relaxed text-[#94A3B8]">
                                Your selection will be used as the default catalog filter.
                            </p>
                        </div>

                        <form onSubmit={submit} className="mt-7 space-y-6">
                            <div className="grid gap-3 sm:grid-cols-2" role="radiogroup" aria-label="Course group">
                                {COURSE_GROUPS.map((group) => {
                                    const selected = form.data.preferred_course_group === group.value;
                                    const { description, Icon, iconStyle } = GROUP_DETAILS[group.value];

                                    return (
                                        <button
                                            key={group.value}
                                            type="button"
                                            role="radio"
                                            aria-checked={selected}
                                            onClick={() => form.setData('preferred_course_group', group.value)}
                                            className={`group flex min-h-28 items-start gap-4 rounded-xl border-2 p-4 text-left transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 sm:min-h-32 sm:p-5 ${
                                                selected
                                                    ? 'border-blue-600 bg-blue-50/70 shadow-sm'
                                                    : 'border-[#E5E7EB] bg-white hover:-translate-y-0.5 hover:border-[#94A3B8] hover:bg-[#FAFCFF]'
                                            }`}
                                        >
                                            <span className={`grid h-11 w-11 shrink-0 place-items-center rounded-xl ${iconStyle}`}>
                                                <Icon className="h-5 w-5" />
                                            </span>
                                            <span className="min-w-0 flex-1 space-y-1.5 pt-0.5">
                                                <span className="block text-sm font-extrabold text-[#111827]">
                                                    {group.label}
                                                </span>
                                                <span className="block text-xs leading-relaxed text-[#64748B]">
                                                    {description}
                                                </span>
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`grid h-5 w-5 shrink-0 place-items-center rounded-full border transition-colors ${
                                                    selected
                                                        ? 'border-blue-600 bg-blue-600 text-white'
                                                        : 'border-[#CBD5E1] bg-white text-transparent group-hover:border-[#94A3B8]'
                                                }`}
                                            >
                                                {selected && <CheckIcon className="h-3 w-3" />}
                                            </span>
                                        </button>
                                    );
                                })}
                            </div>

                            {form.errors.preferred_course_group && (
                                <p className="text-sm font-bold text-red-600" role="alert">
                                    {form.errors.preferred_course_group}
                                </p>
                            )}

                            <div className="flex flex-col gap-4 border-t border-[#E5E7EB] pt-5 sm:flex-row sm:items-center sm:justify-between">
                                <Link
                                    href={route('portal')}
                                    className="text-sm font-medium text-[#64748B] underline-offset-2 hover:text-[#111827] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2"
                                >
                                    Skip for now
                                </Link>
                                <button
                                    type="submit"
                                    disabled={form.processing || !form.data.preferred_course_group}
                                    className="inline-flex min-h-12 items-center justify-center gap-2 rounded-lg bg-[#111827] px-6 py-3 text-sm font-bold text-white transition-all hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-45"
                                >
                                    {form.processing ? 'Saving your choice...' : 'Continue'}
                                    {!form.processing && <ArrowRightIcon className="h-4 w-4" />}
                                </button>
                            </div>
                        </form>
                    </div>
                </section>
            </div>
        </LearnerLayout>
    );
}
