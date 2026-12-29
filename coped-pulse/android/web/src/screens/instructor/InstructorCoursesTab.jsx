import React, { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ChalkboardTeacher, ClipboardText, PencilSimple, Plus, Stack, Trash, UsersThree } from '@phosphor-icons/react';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { CourseTileThumb } from '../../components/CourseThumb';
import { deleteCourse, setCoursePublished } from '../../data/courseStore';
import { countSubmissions, getAssignmentsForCourse, useAssignmentVersion } from '../../data/assignmentStore';
import { useI18n } from '../../i18n/I18nContext';
import { CourseEditorSheet } from './CourseEditorSheet';
import {
  FilterPill,
  formatFee,
  SCREEN_PADDING_STYLE,
  StatusBadge,
  ToggleSwitch,
} from './instructorUi';

export function InstructorCoursesTab({
  user,
  courses,
  enrollmentRows,
  openCreateRequest = 0,
  gradeFocusRequest = 0,
  onNotify,
  onCourseDeleted,
  onModuleDeleted,
}) {
  const { t } = useI18n();
  const [filter, setFilter] = useState('all');
  const [editor, setEditor] = useState({ open: false, courseId: null, view: 'details' });
  const [pendingDelete, setPendingDelete] = useState(null);

  // Dashboard "+ Create Course" opens the editor via a bumped request counter.
  useEffect(() => {
    if (openCreateRequest > 0) setEditor({ open: true, courseId: null, view: 'details' });
  }, [openCreateRequest]);

  const assignmentVersion = useAssignmentVersion();
  /** Ungraded submissions per course id. */
  const toGradeByCourse = useMemo(() => {
    const map = {};
    courses.forEach((c) => {
      const n = getAssignmentsForCourse(c.id, { includeHidden: true }).reduce(
        (sum, a) => sum + countSubmissions(a.id).needsGrading,
        0
      );
      if (n > 0) map[c.id] = n;
    });
    return map;
    // assignmentVersion re-derives after submissions and grading
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [courses, assignmentVersion]);

  const counts = useMemo(() => {
    const published = courses.filter((c) => c.published !== false).length;
    const toGrade = Object.values(toGradeByCourse).reduce((a, b) => a + b, 0);
    return { all: courses.length, published, draft: courses.length - published, toGrade };
  }, [courses, toGradeByCourse]);

  // Dashboard "Submissions to grade": show only courses with ungraded work; open it directly when there is one.
  useEffect(() => {
    if (gradeFocusRequest <= 0) return;
    const ids = Object.keys(toGradeByCourse);
    setFilter(ids.length > 0 ? 'grade' : 'all');
    if (ids.length === 1) setEditor({ open: true, courseId: ids[0], view: 'assignments' });
    // Only react to a new request
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gradeFocusRequest]);

  // Leave the filter once everything is graded
  useEffect(() => {
    if (filter === 'grade' && counts.toGrade === 0) setFilter('all');
  }, [filter, counts.toGrade]);

  const visible = useMemo(() => {
    if (filter === 'grade') return courses.filter((c) => toGradeByCourse[c.id]);
    if (filter === 'published') return courses.filter((c) => c.published !== false);
    if (filter === 'draft') return courses.filter((c) => c.published === false);
    return courses;
  }, [courses, filter, toGradeByCourse]);

  const learnersByCourse = useMemo(() => {
    const map = {};
    enrollmentRows.forEach((r) => {
      map[r.courseId] = (map[r.courseId] || 0) + 1;
    });
    return map;
  }, [enrollmentRows]);

  const editingCourse = editor.courseId ? courses.find((c) => c.id === editor.courseId) || null : null;

  const openEditor = (courseId, view = 'details') => setEditor({ open: true, courseId, view });

  const handleTogglePublished = (course, next) => {
    if (next && !course.syllabusModules?.length) {
      onNotify?.(t('instructor.errPublishEmpty'));
      return;
    }
    setCoursePublished(course.id, next);
    onNotify?.(next ? t('instructor.toastPublished') : t('instructor.toastUnpublished'));
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const { id } = pendingDelete;
    setEditor((prev) => (prev.courseId === id ? { open: false, courseId: null, view: 'details' } : prev));
    deleteCourse(id);
    onCourseDeleted?.(id);
    onNotify?.(t('instructor.toastCourseDeleted'));
  };

  return (
    <div className="h-full overflow-y-auto scroll-contain no-scrollbar px-4 bg-[var(--bg-canvas)]" style={SCREEN_PADDING_STYLE}>
      <div className="flex flex-col w-full space-y-4">
        <div className="flex items-center justify-between gap-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar" role="group" aria-label={t('instructor.filterAria')}>
            {[
              { id: 'all', label: t('instructor.filterAll', { count: counts.all }) },
              { id: 'published', label: t('instructor.filterPublished', { count: counts.published }) },
              { id: 'draft', label: t('instructor.filterDraft', { count: counts.draft }) },
              ...(counts.toGrade > 0 ? [{ id: 'grade', label: t('instructor.filterToGrade', { count: counts.toGrade }) }] : []),
            ].map((p) => (
              <FilterPill key={p.id} active={filter === p.id} onClick={() => setFilter(p.id)} data-filter={p.id}>
                {p.label}
              </FilterPill>
            ))}
          </div>
          <button
            type="button"
            onClick={() => openEditor(null)}
            aria-label={t('instructor.createCourse')}
            className="pressable w-10 h-10 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center shrink-0"
          >
            <Plus size={19} weight="bold" aria-hidden="true" />
          </button>
        </div>

        {visible.length === 0 ? (
          <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/70 p-7 text-center space-y-3 card-elevated">
            <div className="w-12 h-12 mx-auto rounded-full bg-[var(--bg-subtle)] text-[var(--accent-text)] flex items-center justify-center">
              <ChalkboardTeacher size={24} weight="duotone" aria-hidden="true" />
            </div>
            <h2 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{t('instructor.emptyCoursesTitle')}</h2>
            <p className="text-[13px] text-[var(--text-secondary)]">{t('instructor.emptyCoursesDesc')}</p>
          </section>
        ) : (
          <ul className="flex flex-col gap-3" data-testid="instructor-course-list">
            {visible.map((course) => {
              const published = course.published !== false;
              const moduleCount = (course.syllabusModules || []).length;
              const learnerCount = learnersByCourse[course.id] || 0;
              return (
                <li key={course.id}>
                  <article
                    className="w-full p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated flex flex-col gap-3"
                    data-course-id={course.id}
                  >
                    <button
                      type="button"
                      onClick={() => openEditor(course.id)}
                      className="pressable flex gap-3 text-left w-full"
                    >
                      <CourseTileThumb course={course} />
                      <div className="min-w-0 flex-1 flex flex-col gap-1.5">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <StatusBadge published={published} t={t} />
                          <span className="font-mono text-[11px] font-semibold text-[var(--text-secondary)]">
                            {formatFee(course, t)}
                          </span>
                        </div>
                        <h3 className="font-display text-[14px] leading-snug font-semibold text-[var(--text-primary)] line-clamp-2">
                          {course.title}
                        </h3>
                        <p className="text-[11.5px] text-[var(--text-muted)] inline-flex items-center gap-2.5 flex-wrap">
                          <span className={`inline-flex items-center gap-1 ${moduleCount === 0 ? 'text-[var(--warm-text)] font-semibold' : ''}`}>
                            <Stack size={13} weight="bold" aria-hidden="true" />
                            {moduleCount === 0
                              ? t('instructor.noModulesShort')
                              : t(moduleCount === 1 ? 'common.moduleSingle' : 'common.modules', { count: moduleCount })}
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <UsersThree size={13} weight="bold" aria-hidden="true" />
                            {t(learnerCount === 1 ? 'instructor.learnerCountSingle' : 'instructor.learnerCount', { count: learnerCount })}
                          </span>
                        </p>
                      </div>
                    </button>

                    {toGradeByCourse[course.id] > 0 && (
                      <button
                        type="button"
                        data-action="grade-course"
                        onClick={() => openEditor(course.id, 'assignments')}
                        className="pressable w-full h-10 px-3 rounded-xl bg-[var(--warm-tint)] text-[var(--warm-text)] border border-[var(--warm-border)] text-[12.5px] font-display font-semibold inline-flex items-center gap-2"
                      >
                        <ClipboardText size={16} weight="bold" aria-hidden="true" />
                        <span className="flex-1 text-left">{t('instructor.toGradeBadge', { count: toGradeByCourse[course.id] })}</span>
                        <ArrowRight size={15} weight="bold" aria-hidden="true" />
                      </button>
                    )}

                    <div className="flex items-center gap-2 pt-2.5 border-t border-[var(--border-hairline)]">
                      <button
                        type="button"
                        data-action="edit-course"
                        onClick={() => openEditor(course.id)}
                        className="pressable h-9 px-3 rounded-lg bg-[var(--bg-subtle)] text-[var(--accent-text)] text-[12.5px] font-display font-semibold inline-flex items-center gap-1.5"
                      >
                        <PencilSimple size={15} weight="bold" aria-hidden="true" />
                        <span>{t('common.edit')}</span>
                      </button>
                      <button
                        type="button"
                        data-action="delete-course"
                        onClick={() => setPendingDelete(course)}
                        className="pressable h-9 px-3 rounded-lg bg-[var(--danger-tint)] text-[var(--danger)] text-[12.5px] font-display font-semibold inline-flex items-center gap-1.5"
                      >
                        <Trash size={15} weight="bold" aria-hidden="true" />
                        <span>{t('common.delete')}</span>
                      </button>
                      <div className="ml-auto flex items-center gap-2">
                        <span className="text-[11.5px] font-display font-medium text-[var(--text-muted)]">
                          {t('instructor.fieldPublished')}
                        </span>
                        <ToggleSwitch
                          checked={published}
                          onChange={(next) => handleTogglePublished(course, next)}
                          label={t('instructor.togglePublishAria', { title: course.title })}
                        />
                      </div>
                    </div>
                  </article>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <CourseEditorSheet
        open={editor.open}
        course={editingCourse}
        user={user}
        initialView={editor.view}
        onNotify={onNotify}
        onModuleDeleted={onModuleDeleted}
        onRequestDelete={(course) => setPendingDelete(course)}
        onClose={() => setEditor((prev) => ({ ...prev, open: false }))}
        onSaved={(id, isNew) => {
          onNotify?.(isNew ? t('instructor.toastCreated') : t('instructor.toastSaved'));
          if (isNew) {
            setFilter('all');
            setEditor({ open: true, courseId: id, view: 'modules' });
          } else {
            setEditor((prev) => ({ ...prev, open: false }));
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('instructor.deleteCourseTitle')}
        message={t('instructor.deleteCourseMsg')}
        confirmLabel={t('common.delete')}
        onClose={() => setPendingDelete(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
