import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle,
  Circle,
} from '@phosphor-icons/react';
import { SubjectIcon } from '../components/SubjectVisual';
import { getPlanarTokens } from '../components/PlanarCourseCard';
import { COURSES } from '../data/curriculum';
import { useI18n } from '../i18n/I18nContext';

export function CourseFocusOnboardingScreen({
  learnerName = '',
  initialSelectedIds = [],
  onComplete,
  onSkip,
}) {
  const { t, lang, len } = useI18n();
  const [selectedIds, setSelectedIds] = useState(() =>
    Array.from(
      new Set(
        (initialSelectedIds || []).filter((id) =>
          COURSES.some((course) => course.id === id)
        )
      )
    )
  );

  const groupedCourses = useMemo(
    () => [
      {
        id: 'school',
        titleKey: 'onboarding.schoolSection',
        courses: COURSES.filter((course) => course.audience === 'school'),
      },
      {
        id: 'career',
        titleKey: 'onboarding.careerSection',
        courses: COURSES.filter((course) => course.audience === 'career'),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps -- COURSES changes with the language
    [lang]
  );

  const toggleCourse = (courseId) => {
    setSelectedIds((prev) =>
      prev.includes(courseId)
        ? prev.filter((id) => id !== courseId)
        : [...prev, courseId]
    );
  };

  const firstName = learnerName.trim().split(' ')[0];

  return (
    <div
      className="fixed inset-0 z-[65] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
      role="dialog"
      aria-modal="true"
      aria-label={t('onboarding.title')}
    >
      {/* Scrollable Body matching Stitch Course Focus Onboarding */}
      <div
        className="flex-1 min-h-0 overflow-y-auto scroll-contain no-scrollbar px-4 pb-32 flex flex-col gap-6"
        style={{ paddingTop: 'max(1.5rem, env(safe-area-inset-top, 1.5rem))' }}
      >
        {/* Top Progress Dots & Skip */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5" aria-hidden="true">
            <span className="w-6 h-1.5 rounded-full bg-[var(--accent-primary)]" />
            <span className="w-6 h-1.5 rounded-full bg-[var(--accent-primary)]" />
            <span className="w-2 h-1.5 rounded-full bg-[var(--bg-container)]" />
          </div>
          <button
            type="button"
            onClick={onSkip}
            className="text-[13px] font-medium text-[var(--text-muted)] hover:text-[var(--text-primary)] px-2 py-1"
          >
            {t('common.skip')}
          </button>
        </div>

        {/* Header */}
        <div className="flex flex-col gap-1.5">
          <h1 className="font-display text-[24px] leading-8 font-bold tracking-tight text-[var(--text-primary)]">
            {firstName
              ? t('onboarding.titleNamed', { name: firstName })
              : t('onboarding.title')}
          </h1>
          <p className="text-[13px] leading-5 text-[var(--text-secondary)]">
            {t('onboarding.subtitle')}
          </p>
        </div>

        {/* Grouped Selectable Rows */}
        {groupedCourses.map(({ id, titleKey, courses }) => (
          <section key={id} className="flex flex-col gap-3">
            <h2 className="font-display text-[17px] leading-6 font-bold text-[var(--text-primary)]">
              {t(titleKey)}
            </h2>

            <div className="flex flex-col gap-2.5">
              {courses.map((course) => {
                const selected = selectedIds.includes(course.id);
                const tok = getPlanarTokens(course.colorKey);
                const isCommercial =
                  course.billingType !== 'free' && Number(course.price || 0) > 0;

                return (
                  <button
                    key={course.id}
                    type="button"
                    role="checkbox"
                    aria-checked={selected}
                    onClick={() => toggleCourse(course.id)}
                    className={`pressable w-full bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated flex items-center justify-between gap-3 text-left ${
                      selected
                        ? 'ring-2 ring-[var(--accent-primary)]'
                        : 'border border-[var(--border-hairline)]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor: selected ? 'var(--bg-subtle)' : tok.pillBg,
                          color: selected ? 'var(--accent-text)' : tok.text,
                        }}
                      >
                        <SubjectIcon subjectKey={course.subjectKey} size={20} weight="duotone" />
                      </div>
                      <div className="flex flex-col min-w-0">
                        <span className="font-display text-[14.5px] font-semibold text-[var(--text-primary)] truncate">
                          {course.title}
                        </span>
                        <span className="text-[12.5px] text-[var(--text-secondary)] truncate">
                          {course.level} · {len(course.duration)} ·{' '}
                          {isCommercial ? `RM ${course.price}` : t('common.free')}
                        </span>
                      </div>
                    </div>

                    {selected ? (
                      <CheckCircle
                        size={22}
                        weight="fill"
                        className="text-[var(--accent-primary)] shrink-0"
                        aria-hidden="true"
                      />
                    ) : (
                      <Circle
                        size={22}
                        weight="regular"
                        className="text-[var(--border-strong)] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Sticky Bottom CTA */}
      <footer
        className="fixed bottom-0 inset-x-0 z-50 max-w-[430px] mx-auto footer-translucent px-4 pt-3 border-t border-[var(--border-hairline)]/60"
        style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
      >
        <div className="flex flex-col gap-2">
          <button
            type="button"
            disabled={selectedIds.length === 0}
            onClick={() => onComplete(selectedIds)}
            className="pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[15px] font-semibold flex items-center justify-center gap-2 disabled:opacity-45"
          >
            <span>
              {selectedIds.length > 0
                ? t('onboarding.continueWithCount', { count: selectedIds.length })
                : t('onboarding.continueEmpty')}
            </span>
            {selectedIds.length > 0 && <ArrowRight size={17} weight="bold" aria-hidden="true" />}
          </button>

          {selectedIds.length === 0 && (
            <button
              type="button"
              onClick={onSkip}
              className="w-full h-10 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-secondary)] font-display text-xs font-semibold"
            >
              {t('onboarding.skipExplore')}
            </button>
          )}
        </div>
      </footer>
    </div>
  );
}
