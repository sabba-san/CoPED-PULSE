import React, { useEffect, useState } from 'react';
import { ArrowSquareOut, Camera, CaretDown, CheckCircle, Paperclip, WarningCircle } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';
import { FieldError, inputCls } from '../screens/instructor/instructorUi';

/** Optional paper practice above the quiz. It never changes progress, the score or the certificate. */
export function PaperScanCard({ task }) {
  const { t } = useI18n();
  const [answer, setAnswer] = useState('');
  const [photo, setPhoto] = useState(null); // { name, url } — url is null for a PDF
  const [error, setError] = useState(null); // { field: 'answer' | 'photo' | 'result', text }
  const [correct, setCorrect] = useState(false);

  useEffect(() => () => photo?.url && URL.revokeObjectURL(photo.url), [photo]);

  const change = (apply) => {
    apply();
    setError(null);
    setCorrect(false);
  };

  const pickPhoto = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const isImage = file.type.startsWith('image/');
    if (!isImage && file.type !== 'application/pdf') {
      setError({ field: 'photo', text: t('paper.errType') });
      return;
    }
    change(() => setPhoto({ name: file.name, url: isImage ? URL.createObjectURL(file) : null }));
  };

  const submit = (e) => {
    e.preventDefault();
    const right = task.check(answer);
    setCorrect(false);
    if (!answer.trim()) setError({ field: 'answer', text: t('paper.errAnswer') });
    else if (!photo) setError({ field: 'photo', text: t('paper.errPhoto') });
    else if (!right) setError({ field: 'result', text: t('paper.wrong') });
    else {
      setError(null);
      setCorrect(true);
    }
  };

  const stepCls = 'block font-display text-[13px] font-semibold text-[var(--text-primary)]';

  return (
    <details data-testid="paper-scan" className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)]/60 card-elevated">
      <summary className="pressable list-none cursor-pointer p-4 flex items-center gap-3">
        <span className="w-10 h-10 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0">
          <Camera size={20} weight="duotone" aria-hidden="true" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block font-display text-[15px] font-bold text-[var(--text-primary)]">{t('paper.title')}</span>
          <span className="block text-[12px] text-[var(--text-secondary)]">{t('paper.optional')}</span>
        </span>
        <CaretDown size={16} weight="bold" className="text-[var(--accent-text)] shrink-0 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>

      <form onSubmit={submit} noValidate className="px-4 pb-4 flex flex-col gap-4">
        <p className="rounded-xl bg-[var(--bg-subtle)] p-3.5 text-[14px] leading-relaxed font-medium text-[var(--text-primary)] whitespace-pre-line break-words">{task.instruction}</p>
        {task.referenceUrl && (
          <a href={task.referenceUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent-text)] underline">
            {t('paper.reference')}
            <ArrowSquareOut size={15} weight="bold" aria-hidden="true" />
          </a>
        )}

        <div className="space-y-1.5">
          <label htmlFor="paper-answer" className={stepCls}>{t('paper.step1')}</label>
          <input
            id="paper-answer"
            className={inputCls}
            value={answer}
            onChange={(e) => change(() => setAnswer(e.target.value))}
            placeholder={task.placeholder || t('paper.answerPh')}
            autoComplete="off"
            autoCapitalize="off"
            aria-describedby="paper-answer-hint"
          />
          <FieldError message={error?.field === 'answer' && error.text} />
          <p id="paper-answer-hint" className="text-[12px] text-[var(--text-secondary)]">{t('paper.step1Hint')}</p>
        </div>

        <div className="space-y-1.5">
          <p className={stepCls}>{t('paper.step2')}</p>
          <label className="pressable relative w-full min-h-11 px-3 py-2 rounded-xl bg-[var(--bg-subtle)] text-[var(--accent-text)] font-display text-[13px] font-semibold flex items-center justify-center gap-2 text-center cursor-pointer focus-within:ring-2 focus-within:ring-[var(--accent-primary)]">
            <Camera size={18} weight="bold" className="shrink-0" aria-hidden="true" />
            {t('paper.photoCta')}
            <input type="file" accept="image/*,.pdf" capture="environment" onChange={pickPhoto} className="sr-only" data-testid="paper-photo" />
          </label>
          <FieldError message={error?.field === 'photo' && error.text} />
          {photo && (
            <div className="rounded-xl border border-[var(--border-hairline)] p-3 space-y-2">
              <div className="flex items-center justify-between gap-3 text-[12px]">
                <span className="min-w-0 inline-flex items-center gap-1.5 text-[var(--text-primary)]">
                  <Paperclip size={14} weight="bold" className="shrink-0" aria-hidden="true" />
                  <span className="truncate">{photo.name}</span>
                </span>
                <button type="button" onClick={() => change(() => setPhoto(null))} className="shrink-0 h-9 font-semibold text-[var(--danger)]">
                  {t('paper.deleteScan')}
                </button>
              </div>
              {photo.url && <img src={photo.url} alt={t('paper.photoAlt')} className="w-full max-h-64 object-contain rounded-lg" />}
            </div>
          )}
        </div>

        <button type="submit" data-action="paper-submit" className="pressable w-full min-h-11 px-3 py-2 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14px] font-semibold">
          {t('paper.submit')}
        </button>
        <p className="text-[12px] text-[var(--text-secondary)]">{t('paper.note')}</p>

        <div role="status" className="empty:hidden">
          {correct ? (
            <p data-testid="paper-result" data-correct="true" className="rounded-xl bg-[var(--success-tint)] border border-[var(--success-border)] p-3 text-[13.5px] font-semibold text-[var(--success-text)] flex items-start gap-2">
              <CheckCircle size={18} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
              {t('paper.correct')}
            </p>
          ) : (
            error?.field === 'result' && (
              <p data-testid="paper-result" data-correct="false" className="rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3 text-[13.5px] font-semibold text-[var(--warm-text)] flex items-start gap-2">
                <WarningCircle size={18} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
                {error.text}
              </p>
            )
          )}
        </div>
      </form>
    </details>
  );
}
