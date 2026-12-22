import React from 'react';

/**
 * Interactive animated SVG duo: Pulse (mini robot) & Owie (friendly owl).
 * Uses var(--accent-primary) so Pulse's accents automatically match the user's chosen theme color.
 * All motion is GPU-safe (transform / opacity) and respects prefers-reduced-motion via index.css.
 */
export function PulseOwieAvatar({
  mood = 'idle',
  size = 'md',
  equippedGear = [],
  className = '',
}) {
  const dims =
    size === 'lg'
      ? 'w-20 h-16'
      : size === 'sm'
      ? 'w-12 h-10'
      : 'w-16 h-13';

  const gearSet = new Set(equippedGear);
  const isCelebrate = mood === 'celebrate';
  const isThinking = mood === 'thinking';
  const isTalking = mood === 'talking';
  const isEncourage = mood === 'encourage';

  const groupAnimClass = isCelebrate
    ? 'animate-companion-celebrate'
    : isTalking
    ? 'animate-companion-pop'
    : 'animate-pulse-float';

  return (
    <svg
      viewBox="0 0 120 92"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-testid="pulse-owie-svg"
      data-mood={mood}
      aria-hidden="true"
      className={`shrink-0 overflow-visible select-none ${dims} ${className}`}
    >
      {/* Soft grounding shadow */}
      <ellipse cx="42" cy="84" rx="22" ry="4" fill="currentColor" opacity="0.1" />
      <ellipse cx="87" cy="84" rx="16" ry="3.5" fill="currentColor" opacity="0.1" />

      {/* Celebration sparkles */}
      {isCelebrate && (
        <g className="animate-sparkle-twinkle">
          <path d="M16 14 L18 19 L23 21 L18 23 L16 28 L14 23 L9 21 L14 19 Z" fill="#FACC15" />
          <path d="M106 12 L107.5 16 L111.5 17.5 L107.5 19 L106 23 L104.5 19 L100.5 17.5 L104.5 16 Z" fill="#34D399" />
          <circle cx="66" cy="11" r="2.8" fill="var(--accent-primary)" />
        </g>
      )}

      {/* Thinking lightbulb / sparkle above Owie */}
      {isThinking && (
        <g className="animate-sparkle-twinkle">
          <circle cx="96" cy="14" r="6" fill="#FEF08A" stroke="#EAB308" strokeWidth="1.5" />
          <path d="M96 10.5 V14.5 M96 16.8 V17.4" stroke="#854D0E" strokeWidth="1.8" strokeLinecap="round" />
        </g>
      )}

      {/* ================= PULSE (Mini Robot) ================= */}
      <g className={groupAnimClass}>
        {/* Math Crown (if equipped) */}
        {gearSet.has('crown') && (
          <path
            d="M31 19 L34 9 L42 15 L50 9 L53 19 Z"
            fill="#FACC15"
            stroke="#CA8A04"
            strokeWidth="1.5"
            strokeLinejoin="round"
          />
        )}

        {/* Antenna */}
        <line x1="42" y1="16" x2="42" y2="23" stroke="var(--accent-primary)" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="42" cy="14" r="3.2" fill="var(--accent-primary)" />

        {/* Ear pods (theme-synced) */}
        <rect x="13" y="34" width="6" height="14" rx="3" fill="var(--accent-primary)" />
        <rect x="65" y="34" width="6" height="14" rx="3" fill="var(--accent-primary)" />

        {/* Robot Head */}
        <rect
          x="18"
          y="22"
          width="48"
          height="36"
          rx="16"
          fill="#FFFFFF"
          stroke="var(--accent-primary)"
          strokeWidth="2.2"
        />

        {/* Dark Glass Visor */}
        <rect x="23" y="28" width="38" height="24" rx="10" fill="#0F172A" />

        {/* Explorer Goggles overlay (if equipped) */}
        {gearSet.has('goggles') && (
          <g>
            <rect x="22" y="27" width="18" height="14" rx="6" fill="var(--accent-primary)" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="1.6" />
            <rect x="44" y="27" width="18" height="14" rx="6" fill="var(--accent-primary)" fillOpacity="0.28" stroke="#38BDF8" strokeWidth="1.6" />
            <line x1="40" y1="34" x2="44" y2="34" stroke="#38BDF8" strokeWidth="1.8" />
          </g>
        )}

        {/* Pulse Eyes + Heartbeat Wave */}
        {isCelebrate ? (
          <g stroke="#34D399" strokeWidth="2.4" strokeLinecap="round" fill="none">
            <path d="M29 39 Q33 33 37 39" />
            <path d="M47 39 Q51 33 55 39" />
            <path d="M36 45 Q42 50 48 45" />
          </g>
        ) : (
          <g className="animate-owie-blink" style={{ transformOrigin: '42px 38px' }}>
            <circle cx="33" cy={isThinking ? 35 : 37} r="3.2" fill="#38BDF8" />
            <circle cx="51" cy={isThinking ? 35 : 37} r="3.2" fill="#38BDF8" />
            {/* Heartbeat smile line */}
            <path
              d="M29 45 L35 45 L38 41 L42 48 L45 43 L48 45 L55 45"
              stroke="#34D399"
              strokeWidth="2.1"
              strokeLinecap="round"
              strokeLinejoin="round"
              className={isTalking ? 'animate-pulse-wave' : ''}
            />
          </g>
        )}

        {/* Robot Body */}
        <path
          d="M27 59 C27 57 57 57 57 59 L54 75 C53 79 31 79 30 75 Z"
          fill="#FFFFFF"
          stroke="var(--accent-primary)"
          strokeWidth="2"
        />
        {/* Chest core */}
        <rect x="36" y="64" width="12" height="7" rx="3.5" fill="var(--accent-primary)" opacity="0.22" />

        {/* Little arms */}
        <path
          d={isCelebrate ? 'M25 63 Q14 54 15 47' : 'M26 63 Q18 67 20 73'}
          stroke="var(--accent-primary)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d={isCelebrate || isTalking ? 'M59 63 Q68 55 66 49' : 'M58 63 Q65 67 63 73'}
          stroke="var(--accent-primary)"
          strokeWidth="3.2"
          strokeLinecap="round"
        />

        {/* Formula Shield overlay (if equipped) */}
        {gearSet.has('shield') && (
          <path
            d="M15 62 L23 59 L31 62 V70 C31 75 23 79 23 79 C23 79 15 75 15 70 Z"
            fill="#0EA5E9"
            stroke="#FFFFFF"
            strokeWidth="1.6"
          />
        )}
      </g>

      {/* ================= OWIE (Friendly Owl) ================= */}
      <g
        className={isCelebrate ? 'animate-companion-celebrate' : isTalking || isEncourage ? 'animate-owie-tilt' : 'animate-pulse-float-slow'}
        style={{ transformOrigin: '87px 66px' }}
      >
        {/* Owl Body */}
        <ellipse cx="87" cy="61" rx="17" ry="19" fill="#9A5B32" />
        {/* Warm belly */}
        <ellipse cx="87" cy="66" rx="11" ry="11.5" fill="#FDE6C4" />
        {/* Feather ticks on belly */}
        <path d="M82 65 Q84 67 86 65 M88 65 Q90 67 92 65 M85 70 Q87 72 89 70" stroke="#C08457" strokeWidth="1.3" strokeLinecap="round" />

        {/* Wings */}
        <path
          d={isCelebrate ? 'M71 58 Q63 49 67 44' : 'M71 58 Q66 64 70 70'}
          stroke="#7C4321"
          strokeWidth="4.5"
          strokeLinecap="round"
        />
        <path
          d={isCelebrate ? 'M103 58 Q111 49 107 44' : 'M103 58 Q108 64 104 70'}
          stroke="#7C4321"
          strokeWidth="4.5"
          strokeLinecap="round"
        />

        {/* Little Graduation Cap */}
        <polygon points="87,32 103,38 87,43 71,38" fill="#1E293B" />
        <rect x="78" y="40" width="18" height="4.5" rx="2" fill="#334155" />
        <line x1="101" y1="38.5" x2="103" y2="45.5" stroke="#FACC15" strokeWidth="1.6" strokeLinecap="round" />
        <circle cx="103" cy="46.5" r="1.6" fill="#FACC15" />

        {/* Owl Glasses + Eyes */}
        <circle cx="80.5" cy="52" r="6.2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
        <circle cx="93.5" cy="52" r="6.2" fill="#FFFFFF" stroke="#475569" strokeWidth="1.5" />
        <line x1="86.7" y1="52" x2="87.3" y2="52" stroke="#475569" strokeWidth="1.6" />

        {isCelebrate ? (
          <g stroke="#0F172A" strokeWidth="2" strokeLinecap="round" fill="none">
            <path d="M77.5 52.5 Q80.5 48.5 83.5 52.5" />
            <path d="M90.5 52.5 Q93.5 48.5 96.5 52.5" />
          </g>
        ) : (
          <g className="animate-owie-blink" style={{ transformOrigin: '87px 52px' }}>
            <circle cx={isThinking ? 81.5 : 80.5} cy={isThinking ? 50.5 : 52} r="2.7" fill="#0F172A" />
            <circle cx={isThinking ? 94.5 : 93.5} cy={isThinking ? 50.5 : 52} r="2.7" fill="#0F172A" />
            <circle cx="81.6" cy="50.8" r="0.9" fill="#FFFFFF" />
            <circle cx="94.6" cy="50.8" r="0.9" fill="#FFFFFF" />
          </g>
        )}

        {/* Cute Orange Beak */}
        <polygon points="87,55.5 84.3,59.5 89.7,59.5" fill="#F59E0B" />

        {/* Feet */}
        <path d="M81 79 V82 M83 79 V82 M91 79 V82 M93 79 V82" stroke="#D97706" strokeWidth="2" strokeLinecap="round" />
      </g>
    </svg>
  );
}
