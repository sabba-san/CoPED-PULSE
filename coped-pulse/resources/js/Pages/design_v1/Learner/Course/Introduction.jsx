import { Head, Link, router, useForm } from '@inertiajs/react';
import { useState } from 'react';
import LearnerLayout from '@/Layouts/design_v1/LearnerLayout';
import CourseBackLink from '@/Components/flat/CourseBackLink';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import ModCeriaBadge from '@/Components/flat/ModCeriaBadge';
import TestVersionNote from '@/Components/flat/TestVersionNote';
import EnrollConfirmationModal from '@/Components/flat/EnrollConfirmationModal';
import EnrollSuccessFullScreen from '@/Components/flat/EnrollSuccessFullScreen';
import {
    ArrowRightIcon,
    BookOpenIcon,
    CircleCheckIcon,
    GraduationCapIcon,
    LockIcon,
    XMarkIcon,
} from '@/Components/flat/icons';
import { isModCeria } from '@/Utils/courseGroups';
import { useT } from '@/i18n/Preferences';

export default function Introduction({ course, isEnrolled, hasPaid = false, hasLeft = false, freeModules = 0, ratingSummary, reviews = [], myRating = null }) {
    const t = useT();
    const [showConfirmation, setShowConfirmation] = useState(false);
    const [activeSection, setActiveSection] = useState('about');
    const reviewForm = useForm({
        rating: Number(myRating?.rating || 0),
        review: myRating?.review || '',
    });
    const price = Number(course.price || 0);
    const isCommercial = course.billing_type !== 'free' && price > 0;
    const mustPay = isCommercial && !hasPaid;
    const canTry = !isEnrolled && mustPay && freeModules > 0;
    const courseRatingSummary = ratingSummary || { count: 0, average: null, distribution: {} };
    const sections = [
        { id: 'about', label: t('About') },
        { id: 'outcomes', label: t('Outcomes') },
        { id: 'courses', label: t('Syllabus') },
        { id: 'reviews', label: t('Reviews') },
    ];

    const [showSuccess, setShowSuccess] = useState(false);
    const [referenceNumber, setReferenceNumber] = useState('');

    const enroll = () => {
        router.post(route('learner.catalog.enroll', course.id), {
            onSuccess: () => {
                setShowSuccess(true);
            },
            preserveState: false,
        });
    };

    const handleEnroll = () => {
        if (mustPay) {
            setShowConfirmation(true);
            return;
        }

        enroll();
    };

    const submitReview = (event) => {
        event.preventDefault();
        reviewForm.post(route('learner.course.ratings.store', course.id), {
            preserveScroll: true,
        });
    };

    return (
        <LearnerLayout>
            <Head title={t(':title · Course Introduction', { title: course.title })} />

            <div className="max-w-5xl mx-auto space-y-5">
                <CourseBackLink href={route('learner.catalog')} label={t('Back to Browse Catalog')} />

                <article className={`${isModCeria(course) ? 'mod-ceria ' : ''}bg-white border-2 border-[#E5E7EB] rounded-lg overflow-hidden`}>
                    <CourseLogoBadge
                        category={course.category_logo}
                        size="tile"
                        subtitle={t(':count modules', { count: course.modules_count ?? 0 })}
                        courseId={course.id}
                        coverImage={course.cover_image_url}
                        coverZoom={course.cover_zoom}
                        coverX={course.cover_x}
                        coverY={course.cover_y}
                        className="!w-full !border-b-2 !border-r-0 !py-8"
                    />

                    <div className="p-6 sm:p-8 space-y-6">
                        <header>
                            <div className="flex flex-wrap items-center gap-2 mb-3">
                                <span className="inline-flex items-center px-2.5 py-1 bg-[#F3F4F6] text-[#374151] rounded text-xs font-bold">
                                    {course.academic_year || t('Course')}
                                </span>
                                <ModCeriaBadge course={course} />
                                {isEnrolled && (
                                    <span className="inline-flex items-center px-2.5 py-1 bg-emerald-50 text-emerald-800 border border-emerald-200 rounded text-xs font-bold">
                                        {t('Enrolled')}
                                    </span>
                                )}
                            </div>
                            <h1 className="font-display text-2xl sm:text-3xl font-black text-[#111827]">
                                {course.title}
                            </h1>
                            <p className="text-sm text-gray-600 mt-2">
                                {t('Instructor: :name', { name: course.instructor?.name || t('Faculty Instructor') })}
                            </p>
                        </header>

                        {course.is_test_version && <TestVersionNote />}

                        <nav
                            className="-mx-6 sm:-mx-8 sticky top-14 sm:top-16 z-20 border-y border-[#E5E7EB] bg-white px-4 sm:px-8"
                            aria-label={t('Course introduction sections')}
                        >
                            <div className="flex gap-2 overflow-x-auto">
                                {sections.map((section) => (
                                    <button
                                        key={section.id}
                                        type="button"
                                        aria-current={activeSection === section.id ? 'page' : undefined}
                                        onClick={() => setActiveSection(section.id)}
                                        className={`min-h-12 shrink-0 border-b-2 px-4 text-sm font-bold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#3B82F6] ${
                                            activeSection === section.id
                                                ? 'border-[#2563EB] text-[#1D4ED8]'
                                                : 'border-transparent text-[#64748B] hover:text-[#111827]'
                                        }`}
                                    >
                                        {section.label}
                                        {section.id === 'reviews' && (
                                            <span className="ml-1.5 text-xs font-semibold text-[#64748B]">
                                            ({courseRatingSummary.count})
                                            </span>
                                        )}
                                    </button>
                                ))}
                            </div>
                        </nav>

                        <div className="grid items-start">
                                <section
                                    aria-labelledby="course-about-heading"
                                    aria-hidden={activeSection !== 'about'}
                                    className={`col-start-1 row-start-1 ${activeSection === 'about' ? 'visible' : 'invisible'}`}
                                >
                                    <h2 id="course-about-heading" className="text-lg font-extrabold text-[#111827] mb-2">
                                        {t('About this course')}
                                    </h2>
                                    <p className="text-sm leading-7 text-gray-600 whitespace-pre-line">
                                        {course.description || t('Course information will be available soon.')}
                                    </p>

                                    <div className="mt-8">
                                        <h2 className="text-lg font-extrabold text-[#111827] mb-3">
                                            {t("What you'll learn")}
                                        </h2>
                                        {course.modules?.length ? (
                                            <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
                                                {course.modules.map((module) => (
                                                    <li key={module.id} className="flex items-start gap-3 rounded-lg bg-[#F9FAFB] p-4">
                                                        <CircleCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                                                        <span className="text-sm leading-6 text-[#334155]">
                                                            {module.description || module.title}
                                                        </span>
                                                    </li>
                                                ))}
                                            </ul>
                                        ) : (
                                            <p className="text-sm leading-6 text-gray-600">
                                                {t('Learning outcomes will be available soon.')}
                                            </p>
                                        )}
                                    </div>

                                    <div className="mt-8">
                                        <h2 className="text-lg font-extrabold text-[#111827] mb-3">
                                            {t('Details to know')}
                                        </h2>
                                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                            <div className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
                                                <GraduationCapIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                                                <div>
                                                    <p className="text-sm font-bold text-[#111827]">{t('Instructor')}</p>
                                                    <p className="mt-1 text-sm text-[#64748B]">
                                                        {course.instructor?.name || t('Faculty Instructor')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
                                                <CircleCheckIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                                                <div>
                                                    <p className="text-sm font-bold text-[#111827]">{t('Passing standard')}</p>
                                                    <p className="mt-1 text-sm text-[#64748B]">
                                                        {t('100% required on the final assessment')}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
                                                <BookOpenIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#2563EB]" />
                                                <div>
                                                    <p className="text-sm font-bold text-[#111827]">{t('Curriculum structure')}</p>
                                                    <p className="mt-1 text-sm text-[#64748B]">
                                                        {t(':count interactive modules', { count: course.modules_count ?? course.modules?.length ?? 0 })}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-start gap-3 rounded-lg border border-[#E5E7EB] bg-white p-4">
                                                <BookOpenIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#10B981]" />
                                                <div>
                                                    <p className="text-sm font-bold text-[#111827]">{t('Institutional partner')}</p>
                                                    <p className="mt-1 text-sm text-[#64748B]">
                                                        Universiti Utara Malaysia · CoPED
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </section>

                                <section
                                    aria-labelledby="course-outcomes-heading"
                                    aria-hidden={activeSection !== 'outcomes'}
                                    className={`col-start-1 row-start-1 ${activeSection === 'outcomes' ? 'visible' : 'invisible'}`}
                                >
                                    <h2 id="course-outcomes-heading" className="text-lg font-extrabold text-[#111827] mb-3">
                                        {t('Learning outcomes')}
                                    </h2>
                                    {course.modules?.length ? (
                                        <ul className="space-y-3">
                                            {course.modules.map((module) => (
                                                <li key={module.id} className="flex items-start gap-3 p-4 bg-[#F9FAFB] border border-[#E5E7EB] rounded-md">
                                                    <CircleCheckIcon className="w-5 h-5 mt-0.5 text-[#10B981] shrink-0" />
                                                    <div>
                                                        <h3 className="text-sm font-bold text-[#111827]">{module.title}</h3>
                                                        <p className="mt-1 whitespace-pre-line text-sm leading-6 text-gray-600">
                                                            {module.description || t('Explore this module through the course materials and activities.')}
                                                        </p>
                                                    </div>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm leading-6 text-gray-600">
                                            {t('Learning outcomes will be available soon.')}
                                        </p>
                                    )}
                                </section>

                                <section
                                    aria-labelledby="course-list-heading"
                                    aria-hidden={activeSection !== 'courses'}
                                    className={`col-start-1 row-start-1 ${activeSection === 'courses' ? 'visible' : 'invisible'}`}
                                >
                                    <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
                                        <div>
                                            <h2 id="course-list-heading" className="text-lg font-extrabold text-[#111827]">
                                                {t('Course contents')}
                                            </h2>
                                            <p className="mt-1 text-sm text-gray-600">
                                                {t('Browse the modules included in this course.')}
                                            </p>
                                        </div>
                                        <span className="text-xs font-bold text-[#64748B]">
                                            {t(':count modules', { count: course.modules_count ?? 0 })}
                                        </span>
                                    </div>
                                    {course.modules?.length ? (
                                        <ol className="divide-y divide-[#E5E7EB] overflow-hidden rounded-lg border border-[#E5E7EB]">
                                            {course.modules.map((module, index) => (
                                                <li key={module.id} className="flex items-start gap-4 bg-white p-4">
                                                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-[#EFF6FF] text-xs font-extrabold text-[#1D4ED8]">
                                                        {index + 1}
                                                    </span>
                                                    <div className="min-w-0 flex-1">
                                                        <h3 className="text-sm font-bold text-[#111827]">{module.title}</h3>
                                                        {module.lessons_count > 0 && (
                                                            <p className="mt-1 text-xs text-[#64748B]">
                                                                {t(':count lessons', { count: module.lessons_count })}
                                                            </p>
                                                        )}
                                                    </div>
                                                    {canTry && (index < freeModules ? (
                                                        <span className="shrink-0 rounded border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-extrabold text-emerald-800">
                                                            {t('FREE')}
                                                        </span>
                                                    ) : (
                                                        <span className="shrink-0 text-[#64748B]">
                                                            <LockIcon className="h-4 w-4" />
                                                            <span className="sr-only">{t('Opens after you enroll')}</span>
                                                        </span>
                                                    ))}
                                                </li>
                                            ))}
                                        </ol>
                                    ) : (
                                        <p className="text-sm leading-6 text-gray-600">
                                            {t('Course modules will be available soon.')}
                                        </p>
                                    )}
                                </section>

                                <section
                                    aria-labelledby="course-reviews-heading"
                                    aria-hidden={activeSection !== 'reviews'}
                                    className={`col-start-1 row-start-1 ${activeSection === 'reviews' ? 'visible' : 'invisible'}`}
                                >
                                    <h2 id="course-reviews-heading" className="text-lg font-extrabold text-[#111827] mb-4">
                                        {t('Learner reviews')}
                                    </h2>
                                    <div className="grid grid-cols-1 gap-6 md:grid-cols-[minmax(220px,0.7fr)_minmax(0,1.3fr)]">
                                        <div className="rounded-lg border border-[#E5E7EB] bg-[#F9FAFB] p-5">
                                            {courseRatingSummary.count > 0 ? (
                                                <>
                                                <p className="text-4xl font-black text-[#111827]">
                                                    {courseRatingSummary.average.toFixed(1)}
                                                </p>
                                                <div className="mt-1 text-lg tracking-wide text-amber-500" aria-label={t(':count out of 5 stars', { count: courseRatingSummary.average })}>
                                                    {'★'.repeat(Math.round(courseRatingSummary.average))}
                                                    <span className="text-[#CBD5E1]">{'★'.repeat(5 - Math.round(courseRatingSummary.average))}</span>
                                                </div>
                                                <p className="mt-1 text-xs text-[#64748B]">
                                                    {t(courseRatingSummary.count === 1 ? 'Average rating from :count learner' : 'Average rating from :count learners', { count: courseRatingSummary.count })}
                                                </p>
                                                <div className="mt-5 space-y-2">
                                                    {[5, 4, 3, 2, 1].map((rating) => {
                                                        const count = Number(courseRatingSummary.distribution?.[rating] || 0);
                                                        const width = (count / courseRatingSummary.count) * 100;
                                                        return (
                                                            <div key={rating} className="flex items-center gap-2 text-xs">
                                                                <span className="w-12 shrink-0 text-[#475569]">{t(':count stars', { count: rating })}</span>
                                                                <div className="h-2 flex-1 overflow-hidden rounded-full bg-[#E2E8F0]">
                                                                    <div className="motion-bar h-full rounded-full bg-[#2563EB]" style={{ width: `${width}%` }} />
                                                                </div>
                                                                <span className="w-6 text-right text-[#64748B]">{count}</span>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                </>
                                            ) : (
                                                <div className="flex h-full flex-col justify-center">
                                                    <p className="text-2xl font-black text-[#111827]">{t('No ratings yet')}</p>
                                                    <p className="mt-2 text-sm text-[#64748B]">
                                                        {t('Be the first learner to rate this course.')}
                                                    </p>
                                                </div>
                                            )}
                                        </div>

                                        <div className="space-y-4">
                                            {isEnrolled ? (
                                                <form
                                                    onSubmit={submitReview}
                                                    className="rounded-lg border border-[#E2E8F0] bg-white p-4 sm:p-5"
                                                >
                                                    <h3 className="font-display text-base font-extrabold text-[#111827]">
                                                        {myRating ? t('Update your review') : t('Share your experience')}
                                                    </h3>
                                                    <p className="mt-1 text-xs text-[#64748B]">
                                                        {t('Your rating helps other learners choose a course.')}
                                                    </p>

                                                    <div className="mt-3 flex items-center gap-1" role="radiogroup" aria-label={t('Your course rating')}>
                                                        {[1, 2, 3, 4, 5].map((rating) => (
                                                            <button
                                                                key={rating}
                                                                type="button"
                                                                role="radio"
                                                                aria-checked={Number(reviewForm.data.rating) === rating}
                                                                aria-label={t(rating === 1 ? ':count star' : ':count stars', { count: rating })}
                                                                onClick={() => reviewForm.setData('rating', rating)}
                                                                className={`rounded-md p-1 text-3xl leading-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] ${
                                                                    Number(reviewForm.data.rating) >= rating
                                                                        ? 'text-amber-400'
                                                                        : 'text-[#CBD5E1] hover:text-amber-300'
                                                                }`}
                                                            >
                                                                ★
                                                            </button>
                                                        ))}
                                                        <span className="ml-2 text-xs font-semibold text-[#64748B]">
                                                            {Number(reviewForm.data.rating) > 0
                                                                ? t(':count out of 5', { count: reviewForm.data.rating })
                                                                : t('Select a rating')}
                                                        </span>
                                                    </div>
                                                    {reviewForm.errors.rating && (
                                                        <p className="mt-1 text-xs font-semibold text-[#B91C1C]" role="alert">
                                                            {reviewForm.errors.rating}
                                                        </p>
                                                    )}

                                                    <label htmlFor="course-review-text" className="mt-3 block text-xs font-bold text-[#334155]">
                                                        {t('Write a few words (optional)')}
                                                    </label>
                                                    <textarea
                                                        id="course-review-text"
                                                        value={reviewForm.data.review}
                                                        onChange={(event) => reviewForm.setData('review', event.target.value)}
                                                        maxLength={500}
                                                        rows={3}
                                                        placeholder={t('What did you like about this course?')}
                                                        className="mt-1 w-full resize-y rounded-lg border border-[#CBD5E1] px-3 py-2 text-sm text-[#111827] placeholder:text-[#94A3B8] focus:border-[#3B82F6] focus:outline-none focus:ring-2 focus:ring-[#3B82F6]/20"
                                                    />
                                                    <div className="mt-1 flex justify-between text-[11px] text-[#64748B]">
                                                        {reviewForm.errors.review ? (
                                                            <span className="font-semibold text-[#B91C1C]" role="alert">
                                                                {reviewForm.errors.review}
                                                            </span>
                                                        ) : <span>{t('Keep it helpful and respectful.')}</span>}
                                                        <span>{reviewForm.data.review.length}/500</span>
                                                    </div>
                                                    <div className="mt-3 flex justify-end">
                                                        <button
                                                            type="submit"
                                                            disabled={Number(reviewForm.data.rating) < 1 || reviewForm.processing}
                                                            className="rounded-lg bg-[#111827] px-4 py-2 text-sm font-bold text-white transition-colors hover:bg-[#1F2937] disabled:cursor-not-allowed disabled:opacity-50"
                                                        >
                                                            {reviewForm.processing ? t('Submitting…') : myRating ? t('Update review') : t('Submit review')}
                                                        </button>
                                                    </div>
                                                </form>
                                            ) : (
                                                <div className="rounded-lg border border-[#E2E8F0] bg-[#F9FAFB] p-4">
                                                    <p className="text-sm font-bold text-[#111827]">{t('Want to review this course?')}</p>
                                                    <p className="mt-1 text-xs text-[#64748B]">
                                                        {t('Enroll in the course to leave a rating and short review.')}
                                                    </p>
                                                </div>
                                            )}

                                            <div className="space-y-3">
                                                {reviews.map((review, index) => (
                                                    <article key={`${review.created_at}-${index}`} className="rounded-lg border border-[#E5E7EB] bg-white p-4">
                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                            <span className="text-sm font-bold text-[#111827]">{t('Learner review')}</span>
                                                            <time className="text-xs text-[#64748B]" dateTime={review.created_at}>
                                                                {new Date(review.created_at).toLocaleDateString(t.isMalay ? 'ms-MY' : 'en-US', {
                                                                    year: 'numeric',
                                                                    month: 'short',
                                                                    day: 'numeric',
                                                                })}
                                                            </time>
                                                        </div>
                                                        <div className="mt-1 flex items-center gap-2">
                                                            <span className="tracking-wide text-amber-500" aria-label={t(':count out of 5 stars', { count: review.rating })}>
                                                                {'★'.repeat(review.rating)}
                                                                <span className="text-[#CBD5E1]">{'★'.repeat(5 - review.rating)}</span>
                                                            </span>
                                                            <span className="text-xs font-semibold text-[#475569]">
                                                                {review.rating}.0
                                                            </span>
                                                        </div>
                                                        {review.review ? (
                                                            <p className="mt-3 whitespace-pre-line text-sm leading-6 text-[#334155]">
                                                                {review.review}
                                                            </p>
                                                        ) : (
                                                            <p className="mt-3 text-xs italic text-[#94A3B8]">
                                                                {t('No written review provided.')}
                                                            </p>
                                                        )}
                                                    </article>
                                                ))}
                                                {courseRatingSummary.count > reviews.length && (
                                                    <p className="text-center text-xs text-[#64748B]">
                                                        {t('Showing the latest :count ratings.', { count: reviews.length })}
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </section>
                        </div>
                    </div>

                    <footer className="border-t-2 border-[#E5E7EB] bg-[#F9FAFB] p-6 sm:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-gray-500">
                                {t('Course fee')}
                            </p>
                            <p className="text-lg font-black text-[#111827]">
                                {hasPaid ? t('Already paid') : isCommercial ? `RM ${price.toFixed(2)}` : t('Free')}
                            </p>
                        </div>
                        {isEnrolled ? (
                            <Link
                                href={route('learner.course.learn', course.id)}
                                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-sm rounded transition-colors"
                            >
                                {t('Continue Learning')}
                                <ArrowRightIcon className="w-4 h-4" />
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={canTry ? () => router.visit(route('learner.course.trial', course.id)) : handleEnroll}
                                className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 bg-[#111827] hover:bg-gray-800 text-white font-bold text-sm rounded transition-colors"
                            >
                                {canTry ? t('Try free modules') : !mustPay && (hasPaid || hasLeft) ? t('Rejoin Course') : t('Enroll Now')}
                                <ArrowRightIcon className="w-4 h-4" />
                            </button>
                        )}
                    </footer>
                </article>
            </div>

            {showConfirmation && isCommercial && (
                <div className="motion-overlay fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60">
                    <div
                        role="dialog"
                        aria-modal="true"
                        aria-labelledby="enrollment-confirmation-title"
                        className="bg-white border-2 border-[#111827] rounded-lg max-w-lg w-full p-6 sm:p-8 space-y-6"
                    >
                        <div className="flex items-start justify-between border-b-2 border-[#E5E7EB] pb-4">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#10B981]">
                                    {t('Sandbox Checkout')}
                                </span>
                                <h2
                                    id="enrollment-confirmation-title"
                                    className="text-xl font-black text-[#111827] font-display mt-0.5"
                                >
                                    {course.title}
                                </h2>
                            </div>
                            <button
                                type="button"
                                onClick={() => setShowConfirmation(false)}
                                aria-label={t('Close confirmation')}
                                className="text-gray-400 hover:text-[#111827] p-1"
                            >
                                <XMarkIcon className="w-5 h-5" />
                            </button>
                        </div>

                        <div className="border-2 border-[#E5E7EB] rounded-md divide-y-2 divide-[#E5E7EB] text-sm">
                            <div className="p-3.5 flex items-center justify-between gap-4">
                                <span className="font-semibold text-gray-600">{t('Plan')}</span>
                                <span className="font-extrabold text-[#111827] text-right">
                                    {course.billing_type === 'subscription' ? t('Subscription') : t('One-time purchase')}
                                </span>
                            </div>
                            <div className="p-3.5 flex items-center justify-between bg-amber-50/50">
                                <span className="font-semibold text-gray-700">{t('Course fee')}</span>
                                <span className="font-black text-[#111827]">RM {price.toFixed(2)}</span>
                            </div>
                        </div>

                        <p className="text-xs text-gray-500">
                            {t('Choose a payment method on the next screen. This demo does not charge real money.')}
                        </p>

                        <div className="flex items-center justify-end gap-3 pt-2">
                            <button
                                type="button"
                                onClick={() => setShowConfirmation(false)}
                                className="px-5 py-2.5 text-xs font-bold text-[#111827] bg-[#F3F4F6] hover:bg-gray-200 rounded transition-colors"
                            >
                                {t('Cancel')}
                            </button>
                            <button
                                type="button"
                                onClick={() => router.visit(route('learner.payment.create', course.id))}
                                className="px-6 py-2.5 text-xs font-bold text-white bg-[#10B981] hover:bg-emerald-600 rounded transition-colors"
                            >
                                {t('Continue to Payment · RM :price', { price: price.toFixed(2) })}
                            </button>
                        </div>
                    </div>
                </div>
            )}
            {showSuccess && (
                <EnrollSuccessFullScreen
                    referenceNumber={referenceNumber}
                    paymentDetail="FPX · Maybank2u"
                    onClose={() => setShowSuccess(false)}
                    onContinue={() => router.visit(route('learner.course.learn', course.id, { tab: 'learner-dashboard' }))}
                />
            )}
        </LearnerLayout>
    );
}
