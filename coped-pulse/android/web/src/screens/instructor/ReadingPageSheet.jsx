import React, { useEffect, useState } from 'react';
import { BottomSheet } from '../../components/BottomSheet';
import { MarkdownContent } from '../../components/MarkdownContent';
import { addReadingPage, updateReadingPage } from '../../data/courseStore';
import { useI18n } from '../../i18n/I18nContext';
import { FieldError, inputCls, labelCls, SegmentedTabs } from './instructorUi';

const EMPTY_FORM = { title: '', duration: '10 min', content: '' };

/**
 * Add / edit a Moodle-style Reading Page (Markdown lesson) inside a module.
 * `page` null = add mode.
 */
export function ReadingPageSheet({ open, courseId, moduleId, page = null, onClose, onSaved }) {
  const { t } = useI18n();
  const isEdit = Boolean(page);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [mode, setMode] = useState('write');

  useEffect(() => {
    if (open) {
      setForm(page ? { title: page.title || '', duration: page.duration || '10 min', content: page.content || '' } : EMPTY_FORM);
      setErrors({});
      setMode('write');
    }
    // Reset only when the sheet opens or targets another page
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, page?.id]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = t('page.errTitle');
    if (form.content.trim().length < 10) next.content = t('page.errContent');
    setErrors(next);
    if (Object.keys(next).length) {
      setMode('write');
      return;
    }
    if (isEdit) {
      updateReadingPage(courseId, moduleId, page.id, form);
    } else {
      addReadingPage(courseId, moduleId, form);
    }
    onSaved?.(isEdit);
  };

  return (
    <BottomSheet open={open} onClose={onClose} title={isEdit ? t('page.edit') : t('page.add')}>
      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="reading-page-form"
        className="max-h-[72dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 pb-1 space-y-3.5"
      >
        <div className="grid grid-cols-[1fr_7.5rem] gap-3">
          <div className="min-w-0">
            <label htmlFor="page-title" className={labelCls}>{t('page.fieldTitle')}</label>
            <input
              id="page-title"
              className={inputCls}
              value={form.title}
              onChange={(e) => update({ title: e.target.value })}
              placeholder={t('page.fieldTitlePh')}
            />
          </div>
          <div>
            <label htmlFor="page-duration" className={labelCls}>{t('instructor.moduleDuration')}</label>
            <input
              id="page-duration"
              className={inputCls}
              value={form.duration}
              onChange={(e) => update({ duration: e.target.value })}
              placeholder="10 min"
            />
          </div>
        </div>
        <FieldError message={errors.title} />

        <SegmentedTabs
          ariaLabel={t('page.fieldContent')}
          value={mode}
          onChange={setMode}
          items={[
            { id: 'write', label: t('page.write') },
            { id: 'preview', label: t('page.preview') },
          ]}
        />

        {mode === 'write' ? (
          <div>
            <label htmlFor="page-content" className={labelCls}>{t('page.fieldContent')}</label>
            <textarea
              id="page-content"
              rows={9}
              className={`${inputCls} h-auto py-2.5 resize-none font-mono text-[13px]`}
              value={form.content}
              onChange={(e) => update({ content: e.target.value })}
              placeholder={t('page.fieldContentPh')}
            />
            <p className="mt-1 text-[11.5px] text-[var(--text-muted)]">{t('page.markdownHint')}</p>
            <FieldError message={errors.content} />
          </div>
        ) : (
          <div className="rounded-xl bg-[var(--bg-subtle)] p-3.5 min-h-[10rem]" data-testid="reading-page-preview">
            {form.content.trim() ? (
              <MarkdownContent text={form.content} />
            ) : (
              <p className="text-[12.5px] text-[var(--text-muted)]">{t('page.previewEmpty')}</p>
            )}
          </div>
        )}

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
            {isEdit ? t('instructor.saveChanges') : t('page.save')}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
