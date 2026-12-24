import React from 'react';
import pulseMascotImg from '../assets/mascots/pulse-mascot.webp';
import owieMascotImg from '../assets/mascots/owie-mascot.webp';

/**
 * PULSE — The Math Robot (Nano Banana studio-grade transparent sticker sprite)
 * Crisp across White, Light Blue, and Dark Navy surfaces with GPU-safe mood animations.
 */
export function PulseMascot({ mood = 'idle', className = 'w-14 h-16' }) {
  const isCelebrate = mood === 'celebrate';
  const isThinking = mood === 'thinking';
  const isTalking = mood === 'talking';
  const isEncourage = mood === 'encourage';

  const animClass = isCelebrate
    ? 'animate-companion-celebrate'
    : isTalking || isEncourage
    ? 'animate-companion-pop'
    : 'animate-pulse-float';

  return (
    <span
      data-testid="pulse-mascot-svg"
      data-mood={mood}
      aria-hidden="true"
      className={`relative inline-flex items-end justify-center shrink-0 select-none ${className}`}
    >
      {isCelebrate && (
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -top-2 -left-1.5 w-5 h-5 animate-sparkle-twinkle"
          fill="none"
        >
          <path
            d="M32 4 L38 24 L58 30 L38 36 L32 56 L26 36 L6 30 L26 24 Z"
            fill="#FACC15"
          />
        </svg>
      )}
      {isThinking && (
        <span className="pointer-events-none absolute -top-1.5 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#1B2140] text-[10px] font-extrabold text-[#74F3D2] shadow-sm ring-1 ring-[#74F3D2]/60">
          ?
        </span>
      )}
      <img
        src={pulseMascotImg}
        alt=""
        draggable={false}
        className={`h-full w-full object-contain drop-shadow-[0_3px_5px_rgba(27,33,64,0.16)] ${animClass} ${
          isThinking ? '-rotate-3' : ''
        }`}
      />
    </span>
  );
}

/**
 * OWIE — The Owl Teacher (Nano Banana studio-grade transparent sticker sprite)
 * Crisp across White, Light Blue, and Dark Navy surfaces with GPU-safe mood animations.
 */
export function OwieMascot({ mood = 'idle', className = 'w-12 h-15' }) {
  const isCelebrate = mood === 'celebrate';
  const isThinking = mood === 'thinking';
  const isTalking = mood === 'talking';
  const isEncourage = mood === 'encourage';

  const animClass = isCelebrate
    ? 'animate-companion-celebrate'
    : isTalking || isEncourage
    ? 'animate-companion-pop'
    : 'animate-pulse-float-slow';

  return (
    <span
      data-testid="owie-mascot-svg"
      data-mood={mood}
      aria-hidden="true"
      className={`relative inline-flex items-end justify-center shrink-0 select-none ${className}`}
    >
      {isCelebrate && (
        <svg
          viewBox="0 0 64 64"
          className="pointer-events-none absolute -top-2 -right-1.5 w-4 h-4 animate-sparkle-twinkle"
          fill="none"
        >
          <path
            d="M32 6 L37 25 L56 30 L37 35 L32 54 L27 35 L8 30 L27 25 Z"
            fill="#74F3D2"
          />
        </svg>
      )}
      <img
        src={owieMascotImg}
        alt=""
        draggable={false}
        className={`h-full w-full object-contain drop-shadow-[0_3px_5px_rgba(91,52,32,0.16)] ${animClass} ${
          isThinking ? 'rotate-3' : ''
        }`}
      />
    </span>
  );
}

/**
 * Paired Official Pulse & Owie Learning Companion Avatar.
 * Uses Nano Banana transparent sprites for crisp rendering on Light & Dark themes.
 */
export function PulseOwieAvatar({
  mood = 'idle',
  size = 'md',
  className = '',
}) {
  const pulseSize =
    size === 'lg'
      ? 'w-[62px] h-[72px]'
      : size === 'sm'
      ? 'w-10 h-[46px]'
      : 'w-12 h-[56px]';

  const owieSize =
    size === 'lg'
      ? 'w-[54px] h-[68px]'
      : size === 'sm'
      ? 'w-9 h-[43px]'
      : 'w-11 h-[53px]';

  return (
    <div
      data-testid="pulse-owie-svg"
      data-mood={mood}
      className={`inline-flex items-end -space-x-2 shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <PulseMascot mood={mood} className={pulseSize} />
      <OwieMascot mood={mood} className={owieSize} />
    </div>
  );
}
