import { useCallback, useEffect, useRef, useState } from 'react';
import { useConfirmDialog } from '@/Components/flat/ConfirmDialog';
import { useT } from '@/i18n/Preferences';

const POLL_MS = 15000;

const csrf = () => document.querySelector('meta[name="csrf-token"]')?.content;

const formatWhen = (iso, locale) => {
    const d = new Date(iso);
    if (Number.isNaN(d.getTime())) return '';
    return d.toLocaleString(locale, { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
};

function PostBody({ post, onReply, onDelete }) {
    const t = useT();

    return (
        <div className="flex gap-3">
            <div
                className={`h-8 w-8 shrink-0 rounded-full flex items-center justify-center text-xs font-black text-white ${
                    post.author.is_staff ? 'bg-[#111827]' : 'bg-[#3B82F6]'
                }`}
                aria-hidden="true"
            >
                {post.author.name?.charAt(0)?.toUpperCase() || '?'}
            </div>
            <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-extrabold text-[#111827]">{post.author.name}</span>
                    {post.author.is_staff && (
                        <span className="px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-[#111827] text-white">
                            {t('Instructor')}
                        </span>
                    )}
                    <span className="text-[11px] font-semibold text-gray-500">{formatWhen(post.created_at, t.isMalay ? 'ms-MY' : undefined)}</span>
                </div>
                <p className="mt-1 text-sm text-[#111827] whitespace-pre-wrap break-words">{post.body}</p>
                <div className="mt-1.5 flex items-center gap-3 text-xs font-bold">
                    <button type="button" onClick={() => onReply(post)} className="text-[#3B82F6] hover:underline">
                        {t('Reply')}
                    </button>
                    {post.can_delete && (
                        <button type="button" onClick={() => onDelete(post)} className="text-red-600 hover:underline">
                            {t('Delete')}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
}

/**
 * Discussion board for a forum chapter (moduleId only) or forum subtopic (moduleId + lessonId).
 * Shared by the learner course page and the instructor module editor.
 */
export default function ForumPanel({ courseId, moduleId, lessonId = null, title = 'Discussion Forum', description = null }) {
    const t = useT();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [body, setBody] = useState('');
    const [replyTo, setReplyTo] = useState(null);
    const [sending, setSending] = useState(false);
    const textareaRef = useRef(null);
    const [ask, confirmDialog] = useConfirmDialog();

    const query = new URLSearchParams({ module_id: moduleId, ...(lessonId ? { lesson_id: lessonId } : {}) }).toString();
    const baseUrl = route('courses.forum.posts.index', courseId);

    const load = useCallback(async () => {
        try {
            const res = await fetch(`${baseUrl}?${query}`, { headers: { Accept: 'application/json' }, credentials: 'same-origin' });
            if (!res.ok) throw new Error('load');
            const data = await res.json();
            setPosts(data.posts || []);
            setError(null);
        } catch {
            setError(t('Could not load the discussion. Please try again.'));
        } finally {
            setLoading(false);
        }
    }, [baseUrl, query]);

    useEffect(() => {
        setLoading(true);
        setPosts([]);
        setReplyTo(null);
        load();
        const timer = setInterval(load, POLL_MS);
        return () => clearInterval(timer);
    }, [load]);

    const submit = async (e) => {
        e.preventDefault();
        const text = body.trim();
        if (!text || sending) return;
        setSending(true);
        try {
            const res = await fetch(route('courses.forum.posts.store', courseId), {
                method: 'POST',
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'Content-Type': 'application/json', 'X-CSRF-TOKEN': csrf() },
                body: JSON.stringify({
                    module_id: moduleId,
                    lesson_id: lessonId,
                    parent_id: replyTo?.id ?? null,
                    body: text,
                }),
            });
            if (!res.ok) throw new Error('send');
            const post = await res.json();
            setPosts((prev) => [...prev, post]);
            setBody('');
            setReplyTo(null);
            setError(null);
        } catch {
            setError(t('Your message was not sent. Please try again.'));
        } finally {
            setSending(false);
        }
    };

    const deletePost = async (post) => {
        try {
            const res = await fetch(route('courses.forum.posts.destroy', [courseId, post.id]), {
                method: 'DELETE',
                credentials: 'same-origin',
                headers: { Accept: 'application/json', 'X-CSRF-TOKEN': csrf() },
            });
            if (!res.ok) throw new Error('delete');
            setPosts((prev) => prev.filter((p) => p.id !== post.id && p.parent_id !== post.id));
        } catch {
            setError(t('Could not delete that message.'));
        }
    };

    const remove = (post) =>
        ask({
            title: t('Delete message?'),
            message: t('This message will be removed for everyone. This cannot be undone.'),
            confirmLabel: t('Delete message'),
            onConfirm: () => deletePost(post),
        });

    const startReply = (post) => {
        setReplyTo(post);
        textareaRef.current?.focus();
    };

    const topLevel = posts.filter((p) => !p.parent_id);
    const repliesOf = (id) => posts.filter((p) => p.parent_id === id);

    return (
        <div className="bg-white rounded-md border-2 border-[#E5E7EB]">
            {confirmDialog}
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b-2 border-[#E5E7EB]">
                <div className="flex items-center gap-2.5 min-w-0">
                    <div className="min-w-0">
                        <h3 className="font-display font-extrabold text-base text-[#111827] truncate">{title ?? t('Discussion Forum')}</h3>
                        <p className="text-xs font-semibold text-gray-500">
                            {t(posts.length === 1 ? ':count message · Open to everyone in this course' : ':count messages · Open to everyone in this course', { count: posts.length })}
                        </p>
                    </div>
                </div>
            </div>

            {description?.trim() && (
                <div className="px-5 py-4 border-b-2 border-[#E5E7EB] bg-[#F3F4F6]">
                    <p className="text-[10px] font-black uppercase tracking-wider text-gray-500 mb-1">{t('Discussion description')}</p>
                    <p className="text-sm font-semibold text-[#111827] whitespace-pre-wrap break-words">{description}</p>
                </div>
            )}

            <div className="px-5 py-4 space-y-5 max-h-[55vh] overflow-y-auto">
                {loading ? (
                    <div className="space-y-3" aria-label={t('Loading discussion')}>
                        {[0, 1, 2].map((i) => (
                            <div key={i} className="h-12 rounded-md bg-[#F3F4F6] animate-pulse" />
                        ))}
                    </div>
                ) : topLevel.length === 0 ? (
                    <p className="text-center text-sm font-semibold text-gray-500 py-8">
                        {t('No messages yet. Start the discussion below.')}
                    </p>
                ) : (
                    topLevel.map((post) => (
                        <div key={post.id} className="space-y-3">
                            <PostBody post={post} onReply={startReply} onDelete={remove} />
                            {repliesOf(post.id).length > 0 && (
                                <div className="ml-4 sm:ml-11 pl-4 border-l-2 border-[#E5E7EB] space-y-3">
                                    {repliesOf(post.id).map((reply) => (
                                        <PostBody key={reply.id} post={reply} onReply={startReply} onDelete={remove} />
                                    ))}
                                </div>
                            )}
                        </div>
                    ))
                )}
            </div>

            <form onSubmit={submit} className="px-5 py-4 border-t-2 border-[#E5E7EB] space-y-2">
                {error && <p className="text-xs font-bold text-red-600" role="alert">{t(error)}</p>}
                {replyTo && (
                    <div className="flex items-center justify-between gap-2 text-xs font-bold text-gray-600 bg-[#F3F4F6] rounded px-3 py-1.5">
                        <span className="truncate">{t('Replying to :name', { name: replyTo.author.name })}</span>
                        <button type="button" onClick={() => setReplyTo(null)} className="text-[#111827] hover:underline shrink-0">
                            {t('Cancel')}
                        </button>
                    </div>
                )}
                <textarea
                    ref={textareaRef}
                    rows={3}
                    maxLength={3000}
                    value={body}
                    onChange={(e) => setBody(e.target.value)}
                    placeholder={t('Write a message to the class...')}
                    className="block w-full px-4 py-3 bg-[#F3F4F6] border-2 border-transparent rounded-md text-sm text-[#111827] resize-y focus:bg-white focus:border-[#10B981] focus:outline-none"
                />
                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={sending || !body.trim()}
                        className="px-5 py-2 rounded-md bg-[#10B981] hover:bg-[#059669] text-white font-extrabold text-sm disabled:bg-[#9CA3AF] disabled:hover:bg-[#9CA3AF]"
                    >
                        {sending ? t('Sending...') : replyTo ? t('Post Reply') : t('Post Message')}
                    </button>
                </div>
            </form>
        </div>
    );
}
