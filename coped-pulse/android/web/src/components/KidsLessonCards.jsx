import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { CaretDown, HandSwipeLeft, SpeakerHigh, SpeakerSlash } from '@phosphor-icons/react';
import { LESSON_PICTURES, RULE_PICTURES, keepNumbers, sentencesOf, spokenCard } from '../data/lessonCards';
import { isShippedLesson, localizeKssr } from '../data/kssrEnglish';
import { useI18n } from '../i18n/I18nContext';
import { useSpeechHelper } from '../utils/speech';
import { LessonPicture } from './LessonPicture';
import { MarkdownContent, renderInline } from './MarkdownContent';

const BIG = 'text-[20px] leading-[1.5] text-pretty text-[var(--text-primary)]';
const KEY_WORDS = '[&_strong]:font-extrabold [&_strong]:text-[var(--accent-text)]';
const LEAVE_MS = 140;

/**
 * Lets a finger slide the card sideways. The card follows the finger; a long or quick slide calls
 * `onNext` or `onBack`, anything else springs back. Mostly vertical moves stay with the scroll.
 */
function useSwipe({ onNext, onBack, cardKey }) {
  const ref = useRef(null);
  const drag = useRef(null);
  const leaving = useRef(0);

  const slideTo = (x, ms) => {
    if (!ref.current) return;
    ref.current.style.transition = ms ? `transform ${ms}ms ease-out` : 'none';
    ref.current.style.transform = x ? `translateX(${x})` : '';
  };

  // The next card, however it was opened, starts in place.
  useEffect(() => {
    slideTo('', 0);
    return () => {
      clearTimeout(leaving.current);
      leaving.current = 0;
    };
  }, [cardKey]);

  return {
    ref,
    onTouchStart: (e) => {
      const { clientX, clientY } = e.touches[0];
      drag.current = e.touches.length === 1 && !leaving.current ? { x: clientX, y: clientY, at: e.timeStamp, sideways: null } : null;
    },
    onTouchMove: (e) => {
      const from = drag.current;
      if (!from) return;
      const dx = e.touches[0].clientX - from.x;
      const dy = e.touches[0].clientY - from.y;
      if (from.sideways === null && Math.hypot(dx, dy) > 10) from.sideways = Math.abs(dx) > Math.abs(dy) * 1.2;
      // With nothing on that side the card only gives a little.
      if (from.sideways) slideTo(`${(dx < 0 ? onNext : onBack) ? dx : dx * 0.2}px`, 0);
    },
    onTouchEnd: (e) => {
      const from = drag.current;
      drag.current = null;
      if (!from?.sideways) return;
      const dx = e.changedTouches[0].clientX - from.x;
      const go = dx < 0 ? onNext : onBack;
      const quick = Math.abs(dx) > 30 && Math.abs(dx) / (e.timeStamp - from.at) > 0.4;
      if (!go || (Math.abs(dx) < 80 && !quick)) {
        slideTo('', 200);
        return;
      }
      slideTo(dx < 0 ? '-110%' : '110%', LEAVE_MS);
      leaving.current = setTimeout(go, LEAVE_MS);
    },
    onTouchCancel: () => {
      if (drag.current?.sideways) slideTo('', 200);
      drag.current = null;
    },
  };
}

const GROWS = ['tiles', 'column', 'money'];

/** The picture of a rule, in the free space of the card. Small ones are enlarged to fill it. */
function PicturePanel({ picture }) {
  const panel = useRef(null);
  const inner = useRef(null);
  useLayoutEffect(() => {
    if (!inner.current) return;
    inner.current.style.zoom = 1;
    const room = 28;
    const { offsetWidth, offsetHeight } = inner.current;
    const fit = Math.min((panel.current.clientWidth - room) / offsetWidth, (panel.current.clientHeight - room) / offsetHeight, 1.7);
    inner.current.style.zoom = Math.max(fit, 1);
  }, [picture]);
  const drawn = <LessonPicture picture={picture} solved />;
  return (
    <div ref={panel} className="rounded-2xl bg-[var(--bg-subtle)] p-3 flex flex-col justify-center flex-1 min-h-[200px]">
      {GROWS.includes(picture.kind) ? <div ref={inner} className="w-fit max-w-full mx-auto">{drawn}</div> : drawn}
    </div>
  );
}

/**
 * One idea of a Tahun 1-3 lesson at a time: a big picture, then the sentence. Slide the card, or use
 * the footer buttons, to move. `position` orders the cards of the module. `children` is for parents.
 */
export function KidsLessonCards({ lesson, title, cards, index, position, fill, onNext, onBack, children }) {
  const { t } = useI18n();
  // A lesson with no English version stays in Malay, whatever language the app is in.
  const lang = lesson?.lang || 'ms';
  const { canSpeak, speaking, speak, stop } = useSpeechHelper(lang);
  const card = cards[index];
  const picture = useMemo(() => {
    const source = isShippedLesson(lesson) && (card.kind === 'rule' ? RULE_PICTURES[lesson.id]?.[index] : card.kind === 'example' && LESSON_PICTURES[lesson.id]);
    return source && localizeKssr(source, lang);
  }, [lesson, card.kind, index, lang]);

  const cardKey = `${lesson?.id}-${index}`;
  const swipe = useSwipe({ onNext, onBack, cardKey });
  const [seen, setSeen] = useState({ cardKey, position, from: null });
  if (seen.cardKey !== cardKey) setSeen({ cardKey, position, from: position < seen.position ? '-100%' : '100%' });

  useEffect(() => stop, [cardKey, stop]);

  const words =
    lesson?.contentType === 'textbook_summary' ? (
      <div className="flex-1 flex flex-col items-center justify-center gap-4 text-center">
        <span aria-hidden="true" className="text-[96px] leading-none">📘</span>
        <p className={BIG}>{renderInline(card.text)}</p>
      </div>
    ) : card.kind === 'text' ? (
      <MarkdownContent text={card.text} />
    ) : card.kind === 'example' ? (
      <p className={`${BIG} font-semibold`}>{renderInline(keepNumbers(card.text))}</p>
    ) : (
      <div className={`flex flex-col gap-2 text-[22px] leading-[1.4] font-medium text-pretty text-[var(--text-primary)] ${KEY_WORDS}`}>
        {sentencesOf(card.text).map((sentence) => <p key={sentence}>{renderInline(keepNumbers(sentence))}</p>)}
      </div>
    );
  const panel = picture && (card.kind === 'rule' ? <PicturePanel picture={picture} /> : <div className="rounded-2xl bg-[var(--bg-subtle)] p-4"><LessonPicture picture={picture} solved={card.solved} /></div>);

  return (
    <>
      {position === 0 && onNext && (
        <p data-testid="swipe-hint" className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[var(--text-secondary)]">
          <HandSwipeLeft size={22} weight="duotone" aria-hidden="true" />
          {t('kidsCard.swipe')}
        </p>
      )}

      <div className="swipe-clip -mx-4 px-4 -my-3 py-3">
        <div {...swipe} className="touch-pan-y">
          <article
            key={cardKey}
            data-testid="kids-lesson-card"
            data-card={index + 1}
            data-cards={cards.length}
            data-card-kind={card.kind}
            style={{ '--step-from': seen.from }}
            className={`scroll-mb-24 bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-4 ${fill ? 'min-h-[58vh]' : ''} ${seen.from ? 'card-in' : ''}`}
          >
            <div className="flex items-center justify-between gap-3">
              <h2 lang={lang} className="font-display text-[15px] leading-5 font-bold text-[var(--accent-text)]">{keepNumbers(title)}</h2>
              {cards.length > 1 && (
                <div role="img" aria-label={t('kidsCard.count', { n: index + 1, total: cards.length })} className="shrink-0 flex items-center gap-1">
                  {cards.map((_, i) => (
                    <span key={i} className={`h-2 rounded-full ${i === index ? 'w-4' : 'w-2'} ${i <= index ? 'bg-[var(--accent-primary)]' : 'bg-[var(--border-strong)]'}`} />
                  ))}
                </div>
              )}
            </div>

            {/* The picture explains the rule, so it comes first; an example starts with its question. */}
            <div lang={lang} className="flex-1 flex flex-col gap-4">
              {card.kind === 'rule' ? <>{panel}{words}</> : <>{words}{panel}</>}
              {card.steps?.length > 0 && (
                <ol className="flex flex-col gap-2">
                  {card.steps.map((step, i) => (
                    <li key={i} className={`flex gap-3 ${BIG} ${KEY_WORDS} ${i === card.steps.length - 1 ? '' : 'opacity-70'}`}>
                      <span aria-hidden="true" className="mt-0.5 w-7 h-7 shrink-0 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[15px] font-bold tabular-nums flex items-center justify-center">{i + 1}</span>
                      <span>{renderInline(keepNumbers(step))}</span>
                    </li>
                  ))}
                </ol>
              )}
            </div>

            {canSpeak && (
              <button type="button" data-action="listen-card" aria-pressed={speaking} onClick={() => speak(spokenCard(card, lang))} className="pressable self-center min-h-[52px] px-6 rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-text)] font-display text-[16px] font-bold inline-flex items-center gap-2">
                {speaking ? <SpeakerSlash size={22} weight="bold" aria-hidden="true" /> : <SpeakerHigh size={22} weight="bold" aria-hidden="true" />}
                {t(speaking ? 'kidsCard.stop' : 'kidsCard.listen')}
              </button>
            )}
          </article>
        </div>
      </div>
      <p className="sr-only" aria-live="polite" lang={lang}>{seen.from ? spokenCard(card, lang) : ''}</p>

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
