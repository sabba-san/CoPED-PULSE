import React, { useEffect, useState } from 'react';
import { CheckCircle, Circle, Plus, Trash } from '@phosphor-icons/react';
import { BottomSheet } from '../../components/BottomSheet';
import { LAB_KINDS, MIN_SCORED_QUESTIONS } from '../../config/learningConfig';
import { addModule, getCourseById, moduleToForm, updateModule } from '../../data/courseStore';
import { hasBuiltInPaperTask, MAX_PAPER_ANSWERS, paperAnswerLines } from '../../data/paperScan';
import {
  formatVideoTime,
  MAX_OPTION_LENGTH,
  MAX_QUESTION_LENGTH,
  MAX_VIDEO_QUESTIONS,
  moduleVideos,
  videoOf,
  videoTimeError,
} from '../../data/videoQuestions';
import { useI18n } from '../../i18n/I18nContext';
import { ChipGroup, FieldError, inputCls, labelCls, SegmentedTabs } from './instructorUi';

const URL_PATTERN = /^https?:\/\/\S+$/i;
const OPTION_KEYS = ['a', 'b', 'c', 'd'];

function newQuestion() {
  return {
    id: `iq-${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`,
    question: '',
    options: OPTION_KEYS.map((key) => ({ key, text: '' })),
    correctKey: '',
  };
}

/** Pad saved questions back to A-D so every option has an input. */
function withAllOptions(q) {
  return { ...q, options: OPTION_KEYS.map((key) => q.options.find((o) => o.key === key) || { key, text: '' }) };
}

function isQuestionValid(q) {
  const filled = q.options.filter((o) => o.text.trim());
  return Boolean(q.question.trim()) && filled.length >= 2 && filled.some((o) => o.key === q.correctKey);
}

/** Answer inputs A-D with the correct one marked. Used by the module quiz and the checkpoint quiz. */
function OptionsEditor({ question, onChange, maxLength }) {
  const { t } = useI18n();
  const setText = (key, text) =>
    onChange({ options: question.options.map((o) => (o.key === key ? { ...o, text } : o)) });
  return (
    <>
      {question.options.map((opt) => {
        const isCorrect = question.correctKey === opt.key;
        const letter = opt.key.toUpperCase();
        return (
          <div
            key={opt.key}
            className={`flex items-center gap-2 rounded-xl pl-1 pr-2 ${isCorrect ? 'bg-[var(--success-tint)] ring-1 ring-[var(--success-border)]' : ''}`}
          >
            <button
              type="button"
              onClick={() => onChange({ correctKey: opt.key })}
              aria-pressed={isCorrect}
              aria-label={t('instructor.quizMarkCorrect', { key: letter })}
              className="pressable w-9 h-9 shrink-0 flex items-center justify-center"
            >
              {isCorrect ? (
                <CheckCircle size={22} weight="fill" className="text-[var(--success)]" aria-hidden="true" />
              ) : (
                <Circle size={22} className="text-[var(--text-outline)]" aria-hidden="true" />
              )}
            </button>
            <input
              maxLength={maxLength}
              className={`${inputCls} h-10 bg-[var(--bg-surface)]`}
              value={opt.text}
              onChange={(e) => setText(opt.key, e.target.value)}
              placeholder={opt.key === 'd' ? t('instructor.quizOptionalD') : t('instructor.quizOptionPh', { key: letter })}
              aria-label={t('instructor.quizOptionPh', { key: letter })}
            />
            {isCorrect && (
              <span className="shrink-0 text-[11px] font-display font-semibold text-[var(--success-text)]">
                {t('instructor.quizCorrect')}
              </span>
            )}
          </div>
        );
      })}
    </>
  );
}

/**
 * Add / edit a module. Nothing is written to the course store until Save.
 * `module` null = add mode; otherwise the form is pre-filled from that module.
 */
export function ModuleFormSheet({ open, courseId, module = null, onClose, onSaved }) {
  const { t } = useI18n();
  const isEdit = Boolean(module);
  const [form, setForm] = useState(() => moduleToForm(null));
  const [errors, setErrors] = useState({});
  const [view, setView] = useState('details');
  const [expandedId, setExpandedId] = useState(null);

  useEffect(() => {
    if (open) {
      const next = moduleToForm(module, getCourseById(courseId)?.interactiveKind);
      setForm({ ...next, quizzes: next.quizzes.map(withAllOptions), videoQuestions: next.videoQuestions.map(withAllOptions) });
      setErrors({});
      setView('details');
      setExpandedId(null);
    }
    // Reset only when the sheet opens or targets another module
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, module?.id]);

  const update = (patch) => setForm((prev) => ({ ...prev, ...patch }));
  const updatePaper = (patch) => update({ paper: { ...form.paper, ...patch } });
  const updateQuestion = (id, patch) =>
    update({ quizzes: form.quizzes.map((q) => (q.id === id ? { ...q, ...patch } : q)) });
  const addQuestion = () => {
    const q = newQuestion();
    update({ quizzes: [...form.quizzes, q] });
    setExpandedId(q.id);
  };

  const videos = moduleVideos(module, form);
  const updateVideoQuestion = (id, patch) =>
    update({ videoQuestions: form.videoQuestions.map((q) => (q.id === id ? { ...q, ...patch } : q)) });
  const addVideoQuestion = () => {
    const q = { ...newQuestion(), time: '', lessonId: videos[0].lessonId, videoId: videos[0].videoId };
    update({ videoQuestions: [...form.videoQuestions, q] });
    setExpandedId(q.id);
  };
  /** The message for the first thing wrong with a checkpoint question, or null. */
  const videoQuestionError = (q, n) => {
    const timeError = videoTimeError(q, videos);
    if (timeError === 'time') return t('checkpoint.errTime', { n });
    if (timeError === 'clip') {
      const { start = 0, end } = videoOf(q, videos).clip;
      return end
        ? t('checkpoint.errClip', { n, start: formatVideoTime(Number(start)), end: formatVideoTime(Number(end)) })
        : t('checkpoint.errClipStart', { n, start: formatVideoTime(Number(start)) });
    }
    return isQuestionValid(q) ? null : t('instructor.errQuiz', { n });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const next = {};
    if (form.title.trim().length < 3) next.title = t('instructor.errModuleTitle');
    if (form.videoUrl.trim() && !URL_PATTERN.test(form.videoUrl.trim())) next.videoUrl = t('instructor.errVideoUrl');
    const badIndex = form.quizzes.findIndex((q) => !isQuestionValid(q));
    if (badIndex >= 0) next.quiz = t('instructor.errQuiz', { n: badIndex + 1 });
    const badVideoIndex = form.videoQuestions.findIndex((q, i) => videoQuestionError(q, i + 1));
    if (badVideoIndex >= 0) next.checkpoint = videoQuestionError(form.videoQuestions[badVideoIndex], badVideoIndex + 1);
    const { paper } = form;
    if (paper.mode === 'own') {
      const answers = paperAnswerLines(paper.answers);
      if (paper.instruction.trim().length < 5) next.paperInstruction = t('paper.errInstruction');
      if (answers.length < 1 || answers.length > MAX_PAPER_ANSWERS) next.paperAnswers = t('paper.errAnswers', { count: MAX_PAPER_ANSWERS });
      if (paper.referenceUrl.trim() && !URL_PATTERN.test(paper.referenceUrl.trim())) next.paperUrl = t('instructor.errVideoUrl');
    }
    setErrors(next);
    if (next.title || next.videoUrl) {
      setView('details');
      return;
    }
    if (next.quiz) {
      setView('quiz');
      setExpandedId(form.quizzes[badIndex].id);
      return;
    }
    if (next.checkpoint) {
      setView('checkpoint');
      setExpandedId(form.videoQuestions[badVideoIndex].id);
      return;
    }
    if (next.paperInstruction || next.paperAnswers || next.paperUrl) {
      setView('paper');
      return;
    }
    if (isEdit) {
      updateModule(courseId, module.id, form);
    } else {
      addModule(courseId, form);
    }
    onSaved?.(isEdit);
  };

  return (
    <BottomSheet
      open={open}
      onClose={onClose}
      title={isEdit ? t('instructor.editModule') : t('instructor.addModule')}
    >
      <form
        onSubmit={handleSubmit}
        noValidate
        data-testid="module-form"
        className="max-h-[72dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 pb-1 space-y-3.5"
      >
        <SegmentedTabs
          ariaLabel={isEdit ? t('instructor.editModule') : t('instructor.addModule')}
          value={view}
          onChange={setView}
          items={[
            { id: 'details', label: t('instructor.tabDetails') },
            { id: 'quiz', label: t('instructor.tabQuiz', { count: form.quizzes.length }) },
            { id: 'paper', label: t('paper.title') },
            { id: 'checkpoint', label: t('checkpoint.tab', { count: form.videoQuestions.length }) },
          ]}
        />
        {view === 'paper' ? (
          <div className="space-y-3.5" data-testid="paper-editor">
            <p className="text-[12.5px] leading-snug text-[var(--text-secondary)]">{t('paper.editorIntro')}</p>
            <ChipGroup
              legend={t('paper.title')}
              value={form.paper.mode}
              onChange={(mode) => updatePaper({ mode })}
              options={['auto', 'own', 'off'].map((mode) => ({ value: mode, label: t(`paper.mode.${mode}`) }))}
            />
            {form.paper.mode === 'auto' && (
              <p data-testid="paper-auto-note" className="rounded-xl bg-[var(--bg-subtle)] p-3 text-[12.5px] text-[var(--text-secondary)]">
                {t(hasBuiltInPaperTask(module?.id) ? 'paper.autoHas' : 'paper.autoNone')}
              </p>
            )}
            {form.paper.mode === 'own' && (
              <>
                <div>
                  <label htmlFor="paper-instruction" className={labelCls}>{t('paper.instruction')}</label>
                  <textarea
                    id="paper-instruction"
                    rows={3}
                    className={`${inputCls} h-auto py-2.5 resize-none`}
                    value={form.paper.instruction}
                    onChange={(e) => updatePaper({ instruction: e.target.value })}
                    placeholder={t('paper.instructionPh')}
                  />
                  <FieldError message={errors.paperInstruction} />
                </div>
                <div>
                  <label htmlFor="paper-answers" className={labelCls}>{t('paper.answers', { count: MAX_PAPER_ANSWERS })}</label>
                  <textarea
                    id="paper-answers"
                    rows={3}
                    className={`${inputCls} h-auto py-2.5 resize-none`}
                    value={form.paper.answers}
                    onChange={(e) => updatePaper({ answers: e.target.value })}
                    placeholder={'8\nx = 8'}
                    aria-describedby="paper-answers-hint"
                  />
                  <FieldError message={errors.paperAnswers} />
                  <p id="paper-answers-hint" className="mt-1 text-[11.5px] leading-snug text-[var(--text-muted)]">{t('paper.answersHint')}</p>
                </div>
                <div>
                  <label htmlFor="paper-placeholder" className={labelCls}>{t('paper.placeholder')}</label>
                  <input
                    id="paper-placeholder"
                    className={inputCls}
                    maxLength={80}
                    value={form.paper.placeholder}
                    onChange={(e) => updatePaper({ placeholder: e.target.value })}
                    placeholder={t('paper.answerPh')}
                  />
                </div>
                <div>
                  <label htmlFor="paper-url" className={labelCls}>{t('paper.referenceUrl')}</label>
                  <input
                    id="paper-url"
                    inputMode="url"
                    className={inputCls}
                    value={form.paper.referenceUrl}
                    onChange={(e) => updatePaper({ referenceUrl: e.target.value })}
                    placeholder="https://…"
                  />
                  <FieldError message={errors.paperUrl} />
                </div>
              </>
            )}
          </div>
        ) : view === 'checkpoint' ? (
          <div className="space-y-2.5" data-testid="checkpoint-editor">
            <p className="text-[12.5px] leading-snug text-[var(--text-secondary)]">
              {t(videos.length ? 'checkpoint.editorIntro' : 'checkpoint.noVideo')}
            </p>
            {form.videoQuestions.map((q, idx) => {
              const isOldVideo = !videoOf(q, videos);
              if (expandedId !== q.id) {
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setExpandedId(q.id)}
                    className="pressable w-full p-3 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-2.5 text-left"
                  >
                    <span className="font-mono text-[12px] font-bold text-[var(--accent-text)] shrink-0">{q.time || '–:––'}</span>
                    <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--text-primary)]">
                      {q.question || t('instructor.quizQuestionPh')}
                    </span>
                    {isOldVideo && (
                      <span className="shrink-0 text-[11px] font-display font-semibold text-[var(--warm-text)]">{t('checkpoint.oldVideo')}</span>
                    )}
                  </button>
                );
              }
              return (
                <div key={q.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[12px] font-bold text-[var(--accent-text)]">{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() => update({ videoQuestions: form.videoQuestions.filter((x) => x.id !== q.id) })}
                      aria-label={t('instructor.quizDelete', { n: idx + 1 })}
                      className="pressable w-8 h-8 rounded-lg flex items-center justify-center text-[var(--danger)] hover:bg-[var(--bg-surface)]"
                    >
                      <Trash size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                  {isOldVideo && (
                    <p data-testid="checkpoint-old-video" className="rounded-xl bg-[var(--warm-tint)] p-3 text-[12.5px] text-[var(--warm-text)]">
                      {t('checkpoint.oldVideoNote')}
                    </p>
                  )}
                  {(videos.length > 1 || (isOldVideo && videos.length > 0)) && (
                    <ChipGroup
                      stacked
                      legend={t('checkpoint.video')}
                      value={isOldVideo ? undefined : q.lessonId}
                      onChange={(lessonId) => updateVideoQuestion(q.id, { lessonId, videoId: videos.find((v) => v.lessonId === lessonId).videoId })}
                      options={videos.map((v) => ({ value: v.lessonId, label: v.title || t('lesson.videoLecture') }))}
                    />
                  )}
                  <div>
                    <label htmlFor={`checkpoint-time-${q.id}`} className={labelCls}>{t('checkpoint.time')}</label>
                    <input
                      id={`checkpoint-time-${q.id}`}
                      className={`${inputCls} bg-[var(--bg-surface)]`}
                      value={q.time}
                      onChange={(e) => updateVideoQuestion(q.id, { time: e.target.value })}
                      placeholder="1:30"
                    />
                  </div>
                  <div>
                    <label htmlFor={`checkpoint-q-${q.id}`} className={labelCls}>{t('checkpoint.question')}</label>
                    <textarea
                      id={`checkpoint-q-${q.id}`}
                      rows={2}
                      maxLength={MAX_QUESTION_LENGTH}
                      className={`${inputCls} h-auto py-2.5 resize-none bg-[var(--bg-surface)]`}
                      value={q.question}
                      onChange={(e) => updateVideoQuestion(q.id, { question: e.target.value })}
                      placeholder={t('instructor.quizQuestionPh')}
                    />
                  </div>
                  <OptionsEditor question={q} onChange={(patch) => updateVideoQuestion(q.id, patch)} maxLength={MAX_OPTION_LENGTH} />
                </div>
              );
            })}
            <FieldError message={errors.checkpoint} />
            {videos.length > 0 && form.videoQuestions.length < MAX_VIDEO_QUESTIONS && (
              <button
                type="button"
                data-action="add-checkpoint"
                onClick={addVideoQuestion}
                className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] text-[var(--accent-text)] font-display text-[13px] font-semibold flex items-center justify-center gap-1.5"
              >
                <Plus size={16} weight="bold" aria-hidden="true" />
                {t('instructor.quizAdd')}
              </button>
            )}
          </div>
        ) : view === 'quiz' ? (
          <div className="space-y-2.5" data-testid="quiz-editor">
            {form.quizzes.length === 0 && (
              <p className="rounded-xl bg-[var(--bg-subtle)] p-4 text-center text-[12.5px] text-[var(--text-secondary)]">
                {t('instructor.quizEmpty')}
              </p>
            )}
            {form.quizzes.map((q, idx) =>
              expandedId === q.id ? (
                <div key={q.id} className="p-3 rounded-xl bg-[var(--bg-subtle)] space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`quiz-q-${q.id}`} className="font-mono text-[12px] font-bold text-[var(--accent-text)]">
                      Q{idx + 1}
                    </label>
                    <button
                      type="button"
                      onClick={() => update({ quizzes: form.quizzes.filter((x) => x.id !== q.id) })}
                      aria-label={t('instructor.quizDelete', { n: idx + 1 })}
                      className="pressable w-8 h-8 rounded-lg flex items-center justify-center text-[var(--danger)] hover:bg-[var(--bg-surface)]"
                    >
                      <Trash size={16} weight="bold" aria-hidden="true" />
                    </button>
                  </div>
                  <textarea
                    id={`quiz-q-${q.id}`}
                    rows={2}
                    className={`${inputCls} h-auto py-2.5 resize-none bg-[var(--bg-surface)]`}
                    value={q.question}
                    onChange={(e) => updateQuestion(q.id, { question: e.target.value })}
                    placeholder={t('instructor.quizQuestionPh')}
                  />
                  <OptionsEditor question={q} onChange={(patch) => updateQuestion(q.id, patch)} />
                  <div>
                    <label htmlFor={`quiz-hint-${q.id}`} className={labelCls}>{t('instructor.quizHint')}</label>
                    <textarea
                      id={`quiz-hint-${q.id}`}
                      rows={2}
                      className={`${inputCls} h-auto py-2.5 resize-none bg-[var(--bg-surface)]`}
                      value={q.conceptHint || ''}
                      onChange={(e) => updateQuestion(q.id, { conceptHint: e.target.value })}
                      placeholder={t('instructor.quizHintPh')}
                    />
                  </div>
                </div>
              ) : (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => setExpandedId(q.id)}
                  className="pressable w-full p-3 rounded-xl bg-[var(--bg-subtle)] flex items-center gap-2.5 text-left"
                >
                  <span className="font-mono text-[12px] font-bold text-[var(--accent-text)] shrink-0">Q{idx + 1}</span>
                  <span className="min-w-0 flex-1 truncate text-[13px] text-[var(--text-primary)]">
                    {q.question || t('instructor.quizQuestionPh')}
                  </span>
                </button>
              )
            )}
            <FieldError message={errors.quiz} />
            {!getCourseById(courseId)?.finalAssessments?.length &&
              form.quizzes.length > 0 &&
              form.quizzes.length < MIN_SCORED_QUESTIONS && (
                <p data-testid="quiz-min-hint" className="rounded-xl bg-[var(--warm-tint)] p-3 text-[12.5px] text-[var(--warm-text)]">
                  {t('instructor.quizMinHint', { count: MIN_SCORED_QUESTIONS })}
                </p>
              )}
            <button
              type="button"
              onClick={addQuestion}
              className="pressable w-full h-11 rounded-xl border border-dashed border-[var(--border-strong)] text-[var(--accent-text)] font-display text-[13px] font-semibold flex items-center justify-center gap-1.5"
            >
              <Plus size={16} weight="bold" aria-hidden="true" />
              {t('instructor.quizAdd')}
            </button>
          </div>
        ) : (
          <>
            <div>
              <label htmlFor="mod-title" className={labelCls}>{t('instructor.moduleTitle')}</label>
              <input
                id="mod-title"
                className={inputCls}
                value={form.title}
                onChange={(e) => update({ title: e.target.value })}
                placeholder={t('instructor.moduleTitlePh')}
              />
              <FieldError message={errors.title} />
            </div>
            <div>
              <label htmlFor="mod-summary" className={labelCls}>{t('instructor.moduleSummary')}</label>
              <textarea
                id="mod-summary"
                rows={2}
                className={`${inputCls} h-auto py-2.5 resize-none`}
                value={form.summary}
                onChange={(e) => update({ summary: e.target.value })}
                placeholder={t('instructor.moduleSummaryPh')}
              />
            </div>
            <div className="grid grid-cols-[7.5rem_1fr] gap-3">
              <div>
                <label htmlFor="mod-duration" className={labelCls}>{t('instructor.moduleDuration')}</label>
                <input
                  id="mod-duration"
                  className={inputCls}
                  value={form.duration}
                  onChange={(e) => update({ duration: e.target.value })}
                  placeholder="15 min"
                />
              </div>
              <div className="min-w-0">
                <label htmlFor="mod-video" className={labelCls}>{t('instructor.moduleVideoUrl')}</label>
                <input
                  id="mod-video"
                  inputMode="url"
                  className={inputCls}
                  value={form.videoUrl}
                  onChange={(e) => update({ videoUrl: e.target.value })}
                  placeholder="https://youtu.be/…"
                />
              </div>
            </div>
            <FieldError message={errors.videoUrl} />
            <div>
              <label htmlFor="mod-notes" className={labelCls}>{t('instructor.moduleNotesLabel')}</label>
              <textarea
                id="mod-notes"
                rows={4}
                className={`${inputCls} h-auto py-2.5 resize-none`}
                value={form.notes}
                onChange={(e) => update({ notes: e.target.value })}
                placeholder={t('instructor.moduleNotesPh')}
              />
            </div>
            {/* CAPM modules never use these simulators (see getLabForModule). */}
            {courseId !== 'web-16' && (
              <ChipGroup
                legend={t('instructor.labKind')}
                value={form.interactiveKind}
                onChange={(interactiveKind) => update({ interactiveKind })}
                options={LAB_KINDS.map((kind) => ({ value: kind, label: t(`lab.${kind}`) }))}
              />
            )}
            <div>
              <label htmlFor="mod-takeaways" className={labelCls}>{t('instructor.takeaways')}</label>
              <textarea
                id="mod-takeaways"
                rows={3}
                className={`${inputCls} h-auto py-2.5 resize-none`}
                value={form.takeaways}
                onChange={(e) => update({ takeaways: e.target.value })}
                placeholder={t('instructor.takeawaysPh')}
              />
            </div>
          </>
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
            {isEdit ? t('instructor.saveChanges') : t('instructor.saveModule')}
          </button>
        </div>
      </form>
    </BottomSheet>
  );
}
