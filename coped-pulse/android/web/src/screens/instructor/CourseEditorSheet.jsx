import React, { useEffect, useState } from 'react';
import { Article, BookOpenText, PencilSimple, Plus, Stack, Trash, UploadSimple, VideoCamera } from '@phosphor-icons/react';
import { BottomSheet } from '../../components/BottomSheet';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { MaterialIcon } from '../../components/MaterialsCard';
import { freeModuleSetting, isModCeria, trialModuleCount } from '../../config/learningConfig';
import {
  COURSE_CATEGORIES,
  CUSTOM_CATEGORY,
  COURSE_MODES,
  createCourse,
  deleteMaterial,
  deleteModule,
  deleteReadingPage,
  getReadingPages,
  updateCourse,
  uploadMaterial,
} from '../../data/courseStore';
import { MATERIAL_ACCEPT, MAX_MATERIAL_BYTES } from '../../data/fileStore';
import { detachForumsFromModule, getDiscussionForums, useForumVersion } from '../../data/forumStore';
import { useI18n } from '../../i18n/I18nContext';
import { deleteAssignmentsForModule, getAssignmentsForCourse, useAssignmentVersion } from '../../data/assignmentStore';
import { AssignmentManager, formatFileSize } from './AssignmentManager';
import { ForumManager } from './ForumManager';
import { ChipGroup, FieldError, inputCls, labelCls, SegmentedTabs, ToggleSwitch } from './instructorUi';
import { ModuleFormSheet } from './ModuleFormSheet';
import { ReadingPageSheet } from './ReadingPageSheet';

const MODE_KEYS = {
  'self-paced': 'instructor.modeSelfPaced',
  hybrid: 'instructor.modeHybrid',
  live: 'instructor.modeLive',
};

function formFromCourse(course) {
  if (!course) {
    return {
      title: '',
      categoryId: COURSE_CATEGORIES[0].id,
      customCategory: '',
      mode: 'self-paced',
      fee: '0',
      description: '',
      published: false,
    };
  }
  return {
    title: course.title || '',
    categoryId: course.categoryId || COURSE_CATEGORIES[0].id,
    customCategory: course.categoryId === CUSTOM_CATEGORY.id ? course.topic || '' : '',
    mode: course.mode || 'self-paced',
    fee: String(course.billingType === 'free' ? 0 : Number(course.price || 0)),
    description: course.shortDesc || '',
    published: course.published !== false,
    // Undefined until the instructor chooses, so the starting value can still follow the category.
    modCeria: course.modCeria,
    freeModules: course.freeModules,
  };
}

function ModuleManager({ course, onAddModule, onEditModule, onDeleteModule, onAddPage, onEditPage, onDeletePage, onDeleteMaterial, onNotify }) {
  const { t } = useI18n();
  const [upload, setUpload] = useState(null); // { moduleId, error } — no error while the file is being saved
  const isUploading = Boolean(upload && !upload.error);

  const pickMaterial = async (e, mod) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUpload({ moduleId: mod.id });
    const problem = await uploadMaterial(course.id, mod.id, file);
    setUpload(problem && { moduleId: mod.id, error: t(`material.err.${problem}`, { size: formatFileSize(MAX_MATERIAL_BYTES) }) });
    if (!problem) onNotify?.(t('material.toastAdded'));
  };

  const modules = course.syllabusModules || [];

  return (
    <div className="space-y-3">
      {modules.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5" data-testid="modules-empty">
          <Stack size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">{t('instructor.noModulesTitle')}</p>
          <p className="text-[12px] text-[var(--text-secondary)]">{t('instructor.noModulesDesc')}</p>
        </div>
      ) : (
        <>
        <p className="text-[12px] text-[var(--text-secondary)]">{t('trial.instructorNote', { count: trialModuleCount(course) })}</p>
        <ol className="space-y-2" aria-label={t('instructor.modulesHeading')} data-testid="module-list">
          {modules.map((mod, idx) => (
            <li key={mod.id} data-module-id={mod.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2">
              <div className="flex items-center gap-3">
              <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] font-mono text-[12px] font-bold flex items-center justify-center shrink-0">
                {idx + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-display text-[13px] font-semibold text-[var(--text-primary)] line-clamp-2">{mod.title}</p>
                <p className="text-[11.5px] text-[var(--text-muted)] inline-flex items-center gap-1 mt-0.5">
                  {mod.videoUrl ? (
                    <VideoCamera size={13} weight="bold" aria-hidden="true" />
                  ) : (
                    <Article size={13} weight="bold" aria-hidden="true" />
                  )}
                  <span>
                    {mod.videoUrl ? t('instructor.moduleVideo') : t('instructor.moduleNotes')} · {mod.duration}
                  </span>
                </p>
              </div>
              <button
                type="button"
                data-action="edit-module"
                onClick={() => onEditModule(mod)}
                aria-label={t('instructor.editModuleAria', { title: mod.title })}
                className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
              >
                <PencilSimple size={16} weight="bold" aria-hidden="true" />
              </button>
              <button
                type="button"
                data-action="delete-module"
                onClick={() => onDeleteModule(mod)}
                aria-label={t('instructor.deleteModuleAria', { title: mod.title })}
                className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
              >
                <Trash size={16} weight="bold" aria-hidden="true" />
              </button>
              </div>

              {getReadingPages(mod).length > 0 && (
                <ul className="space-y-1.5 pl-10" aria-label={t('page.listAria', { title: mod.title })}>
                  {getReadingPages(mod).map((page) => (
                    <li key={page.id} data-page-id={page.id} className="flex items-center gap-2">
                      <BookOpenText size={14} weight="bold" className="text-[var(--accent-text)] shrink-0" aria-hidden="true" />
                      <span className="min-w-0 flex-1 text-[12.5px] text-[var(--text-primary)] truncate">{page.title}</span>
                      <button
                        type="button"
                        data-action="edit-page"
                        onClick={() => onEditPage(mod, page)}
                        aria-label={t('page.editAria', { title: page.title })}
                        className="pressable w-8 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
                      >
                        <PencilSimple size={14} weight="bold" aria-hidden="true" />
                      </button>
                      <button
                        type="button"
                        data-action="delete-page"
                        onClick={() => onDeletePage(mod, page)}
                        aria-label={t('page.deleteAria', { title: page.title })}
                        className="pressable w-8 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
                      >
                        <Trash size={14} weight="bold" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              {mod.materials?.length > 0 && (
                <ul className="space-y-1.5 pl-10" aria-label={t('material.listAria', { title: mod.title })}>
                  {mod.materials.map((material) => (
                    <li key={material.id} data-material-id={material.id} className="flex items-center gap-2">
                      <MaterialIcon fileName={material.fileName} size={16} />
                      <span className="min-w-0 flex-1 text-[12.5px] text-[var(--text-primary)] truncate">{material.fileName}</span>
                      <span className="shrink-0 text-[11.5px] text-[var(--text-secondary)]">{formatFileSize(material.size)}</span>
                      <button
                        type="button"
                        data-action="delete-material"
                        onClick={() => onDeleteMaterial(mod, material)}
                        aria-label={t('material.deleteAria', { name: material.fileName })}
                        className="pressable w-8 h-8 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
                      >
                        <Trash size={14} weight="bold" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              )}

              <div className="ml-10 flex flex-wrap gap-2">
              <button
                type="button"
                data-action="add-page"
                onClick={() => onAddPage(mod)}
                className="pressable inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[var(--bg-surface)] text-[12px] font-display font-semibold text-[var(--accent-text)]"
              >
                <Plus size={13} weight="bold" aria-hidden="true" />
                <span>{t('page.add')}</span>
              </button>
              <label
                className={`pressable relative inline-flex items-center gap-1.5 h-8 px-2.5 rounded-lg bg-[var(--bg-surface)] text-[12px] font-display font-semibold text-[var(--accent-text)] cursor-pointer focus-within:ring-2 focus-within:ring-[var(--accent-primary)] ${isUploading ? 'opacity-60' : ''}`}
              >
                <UploadSimple size={13} weight="bold" aria-hidden="true" />
                <span>{isUploading && upload.moduleId === mod.id ? t('material.uploading') : t('material.upload')}</span>
                <input type="file" accept={MATERIAL_ACCEPT} disabled={isUploading} onChange={(e) => pickMaterial(e, mod)} className="sr-only" data-testid="upload-material" />
              </label>
              </div>
              {upload?.moduleId === mod.id && <div className="ml-10"><FieldError message={upload.error} /></div>}
            </li>
          ))}
        </ol>
        </>
      )}

      <button
        type="button"
        data-action="add-module"
        onClick={onAddModule}
        className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-container-high)] text-[var(--accent-text)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <Plus size={16} weight="bold" aria-hidden="true" />
        <span>{t('instructor.addModuleCta')}</span>
      </button>

    </div>
  );
}

export function CourseEditorSheet({
  open,
  course,
  user,
  initialView = 'details',
  onClose,
  onSaved,
  onNotify,
  onRequestDelete,
  onModuleDeleted,
}) {
  const { t } = useI18n();
  const isEdit = Boolean(course);
  const [view, setView] = useState(initialView);
  const [form, setForm] = useState(() => formFromCourse(course));
  const [errors, setErrors] = useState({});
  // Nested sheets render as siblings of the editor sheet (a translated ancestor would
  // otherwise become the containing block for their fixed positioning).
  const [moduleForm, setModuleForm] = useState({ open: false, moduleId: null });
  const [pendingDelete, setPendingDelete] = useState(null);
  const [pageForm, setPageForm] = useState({ open: false, moduleId: null, pageId: null });
  const [pendingPageDelete, setPendingPageDelete] = useState(null);
  const [pendingMaterialDelete, setPendingMaterialDelete] = useState(null);
  useForumVersion();
  useAssignmentVersion();
  const modules = course?.syllabusModules || [];
  // Deleting a chapter inside the trial moves the first locked one into it.
  const trialCount = trialModuleCount(course);
  const freedModule = pendingDelete && modules.indexOf(pendingDelete) < trialCount ? modules[trialCount] : null;
  const editingModule = moduleForm.moduleId ? modules.find((m) => m.id === moduleForm.moduleId) || null : null;
  const editingPage = pageForm.pageId
    ? getReadingPages(modules.find((m) => m.id === pageForm.moduleId)).find((p) => p.id === pageForm.pageId) || null
    : null;
  const forumCount = course ? getDiscussionForums(course.id, { includeHidden: true }).length : 0;
  const assignmentCount = course ? getAssignmentsForCourse(course.id, { includeHidden: true }).length : 0;

  useEffect(() => {
    if (!open) {
      setModuleForm({ open: false, moduleId: null });
      setPendingDelete(null);
      setPageForm({ open: false, moduleId: null, pageId: null });
      setPendingPageDelete(null);
      setPendingMaterialDelete(null);
    }
  }, [open]);

  useEffect(() => {
    if (open) {
      setForm(formFromCourse(course));
      setErrors({});
      setView(course ? initialView : 'details');
    }
    // Reset only when the sheet opens, switches course or view request
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, course?.id, initialView]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  // The course as it would be saved now, to show the starting values of settings nobody has chosen yet.
  const draft = { ...course, title: form.title, audience: form.categoryId === 'school' ? 'school' : 'career', modCeria: form.modCeria, freeModules: form.freeModules };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = t('instructor.errTitle');
    if (form.description.trim().length < 10) next.description = t('instructor.errDescription');
    const customName = form.customCategory.trim();
    if (form.categoryId === CUSTOM_CATEGORY.id && (customName.length < 2 || customName.length > 40)) {
      next.customCategory = t('instructor.errCustomCategory');
    }
    const feeNum = Number(form.fee);
    if (form.fee === '' || Number.isNaN(feeNum) || feeNum < 0) next.fee = t('instructor.errFee');
    if (form.freeModules === '') next.freeModules = t('instructor.errFreeModules');
    if (form.published && !modules.length && !(isEdit && course.published !== false)) {
      next.published = t('instructor.errPublishEmpty');
    }
    setErrors(next);
    if (Object.keys(next).length) return;
    if (isEdit) {
      updateCourse(course.id, form);
      onSaved?.(course.id, false);
    } else {
      const id = createCourse(form, { ownerName: user?.name, ownerEmail: user?.email });
      onSaved?.(id, true);
    }
  };

  return (
    <>
    <BottomSheet
      open={open}
      onClose={onClose}
      title={isEdit ? t('instructor.editCourse') : t('instructor.newCourse')}
    >
      <div className="max-h-[72dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 pb-1 space-y-4" data-testid="course-editor">
        {isEdit && (
          <SegmentedTabs
            ariaLabel={t('instructor.editCourse')}
            value={view}
            onChange={setView}
            items={[
              { id: 'details', label: t('instructor.tabDetails') },
              { id: 'modules', label: t('instructor.tabModules', { count: (course.syllabusModules || []).length }) },
              { id: 'discussions', label: t('forum.tabDiscussions', { count: forumCount }) },
              { id: 'assignments', label: t('assign.tab', { count: assignmentCount }) },
            ]}
          />
        )}

        {view === 'assignments' && isEdit ? (
          <AssignmentManager course={course} user={user} onNotify={onNotify} />
        ) : view === 'discussions' && isEdit ? (
          <ForumManager course={course} user={user} onNotify={onNotify} />
        ) : view === 'modules' && isEdit ? (
          <ModuleManager
            course={course}
            onAddModule={() => setModuleForm({ open: true, moduleId: null })}
            onEditModule={(mod) => setModuleForm({ open: true, moduleId: mod.id })}
            onDeleteModule={(mod) => setPendingDelete(mod)}
            onAddPage={(mod) => setPageForm({ open: true, moduleId: mod.id, pageId: null })}
            onEditPage={(mod, page) => setPageForm({ open: true, moduleId: mod.id, pageId: page.id })}
            onDeletePage={(mod, page) => setPendingPageDelete({ moduleId: mod.id, page })}
            onDeleteMaterial={(mod, material) => setPendingMaterialDelete({ moduleId: mod.id, material })}
            onNotify={onNotify}
          />
        ) : (
          <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
            <div>
              <label htmlFor="course-title" className={labelCls}>{t('instructor.fieldTitle')}</label>
              <input id="course-title" className={inputCls} value={form.title} onChange={(e) => update({ title: e.target.value })} placeholder={t('instructor.fieldTitlePh')} />
              <FieldError message={errors.title} />
            </div>

            <ChipGroup
              legend={t('instructor.fieldCategory')}
              value={form.categoryId}
              onChange={(categoryId) => update({ categoryId })}
              options={[...COURSE_CATEGORIES, CUSTOM_CATEGORY].map((c) => ({ value: c.id, label: t(c.labelKey) }))}
            >
              {form.categoryId === CUSTOM_CATEGORY.id && (
                <div className="mt-2.5">
                  <label htmlFor="course-custom-category" className={labelCls}>{t('instructor.fieldCustomCategory')}</label>
                  <input
                    id="course-custom-category"
                    className={inputCls}
                    maxLength={40}
                    value={form.customCategory}
                    onChange={(e) => update({ customCategory: e.target.value })}
                    placeholder={t('instructor.fieldCustomCategoryPh')}
                  />
                  <FieldError message={errors.customCategory} />
                </div>
              )}
            </ChipGroup>

            <div className="grid grid-cols-[7.5rem_1fr] gap-3">
              <div>
                <label htmlFor="course-fee" className={labelCls}>{t('instructor.fieldFee')}</label>
                <input
                  id="course-fee"
                  inputMode="numeric"
                  className={inputCls}
                  value={form.fee}
                  onChange={(e) => update({ fee: e.target.value.replace(/[^\d]/g, '') })}
                  placeholder="0"
                />
                <FieldError message={errors.fee} />
              </div>
              <p className="self-end pb-2.5 text-[11.5px] leading-snug text-[var(--text-muted)]">{t('instructor.feeHint')}</p>
            </div>

            <div className="grid grid-cols-[7.5rem_1fr] gap-3">
              <div>
                <label htmlFor="course-free-modules" className={labelCls}>{t('instructor.fieldFreeModules')}</label>
                <input
                  id="course-free-modules"
                  inputMode="numeric"
                  maxLength={2}
                  className={inputCls}
                  value={freeModuleSetting(draft)}
                  onChange={(e) => update({ freeModules: e.target.value.replace(/[^\d]/g, '') })}
                  aria-describedby="course-free-modules-hint"
                />
                <FieldError message={errors.freeModules} />
              </div>
              <p id="course-free-modules-hint" className="self-end pb-1 text-[11.5px] leading-snug text-[var(--text-muted)]">{t('instructor.freeModulesHint')}</p>
            </div>

            <fieldset>
              <legend className={labelCls}>{t('instructor.fieldMode')}</legend>
              <div className="flex gap-2" role="radiogroup">
                {COURSE_MODES.map((mode) => {
                  const active = form.mode === mode;
                  return (
                    <button
                      key={mode}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => update({ mode })}
                      className={`pressable flex-1 h-10 rounded-xl text-[12.5px] font-display border transition-colors ${
                        active
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-text)] font-semibold'
                          : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-secondary)] font-medium'
                      }`}
                    >
                      {t(MODE_KEYS[mode])}
                    </button>
                  );
                })}
              </div>
            </fieldset>

            <div>
              <label htmlFor="course-desc" className={labelCls}>{t('instructor.fieldDescription')}</label>
              <textarea
                id="course-desc"
                rows={3}
                className={`${inputCls} h-auto py-2.5 resize-none`}
                value={form.description}
                onChange={(e) => update({ description: e.target.value })}
                placeholder={t('instructor.fieldDescriptionPh')}
              />
              <FieldError message={errors.description} />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)]">
              <div className="min-w-0">
                <label htmlFor="course-mod-ceria" className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">
                  {t('instructor.fieldModCeria')}
                </label>
                <p className="text-[11.5px] text-[var(--text-muted)]">{t('instructor.modCeriaHint')}</p>
              </div>
              <ToggleSwitch
                id="course-mod-ceria"
                checked={isModCeria(draft)}
                onChange={(modCeria) => update({ modCeria })}
                label={t('instructor.fieldModCeria')}
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)]">
              <div className="min-w-0">
                <label htmlFor="course-published" className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">
                  {t('instructor.fieldPublished')}
                </label>
                <p className="text-[11.5px] text-[var(--text-muted)]">{t('instructor.publishedHint')}</p>
              </div>
              <ToggleSwitch
                id="course-published"
                checked={form.published}
                onChange={(published) => update({ published })}
                label={t('instructor.fieldPublished')}
              />
            </div>
            <FieldError message={errors.published} />

            <div className="flex gap-2 pt-1">
              <button
                type="button"
                onClick={onClose}
                className="pressable flex-1 h-12 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
              >
                {t('common.cancel')}
              </button>
              <button
                type="submit"
                className="pressable flex-[2] h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold"
              >
                {isEdit ? t('instructor.saveChanges') : t('instructor.createCta')}
              </button>
            </div>

            {isEdit && (
              <button
                type="button"
                data-action="delete-course-from-editor"
                onClick={() => onRequestDelete?.(course)}
                className="pressable w-full h-11 rounded-xl bg-[var(--danger-tint)] text-[var(--danger)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
              >
                <Trash size={16} weight="bold" aria-hidden="true" />
                <span>{t('instructor.deleteCourse')}</span>
              </button>
            )}
          </form>
        )}
      </div>
    </BottomSheet>

    <ModuleFormSheet
      open={moduleForm.open}
      courseId={course?.id}
      module={editingModule}
      onClose={() => setModuleForm((prev) => ({ ...prev, open: false }))}
      onSaved={(wasEdit) => {
        setModuleForm((prev) => ({ ...prev, open: false }));
        onNotify?.(wasEdit ? t('instructor.toastModuleUpdated') : t('instructor.toastModuleAdded'));
      }}
    />

    <ConfirmDialog
      open={Boolean(pendingDelete)}
      title={t('instructor.deleteModuleTitle')}
      message={[
        t('instructor.deleteModuleMsg', { title: pendingDelete?.title || '' }),
        freedModule && t('trial.deleteNote', { title: freedModule.title }),
      ]
        .filter(Boolean)
        .join(' ')}
      confirmLabel={t('common.delete')}
      onClose={() => setPendingDelete(null)}
      onConfirm={() => {
        if (!pendingDelete || !course) return;
        deleteModule(course.id, pendingDelete.id);
        detachForumsFromModule(course.id, pendingDelete.id);
        deleteAssignmentsForModule(course.id, pendingDelete.id);
        onModuleDeleted?.(course.id, pendingDelete.id);
        onNotify?.(t('instructor.toastModuleDeleted'));
      }}
    />

    <ReadingPageSheet
      open={pageForm.open}
      courseId={course?.id}
      moduleId={pageForm.moduleId}
      page={editingPage}
      onClose={() => setPageForm((prev) => ({ ...prev, open: false }))}
      onSaved={(wasEdit) => {
        setPageForm((prev) => ({ ...prev, open: false }));
        onNotify?.(wasEdit ? t('page.toastUpdated') : t('page.toastAdded'));
      }}
    />

    <ConfirmDialog
      open={Boolean(pendingPageDelete)}
      title={t('page.deleteTitle')}
      message={t('page.deleteMsg', { title: pendingPageDelete?.page?.title || '' })}
      confirmLabel={t('common.delete')}
      onClose={() => setPendingPageDelete(null)}
      onConfirm={() => {
        if (!pendingPageDelete || !course) return;
        deleteReadingPage(course.id, pendingPageDelete.moduleId, pendingPageDelete.page.id);
        onNotify?.(t('page.toastDeleted'));
      }}
    />

    <ConfirmDialog
      open={Boolean(pendingMaterialDelete)}
      title={t('material.deleteTitle')}
      message={t('material.deleteMsg', { name: pendingMaterialDelete?.material?.fileName || '' })}
      confirmLabel={t('common.delete')}
      onClose={() => setPendingMaterialDelete(null)}
      onConfirm={() => {
        if (!pendingMaterialDelete || !course) return;
        deleteMaterial(course.id, pendingMaterialDelete.moduleId, pendingMaterialDelete.material.id);
        onNotify?.(t('material.toastDeleted'));
      }}
    />
    </>
  );
}
