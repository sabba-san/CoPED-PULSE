import { useSyncExternalStore } from 'react';

/**
 * Moodle-style course forums, kept on this device (same pattern as qnaStore).
 * Instructor mode and Learner mode read and write the exact same forums.
 *
 * Forum:  { id, courseId, moduleId|null, type, title, description, locked, visible, createdAt, topics: [Topic] }
 *         type: 'announcements' | 'standard' | 'qanda' | 'single'
 * Topic:  { id, authorName, authorEmail, authorRole, title, body, pinned, locked, endorsedPostId|null,
 *           createdAt, posts: [Post] }
 * Post:   { id, parentId|null, authorName, authorEmail, authorRole, body, createdAt }
 *
 * Viewer: { name, email, role: 'instructor' | 'learner' }
 */

const STORE_KEY = 'coped_pulse_forums_v1';

export const FORUM_TYPES = ['standard', 'qanda', 'single'];

const SEED_FORUMS = [
  {
    id: 'forum-seed-ann-18',
    courseId: 'web-18',
    moduleId: null,
    type: 'announcements',
    title: 'Announcements',
    description: '',
    locked: false,
    visible: true,
    createdAt: '2026-12-01T01:00:00.000Z',
    topics: [
      {
        id: 'topic-seed-ann-18',
        authorName: 'Irdina Athielia',
        authorEmail: '',
        authorRole: 'instructor',
        title: 'Welcome to the course',
        body: 'Start with Module 1 this week. The RAG lab opens on Friday, so bring one PDF from your department to practise with.',
        pinned: true,
        locked: false,
        endorsedPostId: null,
        createdAt: '2026-12-01T01:00:00.000Z',
        posts: [],
      },
    ],
  },
  {
    id: 'forum-seed-gen-18',
    courseId: 'web-18',
    moduleId: null,
    type: 'standard',
    title: 'General discussion',
    description: 'Share use cases, tips and questions with your classmates.',
    locked: false,
    visible: true,
    createdAt: '2026-12-01T01:05:00.000Z',
    topics: [
      {
        id: 'topic-seed-gen-18',
        authorName: 'Nurul Izzah',
        authorEmail: 'nurul.izzah@uum.edu.my',
        authorRole: 'learner',
        title: 'Which prompt pattern worked best for you?',
        body: 'I found that giving the model a short role and two examples improved my summaries a lot. What about you?',
        pinned: false,
        locked: false,
        endorsedPostId: null,
        createdAt: '2026-12-03T08:20:00.000Z',
        posts: [
          {
            id: 'post-seed-gen-18-1',
            parentId: null,
            authorName: 'Hakim Zulkifli',
            authorEmail: 'hakim.z@jlm.gov.my',
            authorRole: 'learner',
            body: 'Asking for a checklist before the final answer helped me catch mistakes.',
            createdAt: '2026-12-03T10:02:00.000Z',
          },
        ],
      },
    ],
  },
  {
    id: 'forum-seed-ann-15',
    courseId: 'web-15',
    moduleId: null,
    type: 'announcements',
    title: 'Announcements',
    description: '',
    locked: false,
    visible: true,
    createdAt: '2026-12-02T02:00:00.000Z',
    topics: [
      {
        id: 'topic-seed-ann-15',
        authorName: 'UUM CoPED',
        authorEmail: '',
        authorRole: 'instructor',
        title: 'Final assessment is open-book',
        body: 'You may refer to your notes during the final assessment. It can be attempted offline and syncs when you reconnect.',
        pinned: true,
        locked: false,
        endorsedPostId: null,
        createdAt: '2026-12-02T02:00:00.000Z',
        posts: [],
      },
    ],
  },
];

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (Array.isArray(parsed)) return parsed;
  } catch {
    // reseed below
  }
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(SEED_FORUMS));
  } catch {
    // ignore
  }
  return SEED_FORUMS;
}

let forums = load();
let version = 0;
const listeners = new Set();

/** @returns {boolean} false when the device storage is full (nothing is kept in that case). */
function commit(next) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  forums = next;
  version += 1;
  listeners.forEach((fn) => fn());
  return true;
}

function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function getVersion() {
  return version;
}

/** Re-renders the caller whenever any forum changes. */
export function useForumVersion() {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

function now() {
  return new Date().toISOString();
}

function clean(value) {
  return String(value || '').trim();
}

function authorFields(viewer) {
  return {
    authorName: viewer?.name || 'CoPED',
    authorEmail: viewer?.email || '',
    authorRole: viewer?.role === 'instructor' ? 'instructor' : 'learner',
  };
}

function mapForum(forumId, fn) {
  return commit(forums.map((f) => (f.id === forumId ? fn(f) : f)));
}

function mapTopic(forumId, topicId, fn) {
  return mapForum(forumId, (f) => ({
    ...f,
    topics: (f.topics || []).map((tp) => (tp.id === topicId ? fn(tp) : tp)),
  }));
}

/* ---------- Reads ---------- */

export function isInstructor(viewer) {
  return viewer?.role === 'instructor';
}

/** Latest activity on a topic (its own creation or its newest post). */
export function topicUpdatedAt(topic) {
  const posts = topic?.posts || [];
  return posts.length ? posts[posts.length - 1].createdAt : topic?.createdAt || '';
}

/** Pinned first, then newest activity first. */
export function sortTopics(topics) {
  return [...(topics || [])].sort((a, b) => {
    if (Boolean(a.pinned) !== Boolean(b.pinned)) return a.pinned ? -1 : 1;
    return String(topicUpdatedAt(b)).localeCompare(String(topicUpdatedAt(a)));
  });
}

export function getForumById(forumId) {
  return forums.find((f) => f.id === forumId) || null;
}

export function getAnnouncementsForum(courseId) {
  return forums.find((f) => f.courseId === courseId && f.type === 'announcements') || null;
}

/**
 * Forums of a course, announcements first. Hidden forums are only returned
 * when includeHidden is set (instructor views).
 */
export function getForumsForCourse(courseId, { includeHidden = false, moduleId } = {}) {
  return forums
    .filter((f) => f.courseId === courseId)
    .filter((f) => includeHidden || f.visible !== false)
    .filter((f) => moduleId === undefined || f.moduleId === moduleId)
    .sort((a, b) => {
      if (a.type === 'announcements') return -1;
      if (b.type === 'announcements') return 1;
      return String(a.createdAt).localeCompare(String(b.createdAt));
    });
}

/** Discussion forums only (no announcements). */
export function getDiscussionForums(courseId, options) {
  return getForumsForCourse(courseId, options).filter((f) => f.type !== 'announcements');
}

/** Announcement topics of a course, pinned first then newest. */
export function getAnnouncements(courseId) {
  const forum = getAnnouncementsForum(courseId);
  return forum ? sortTopics(forum.topics) : [];
}

export function hasViewerPosted(topic, viewer) {
  if (!viewer?.email) return false;
  return (topic?.posts || []).some((p) => p.authorEmail === viewer.email);
}

/**
 * Posts the viewer may read. In a Q&A forum, learners only see instructor
 * posts until they have answered (Moodle's Q&A rule).
 */
export function getVisiblePosts(forum, topic, viewer) {
  const posts = topic?.posts || [];
  if (forum?.type !== 'qanda' || isInstructor(viewer) || hasViewerPosted(topic, viewer)) {
    return posts;
  }
  return posts.filter((p) => p.authorRole === 'instructor');
}

/** How many classmates' answers are hidden from this viewer. */
export function countHiddenPosts(forum, topic, viewer) {
  return (topic?.posts || []).length - getVisiblePosts(forum, topic, viewer).length;
}

/* ---------- Permissions ---------- */

export function canStartTopic(forum, viewer) {
  if (!forum || !viewer) return false;
  if (isInstructor(viewer)) return forum.type !== 'single' || (forum.topics || []).length === 0;
  if (forum.locked || forum.visible === false) return false;
  return forum.type === 'standard';
}

export function canReply(forum, topic, viewer) {
  if (!forum || !topic || !viewer) return false;
  if (isInstructor(viewer)) return true;
  if (forum.type === 'announcements') return false;
  return !forum.locked && !topic.locked && forum.visible !== false;
}

export function canDeletePost(post, viewer) {
  return isInstructor(viewer) || Boolean(viewer?.email && post?.authorEmail === viewer.email);
}

/* ---------- Instructor: forums ---------- */

/** One Announcements forum per course, created on first use. */
export function ensureAnnouncementsForum(courseId) {
  const existing = getAnnouncementsForum(courseId);
  if (existing) return existing.id;
  const forum = {
    id: makeId('forum'),
    courseId,
    moduleId: null,
    type: 'announcements',
    title: 'Announcements',
    description: '',
    locked: false,
    visible: true,
    createdAt: now(),
    topics: [],
  };
  return commit([...forums, forum]) ? forum.id : null;
}

/**
 * Create a discussion forum. A 'single' forum gets its one discussion
 * created from the forum title and description, like Moodle.
 * @returns {string|null} the new forum id
 */
export function createForum(courseId, { type, title, description, moduleId, visible }, viewer) {
  const name = clean(title);
  if (!courseId || !name) return null;
  const forumType = FORUM_TYPES.includes(type) ? type : 'standard';
  const body = clean(description);
  const createdAt = now();
  const forum = {
    id: makeId('forum'),
    courseId,
    moduleId: moduleId || null,
    type: forumType,
    title: name,
    description: body,
    locked: false,
    visible: visible !== false,
    createdAt,
    topics:
      forumType === 'single'
        ? [
            {
              id: makeId('topic'),
              ...authorFields(viewer),
              title: name,
              body: body || name,
              pinned: false,
              locked: false,
              endorsedPostId: null,
              createdAt,
              posts: [],
            },
          ]
        : [],
  };
  return commit([...forums, forum]) ? forum.id : null;
}

/** @returns {boolean} false when the title is empty or storage is full. */
export function updateForum(forumId, { title, description, moduleId, visible }) {
  const name = clean(title);
  if (!name) return false;
  return mapForum(forumId, (f) => {
    const next = {
      ...f,
      title: name,
      description: clean(description),
      moduleId: moduleId || null,
      visible: visible !== false,
    };
    if (f.type === 'single' && next.topics?.[0]) {
      next.topics = [{ ...next.topics[0], title: name, body: next.description || name }, ...next.topics.slice(1)];
    }
    return next;
  });
}

export function setForumVisible(forumId, visible) {
  mapForum(forumId, (f) => ({ ...f, visible: Boolean(visible) }));
}

export function setForumLocked(forumId, locked) {
  mapForum(forumId, (f) => ({ ...f, locked: Boolean(locked) }));
}

export function deleteForum(forumId) {
  commit(forums.filter((f) => f.id !== forumId));
}

export function deleteForumsForCourse(courseId) {
  if (!forums.some((f) => f.courseId === courseId)) return;
  commit(forums.filter((f) => f.courseId !== courseId));
}

/** Forums attached to a deleted module move to the course-wide section. */
export function detachForumsFromModule(courseId, moduleId) {
  if (!forums.some((f) => f.courseId === courseId && f.moduleId === moduleId)) return;
  commit(forums.map((f) => (f.courseId === courseId && f.moduleId === moduleId ? { ...f, moduleId: null } : f)));
}

/* ---------- Topics & posts ---------- */

/** @returns {string|null} the new topic id */
export function startTopic(forumId, { title, body, pinned = false }, viewer) {
  const forum = getForumById(forumId);
  const subject = clean(title);
  const text = clean(body);
  if (!forum || !subject || !text || !canStartTopic(forum, viewer)) return null;
  const topic = {
    id: makeId('topic'),
    ...authorFields(viewer),
    title: subject,
    body: text,
    pinned: Boolean(pinned) && isInstructor(viewer),
    locked: false,
    endorsedPostId: null,
    createdAt: now(),
    posts: [],
  };
  return mapForum(forumId, (f) => ({ ...f, topics: [topic, ...(f.topics || [])] })) ? topic.id : null;
}

/** @returns {string|null} the new post id */
export function replyToTopic(forumId, topicId, { body, parentId = null }, viewer) {
  const forum = getForumById(forumId);
  const topic = forum?.topics?.find((tp) => tp.id === topicId);
  const text = clean(body);
  if (!text || !canReply(forum, topic, viewer)) return null;
  // Replies nest one level only: a reply to a reply attaches to its parent.
  const parent = parentId ? topic.posts.find((p) => p.id === parentId) : null;
  const post = {
    id: makeId('post'),
    parentId: parent ? parent.parentId || parent.id : null,
    ...authorFields(viewer),
    body: text,
    createdAt: now(),
  };
  return mapTopic(forumId, topicId, (tp) => ({ ...tp, posts: [...(tp.posts || []), post] })) ? post.id : null;
}

export function togglePin(forumId, topicId) {
  mapTopic(forumId, topicId, (tp) => ({ ...tp, pinned: !tp.pinned }));
}

export function toggleTopicLock(forumId, topicId) {
  mapTopic(forumId, topicId, (tp) => ({ ...tp, locked: !tp.locked }));
}

/** Mark (or unmark) one post as the instructor-endorsed answer. */
export function endorsePost(forumId, topicId, postId) {
  mapTopic(forumId, topicId, (tp) => ({ ...tp, endorsedPostId: tp.endorsedPostId === postId ? null : postId }));
}

export function deleteTopic(forumId, topicId) {
  mapForum(forumId, (f) => ({ ...f, topics: (f.topics || []).filter((tp) => tp.id !== topicId) }));
}

/** Deleting a post also removes its replies. */
export function deletePost(forumId, topicId, postId) {
  mapTopic(forumId, topicId, (tp) => ({
    ...tp,
    endorsedPostId: tp.endorsedPostId === postId ? null : tp.endorsedPostId,
    posts: (tp.posts || []).filter((p) => p.id !== postId && p.parentId !== postId),
  }));
}

/* ---------- Instructor inbox ---------- */

/** Every discussion topic across the given courses, newest activity first. */
export function getAllDiscussionTopics(courseIds) {
  const ids = new Set(courseIds);
  return forums
    .filter((f) => ids.has(f.courseId) && f.type !== 'announcements')
    .flatMap((f) => (f.topics || []).map((topic) => ({ forum: f, topic })))
    .sort((a, b) => String(topicUpdatedAt(b.topic)).localeCompare(String(topicUpdatedAt(a.topic))));
}

/** True when the latest activity on a topic is from a learner. */
export function topicNeedsAttention(topic) {
  const last = topic?.posts?.[topic.posts.length - 1];
  return (last ? last.authorRole : topic?.authorRole) === 'learner';
}
