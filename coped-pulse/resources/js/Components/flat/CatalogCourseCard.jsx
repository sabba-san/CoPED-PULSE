import { Link } from '@inertiajs/react';
import CourseLogoBadge from '@/Components/flat/CourseLogoBadge';
import ModCeriaBadge from '@/Components/flat/ModCeriaBadge';
import { isModCeria } from '@/Utils/courseGroups';
import { useT } from '@/i18n/Preferences';
import {
    ArrowRightIcon,
    BookOpenIcon,
    CircleCheckIcon,
    GraduationCapIcon,
} from '@/Components/flat/icons';

export default function CatalogCourseCard({
    course,
    enrolled,
    paid = false,
    isDetailsOpen,
    isMobileExpanded,
    onCardMouseEnter,
    onNavigate,
    onToggleDesktopDetails,
    onToggleMobileDetails,
    onEnrollClick,
}) {
    const t = useT();
    const price = Number(course.price || 0);
    const priceText = Number.isInteger(price) ? price : price.toFixed(2);
    const isCommercial = course.billing_type !== 'free' && price > 0;
    const isKssrCourse = Boolean(
        course.title?.includes('Tahun') ||
            course.title?.includes('KSSR') ||
            course.academic_year?.includes('KSSR')
    );

    return (
        <div
            role="link"
            tabIndex={0}
            aria-label={t('Open :title', { title: course.title })}
            onMouseEnter={onCardMouseEnter}
            onClick={(e) => {
                if (e.target.closest('button, a, input, select')) return;
                onNavigate();
            }}
            onKeyDown={(e) => {
                if (e.target.closest('button, a, input, select')) return;
                if (e.key === 'Enter') onNavigate();
            }}
            className={`${isModCeria(course) ? 'mod-ceria ' : ''}cursor-pointer rounded-lg overflow-hidden flex flex-col justify-between border-2 border-[#E5E7EB] bg-white transition-all duration-200 hover:border-[#111827] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#3B82F6] focus-visible:ring-offset-2`}
        >
            <div className="block sm:hidden p-3.5 space-y-2.5">
                <div className="flex items-start gap-3">
                    <CourseLogoBadge
                        category={course.category_logo}
                        size="tile"
                        subtitle={t(':count modules', { count: course.modules_count ?? 0 })}
                        courseId={course.id}
                        coverImage={course.cover_image_url}
                        coverZoom={course.cover_zoom}
                        coverX={course.cover_x}
                        coverY={course.cover_y}
                        artworkCompact
                        className="!h-14 !w-14 !rounded-md !border-0 !p-0"
                    />

                    <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5 mb-1">
                            {course.is_test_version && (
                                <span className="font-black text-[#78350F] bg-[#FFFBEB] border border-[#F59E0B] px-1.5 py-0.2 rounded text-[9px]">
                                    {t('TEST VERSION')}
                                </span>
                            )}
                            {enrolled ? (
                                <span className="font-black text-emerald-800 bg-emerald-50 border border-emerald-300 px-1.5 py-0.2 rounded text-[9px]">
                                    ✓ {t('ENROLLED')}
                                </span>
                            ) : (
                                <span className="font-black text-gray-600 bg-white border border-gray-300 px-1.5 py-0.2 rounded text-[9px]">
                                    {t('NOT ENROLLED')}
                                </span>
                            )}
                            <span className="text-[10px] font-bold text-gray-500">
                                {isKssrCourse ? t('KSSR Rendah') : (course.academic_year || '2026/2027')}
                            </span>
                            <span className="text-[10px] text-gray-500 font-semibold">
                                · {t(':count mod', { count: course.modules_count ?? 0 })}
                            </span>
                            <ModCeriaBadge course={course} />
                        </div>
                        <h2 className="font-display text-sm font-black text-[#111827] line-clamp-2 leading-snug">
                            {course.title}
                        </h2>
                        <p className="text-[11px] text-gray-500 truncate mt-0.5">
                            {course.instructor?.name || t('Faculty Instructor')}
                        </p>
                    </div>
                </div>

                <CourseDetailsSection
                    course={course}
                    isOpen={isMobileExpanded}
                    onToggle={onToggleMobileDetails}
                />

                <div className="pt-2 border-t border-[#E5E7EB] flex items-center justify-between gap-2">
                    <div className="text-[11px] text-gray-500 truncate min-w-0">
                        {t(':count modules', { count: course.modules_count ?? 0 })}
                    </div>
                    <div className="shrink-0">
                        {enrolled ? (
                            <Link
                                href={route('learner.course.learn', course.id)}
                                onClick={(e) => e.stopPropagation()}
                                className="bg-[#10B981] hover:bg-emerald-600 text-white font-bold text-xs py-1.5 px-3 rounded inline-flex items-center gap-1 active:scale-95"
                            >
                                <span>{t('Continue →')}</span>
                            </Link>
                        ) : (
                            <button
                                type="button"
                                onClick={(e) => {
                                    e.stopPropagation();
                                    onEnrollClick();
                                }}
                                className="bg-[#111827] hover:bg-gray-800 text-white font-bold text-xs py-1.5 px-3 rounded inline-flex items-center gap-1 active:scale-95"
                            >
                                <span>{paid ? t('Rejoin · Already paid') : isCommercial ? t('Enroll Now · RM :price', { price: priceText }) : t('Enroll Now · Free')}</span>
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="hidden sm:flex flex-col justify-between h-full">
                <div>
                    <CourseLogoBadge
                        category={course.category_logo}
                        size="tile"
                        subtitle={t(':count modules', { count: course.modules_count ?? 0 })}
                        courseId={course.id}
                        coverImage={course.cover_image_url}
                        coverZoom={course.cover_zoom}
                        coverX={course.cover_x}
                        coverY={course.cover_y}
                        className="!w-full !aspect-video !border-b-2 !border-r-0 !p-0"
                    />

                    <div className="px-5 py-2 bg-[#F9FAFB] border-b-2 border-[#E5E7EB] flex flex-wrap items-center justify-end gap-2 text-xs">
                        <ModCeriaBadge course={course} />
                        {course.is_test_version && (
                            <span className="font-black text-[#78350F] bg-[#FFFBEB] border border-[#F59E0B] px-2 py-0.5 rounded text-[11px]">
                                {t('TEST VERSION')}
                            </span>
                        )}
                        {enrolled ? (
                            <span className="font-black text-emerald-800 bg-emerald-50 border border-emerald-300 px-2 py-0.5 rounded text-[11px]">
                                ✓ {t('ENROLLED')}
                            </span>
                        ) : (
                            <span className="font-black text-gray-600 bg-white border border-gray-300 px-2 py-0.5 rounded text-[11px]">
                                {t('NOT ENROLLED')}
                            </span>
                        )}
                    </div>

                    <div className="p-6 space-y-4">
                        <div>
                            <span className="inline-block mb-1.5 px-2 py-0.5 rounded bg-[#0284C7] text-white border border-[#111827] text-[10px] font-black uppercase tracking-wider">
                                {isKssrCourse ? t('KSSR Rendah') : (course.academic_year || '2026 / 2027')}
                            </span>
                            <h2
                                className={`font-display text-[#111827] line-clamp-2 ${
                                    isKssrCourse
                                        ? 'font-extrabold text-lg sm:text-xl'
                                        : 'font-bold text-lg'
                                }`}
                            >
                                {course.title}
                            </h2>
                            <p className="text-sm text-gray-600 mt-1">
                                {course.instructor?.name || t('Faculty Instructor')}
                            </p>
                        </div>

                        <p className="text-sm text-gray-600 line-clamp-2 leading-relaxed">
                            {course.description || t('Comprehensive curriculum designed for applied professional development.')}
                        </p>

                        <CourseDetailsSection
                            course={course}
                            isOpen={isDetailsOpen}
                            onToggle={onToggleDesktopDetails}
                        />
                    </div>
                </div>

                <div className="p-6 pt-0">
                    {enrolled ? (
                        <Link
                            href={route('learner.course.learn', course.id)}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#10B981] hover:bg-[#059669] text-white font-bold py-3 px-4 rounded text-sm transition-transform active:scale-[0.98]"
                        >
                            <span>{t('Continue')}</span>
                            <ArrowRightIcon className="w-4 h-4" />
                        </Link>
                    ) : isCommercial ? (
                        <>
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEnrollClick();
                            }}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-gray-800 text-white font-bold py-3 px-4 rounded text-sm transition-transform active:scale-[0.98]"
                        >
                            <span>{paid ? t('Rejoin · Already paid') : t('Enroll Now · RM :price', { price: priceText })}</span>
                        </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.stopPropagation();
                                onEnrollClick();
                            }}
                            className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 bg-[#111827] hover:bg-gray-800 text-white font-bold py-3 px-4 rounded text-sm transition-transform active:scale-[0.98]"
                        >
                            <span>{t('Enroll Now · Free')}</span>
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

function CourseDetailsSection({ course, isOpen, onToggle }) {
    const t = useT();
    return (
        <div className="border-t-2 border-[#E5E7EB] pt-3">
            <button
                type="button"
                aria-expanded={isOpen}
                onClick={onToggle}
                className="w-full flex items-center justify-between text-xs font-bold text-[#111827] hover:text-[#0284C7] transition-colors"
            >
                <span>{t('Course Details')}</span>
                <span
                    aria-hidden="true"
                    className={`text-[11px] font-extrabold text-gray-500 transition-transform duration-300 ease-out ${
                        isOpen ? 'rotate-180' : ''
                    }`}
                >
                    ▾
                </span>
            </button>

            <div
                className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
                    isOpen ? 'grid-rows-[1fr] opacity-100 mt-3' : 'grid-rows-[0fr] opacity-0 mt-0'
                }`}
            >
                <div className="overflow-hidden">
                    <div className="space-y-3">
                        {course.cert_title && (
                            <div className="flex items-center gap-2 text-xs font-bold text-[#92400E] bg-[#FFFBEB] border border-[#FDE68A] p-2 rounded">
                                <GraduationCapIcon className="w-4 h-4 text-[#F59E0B] shrink-0" />
                                <span className="line-clamp-1">🎓 {course.cert_title}</span>
                            </div>
                        )}
                        <div className="space-y-2 text-xs font-semibold text-[#111827]">
                            <div className="flex items-center gap-2.5">
                                <BookOpenIcon className="w-4 h-4 text-[#3B82F6] shrink-0" />
                                <span>{t(':count modules', { count: course.modules_count ?? 0 })}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <GraduationCapIcon className="w-4 h-4 text-[#10B981] shrink-0" />
                                <span>{t('Self-paced learning · Direct to Learn')}</span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <CircleCheckIcon className="w-4 h-4 text-[#F59E0B] shrink-0" />
                                <span>{course.is_test_version ? t('Certificate opens after testing') : t('Course Certificate')}</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
