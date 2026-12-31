import { useSyncExternalStore } from 'react';

/**
 * Moodle-style assignments and learner submissions, kept on this device
 * (same pattern as qnaStore / forumStore).
 *
 * Assignment: { id, courseId, moduleId, title, instructions, submissionType: 'text'|'file'|'both',
 *               maxScore, passingScore, opensAt|null, dueAt|null, allowLate, visible, createdAt }
 *             Older ones may still carry requiredForCompletion, from when an assignment could hold back the certificate.
 * Submission: { id, assignmentId, courseId, userEmail, userName, text, fileName, fileType, fileSize,
 *               fileDataUrl, status: 'submitted'|'graded', late, score|null, feedback,
 *               submittedAt, gradedAt|null, gradedBy }
 *
 * Viewer: { name, email, role: 'instructor' | 'learner' }
 */

const STORE_KEY = 'coped_pulse_assignments_v1';

export const SUBMISSION_TYPES = ['text', 'file', 'both'];

/** Uploaded files are stored inline (base64), so keep them small for localStorage. */
export const MAX_FILE_BYTES = 1.5 * 1024 * 1024;

export const ACCEPTED_FILE_TYPES = '.pdf,.doc,.docx,.txt,.zip,image/*';

/** Checks a file's extension (or image/* MIME type) against ACCEPTED_FILE_TYPES. */
export function isAcceptedFile(file) {
  const name = String(file?.name || '').toLowerCase();
  return ACCEPTED_FILE_TYPES.split(',').some((accepted) =>
    accepted.endsWith('/*')
      ? String(file?.type || '').startsWith(accepted.slice(0, -1))
      : name.endsWith(accepted)
  );
}

function load() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    if (parsed && Array.isArray(parsed.assignments) && Array.isArray(parsed.submissions)) {
      return parsed;
    }
  } catch {
    // start empty below
  }
  return { assignments: [], submissions: [] };
}

let state = load();
let version = 0;
const listeners = new Set();

/** @returns {boolean} false when the device storage is full (nothing is kept in that case). */
function commit(next) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(next));
  } catch {
    return false;
  }
  state = next;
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

/** Re-renders the caller whenever an assignment or submission changes. */
export function useAssignmentVersion() {
  return useSyncExternalStore(subscribe, getVersion, getVersion);
}

function makeId(prefix) {
  return `${prefix}-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
}

function clean(value) {
  return String(value || '').trim();
}

function toInt(value, fallback) {
  if (value === '' || value === null || value === undefined) return fallback;
  const n = Math.round(Number(value));
  return Number.isFinite(n) ? n : fallback;
}

function toIsoOrNull(value) {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/* ---------- Reads ---------- */

export function getAssignmentById(id) {
  return state.assignments.find((a) => a.id === id) || null;
}

/**
 * Assignments of a course in creation order. Hidden ones only when
 * includeHidden is set (instructor views). moduleId limits to one module.
 */
export function getAssignmentsForCourse(courseId, { includeHidden = false, moduleId } = {}) {
  return state.assignments
    .filter((a) => a.courseId === courseId)
    .filter((a) => includeHidden || a.visible !== false)
    .filter((a) => moduleId === undefined || a.moduleId === moduleId)
    .sort((a, b) => String(a.createdAt).localeCompare(String(b.createdAt)));
}

export function getSubmissionsForAssignment(assignmentId) {
  return state.submissions
    .filter((s) => s.assignmentId === assignmentId)
    .sort((a, b) => String(b.submittedAt).localeCompare(String(a.submittedAt)));
}

export function getSubmission(assignmentId, email) {
  if (!email) return null;
  return state.submissions.find((s) => s.assignmentId === assignmentId && s.userEmail === email) || null;
}

export function countSubmissions(assignmentId) {
  const subs = state.submissions.filter((s) => s.assignmentId === assignmentId);
  return {
    submitted: subs.length,
    needsGrading: subs.filter((s) => s.status !== 'graded').length,
    graded: subs.filter((s) => s.status === 'graded').length,
  };
}

export function isOverdue(assignment, at = new Date()) {
  return Boolean(assignment?.dueAt) && new Date(assignment.dueAt).getTime() < at.getTime();
}

// shortcut: reads the device clock, so changing it changes what is open. Fix by asking a server for the time.
export function isNotOpenYet(assignment, at = new Date()) {
  return Boolean(assignment?.opensAt) && at.getTime() < new Date(assignment.opensAt).getTime();
}

/** Learners can submit while visible, from the opening date until the due date, or later if late work is allowed. */
export function acceptsSubmissions(assignment, at = new Date()) {
  if (!assignment || assignment.visible === false || isNotOpenYet(assignment, at)) return false;
  return !isOverdue(assignment, at) || Boolean(assignment.allowLate);
}

/** A submission can be changed until it has been graded. */
export function canEditSubmission(assignment, submission, at = new Date()) {
  return acceptsSubmissions(assignment, at) && submission?.status !== 'graded';
}

/** Attempts allowed: 0 means unlimited; assignments saved before this setting allow 1. */
export function maxAttemptsOf(assignment) {
  return Number.isInteger(assignment?.maxAttempts) ? assignment.maxAttempts : 1;
}

export function attemptNumber(submission) {
  return submission?.attempt || 1;
}

/** Highest graded score across the current attempt and earlier ones, or null. */
export function bestScore(submission) {
  const scores = [
    ...(submission?.history || []).map((h) => h.score),
    submission?.status === 'graded' ? submission.score : null,
  ].filter((v) => typeof v === 'number');
  return scores.length ? Math.max(...scores) : null;
}

/** The best attempt counts, so a pass is kept even while a later attempt waits for grading. */
export function hasPassed(assignment, submission) {
  const best = bestScore(submission);
  return best !== null && best >= (assignment?.passingScore ?? 0);
}

/** A failed, graded submission can be tried again while attempts remain. */
export function canRetry(assignment, submission, at = new Date()) {
  if (submission?.status !== 'graded' || hasPassed(assignment, submission)) return false;
  if (!acceptsSubmissions(assignment, at)) return false;
  const max = maxAttemptsOf(assignment);
  return max === 0 || attemptNumber(submission) < max;
}

/** Whether an assignment of this course was saved as required for the certificate, before that rule was removed. */
export function hadRequiredAssignment(courseId) {
  return getAssignmentsForCourse(courseId, { includeHidden: true }).some((a) => a.requiredForCompletion);
}

/* ---------- Instructor: assignments ---------- */

function assignmentFields(form) {
  const maxScore = Math.max(1, toInt(form.maxScore, 100));
  return {
    moduleId: form.moduleId || null,
    title: clean(form.title),
    instructions: clean(form.instructions),
    submissionType: SUBMISSION_TYPES.includes(form.submissionType) ? form.submissionType : 'both',
    maxScore,
    passingScore: Math.min(maxScore, Math.max(0, toInt(form.passingScore, Math.round(maxScore / 2)))),
    opensAt: toIsoOrNull(form.opensAt),
    dueAt: toIsoOrNull(form.dueAt),
    allowLate: Boolean(form.allowLate),
    visible: form.visible !== false,
    maxAttempts: Math.min(10, Math.max(0, toInt(form.maxAttempts, 1))),
  };
}

/** @returns {string|null} the new assignment id */
export function createAssignment(courseId, form) {
  const fields = assignmentFields(form);
  if (!courseId || !fields.title) return null;
  const assignment = { id: makeId('asg'), courseId, createdAt: new Date().toISOString(), ...fields };
  return commit({ ...state, assignments: [...state.assignments, assignment] }) ? assignment.id : null;
}

export function updateAssignment(id, form) {
  const fields = assignmentFields(form);
  if (!fields.title) return false;
  return commit({
    ...state,
    assignments: state.assignments.map((a) => (a.id === id ? { ...a, ...fields } : a)),
  });
}

export function setAssignmentVisible(id, visible) {
  return commit({
    ...state,
    assignments: state.assignments.map((a) => (a.id === id ? { ...a, visible: Boolean(visible) } : a)),
  });
}

export function deleteAssignment(id) {
  return commit({
    assignments: state.assignments.filter((a) => a.id !== id),
    submissions: state.submissions.filter((s) => s.assignmentId !== id),
  });
}

export function deleteAssignmentsForCourse(courseId) {
  if (!state.assignments.some((a) => a.courseId === courseId)) return;
  commit({
    assignments: state.assignments.filter((a) => a.courseId !== courseId),
    submissions: state.submissions.filter((s) => s.courseId !== courseId),
  });
}

/** Assignments of a deleted module are removed with their submissions. */
export function deleteAssignmentsForModule(courseId, moduleId) {
  const ids = new Set(
    state.assignments.filter((a) => a.courseId === courseId && a.moduleId === moduleId).map((a) => a.id)
  );
  if (ids.size === 0) return;
  commit({
    assignments: state.assignments.filter((a) => !ids.has(a.id)),
    submissions: state.submissions.filter((s) => !ids.has(s.assignmentId)),
  });
}

/* ---------- Learner: submit ---------- */

/**
 * Create or replace the viewer's submission.
 * file: { name, type, size, dataUrl } | null (null keeps an earlier file unless removeFile).
 * @returns {{ ok: boolean, error?: 'closed'|'notOpen'|'graded'|'empty'|'tooLarge'|'fileType'|'storage' }}
 */
export function submitAssignment(assignmentId, viewer, { text, file, removeFile = false }) {
  const assignment = getAssignmentById(assignmentId);
  const existing = getSubmission(assignmentId, viewer?.email);
  if (isNotOpenYet(assignment)) return { ok: false, error: 'notOpen' };
  if (!assignment || !viewer?.email || !acceptsSubmissions(assignment)) return { ok: false, error: 'closed' };
  const retrying = existing?.status === 'graded';
  if (retrying && !canRetry(assignment, existing)) return { ok: false, error: 'graded' };
  if (file && file.size > MAX_FILE_BYTES) return { ok: false, error: 'tooLarge' };
  if (file && !isAcceptedFile(file)) return { ok: false, error: 'fileType' };

  const allowText = assignment.submissionType !== 'file';
  const allowFile = assignment.submissionType !== 'text';
  const nextText = allowText ? clean(text) : '';
  const keptFile =
    !removeFile && existing?.fileDataUrl
      ? { name: existing.fileName, type: existing.fileType, size: existing.fileSize, dataUrl: existing.fileDataUrl }
      : null;
  const nextFile = allowFile ? file || keptFile : null;
  if (!nextText && !nextFile) return { ok: false, error: 'empty' };

  const now = new Date();
  const submission = {
    id: existing?.id || makeId('sub'),
    assignmentId,
    courseId: assignment.courseId,
    userEmail: viewer.email,
    userName: viewer.name || viewer.email,
    text: nextText,
    fileName: nextFile ? nextFile.name : '',
    fileType: nextFile ? nextFile.type || '' : '',
    fileSize: nextFile ? nextFile.size || 0 : 0,
    fileDataUrl: nextFile ? nextFile.dataUrl : '',
    status: 'submitted',
    late: isOverdue(assignment, now),
    score: null,
    feedback: '',
    submittedAt: now.toISOString(),
    gradedAt: null,
    gradedBy: '',
    attempt: attemptNumber(existing) + (retrying ? 1 : 0),
    // Earlier attempts keep their grade but not their file, to save device storage.
    history: [
      ...(existing?.history || []),
      ...(retrying
        ? [{
            attempt: attemptNumber(existing),
            score: existing.score,
            feedback: existing.feedback,
            submittedAt: existing.submittedAt,
            gradedAt: existing.gradedAt,
            gradedBy: existing.gradedBy,
            fileName: existing.fileName,
          }]
        : []),
    ],
  };
  const submissions = existing
    ? state.submissions.map((s) => (s.id === existing.id ? submission : s))
    : [...state.submissions, submission];
  return commit({ ...state, submissions }) ? { ok: true } : { ok: false, error: 'storage' };
}

/* ---------- Instructor: grade ---------- */

/** @returns {boolean} */
export function gradeSubmission(submissionId, { score, feedback }, grader) {
  const submission = state.submissions.find((s) => s.id === submissionId);
  const assignment = submission ? getAssignmentById(submission.assignmentId) : null;
  if (!submission || !assignment || score === '' || score === null) return false;
  const value = Number(score);
  if (!Number.isFinite(value) || value < 0 || value > assignment.maxScore) return false;
  return commit({
    ...state,
    submissions: state.submissions.map((s) =>
      s.id === submissionId
        ? {
            ...s,
            status: 'graded',
            score: Math.round(value * 10) / 10,
            feedback: clean(feedback),
            gradedAt: new Date().toISOString(),
            gradedBy: grader?.name || 'Instructor',
          }
        : s
    ),
  });
}

/** Re-open a graded submission so the learner can resubmit. */
export function reopenSubmission(submissionId) {
  return commit({
    ...state,
    submissions: state.submissions.map((s) =>
      s.id === submissionId ? { ...s, status: 'submitted', score: null, gradedAt: null, gradedBy: '' } : s
    ),
  });
}

/* ---------- Gradebook export ---------- */

function csvCell(value) {
  const text = String(value ?? '');
  return /[",\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}

/**
 * Grades matrix for one course: one row per learner who has submitted
 * anything, one column per assignment (score, Submitted or Missing).
 */
export function buildGradesCsv(courseId) {
  const assignments = getAssignmentsForCourse(courseId, { includeHidden: true });
  const learners = new Map();
  state.submissions
    .filter((s) => s.courseId === courseId)
    .forEach((s) => learners.set(s.userEmail, s.userName || s.userEmail));

  const header = ['Learner', 'Email', ...assignments.map((a) => `${a.title} (/${a.maxScore})`)];
  const rows = [...learners.entries()]
    .sort((a, b) => a[1].localeCompare(b[1]))
    .map(([email, name]) => [
      name,
      email,
      ...assignments.map((a) => {
        const sub = getSubmission(a.id, email);
        if (!sub) return 'Missing';
        const best = bestScore(sub);
        return best !== null ? `${best}` : 'Submitted';
      }),
    ]);
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\n');
}

/** Save text to the device: native bridge in the APK, browser download otherwise. */
export function saveTextFile(text, fileName, mimeType) {
  try {
    if (window.CopedNative && typeof window.CopedNative.saveStudyGuideFile === 'function') {
      if (window.CopedNative.saveStudyGuideFile(text, fileName, mimeType)) return true;
    }
  } catch {
    // fall through to the browser download
  }
  try {
    const blob = new Blob([text], { type: `${mimeType};charset=utf-8` });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return true;
  } catch {
    return false;
  }
}
