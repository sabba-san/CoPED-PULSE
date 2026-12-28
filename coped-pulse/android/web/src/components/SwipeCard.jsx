import React, { useEffect, useRef, useState } from 'react';
import { HandSwipeLeft } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';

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

/**
 * One lesson, or one card of it, that slides sideways to the next. `position` orders the cards of a
 * module and decides the side a new one comes from. The first card says that it can be swiped.
 * Screen readers hear `announce` after each move.
 */
export function SwipeCard({ cardKey, position, onNext, onBack, announce, lang, children }) {
  const { t } = useI18n();
  const { ref, ...touch } = useSwipe({ onNext, onBack, cardKey });
  const [seen, setSeen] = useState({ cardKey, position, from: null });
  if (seen.cardKey !== cardKey) setSeen({ cardKey, position, from: position < seen.position ? '-100%' : '100%' });

  return (
    <div {...touch} className="touch-pan-y flex flex-col gap-4">
      {position === 0 && onNext && (
        <p data-testid="swipe-hint" className="flex items-center justify-center gap-2 text-[14px] font-semibold text-[var(--text-secondary)]">
          <HandSwipeLeft size={22} weight="duotone" aria-hidden="true" />
          {t('kidsCard.swipe')}
        </p>
      )}
      <div className="swipe-clip -mx-4 px-4 -my-3 py-3">
        <div ref={ref}>
          <div key={cardKey} style={{ '--step-from': seen.from }} className={seen.from ? 'card-in' : ''}>
            {children}
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite" lang={lang}>{seen.from ? announce : ''}</p>
    </div>
  );
}
