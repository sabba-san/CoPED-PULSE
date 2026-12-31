import { extractYouTubeClip, extractYouTubeVideoId } from '../utils/youtube.js';

/**
 * Checkpoint quiz: practice questions that pause a lesson video at a chosen time. Saved on the module as
 * `videoQuestions: [{ id, lessonId, videoId, time, question, options, correctKey }]`, with the website's limits.
 */
export const MAX_VIDEO_QUESTIONS = 20;
export const MAX_QUESTION_LENGTH = 500;
export const MAX_OPTION_LENGTH = 255;
const MAX_TIME = 86400;

/** "1:30", "1:02:30" or "90" as seconds. Null when it is not a time. */
export function parseVideoTime(text) {
  const value = String(text ?? '').trim();
  if (!/^\d+(:[0-5]?\d){0,2}$/.test(value)) return null;
  const seconds = value.split(':').reduce((total, part) => total * 60 + Number(part), 0);
  return seconds >= 1 && seconds <= MAX_TIME ? seconds : null;
}

export function formatVideoTime(seconds) {
  const two = (n) => String(n).padStart(2, '0');
  const [h, m, s] = [Math.floor(seconds / 3600), Math.floor(seconds / 60) % 60, seconds % 60];
  return h ? `${h}:${two(m)}:${two(s)}` : `${m}:${two(s)}`;
}

/** The module's own video, or its first lesson's when the video was only saved there (Vibe Coding). */
export function moduleVideoUrl(mod) {
  const first = mod?.lessons?.[0];
  return mod?.videoUrl || (first?.contentType === 'video' && first.contentUrl) || '';
}

/** The YouTube videos of a module being edited. The form's video link belongs to the first lesson. */
export function moduleVideos(mod, form) {
  const lessons = mod?.lessons?.length ? mod.lessons : [{ id: null }];
  return lessons.flatMap((lesson, i) => {
    const ownUrl = i === 0 && lesson.contentType === 'video' ? '' : lesson.contentUrl;
    const url = (i === 0 && form.videoUrl.trim()) || ownUrl;
    const videoId = extractYouTubeVideoId(url);
    if (!videoId) return [];
    return [{ lessonId: lesson.id, videoId, title: (lessons.length > 1 && lesson.title) || form.title.trim() || lesson.title || '', clip: extractYouTubeClip(url) }];
  });
}

/** Strictly inside, because a clip stops at its end. */
const isInsideClip = (time, clip) => time >= Number(clip.start || 0) && (!clip.end || time < Number(clip.end));

export const videoOf = (question, videos) => videos.find((v) => v.lessonId === question.lessonId && v.videoId === question.videoId);

/** What is wrong with a question in the form: 'time', 'clip' or null. A question of a replaced video is kept as it is. */
export function videoTimeError(question, videos) {
  const time = parseVideoTime(question.time);
  if (time === null) return 'time';
  const video = videoOf(question, videos);
  return video && !isInsideClip(time, video.clip) ? 'clip' : null;
}

export const videoQuestionsToForm = (saved) =>
  (saved || []).map((q) => ({ ...q, time: formatVideoTime(q.time), options: q.options.map((o) => ({ ...o })) }));

/** `firstLessonId` is for a new module, whose lesson has no id until it is saved. */
export function videoQuestionsFromForm(questions, firstLessonId) {
  return (questions || [])
    .slice(0, MAX_VIDEO_QUESTIONS)
    .map((q) => ({
      id: q.id,
      lessonId: q.lessonId ?? firstLessonId,
      videoId: q.videoId,
      time: parseVideoTime(q.time),
      question: q.question.trim(),
      options: q.options.map((o) => ({ key: o.key, text: o.text.trim() })).filter((o) => o.text),
      correctKey: q.correctKey,
    }))
    .sort((a, b) => a.time - b.time);
}

/** The questions a learner gets in this lesson's video, in order. None for a video that was replaced. */
export function questionsForLesson(mod, lesson, url) {
  const videoId = extractYouTubeVideoId(url);
  const clip = extractYouTubeClip(url);
  return (mod?.videoQuestions || []).filter((q) => q.lessonId === lesson?.id && q.videoId === videoId && isInsideClip(q.time, clip));
}

/** The question to ask at this playback time: the first one reached or jumped past that was not asked yet. */
export const dueQuestion = (questions, askedIds, time) => questions.find((q) => q.time <= time && !askedIds.has(q.id)) || null;
