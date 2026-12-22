import React, { useId } from 'react';

/**
 * PULSE — The Math Robot (Official Multi-Scale SVG Spec)
 * - viewBox: 0 0 424 520
 * - Outlines: #465A8F (6px outer, 4px inner) — crisp on White, Light Blue & Dark Navy
 * - Pivot points: arm-l (124, 324), arm-r (298, 324), head (212, 262), legs (152, 405) & (238, 405)
 */
export function PulseMascot({ mood = 'idle', className = 'w-14 h-16' }) {
  const uid = useId().replace(/:/g, '');
  const isCelebrate = mood === 'celebrate';
  const isThinking = mood === 'thinking';
  const isTalking = mood === 'talking';
  const isEncourage = mood === 'encourage';

  const bodyAnim = isCelebrate
    ? 'animate-companion-celebrate'
    : isTalking
    ? 'animate-companion-pop'
    : 'animate-pulse-float';

  const leftArmAnim =
    isCelebrate || isTalking
      ? 'animate-pulse-arm-wave-fast'
      : 'animate-pulse-arm-wave';

  return (
    <svg
      viewBox="0 0 424 520"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-testid="pulse-mascot-svg"
      data-mood={mood}
      aria-hidden="true"
      className={`shrink-0 overflow-visible select-none ${className}`}
    >
      <defs>
        <linearGradient id={`p-helm-${uid}`} x1="212" y1="54" x2="212" y2="288" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="72%" stopColor="#EFF4FC" />
          <stop offset="100%" stopColor="#C6D2EC" />
        </linearGradient>
        <linearGradient id={`p-visor-${uid}`} x1="212" y1="104" x2="212" y2="246" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#3A4674" />
          <stop offset="100%" stopColor="#1B2140" />
        </linearGradient>
        <linearGradient id={`p-body-${uid}`} x1="212" y1="276" x2="212" y2="438" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CFD9F0" />
        </linearGradient>
        <linearGradient id={`p-blue-${uid}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#7EA8E8" />
          <stop offset="100%" stopColor="#4F77C2" />
        </linearGradient>
        <linearGradient id={`p-chest-${uid}`} x1="212" y1="316" x2="212" y2="384" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#268A9E" />
          <stop offset="100%" stopColor="#1B5D7A" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="212" cy="492" rx="108" ry="15" fill="#1B2140" opacity="0.12" />

      {isCelebrate && (
        <g className="animate-sparkle-twinkle">
          <path d="M58 64 L66 84 L86 92 L66 100 L58 120 L50 100 L30 92 L50 84 Z" fill="#FACC15" />
          <path d="M366 48 L372 64 L388 70 L372 76 L366 92 L360 76 L344 70 L360 64 Z" fill="#74F3D2" />
        </g>
      )}

      <g className={bodyAnim} style={{ transformOrigin: '212px 300px' }}>
        {/* Stubby Legs (pivots: 152,405 and 238,405) */}
        <g style={{ transformOrigin: '152px 405px' }}>
          <path
            d="M142 405 C140 432 138 456 144 470 C150 482 178 482 184 468 C189 456 188 430 186 405 Z"
            fill={`url(#p-blue-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M146 436 H184" stroke="#465A8F" strokeWidth="4" strokeLinecap="round" />
        </g>
        <g style={{ transformOrigin: '238px 405px' }}>
          <path
            d="M238 405 C236 430 235 456 240 468 C246 482 274 482 280 470 C286 456 284 432 282 405 Z"
            fill={`url(#p-blue-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M240 436 H278" stroke="#465A8F" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Waving Left Arm (pivot: 124, 324) */}
        <g className={leftArmAnim} style={{ transformOrigin: '124px 324px' }}>
          <path
            d="M132 324 C102 314 76 296 64 274 C52 252 68 232 90 242 C104 248 118 272 138 292 Z"
            fill="#FFFFFF"
            stroke="#465A8F"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          {/* Blue cuff */}
          <path
            d="M84 282 L106 266"
            stroke={`url(#p-blue-${uid})`}
            strokeWidth="14"
            strokeLinecap="round"
          />
          <path d="M80 286 L108 264" stroke="#465A8F" strokeWidth="4" strokeLinecap="round" />
          {/* Cute waving mitten */}
          <circle cx="62" cy="248" r="24" fill="#FFFFFF" stroke="#465A8F" strokeWidth="6" />
          <circle cx="80" cy="236" r="9" fill="#FFFFFF" stroke="#465A8F" strokeWidth="4" />
        </g>

        {/* Resting Right Arm (pivot: 298, 324) */}
        <g style={{ transformOrigin: '298px 324px' }}>
          <path
            d="M292 312 C320 326 336 356 332 384 C328 404 304 408 292 392 C284 380 284 352 286 330 Z"
            fill="#FFFFFF"
            stroke="#465A8F"
            strokeWidth="6"
            strokeLinejoin="round"
          />
          <path d="M294 356 H328" stroke="#465A8F" strokeWidth="4" strokeLinecap="round" />
        </g>

        {/* Egg-Shaped Body */}
        <path
          d="M128 294 C128 274 296 274 296 294 C308 344 298 418 268 432 C240 444 184 444 156 432 C126 418 116 344 128 294 Z"
          fill={`url(#p-body-${uid})`}
          stroke="#465A8F"
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Glowing Chest Pulse Panel */}
        <rect
          x="164"
          y="318"
          width="96"
          height="66"
          rx="18"
          fill={`url(#p-chest-${uid})`}
          stroke="#465A8F"
          strokeWidth="4.5"
        />
        <path
          d="M178 352 H194 L203 336 L213 368 L223 344 L230 352 H246"
          stroke="#74F3D2"
          strokeWidth="5.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className={isTalking || isCelebrate ? 'animate-pulse-wave' : ''}
        />

        {/* Head Group (pivot: 212, 262) */}
        <g style={{ transformOrigin: '212px 262px' }}>
          {/* Top plate with mint light */}
          <rect
            x="170"
            y="42"
            width="84"
            height="24"
            rx="12"
            fill={`url(#p-blue-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
          />
          <rect x="190" y="48" width="44" height="10" rx="5" fill="#74F3D2" />

          {/* Left & Right Ear Pods with mint lights */}
          <rect
            x="38"
            y="138"
            width="34"
            height="72"
            rx="16"
            fill={`url(#p-blue-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
          />
          <rect x="46" y="156" width="10" height="36" rx="5" fill="#74F3D2" />

          <rect
            x="352"
            y="138"
            width="34"
            height="72"
            rx="16"
            fill={`url(#p-blue-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
          />
          <rect x="368" y="156" width="10" height="36" rx="5" fill="#74F3D2" />

          {/* Wide White Helmet (52% H) */}
          <rect
            x="64"
            y="60"
            width="296"
            height="226"
            rx="94"
            fill={`url(#p-helm-${uid})`}
            stroke="#465A8F"
            strokeWidth="6"
          />

          {/* Dark Glass Visor (#3A4674 -> #1B2140) */}
          <rect
            x="92"
            y="100"
            width="240"
            height="152"
            rx="58"
            fill={`url(#p-visor-${uid})`}
            stroke="#465A8F"
            strokeWidth="4.5"
          />

          {/* Subtle Glass Reflection Arc */}
          <path
            d="M124 126 C152 110 206 108 242 116"
            stroke="#FFFFFF"
            strokeOpacity="0.22"
            strokeWidth="8"
            strokeLinecap="round"
          />

          {/* Mint Heartbeat Eyes & Happy Smile (#74F3D2) */}
          {isCelebrate ? (
            <g stroke="#74F3D2" strokeWidth="8" strokeLinecap="round" fill="none">
              <path d="M128 172 Q154 142 180 172" />
              <path d="M244 172 Q270 142 296 172" />
              <path d="M188 206 Q212 228 236 206" fill="#74F3D2" fillOpacity="0.25" />
            </g>
          ) : (
            <g className="animate-owie-blink" style={{ transformOrigin: '212px 168px' }}>
              {/* Left Mint Heartbeat Eye */}
              <path
                d={
                  isThinking
                    ? 'M122 158 H138 L146 142 L156 172 L166 150 L174 158 H190'
                    : 'M122 168 H138 L146 150 L156 184 L166 160 L174 168 H190'
                }
                stroke="#74F3D2"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Right Mint Heartbeat Eye */}
              <path
                d={
                  isThinking
                    ? 'M234 158 H250 L258 142 L268 172 L278 150 L286 158 H302'
                    : 'M234 168 H250 L258 150 L268 184 L278 160 L286 168 H302'
                }
                stroke="#74F3D2"
                strokeWidth="7.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Open happy mint smile */}
              <path
                d={isEncourage ? 'M194 210 Q212 218 230 210' : 'M192 204 Q212 224 232 204'}
                stroke="#74F3D2"
                strokeWidth="7"
                strokeLinecap="round"
                fill={isTalking ? '#74F3D2' : 'none'}
                fillOpacity={isTalking ? '0.3' : '0'}
              />
            </g>
          )}
        </g>
      </g>
    </svg>
  );
}

/**
 * OWIE — The Owl Teacher (Official Multi-Scale SVG Spec)
 * - viewBox: 0 0 300 380
 * - Outlines: #5B3420 (6px outer, 4px inner) — crisp on White, Light Blue & Dark Navy
 * - Pivot points: wing-l (95, 195), wing-r (206, 195), head (150, 190), tassel (148, 38), feet (102, 322)/(178, 322)
 */
export function OwieMascot({ mood = 'idle', className = 'w-11 h-14' }) {
  const uid = useId().replace(/:/g, '');
  const isCelebrate = mood === 'celebrate';
  const isThinking = mood === 'thinking';
  const isTalking = mood === 'talking';
  const isEncourage = mood === 'encourage';

  const bodyAnim = isCelebrate
    ? 'animate-companion-celebrate'
    : isTalking || isEncourage
    ? 'animate-owie-tilt'
    : 'animate-pulse-float-slow';

  const leftWingAnim =
    isCelebrate || isTalking
      ? 'animate-owie-wing-wave-fast'
      : 'animate-owie-wing-wave';

  return (
    <svg
      viewBox="0 0 300 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      data-testid="owie-mascot-svg"
      data-mood={mood}
      aria-hidden="true"
      className={`shrink-0 overflow-visible select-none ${className}`}
    >
      <defs>
        <linearGradient id={`o-body-${uid}`} x1="150" y1="88" x2="150" y2="338" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#B97D4C" />
          <stop offset="100%" stopColor="#8E542B" />
        </linearGradient>
        <linearGradient id={`o-cap-${uid}`} x1="150" y1="24" x2="150" y2="92" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#46537E" />
          <stop offset="100%" stopColor="#1B2140" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse cx="150" cy="356" rx="82" ry="12" fill="#1B2140" opacity="0.12" />

      {/* Thinking lightbulb above Owie */}
      {isThinking && (
        <g className="animate-sparkle-twinkle">
          <circle cx="244" cy="46" r="18" fill="#FEF08A" stroke="#CA8A04" strokeWidth="4" />
          <path d="M244 36 V48 M244 54 V56" stroke="#854D0E" strokeWidth="4.5" strokeLinecap="round" />
        </g>
      )}

      <g className={bodyAnim} style={{ transformOrigin: '150px 190px' }}>
        {/* Feet (pivots: 102, 322 and 178, 322) */}
        <g stroke="#5B3420" strokeWidth="5" strokeLinejoin="round" fill="#F59E0B">
          <ellipse cx="108" cy="336" rx="22" ry="11" />
          <ellipse cx="192" cy="336" rx="22" ry="11" />
        </g>

        {/* Waving Left Wing (#B97D4C, pivot: 95, 195) */}
        <g className={leftWingAnim} style={{ transformOrigin: '95px 195px' }}>
          <path
            d="M92 204 C56 196 28 176 24 156 C20 140 40 132 58 148 C46 160 44 176 54 190 C38 192 38 210 56 218 C68 224 84 226 98 222 Z"
            fill="#B97D4C"
            stroke="#5B3420"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </g>

        {/* Resting Right Wing (pivot: 206, 195) */}
        <g style={{ transformOrigin: '206px 195px' }}>
          <path
            d="M212 202 C244 218 262 256 250 288 C242 308 218 308 208 290 C202 278 204 234 212 202 Z"
            fill="#A66A3C"
            stroke="#5B3420"
            strokeWidth="6"
            strokeLinejoin="round"
          />
        </g>

        {/* Fluffy Owl Body & Head with Ear Tufts */}
        <path
          d="M90 96 L72 72 L108 82 C134 74 166 74 192 82 L228 72 L210 96 C236 124 244 174 238 232 C234 294 204 334 150 334 C96 334 66 294 62 232 C56 174 64 124 90 96 Z"
          fill={`url(#o-body-${uid})`}
          stroke="#5B3420"
          strokeWidth="6"
          strokeLinejoin="round"
        />

        {/* Cream Heart-Shaped Facial Disk */}
        <path
          d="M150 124 C130 100 84 106 84 150 C84 186 116 202 150 212 C184 202 216 186 216 150 C216 106 170 100 150 124 Z"
          fill="#FDE8CC"
          stroke="#5B3420"
          strokeWidth="4"
        />

        {/* Cream Scalloped Feather Belly */}
        <ellipse
          cx="150"
          cy="266"
          rx="58"
          ry="54"
          fill="#FDE8CC"
          stroke="#5B3420"
          strokeWidth="4"
        />
        <g stroke="#C28858" strokeWidth="4" strokeLinecap="round" fill="none">
          <path d="M118 248 Q128 258 138 248 M142 248 Q152 258 162 248 M166 248 Q176 258 186 248" />
          <path d="M124 274 Q134 284 144 274 M156 274 Q166 284 176 274" />
          <path d="M138 298 Q150 308 162 298" />
        </g>

        {/* Large Amber Eyes + Dark Pupils + 2 Specular Highlights + Round Brown Glasses */}
        <circle cx="116" cy="154" r="30" fill="#F5A623" stroke="#5B3420" strokeWidth="5.5" />
        <circle cx="184" cy="154" r="30" fill="#F5A623" stroke="#5B3420" strokeWidth="5.5" />
        <line x1="146" y1="154" x2="154" y2="154" stroke="#5B3420" strokeWidth="5.5" />

        {isCelebrate ? (
          <g stroke="#3B2012" strokeWidth="6" strokeLinecap="round" fill="none">
            <path d="M100 158 Q116 138 132 158" />
            <path d="M168 158 Q184 138 200 158" />
          </g>
        ) : (
          <g className="animate-owie-blink" style={{ transformOrigin: '150px 154px' }}>
            <circle cx={isThinking ? 120 : 116} cy={isThinking ? 148 : 154} r="15" fill="#1B2140" />
            <circle cx={isThinking ? 188 : 184} cy={isThinking ? 148 : 154} r="15" fill="#1B2140" />
            {/* 2 crisp specular highlights per eye */}
            <circle cx={isThinking ? 125 : 121} cy={isThinking ? 142 : 148} r="5.5" fill="#FFFFFF" />
            <circle cx={isThinking ? 114 : 110} cy={isThinking ? 154 : 160} r="2.6" fill="#FFFFFF" />
            <circle cx={isThinking ? 193 : 189} cy={isThinking ? 142 : 148} r="5.5" fill="#FFFFFF" />
            <circle cx={isThinking ? 182 : 178} cy={isThinking ? 154 : 160} r="2.6" fill="#FFFFFF" />
          </g>
        )}

        {/* Open Small Orange Beak */}
        <path
          d="M138 176 Q150 168 162 176 L150 202 Z"
          fill="#F59E0B"
          stroke="#5B3420"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />

        {/* Navy Tilted Mortarboard Cap + Gold Tassel (pivot: 148, 38) */}
        <g transform="rotate(-7 150 74)">
          <rect
            x="104"
            y="60"
            width="92"
            height="28"
            rx="10"
            fill="#2B355C"
            stroke="#1B2140"
            strokeWidth="5"
          />
          <polygon
            points="150,26 232,54 150,76 68,54"
            fill={`url(#o-cap-${uid})`}
            stroke="#1B2140"
            strokeWidth="5.5"
            strokeLinejoin="round"
          />
          <g className="animate-owie-tassel" style={{ transformOrigin: '148px 38px' }}>
            <circle cx="150" cy="48" r="5" fill="#F5B82E" />
            <path d="M150 48 Q196 52 212 86" stroke="#F5B82E" strokeWidth="5" strokeLinecap="round" fill="none" />
            <ellipse cx="213" cy="94" rx="6" ry="10" fill="#F5B82E" stroke="#B45309" strokeWidth="2.5" />
          </g>
        </g>
      </g>
    </svg>
  );
}

/**
 * Paired Official Pulse & Owie Learning Companion Avatar.
 * Crisp at 48px, 200px, and 800px across White, Light Blue, and Dark Navy surfaces.
 */
export function PulseOwieAvatar({
  mood = 'idle',
  size = 'md',
  className = '',
}) {
  const pulseSize =
    size === 'lg'
      ? 'w-14 h-[68px]'
      : size === 'sm'
      ? 'w-9 h-[44px]'
      : 'w-11 h-[54px]';

  const owieSize =
    size === 'lg'
      ? 'w-12 h-[60px]'
      : size === 'sm'
      ? 'w-7 h-[36px]'
      : 'w-9 h-[46px]';

  return (
    <div
      data-testid="pulse-owie-svg"
      data-mood={mood}
      className={`inline-flex items-end -space-x-1.5 shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <PulseMascot mood={mood} className={pulseSize} />
      <OwieMascot mood={mood} className={owieSize} />
    </div>
  );
}
