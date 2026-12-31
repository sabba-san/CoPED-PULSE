import React, { useEffect, useState } from 'react';
import { CaretRight, ChatsCircle, Plus, PushPin } from '@phosphor-icons/react';
import {
  BackButton,
  ForumIcon,
  ForumStateChips,
  ForumThreadView,
  ForumTypeBadge,
  formatForumStamp,
} from './ForumThreadView';
import {
  canStartTopic,
  getForumById,
  getForumsForCourse,
  isInstructor,
  sortTopics,
  startTopic,
  topicUpdatedAt,
  useForumVersion,
} from '../data/forumStore';
import { useI18n } from '../i18n/I18nContext';
import { pushBackHandler } from '../utils/backStack';

const fieldCls =
  'w-full px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35';

/** How each type works, for the learner. */
const LEARNER_HINT_KEYS = {
  standard: 'forum.standardHint',
  qanda: 'forum.qandaHint',
  single: 'forum.singleHint',
};

/** Inline form to start a discussion (or post an announcement). */
export function TopicComposer({ forum, viewer, onDone, onCancel }) {
  const { t } = useI18n();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [pinned, setPinned] = useState(false);
  const [error, setError] = useState('');
  const isAnnouncement = forum.type === 'announcements';

  const submit = (e) => {
    e.preventDefault();
    if (title.trim().length < 3 || body.trim().length < 5) {
      setError(t('forum.errTopic'));
      return;
    }
    const id = startTopic(forum.id, { title, body, pinned }, viewer);
    if (!id) {
      setError(t('assign.errStorage'));
      return;
    }
    onDone?.(id);
  };

  return (
    <form
      onSubmit={submit}
      noValidate
      data-testid="topic-composer"
      className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5"
    >
      <p className="font-display text-[13px] font-semibold text-[var(--text-primary)]">
        {isAnnouncement ? t('announce.new') : t('forum.newTopic')}
      </p>
      <label htmlFor={`topic-title-${forum.id}`} className="sr-only">{t('forum.topicTitlePh')}</label>
      <input
        id={`topic-title-${forum.id}`}
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder={isAnnouncement ? t('announce.titlePh') : t('forum.topicTitlePh')}
        className={`${fieldCls} h-11 py-0`}
      />
      <label htmlFor={`topic-body-${forum.id}`} className="sr-only">{t('forum.topicBodyPh')}</label>
      <textarea
        id={`topic-body-${forum.id}`}
        rows={4}
        value={body}
        onChange={(e) => setBody(e.target.value)}
        placeholder={isAnnouncement ? t('announce.bodyPh') : t('forum.topicBodyPh')}
        className={fieldCls}
      />
      {isInstructor(viewer) && (
        <label className="flex items-center gap-2 text-[12.5px] font-display font-semibold text-[var(--text-secondary)]">
          <input type="checkbox" checked={pinned} onChange={(e) => setPinned(e.target.checked)} className="w-4 h-4 accent-[var(--accent-primary)]" />
          <PushPin size={14} weight="bold" aria-hidden="true" />
          {t('forum.pinOnPost')}
        </label>
      )}
      {error && (
        <p role="alert" className="text-[11.5px] font-semibold text-[var(--danger)]">
          {error}
        </p>
      )}
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="pressable flex-1 h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-sm font-semibold"
        >
          {t('common.cancel')}
        </button>
        <button
          type="submit"
          data-action="post-topic"
          className="pressable flex-[2] h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold"
        >
          {isAnnouncement ? t('announce.post') : t('forum.postTopic')}
        </button>
      </div>
    </form>
  );
}

function ForumTopicList({ forum, viewer, onOpenTopic, onBack }) {
  const { t, lang } = useI18n();
  const [composing, setComposing] = useState(false);
  const topics = sortTopics(forum.topics);
  const allowStart = canStartTopic(forum, viewer);

  return (
    <div className="flex flex-col gap-3" data-testid="forum-topics" data-forum-id={forum.id}>
      <BackButton onClick={onBack} label={t('forum.allForums')} />
      <div className="space-y-1">
        <div className="flex items-center gap-2 flex-wrap">
          <ForumTypeBadge type={forum.type} />
          <ForumStateChips locked={forum.locked} hidden={forum.visible === false} />
        </div>
        <h3 className="font-display text-[16px] font-bold text-[var(--text-primary)]">{forum.title}</h3>
        {forum.description && !topics.some((topic) => topic.body === forum.description) && (
          <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)] whitespace-pre-line">{forum.description}</p>
        )}
        {forum.type === 'qanda' && !isInstructor(viewer) && (
          <p className="text-[12px] text-[var(--text-muted)]">{t('forum.qandaHint')}</p>
        )}
      </div>

      {allowStart &&
        (composing ? (
          <TopicComposer
            forum={forum}
            viewer={viewer}
            onCancel={() => setComposing(false)}
            onDone={(id) => {
              setComposing(false);
              if (forum.type !== 'announcements') onOpenTopic(id);
            }}
          />
        ) : (
          <button
            type="button"
            data-action="start-topic"
            onClick={() => setComposing(true)}
            className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-container-high)] text-[var(--accent-text)] font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5"
          >
            <Plus size={16} weight="bold" aria-hidden="true" />
            <span>{forum.type === 'announcements' ? t('announce.new') : t('forum.newTopic')}</span>
          </button>
        ))}

      {topics.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
          <ForumIcon type={forum.type} size={24} className="mx-auto text-[var(--accent-text)]" />
          <p className="text-[13px] text-[var(--text-secondary)]">
            {forum.type === 'announcements' ? t('announce.empty') : t('forum.emptyTopics')}
          </p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {topics.map((topic) => (
            <li key={topic.id}>
              <button
                type="button"
                data-topic-id={topic.id}
                onClick={() => onOpenTopic(topic.id)}
                className="pressable w-full text-left p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated flex items-center gap-3"
              >
                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <ForumStateChips pinned={topic.pinned} locked={topic.locked} />
                  </div>
                  <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] line-clamp-2">{topic.title}</p>
                  <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                    {topic.authorName} · {formatForumStamp(topicUpdatedAt(topic), lang)}
                    {forum.type !== 'announcements' ? ` · ${t('forum.repliesCount', { count: (topic.posts || []).length })}` : ''}
                  </p>
                </div>
                <CaretRight size={16} weight="bold" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/**
 * Course discussions: forum list, then a forum's topics, then one thread.
 * viewer = { name, email, role }. Instructors also see hidden forums.
 * moduleId (optional) limits the list to that module's forums.
 * onExit (optional) replaces "back to all forums" when the panel was opened on one forum.
 */
export function CourseForumsPanel({ course, viewer, moduleId, initialForumId = null, onExit }) {
  const { t } = useI18n();
  useForumVersion();
  const [forumId, setForumId] = useState(initialForumId);
  const [topicId, setTopicId] = useState(null);

  useEffect(() => {
    setForumId(initialForumId);
    setTopicId(null);
  }, [initialForumId, course?.id]);

  // Android back closes the open thread, then a forum opened from the list.
  useEffect(() => {
    if (topicId) return pushBackHandler(() => setTopicId(null));
    if (forumId && forumId !== initialForumId) return pushBackHandler(() => setForumId(null));
    return undefined;
  }, [topicId, forumId, initialForumId]);

  if (!course) return null;

  const instructor = isInstructor(viewer);
  const forum = forumId ? getForumById(forumId) : null;
  const leaveForum = () => {
    setTopicId(null);
    if (onExit && initialForumId) onExit();
    else setForumId(null);
  };

  if (forum && topicId) {
    return (
      <ForumThreadView
        forumId={forum.id}
        topicId={topicId}
        viewer={viewer}
        onBack={() => (forum.type === 'single' ? leaveForum() : setTopicId(null))}
      />
    );
  }

  if (forum) {
    return <ForumTopicList forum={forum} viewer={viewer} onOpenTopic={setTopicId} onBack={leaveForum} />;
  }

  const forums = getForumsForCourse(course.id, { includeHidden: instructor, moduleId }).filter(
    (f) => f.type !== 'announcements' || (f.topics || []).length > 0 || instructor
  );
  const moduleTitleOf = (id) => (course.syllabusModules || []).find((m) => m.id === id)?.title || '';

  const openForum = (f) => {
    // A single-discussion forum opens straight into its one thread.
    setForumId(f.id);
    if (f.type === 'single' && f.topics?.[0]) setTopicId(f.topics[0].id);
  };

  return (
    <section className="flex flex-col gap-3" data-testid="course-forums" aria-label={t('forum.title')}>
      {forums.length === 0 ? (
        <div className="rounded-2xl bg-[var(--bg-subtle)] p-5 text-center space-y-1.5">
          <ChatsCircle size={24} weight="duotone" className="mx-auto text-[var(--accent-text)]" aria-hidden="true" />
          <p className="text-[13px] text-[var(--text-secondary)]">{t('forum.emptyForums')}</p>
        </div>
      ) : (
        <ul className="flex flex-col gap-2">
          {forums.map((f) => {
            const count = (f.topics || []).length;
            return (
              <li key={f.id}>
                <button
                  type="button"
                  data-forum-id={f.id}
                  onClick={() => openForum(f)}
                  className="pressable w-full text-left p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated flex items-center gap-3"
                >
                  <span className="w-10 h-10 rounded-xl bg-[var(--accent-tint)] flex items-center justify-center shrink-0">
                    <ForumIcon type={f.type} size={20} className="text-[var(--accent-text)]" />
                  </span>
                  <div className="min-w-0 flex-1 space-y-0.5">
                    <p className="font-display text-[13.5px] font-semibold text-[var(--text-primary)] line-clamp-2">{f.title}</p>
                    <p className="text-[11.5px] text-[var(--text-muted)] truncate">
                      {f.moduleId ? moduleTitleOf(f.moduleId) : t('forum.courseWide')} · {t('forum.topicsCount', { count })}
                    </p>
                    <div className="flex items-center gap-2 flex-wrap">
                      <ForumTypeBadge type={f.type} />
                      <ForumStateChips locked={f.locked} hidden={f.visible === false} />
                    </div>
                    {!instructor && LEARNER_HINT_KEYS[f.type] && (
                      <p className="text-[12px] leading-snug text-[var(--text-secondary)]">{t(LEARNER_HINT_KEYS[f.type])}</p>
                    )}
                  </div>
                  <CaretRight size={16} weight="bold" className="text-[var(--text-muted)] shrink-0" aria-hidden="true" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
