import { useSyncExternalStore } from 'react';

/**
 * Shared two-way Q&A store. Learners (course intro + lesson player) and
 * Instructors (Learners → Q&A) read and write the exact same threads.
 *
 * Thread: { id, courseId, courseTitle, authorName, authorEmail, authorRole,
 *           question, createdAt, replies: [{ id, authorName, authorRole, message, createdAt }] }
 *
 * Status is derived: a thread is "answered" when its latest reply is from an
 * instructor, so a learner follow-up puts it back into "needs reply".
 */

const STORE_KEY = 'coped_pulse_qna_v2';

const SEED_THREADS = [
  {
    id: 'qna-seed-3',
    courseId: 'web-16',
    courseTitle: 'Pengurusan Projek Profesional (CAPM® Exam Preparation)',
    authorName: 'Farah Hanim',
    authorEmail: 'farah.hanim@uum.edu.my',
    authorRole: 'learner',
    question: 'Will there be a live revision session before the CAPM mock exam?',
    createdAt: '2026-12-04T09:00:00.000Z',
    replies: [],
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
    localStorage.setItem(STORE_KEY, JSON.stringify(SEED_THREADS));
  } catch {
    // ignore
  }
  return SEED_THREADS;
}

let threads = load();
let version = 0;
const listeners = new Set();

/** @returns {boolean} false when the device storage is full (nothing is kept in that case). */
function commit(next) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  threads = next;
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

export function useQnaVersion() {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

export function isThreadAnswered(thread) {
  const last = thread?.replies?.[thread.replies.length - 1];
  return Boolean(last && last.authorRole === 'instructor');
}

/** Time of the latest activity on a thread (question or reply). */
export function threadUpdatedAt(thread) {
  const last = thread?.replies?.[thread.replies.length - 1];
  return last?.createdAt || thread?.createdAt || '';
}

/** Threads newest-activity first. */
export function getThreads() {
  return [...threads].sort((a, b) => String(threadUpdatedAt(b)).localeCompare(String(threadUpdatedAt(a))));
}

export function getThreadsForCourse(courseId) {
  return getThreads().filter((t) => t.courseId === courseId);
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

export function postQuestion({ course, author, question }) {
  const text = String(question || '').trim();
  if (!course || !text) return null;
  const thread = {
    id: makeId('qna'),
    courseId: course.id,
    courseTitle: course.title,
    authorName: author?.name || 'CoPED learner',
    authorEmail: author?.email || '',
    authorRole: author?.role === 'instructor' ? 'instructor' : 'learner',
    question: text,
    createdAt: new Date().toISOString(),
    replies: [],
  };
  return commit([thread, ...threads]) ? thread.id : null;
}

/** @returns {boolean} false when the message is empty or storage is full. */
export function postReply(threadId, { authorName, authorRole, message }) {
  const text = String(message || '').trim();
  if (!text) return false;
  return commit(
    threads.map((t) =>
      t.id === threadId
        ? {
            ...t,
            replies: [
              ...(t.replies || []),
              {
                id: makeId('qr'),
                authorName: authorName || 'CoPED',
                authorRole: authorRole === 'instructor' ? 'instructor' : 'learner',
                message: text,
                createdAt: new Date().toISOString(),
              },
            ],
          }
        : t
    )
  );
}

export function deleteThreadsForCourse(courseId) {
  if (!threads.some((t) => t.courseId === courseId)) return;
  commit(threads.filter((t) => t.courseId !== courseId));
}
