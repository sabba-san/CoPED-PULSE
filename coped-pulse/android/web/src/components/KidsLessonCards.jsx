import React, { useEffect } from 'react';
import { CaretDown, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import { LESSON_PICTURES, keepNumbers, spokenCard } from '../data/lessonCards';
import { useI18n } from '../i18n/I18nContext';
import { useSpeechHelper } from '../utils/speech';
import { LessonPicture } from './LessonPicture';
import { MarkdownContent, renderInline } from './MarkdownContent';

const BIG = 'text-[20px] leading-[1.5] text-pretty text-[var(--text-primary)]';

/** One idea of a Tahun 1-3 lesson at a time. The footer buttons move between cards. `children` is for parents. */
export function KidsLessonCards({ lessonId, title, cards, index, children }) {
  const { t } = useI18n();
  // The lessons are in Malay whatever language the app is in.
  const { canSpeak, speaking, speak, stop } = useSpeechHelper('ms');
  const card = cards[index];
  const picture = card.kind === 'example' && LESSON_PICTURES[lessonId];

  useEffect(() => stop, [lessonId, index, stop]);

  return (
    <>
      <article data-testid="kids-lesson-card" data-card={index + 1} data-cards={cards.length} data-card-kind={card.kind} className="scroll-mb-24 bg-[var(--bg-surface)] rounded-2xl p-5 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-4">
        <div className="flex items-center justify-between gap-3">
          <h2 lang="ms" className="font-display text-[15px] leading-5 font-bold text-[var(--accent-text)]">{keepNumbers(title)}</h2>
          {cards.length > 1 && (
            <div role="img" aria-label={t('kidsCard.count', { n: index + 1, total: cards.length })} className="shrink-0 flex items-center gap-1">
              {cards.map((_, i) => (
                <span key={i} className={`h-2 rounded-full ${i === index ? 'w-4' : 'w-2'} ${i <= index ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'}`} />
              ))}
            </div>
          )}
        </div>

        <div lang="ms" aria-live="polite" className="flex flex-col gap-4">
          {card.kind === 'text' ? (
            <MarkdownContent text={card.text} />
          ) : (
            <p className={card.kind === 'example' ? `${BIG} font-semibold` : 'py-2 text-[24px] leading-[1.45] text-pretty text-[var(--text-primary)]'}>{renderInline(keepNumbers(card.text))}</p>
          )}
          {picture && <div className="rounded-2xl bg-[var(--bg-subtle)] p-4"><LessonPicture picture={picture} solved={card.solved} /></div>}
          {card.steps?.length > 0 && (
            <ol className="flex flex-col gap-2">
              {card.steps.map((step, i) => (
                <li key={i} className={`flex gap-3 ${BIG} ${i === card.steps.length - 1 ? '' : 'opacity-70'}`}>
                  <span aria-hidden="true" className="mt-0.5 w-7 h-7 shrink-0 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[15px] font-bold tabular-nums flex items-center justify-center">{i + 1}</span>
                  <span>{renderInline(keepNumbers(step))}</span>
                </li>
              ))}
            </ol>
          )}
        </div>

        {canSpeak && (
          <button type="button" data-action="listen-card" aria-pressed={speaking} onClick={() => speak(spokenCard(card))} className="pressable self-center min-h-[52px] px-6 rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-text)] font-display text-[16px] font-bold inline-flex items-center gap-2">
            {speaking ? <SpeakerSlash size={22} weight="bold" aria-hidden="true" /> : <SpeakerHigh size={22} weight="bold" aria-hidden="true" />}
            {t(speaking ? 'kidsCard.stop' : 'kidsCard.listen')}
          </button>
        )}
      </article>

      {index === cards.length - 1 && (
        <details data-testid="for-parents" className="group rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] px-4">
          <summary className="min-h-[48px] flex items-center justify-between cursor-pointer list-none text-[14px] font-semibold text-[var(--text-secondary)]">
            {t('kidsCard.parents')}
            <CaretDown size={16} weight="bold" aria-hidden="true" className="transition-transform group-open:rotate-180" />
          </summary>
          <div className="pb-4 flex flex-col gap-3">{children}</div>
        </details>
      )}
    </>
  );
}
