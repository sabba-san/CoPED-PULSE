import { isInstructorRole } from './demoAccounts';

/**
 * Instructor-side data: seeded demo learners/questions plus helpers that merge
 * them with real learners enrolled on this device (from the per-user session
 * snapshots App.jsx keeps in localStorage).
 */

const REPLIES_STORAGE_KEY = 'coped_pulse_instructor_replies_v1';

export const DEMO_ENROLLMENTS = [
  { id: 'de-1', name: 'Aiman Syafiq', email: 'aiman.syafiq@uum.edu.my', courseId: 'web-18', progressPct: 100, payment: null, enrolledAt: '2026-11-18T09:12:00.000Z', completedAt: '2026-12-04T10:20:00.000Z' },
  { id: 'de-2', name: 'Nurul Izzah', email: 'nurul.izzah@uum.edu.my', courseId: 'web-18', progressPct: 67, payment: null, enrolledAt: '2026-11-24T02:40:00.000Z' },
  { id: 'de-3', name: 'Hakim Zulkifli', email: 'hakim.z@jlm.gov.my', courseId: 'web-15', progressPct: 33, payment: { method: 'fpx', amount: 150 }, enrolledAt: '2026-12-02T06:05:00.000Z' },
  { id: 'de-4', name: 'Siti Mariam', email: 'siti.mariam@jlm.gov.my', courseId: 'web-15', progressPct: 100, payment: { method: 'card', amount: 150 }, enrolledAt: '2026-11-10T03:30:00.000Z', completedAt: '2026-11-29T08:10:00.000Z' },
  { id: 'de-5', name: 'Daniel Lim', email: 'daniel.lim@gmail.com', courseId: 'web-16', progressPct: 0, payment: { method: 'ewallet', amount: 199 }, enrolledAt: '2026-12-06T13:45:00.000Z' },
  { id: 'de-6', name: 'Farah Hanim', email: 'farah.hanim@uum.edu.my', courseId: 'web-16', progressPct: 67, payment: { method: 'duitnow', amount: 199 }, enrolledAt: '2026-11-21T01:15:00.000Z' },
  { id: 'de-7', name: 'Puan Rohana', email: 'rohana@moe.gov.my', courseId: 'web-17', progressPct: 50, payment: null, enrolledAt: '2026-11-28T07:00:00.000Z' },
  { id: 'de-8', name: 'Amirul Hakim', email: 'amirul.h@moe-dl.edu.my', courseId: 'web-19', progressPct: 100, payment: null, enrolledAt: '2026-11-15T04:25:00.000Z', completedAt: '2026-12-05T05:50:00.000Z' },
  { id: 'de-9', name: 'Iman Sofea', email: 'iman.sofea@moe-dl.edu.my', courseId: 'web-20', progressPct: 33, payment: null, enrolledAt: '2026-12-03T11:00:00.000Z' },
  { id: 'de-10', name: 'Kavitha Raj', email: 'kavitha.raj@uum.edu.my', courseId: 'web-14', progressPct: 67, payment: null, enrolledAt: '2026-12-01T09:30:00.000Z' },
];

export function isCourseOwnedBy(course, user) {
  if (!course || !user) return false;
  if (user.role === 'admin' || user.role === 'staff') return true;
  if (course.ownerEmail && user.email && course.ownerEmail.toLowerCase() === user.email.toLowerCase()) {
    return true;
  }
  return Boolean(user.name) && course.instructor === user.name;
}

function progressFor(course, learnerState) {
  const total = (course.nodes || []).length;
  if (!total) return 0;
  const done = (learnerState.completedNodeIds?.[course.id] || []).length;
  return Math.min(100, Math.round((done / total) * 100));
}

/**
 * Enrollment rows for the given courses: demo learners + every learner who has
 * signed in on this device.
 */
export function buildEnrollmentRows(courses, userSessions = {}) {
  const courseMap = new Map(courses.map((c) => [c.id, c]));
  const rows = DEMO_ENROLLMENTS.filter((row) => courseMap.has(row.courseId)).map((row) => ({
    ...row,
    source: 'demo',
    completed: row.progressPct >= 100,
  }));

  Object.entries(userSessions || {}).forEach(([email, snapshot]) => {
    const learnerUser = snapshot?.user;
    const state = snapshot?.learnerState;
    if (!state || isInstructorRole(learnerUser?.role)) return;
    (state.enrolledIds || []).forEach((courseId) => {
      const course = courseMap.get(courseId);
      if (!course) return;
      const meta = state.enrollmentMeta?.[courseId] || null;
      const pct = progressFor(course, state);
      const hasCert = (state.certificates || []).some((c) => c.courseId === courseId);
      const isPaidCourse = course.billingType !== 'free' && Number(course.price || 0) > 0;
      rows.push({
        id: `dev-${email}-${courseId}`,
        name: learnerUser?.name || email,
        email,
        courseId,
        progressPct: hasCert ? 100 : pct,
        payment: meta?.payment || (isPaidCourse ? { method: null, amount: course.price } : null),
        enrolledAt: meta?.at || snapshot.updatedAt || null,
        completedAt: hasCert || pct >= 100 ? snapshot.updatedAt : null,
        completed: hasCert || pct >= 100,
        source: 'device',
      });
    });
  });

  return rows.sort((a, b) => String(b.enrolledAt || '').localeCompare(String(a.enrolledAt || '')));
}

/** Reviews (bundled + rated on this device) for the given courses. Questions live in qnaStore. */
export function buildFeedbackThreads(courses, courseRatings = {}) {
  const threads = [];
  courses.forEach((course) => {
    (course.baseReviews || []).forEach((review, idx) => {
      threads.push({
        id: `rev-${course.id}-${idx}`,
        kind: 'review',
        courseId: course.id,
        author: review.author,
        rating: review.rating,
        text: review.review,
        date: review.date,
      });
    });
    const local = courseRatings[course.id];
    if (local?.rating) {
      threads.push({
        id: `rev-${course.id}-device`,
        kind: 'review',
        courseId: course.id,
        author: local.author || null,
        rating: local.rating,
        text: local.review || '',
        date: local.updatedAt,
      });
    }
  });
  return threads.sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}

export function computeInstructorStats(courses, rows, threads) {
  const published = courses.filter((c) => c.published !== false).length;
  const uniqueLearners = new Set(rows.map((r) => r.email.toLowerCase())).size;
  const ratings = threads.filter((t) => t.kind === 'review' && t.rating).map((t) => t.rating);
  const avgRating = ratings.length ? ratings.reduce((s, r) => s + r, 0) / ratings.length : 0;
  const completed = rows.filter((r) => r.completed).length;
  const completionRate = rows.length ? Math.round((completed / rows.length) * 100) : 0;
  return {
    published,
    drafts: courses.length - published,
    uniqueLearners,
    avgRating,
    ratingCount: ratings.length,
    completionRate,
    enrollmentCount: rows.length,
  };
}

export function readReplies() {
  try {
    const raw = localStorage.getItem(REPLIES_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

export function writeReplies(replies) {
  try {
    localStorage.setItem(REPLIES_STORAGE_KEY, JSON.stringify(replies));
  } catch {
    // ignore
  }
}

export const PAYMENT_METHOD_KEYS = {
  fpx: 'instructor.pay.fpx',
  duitnow: 'instructor.pay.duitnow',
  card: 'instructor.pay.card',
  ewallet: 'instructor.pay.ewallet',
  voucher: 'instructor.pay.voucher',
};
