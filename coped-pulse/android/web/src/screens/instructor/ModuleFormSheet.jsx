import React, { useEffect, useState } from 'react';
import { BottomSheet } from '../../components/BottomSheet';
import { addModule, moduleToForm, updateModule } from '../../data/courseStore';
import { useI18n } from '../../i18n/I18nContext';
import { FieldError, inputCls, labelCls } from './instructorUi';

const URL_PATTERN = /^https?:\/\/\S+$/i;
const EMPTY_FORM = { title: '', summary: '', duration: '15 min', videoUrl: '', notes: '' };

/**
 * Add / edit a module. Nothing is written to the course store until Save.
 * `module` null = add mode; otherwise the form is pre-filled from that module.
 */
export function ModuleFormSheet({ open, courseId, module = null, onClose, onSaved }) {
  const { t } = useI18n();
  const isEdit = Boolean(module);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (open) {
      setForm(module ? moduleToForm(module) : EMPTY_FORM);
      setErrors({});
    }
    // Reset only when the sheet opens or targets another module
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, module?.id]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = t('instructor.errModuleTitle');
    if (form.videoUrl.trim() && !URL_PATTERN.test(form.videoUrl.trim())) next.videoUrl = t('instructor.errVideoUrl');
    setErrors(next);
    if (Object.keys(next).length) return;
    if (isEdit) {
      updateModule(courseId, module.id, form);
    } else {
      addModule(courseId, form);
    }
    onSaved?.(isEdit);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={isEdit ? t('instructor.editModule') : t('instructor.addModule')}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="module-form"
        className="max-h-[72dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 pb-1 space-y-3.5"
      >
        <div>
          <label htmlFor="mod-title" className={labelCls}>{t('instructor.moduleTitle')}</label>
          <input
            id="mod-title"
            className={inputCls}
            value={form.title}
            onChange={(e) => update({ title: e.target.value })}
            placeholder={t('instructor.moduleTitlePh')}
          />
          <FieldError message={errors.title} />
        </div>
        <div>
          <label htmlFor="mod-summary" className={labelCls}>{t('instructor.moduleSummary')}</label>
          <textarea
            id="mod-summary"
            rows={2}
            className={`${inputCls} h-auto py-2.5 resize-none`}
            value={form.summary}
            onChange={(e) => update({ summary: e.target.value })}
            placeholder={t('instructor.moduleSummaryPh')}
          />
        </div>
        <div className="grid grid-cols-[7.5rem_1fr] gap-3">
          <div>
            <label htmlFor="mod-duration" className={labelCls}>{t('instructor.moduleDuration')}</label>
            <input
              id="mod-duration"
              className={inputCls}
              value={form.duration}
              onChange={(e) => update({ duration: e.target.value })}
              placeholder="15 min"
            />
          </div>
          <div className="min-w-0">
            <label htmlFor="mod-video" className={labelCls}>{t('instructor.moduleVideoUrl')}</label>
            <input
              id="mod-video"
              inputMode="url"
              className={inputCls}
              value={form.videoUrl}
              onChange={(e) => update({ videoUrl: e.target.value })}
              placeholder="https://youtu.be/…"
            />
          </div>
        </div>
        <FieldError message={errors.videoUrl} />
        <div>
          <label htmlFor="mod-notes" className={labelCls}>{t('instructor.moduleNotesLabel')}</label>
          <textarea
            id="mod-notes"
            rows={4}
            className={`${inputCls} h-auto py-2.5 resize-none`}
            value={form.notes}
            onChange={(e) => update({ notes: e.target.value })}
            placeholder={t('instructor.moduleNotesPh')}
          />
        </div>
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
            {isEdit ? t('instructor.saveChanges') : t('instructor.saveModule')}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
