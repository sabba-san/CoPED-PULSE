import React, { useEffect, useState } from 'react';
import { Megaphone, PencilSimple, Plus, Trash } from '@phosphor-icons/react';
import { CourseForumsPanel } from '../../components/CourseForumsPanel';
import { ConfirmDialog } from '../../components/ConfirmDialog';
import { ForumIcon, ForumStateChips, ForumTypeBadge } from '../../components/ForumThreadView';
import {
  createForum,
  deleteForum,
  ensureAnnouncementsForum,
  FORUM_TYPES,
  getAnnouncements,
  getDiscussionForums,
  setForumLocked,
  setForumVisible,
  updateForum,
  useForumVersion,
} from '../../data/forumStore';
import { useI18n } from '../../i18n/I18nContext';
import { pushBackHandler } from '../../utils/backStack';
import { ChipGroup, FieldError, inputCls, labelCls, ToggleSwitch } from './instructorUi';

const TYPE_HINT_KEYS = {
  standard: 'forum.typeStandardHint',
  qanda: 'forum.typeQandaHint',
  single: 'forum.typeSingleHint',
};

const TYPE_EXAMPLE_KEYS = {
  standard: 'forum.typeStandardEx',
  qanda: 'forum.typeQandaEx',
  single: 'forum.typeSingleEx',
};

const TYPE_KEYS = {
  standard: 'forum.typeStandard',
  qanda: 'forum.typeQanda',
  single: 'forum.typeSingle',
};

function ForumForm({ course, forum, viewer, onDone, onCancel }) {
  const { t } = useI18n();
  const isEdit = Boolean(forum);
  const [form, setForm] = useState(() => ({
    type: forum?.type || 'standard',
    title: forum?.title || '',
    description: forum?.description || '',
    moduleId: forum?.moduleId || '',
    visible: forum ? forum.visible !== false : true,
  }));
  const [errors, setErrors] = useState({});
  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));

  const submit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = t('forum.errTitle');
    if (form.type !== 'standard' && form.description.trim().length < 5) next.description = t('forum.errPrompt');
    setErrors(next);
    if (Object.keys(next).length) return;
    const saved = isEdit ? updateForum(forum.id, form) : createForum(course.id, form, viewer);
    if (!saved) {
      setErrors({ storage: t('assign.errStorage') });
      return;
    }
    onDone?.(isEdit);
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-3.5" data-testid="forum-form">
      <p className="font-display text-[14px] font-bold text-[var(--text-primary)]">
        {isEdit ? t('forum.editForum') : t('forum.newForum')}
      </p>

      {!isEdit && (
        <fieldset>
          <legend className={labelCls}>{t('forum.fieldType')}</legend>
          <div className="flex flex-col gap-2" role="radiogroup">
            {FORUM_TYPES.map((type) => {
              const active = form.type === type;
              return (
                <button
                  key={type}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  data-forum-type={type}
                  onClick={() => update({ type })}
                  className={`pressable w-full text-left p-3 rounded-xl border transition-colors space-y-0.5 ${
                    active
                      ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
                      : 'bg-[var(--bg-surface)] border-[var(--border-hairline)]'
                  }`}
                >
                  <span className={`block font-display text-[13.5px] font-semibold ${active ? 'text-[var(--accent-text)]' : 'text-[var(--text-primary)]'}`}>
                    {t(TYPE_KEYS[type])}
                  </span>
                  <span className="block text-[12.5px] leading-snug text-[var(--text-secondary)]">{t(TYPE_HINT_KEYS[type])}</span>
                  <span className="block text-[12px] leading-snug text-[var(--text-muted)]">{t(TYPE_EXAMPLE_KEYS[type])}</span>
                </button>
              );
            })}
          </div>
        </fieldset>
      )}

      <div>
        <label htmlFor="forum-title" className={labelCls}>{t('forum.fieldTitle')}</label>
        <input
          id="forum-title"
          className={inputCls}
          value={form.title}
          onChange={(e) => update({ title: e.target.value })}
          placeholder={t('forum.fieldTitlePh')}
        />
        <FieldError message={errors.title} />
      </div>

      <div>
        <label htmlFor="forum-desc" className={labelCls}>
          {form.type === 'standard' ? t('forum.fieldDescription') : t('forum.fieldPrompt')}
        </label>
        <textarea
          id="forum-desc"
          rows={3}
          className={`${inputCls} h-auto py-2.5 resize-none`}
          value={form.description}
          onChange={(e) => update({ description: e.target.value })}
          placeholder={form.type === 'standard' ? t('forum.fieldDescriptionPh') : t('forum.fieldPromptPh')}
        />
        <FieldError message={errors.description} />
      </div>

      <ChipGroup
        legend={t('forum.fieldAttach')}
        value={form.moduleId}
        onChange={(moduleId) => update({ moduleId })}
        options={[
          { value: '', label: t('forum.courseWide') },
          ...(course.syllabusModules || []).map((m, idx) => ({ value: m.id, label: t('assign.moduleN', { n: idx + 1 }) })),
        ]}
      />

      <div className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[var(--bg-subtle)]">
        <div className="min-w-0">
          <label htmlFor="forum-visible" className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">
            {t('forum.fieldVisible')}
          </label>
          <p className="text-[11.5px] text-[var(--text-muted)]">{t('forum.visibleHint')}</p>
        </div>
        <ToggleSwitch id="forum-visible" checked={form.visible} onChange={(visible) => update({ visible })} label={t('forum.fieldVisible')} />
      </div>

      <FieldError message={errors.storage} />

      <div className="flex gap-2 pt-1">
        <button
          type="button"
          onClick={onCancel}
          className="pressable flex-1 h-12 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          className="pressable flex-[2] h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold"
        >
          {isEdit ? t('instructor.saveChanges') : t('forum.createForum')}
        </button>
      </div>
    </form>
  );
}

/** Discussion Forum tab of the course editor: announcements + discussion forums. */
export function ForumManager({ course, user, onNotify }) {
  const { t } = useI18n();
  useForumVersion();
  const [view, setView] = useState({ kind: 'list' });
  const [pendingDelete, setPendingDelete] = useState(null);
  const viewer = { name: user?.name || 'Instructor', email: user?.email || '', role: 'instructor' };

  // Android back returns from a forum or the forum form to the list.
  useEffect(() => {
    if (view.kind === 'list') return undefined;
    return pushBackHandler(() => setView({ kind: 'list' }));
  }, [view.kind]);

  if (view.kind === 'browse') {
    return (
      <CourseForumsPanel
        course={course}
        viewer={viewer}
        initialForumId={view.forumId}
        onExit={() => setView({ kind: 'list' })}
      />
    );
  }

  if (view.kind === 'form') {
    return (
      <ForumForm
        course={course}
        forum={view.forum}
        viewer={viewer}
        onCancel={() => setView({ kind: 'list' })}
        onDone={(wasEdit) => {
          setView({ kind: 'list' });
          onNotify?.(wasEdit ? t('forum.toastUpdated') : t('forum.toastCreated'));
        }}
      />
    );
  }

  const announcements = getAnnouncements(course.id);
  const forums = getDiscussionForums(course.id, { includeHidden: true });
  const moduleTitleOf = (id) => (course.syllabusModules || []).find((m) => m.id === id)?.title || '';

  return (
    <div className="space-y-3" data-testid="forum-manager">
      <button
        type="button"
        data-action="open-announcements"
        onClick={() => setView({ kind: 'browse', forumId: ensureAnnouncementsForum(course.id) })}
        className="pressable w-full text-left flex items-center gap-3 p-3 rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)]"
      >
        <span className="w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
          <Megaphone size={18} weight="duotone" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <p className="font-display text-[13px] font-semibold text-[var(--text-primary)]">{t('announce.title')}</p>
          <p className="text-[11.5px] text-[var(--text-secondary)] truncate">
            {announcements[0] ? announcements[0].title : t('announce.manageHint')}
          </p>
        </div>
        <span className="font-mono text-[12px] font-bold text-[var(--accent-text)] shrink-0">{announcements.length}</span>
      </button>

      {forums.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5" data-testid="forums-empty">
          <ForumIcon type="standard" size={24} className="mx-auto text-[var(--accent-text)]" />
          <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)]">{t('forum.noForumsTitle')}</p>
          <p className="text-[12px] text-[var(--text-secondary)]">{t('forum.noForumsDesc')}</p>
        </div>
      ) : (
        <ul className="space-y-2" data-testid="forum-manager-list">
          {forums.map((f) => (
            <li key={f.id} data-forum-id={f.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
              <button type="button" onClick={() => setView({ kind: 'browse', forumId: f.id })} className="pressable w-full text-left flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
                  <ForumIcon type={f.type} size={15} />
                </span>
                <div className="min-w-0 flex-1 space-y-1">
                  <p className="font-display text-[13px] font-semibold text-[var(--text-primary)] line-clamp-2">{f.title}</p>
                  <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                    {f.moduleId ? moduleTitleOf(f.moduleId) : t('forum.courseWide')} · {t('forum.topicsCount', { count: (f.topics || []).length })}
                  </p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <ForumTypeBadge type={f.type} />
                    <ForumStateChips locked={f.locked} hidden={f.visible === false} />
                  </div>
                </div>
              </button>

              <div className="flex items-center gap-3 flex-wrap">
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-display font-semibold text-[var(--text-secondary)]">
                  <ToggleSwitch checked={f.visible !== false} onChange={(v) => setForumVisible(f.id, v)} label={t('forum.fieldVisible')} />
                  {t('forum.visibleShort')}
                </span>
                <span className="inline-flex items-center gap-1.5 text-[11.5px] font-display font-semibold text-[var(--text-secondary)]">
                  <ToggleSwitch checked={Boolean(f.locked)} onChange={(v) => setForumLocked(f.id, v)} label={t('forum.lockForum')} />
                  {t('forum.lockForum')}
                </span>
                <span className="flex-1" />
                <button
                  type="button"
                  data-action="edit-forum"
                  onClick={() => setView({ kind: 'form', forum: f })}
                  aria-label={t('forum.editForumAria', { title: f.title })}
                  className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
                >
                  <PencilSimple size={16} weight="bold" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  data-action="delete-forum"
                  onClick={() => setPendingDelete(f)}
                  aria-label={t('forum.deleteForumAria', { title: f.title })}
                  className="pressable w-9 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--danger)] flex items-center justify-center shrink-0"
                >
                  <Trash size={16} weight="bold" aria-hidden="true" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <button
        type="button"
        data-action="add-forum"
        onClick={() => setView({ kind: 'form', forum: null })}
        className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-container-high)] text-[var(--accent-text)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
      >
        <Plus size={16} weight="bold" aria-hidden="true" />
        <span>{t('forum.newForum')}</span>
      </button>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title={t('forum.deleteForumAria', { title: pendingDelete?.title || '' })}
        message={t('forum.deleteForumMsg', { title: pendingDelete?.title || '' })}
        confirmLabel={t('common.delete')}
        onClose={() => setPendingDelete(null)}
        onConfirm={() => {
          if (!pendingDelete) return;
          deleteForum(pendingDelete.id);
          onNotify?.(t('forum.toastDeleted'));
        }}
      />
    </div>
  );
}
