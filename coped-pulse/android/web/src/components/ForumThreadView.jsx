import React, { useState } from 'react';
import {
  ArrowBendUpLeft,
  ArrowLeft,
  ChatsCircle,
  EyeSlash,
  Lock,
  LockOpen,
  Megaphone,
  PaperPlaneRight,
  PushPin,
  SealCheck,
  Trash,
  X,
} from '@phosphor-icons/react';
import { RoleBadge } from './CourseQnaPanel';
import {
  canDeletePost,
  canReply,
  countHiddenPosts,
  deletePost,
  deleteTopic,
  endorsePost,
  getForumById,
  getVisiblePosts,
  hasViewerPosted,
  isInstructor,
  replyToTopic,
  togglePin,
  toggleTopicLock,
  useForumVersion,
} from '../data/forumStore';
import { useI18n } from '../i18n/I18nContext';

export function formatForumStamp(value, lang) {
  if (!value) return '';
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleString(lang === 'ms' ? 'ms-MY' : 'en-GB', {
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  });
}

const TYPE_KEYS = {
  announcements: 'forum.typeAnnouncements',
  standard: 'forum.typeStandard',
  qanda: 'forum.typeQanda',
  single: 'forum.typeSingle',
};

export function ForumIcon({ type, size = 18, className = '' }) {
  const Icon = type === 'announcements' ? Megaphone : ChatsCircle;
  return <Icon size={size} weight="duotone" className={className} aria-hidden="true" />;
}

export function ForumTypeBadge({ type }) {
  const { t } = useI18n();
  return (
    <span className="px-2 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[11px] font-display font-semibold shrink-0">
      {t(TYPE_KEYS[type] || 'forum.typeStandard')}
    </span>
  );
}

/** Small status chips for pinned / locked / hidden. */
export function ForumStateChips({ pinned, locked, hidden }) {
  const { t } = useI18n();
  return (
    <>
      {pinned && (
        <span className="inline-flex items-center gap-1 text-[11px] font-display font-semibold text-[var(--accent-text)]">
          <PushPin size={12} weight="fill" aria-hidden="true" />
          {t('forum.pinned')}
        </span>
      )}
      {locked && (
        <span className="inline-flex items-center gap-1 text-[11px] font-display font-semibold text-[var(--text-muted)]">
          <Lock size={12} weight="fill" aria-hidden="true" />
          {t('forum.locked')}
        </span>
      )}
      {hidden && (
        <span className="inline-flex items-center gap-1 text-[11px] font-display font-semibold text-[var(--warm-text)]">
          <EyeSlash size={12} weight="bold" aria-hidden="true" />
          {t('forum.hidden')}
        </span>
      )}
    </>
  );
}

/**
 * In-place delete confirmation. Used instead of ConfirmDialog because forum
 * views also render inside other bottom sheets, where a nested sheet would
 * be positioned against the parent sheet.
 */
export function InlineConfirm({ message, confirmLabel, onConfirm, onCancel }) {
  const { t } = useI18n();
  return (
    <div role="alertdialog" className="rounded-xl bg-[var(--danger-tint)] p-3 space-y-2.5" data-testid="inline-confirm">
      <p className="text-[12.5px] leading-relaxed text-[var(--text-primary)]">{message}</p>
      <div className="flex gap-2">
        <button
          type="button"
          onClick={onCancel}
          className="pressable flex-1 h-9 rounded-lg bg-[var(--bg-surface)] text-[var(--text-primary)] font-display text-[12.5px] font-semibold"
        >
          {t('common.cancel')}
        </button>
        <button
          type="button"
          data-action="inline-confirm"
          onClick={onConfirm}
          className="pressable flex-1 h-9 rounded-lg bg-[var(--danger)] text-white font-display text-[12.5px] font-semibold inline-flex items-center justify-center gap-1.5"
        >
          <Trash size={14} weight="bold" aria-hidden="true" />
          <span>{confirmLabel || t('common.delete')}</span>
        </button>
      </div>
    </div>
  );
}

function ActionChip({ onClick, icon: Icon, label, tone = 'accent', active = false, ...rest }) {
  const toneCls =
    tone === 'danger'
      ? 'text-[var(--danger)]'
      : active
        ? 'text-[var(--success-text)] bg-[var(--success-tint)]'
        : 'text-[var(--accent-text)]';
  return (
    <button
      type="button"
      onClick={onClick}
      className={`pressable inline-flex items-center gap-1 h-8 px-2.5 rounded-lg bg-[var(--bg-subtle)] text-[11.5px] font-display font-semibold ${toneCls}`}
      {...rest}
    >
      <Icon size={13} weight="bold" aria-hidden="true" />
      <span>{label}</span>
    </button>
  );
}

function PostItem({ forum, topic, post, viewer, isReply, onReply }) {
  const { t, lang } = useI18n();
  const [confirming, setConfirming] = useState(false);
  const endorsed = topic.endorsedPostId === post.id;
  const instructor = isInstructor(viewer);

  return (
    <li
      data-forum-post={post.id}
      className={`space-y-1.5 ${isReply ? '' : 'p-3 rounded-xl'} ${
        !isReply && endorsed ? 'bg-[var(--success-tint)] border border-[var(--success-border)]' : !isReply ? 'bg-[var(--bg-subtle)]' : ''
      }`}
    >
      <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
        <RoleBadge role={post.authorRole} />
        <span className="font-display text-[12.5px] font-semibold text-[var(--text-primary)] truncate">{post.authorName}</span>
        <span className="text-[11px] text-[var(--text-muted)] shrink-0">· {formatForumStamp(post.createdAt, lang)}</span>
      </div>
      {endorsed && (
        <p className="inline-flex items-center gap-1 text-[11px] font-display font-bold text-[var(--success-text)]">
          <SealCheck size={14} weight="fill" aria-hidden="true" />
          {t('forum.endorsed')}
        </p>
      )}
      <p className="text-[13px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{post.body}</p>

      {confirming ? (
        <InlineConfirm
          message={t('forum.deletePostMsg')}
          onCancel={() => setConfirming(false)}
          onConfirm={() => {
            deletePost(forum.id, topic.id, post.id);
            setConfirming(false);
          }}
        />
      ) : (
        <div className="flex items-center gap-1.5 flex-wrap">
          {!isReply && canReply(forum, topic, viewer) && (
            <ActionChip icon={ArrowBendUpLeft} label={t('qna.reply')} onClick={() => onReply(post)} data-action="reply-post" />
          )}
          {instructor && !isReply && post.authorRole === 'learner' && (
            <ActionChip
              icon={SealCheck}
              active={endorsed}
              label={endorsed ? t('forum.unendorse') : t('forum.endorse')}
              onClick={() => endorsePost(forum.id, topic.id, post.id)}
              data-action="endorse-post"
            />
          )}
          {canDeletePost(post, viewer) && (
            <ActionChip icon={Trash} tone="danger" label={t('common.delete')} onClick={() => setConfirming(true)} data-action="delete-post" />
          )}
        </div>
      )}
    </li>
  );
}

/** One discussion: the opening post, replies, moderation and a reply box. */
export function ForumThreadView({ forumId, topicId, viewer, onBack }) {
  const { t, lang } = useI18n();
  useForumVersion();
  const [draft, setDraft] = useState('');
  const [replyTo, setReplyTo] = useState(null);
  const [sendError, setSendError] = useState('');
  const [confirmDelete, setConfirmDelete] = useState(false);

  const forum = getForumById(forumId);
  const topic = forum?.topics?.find((tp) => tp.id === topicId);

  if (!forum || !topic) {
    return (
      <div className="space-y-3">
        <BackButton onClick={onBack} label={t('forum.back')} />
        <p className="text-[13px] text-[var(--text-secondary)]">{t('forum.topicGone')}</p>
      </div>
    );
  }

  const instructor = isInstructor(viewer);
  const posts = getVisiblePosts(forum, topic, viewer);
  const topLevel = posts.filter((p) => !p.parentId);
  const repliesOf = (id) => posts.filter((p) => p.parentId === id);
  const hiddenCount = countHiddenPosts(forum, topic, viewer);
  const mustPostFirst = forum.type === 'qanda' && !instructor && !hasViewerPosted(topic, viewer);
  const allowReply = canReply(forum, topic, viewer);
  const isAnnouncement = forum.type === 'announcements';

  const send = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    if (!replyToTopic(forum.id, topic.id, { body: draft, parentId: replyTo?.id || null }, viewer)) {
      setSendError(t('assign.errStorage'));
      return;
    }
    setSendError('');
    setDraft('');
    setReplyTo(null);
  };

  return (
    <div className="flex flex-col gap-3" data-testid="forum-thread" data-topic-id={topic.id}>
      <BackButton onClick={onBack} label={forum.title} />

      <article className="p-3.5 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <ForumStateChips pinned={topic.pinned} locked={topic.locked || forum.locked} />
        </div>
        <h3 className="font-display text-[16px] leading-6 font-bold text-[var(--text-primary)]">{topic.title}</h3>
        <div className="flex items-center gap-1.5 min-w-0">
          <RoleBadge role={topic.authorRole} />
          <span className="font-display text-[12.5px] font-semibold text-[var(--text-primary)] truncate">{topic.authorName}</span>
          <span className="text-[11px] text-[var(--text-muted)] shrink-0">· {formatForumStamp(topic.createdAt, lang)}</span>
        </div>
        <p className="text-[13.5px] leading-relaxed text-[var(--text-primary)] whitespace-pre-line">{topic.body}</p>

        {instructor &&
          (confirmDelete ? (
            <InlineConfirm
              message={t('forum.deleteTopicMsg', { title: topic.title })}
              onCancel={() => setConfirmDelete(false)}
              onConfirm={() => {
                deleteTopic(forum.id, topic.id);
                onBack?.();
              }}
            />
          ) : (
            <div className="flex items-center gap-1.5 flex-wrap pt-1 border-t border-[var(--border-hairline)]/60">
              <ActionChip
                icon={PushPin}
                active={topic.pinned}
                label={topic.pinned ? t('forum.unpin') : t('forum.pin')}
                onClick={() => togglePin(forum.id, topic.id)}
                data-action="toggle-pin"
              />
              {!isAnnouncement && (
                <ActionChip
                  icon={topic.locked ? LockOpen : Lock}
                  label={topic.locked ? t('forum.unlock') : t('forum.lock')}
                  onClick={() => toggleTopicLock(forum.id, topic.id)}
                  data-action="toggle-lock"
                />
              )}
              <ActionChip icon={Trash} tone="danger" label={t('common.delete')} onClick={() => setConfirmDelete(true)} data-action="delete-topic" />
            </div>
          ))}
      </article>

      {mustPostFirst && (
        <div className="rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3 text-[12.5px] text-[var(--warm-text)]" data-testid="qanda-gate">
          <p className="font-semibold">{t('forum.qandaGate')}</p>
          {hiddenCount > 0 && <p className="mt-0.5">{t('forum.qandaHidden', { count: hiddenCount })}</p>}
        </div>
      )}

      {!isAnnouncement && (
        <>
          <p className="font-display text-[13px] font-semibold text-[var(--text-secondary)]">
            {t('forum.repliesCount', { count: posts.length })}
          </p>
          {topLevel.length > 0 && (
            <ul className="flex flex-col gap-2" data-testid="forum-posts">
              {topLevel.map((post) => (
                <React.Fragment key={post.id}>
                  <PostItem forum={forum} topic={topic} post={post} viewer={viewer} onReply={setReplyTo} />
                  {repliesOf(post.id).length > 0 && (
                    <li>
                      <ul className="space-y-2 ml-3 pl-3 border-l-2 border-[var(--accent-tint-border)]">
                        {repliesOf(post.id).map((reply) => (
                          <PostItem key={reply.id} forum={forum} topic={topic} post={reply} viewer={viewer} isReply onReply={setReplyTo} />
                        ))}
                      </ul>
                    </li>
                  )}
                </React.Fragment>
              ))}
            </ul>
          )}
        </>
      )}

      {allowReply && !isAnnouncement ? (
        <form onSubmit={send} className="p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated space-y-2">
          {replyTo && (
            <div className="flex items-center justify-between gap-2 text-[11.5px] text-[var(--text-secondary)]">
              <span className="truncate">{t('forum.replyingTo', { name: replyTo.authorName })}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                aria-label={t('common.cancel')}
                className="pressable w-7 h-7 rounded-lg bg-[var(--bg-subtle)] flex items-center justify-center shrink-0"
              >
                <X size={13} weight="bold" aria-hidden="true" />
              </button>
            </div>
          )}
          <label htmlFor={`forum-reply-${topic.id}`} className="sr-only">{t('forum.replyPh')}</label>
          <textarea
            id={`forum-reply-${topic.id}`}
            rows={3}
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder={mustPostFirst ? t('forum.answerPh') : t('forum.replyPh')}
            className="w-full px-3 py-2.5 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)] text-[13.5px] text-[var(--text-primary)] placeholder:text-[var(--text-outline)] resize-none focus:outline-none focus:ring-2 focus:ring-[var(--accent-primary)]/35"
          />
          {sendError && (
            <p role="alert" className="text-[11.5px] font-semibold text-[var(--danger)]">
              {sendError}
            </p>
          )}
          <button
            type="submit"
            disabled={!draft.trim()}
            data-action="post-forum-reply"
            className="pressable w-full h-11 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-1.5 disabled:opacity-50"
          >
            <PaperPlaneRight size={16} weight="fill" aria-hidden="true" />
            <span>{mustPostFirst ? t('forum.postAnswer') : t('qna.postReply')}</span>
          </button>
        </form>
      ) : (
        !isAnnouncement && (
          <p className="inline-flex items-center gap-1.5 text-[12px] text-[var(--text-muted)]">
            <Lock size={13} weight="bold" aria-hidden="true" />
            {t('forum.closedForReplies')}
          </p>
        )
      )}
    </div>
  );
}

export function BackButton({ onClick, label }) {
  return (
    <button
      type="button"
      onClick={onClick}
      data-action="forum-back"
      className="pressable self-start inline-flex items-center gap-1.5 h-8 px-2.5 -ml-1 rounded-lg text-[12.5px] font-display font-semibold text-[var(--accent-text)] max-w-full"
    >
      <ArrowLeft size={15} weight="bold" aria-hidden="true" />
      <span className="truncate">{label}</span>
    </button>
  );
}
