import React from 'react';
import { ArrowDown } from '@phosphor-icons/react';
import { solveColumn } from '../data/lessonCards';
import { ClockFace, RAINBOW, SHAPES, moneyLook, ringgit } from './SchoolActivity';

/* Pictures for Tahun 1-3 lesson cards. Data and shapes are described in data/lessonCards.js. */

const BLUE = '#2563EB';
const INK = 'text-[var(--text-primary)]';
const CAPTION = 'text-[14px] font-semibold text-[var(--text-secondary)]';
const spaced = (number) => String(number).replace(/\B(?=(\d{3})+$)/g, ' ');

/** Things with no emoji of their own. */
const DRAWN = {
  pot: <><path d="M6 11H26L23 28H9Z" fill="#EA580C" /><rect x="4" y="6" width="24" height="6" rx="1.5" fill="#C2410C" /></>,
  water: <><path d="M7 12H25L23 28H9Z" fill="#38BDF8" /><path d="M6 5H26L23 28H9Z" fill="none" stroke="var(--text-primary)" strokeWidth="2" strokeLinejoin="round" /></>,
  rambutan: <><circle cx="16" cy="17" r="11" fill="#DC2626" stroke="#15803D" strokeWidth="5" strokeDasharray="1.3 2.6" /><circle cx="16" cy="17" r="10" fill="#DC2626" /></>,
};

function Groups({ rows }) {
  const most = Math.max(...rows.map(([, , count]) => count));
  return (
    <div className="flex flex-col gap-2">
      {rows.map(([label, icon, count, crossed = 0]) => (
        <div key={label}>
          <p className={CAPTION}>{label}</p>
          {/* Every row has the same columns, so things pair up one to one. */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(most, 6)}, minmax(0, 1fr))` }}>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={`relative flex items-center justify-center h-9 leading-none ${most > 8 ? 'text-[24px]' : 'text-[28px]'}`}>
                {DRAWN[icon] ? <svg viewBox="0 0 32 32" className="w-8 h-8">{DRAWN[icon]}</svg> : icon}
                {i >= count - crossed && (
                  <svg viewBox="0 0 24 24" className="absolute inset-0 m-auto w-8 h-8">
                    <path d="M3 3 21 21M21 3 3 21" stroke="var(--bg-surface)" strokeWidth="6" strokeLinecap="round" />
                    <path d="M3 3 21 21M21 3 3 21" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
                  </svg>
                )}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function Sets({ sets, each, icon, rest = 0, loose, solved }) {
  const pile = (count) => Array.from({ length: count }, (_, i) => <span key={i} className="text-[22px] leading-none">{icon}</span>);
  if (loose && !solved) return <div className="flex flex-wrap justify-center gap-1.5">{pile(sets * each + rest)}</div>;
  return (
    <div className="flex flex-col gap-2">
      <div className={`grid gap-2 ${sets === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {Array.from({ length: sets }, (_, i) => (
          <div key={i} className="rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 flex flex-wrap justify-center gap-1">{pile(each)}</div>
        ))}
      </div>
      {rest > 0 && <div className="flex items-center justify-center gap-1.5"><span className={CAPTION}>Baki</span>{pile(rest)}</div>}
    </div>
  );
}

const PLACES = [
  { size: 1000, label: 'Ribu', color: '#7C3AED' },
  { size: 100, label: 'Ratus', color: '#BE123C' },
  { size: 10, label: 'Puluh', color: BLUE },
  { size: 1, label: 'Sa', color: '#B45309' },
];

/** Up to 99: sticks of ten and single cubes. Above that: discs marked 1000, 100, 10 and 1. */
function Place({ value }) {
  const blocks = value < 100;
  const places = PLACES.filter(({ size }) => size <= value);
  const discSize = places.length > 3 ? 'w-[26px] h-[26px]' : 'w-8 h-8';
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: blocks ? '3fr 1fr' : `repeat(${places.length}, minmax(0, 1fr))` }}>
      {places.map(({ size, label, color }) => {
        const digit = Math.floor(value / size) % 10;
        return (
          <div key={size} className="flex flex-col items-center gap-1.5">
            <span className={CAPTION}>{label}</span>
            <span className="text-[34px] leading-none font-extrabold tabular-nums" style={{ color: 'var(--text-primary)' }}>{digit}</span>
            <div className={`flex justify-center content-start gap-1 ${blocks ? '' : 'flex-wrap'}`}>
              {Array.from({ length: digit }, (_, i) =>
                blocks ? (
                  <span key={i} className="flex flex-col gap-px">
                    {Array.from({ length: size }, (_, j) => <span key={j} className="w-3 h-3 rounded-[2px]" style={{ backgroundColor: color }} />)}
                  </span>
                ) : (
                  <span key={i} className={`${discSize} rounded-full flex items-center justify-center text-white font-bold ${size > 999 ? 'text-[10px]' : size > 99 ? 'text-[11px]' : 'text-[13px]'}`} style={{ backgroundColor: color }}>{size}</span>
                )
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function Column({ a, op, b, solved }) {
  const { top, bottom, marks, answer } = solveColumn({ a, op, b });
  const cells = (digits, className = '') => digits.map((digit, i) => <span key={i} className={`w-11 text-center ${className}`}>{digit}</span>);
  const borrowed = (i) => solved && op === '-' && marks[i] !== null;
  return (
    <div className={`w-fit mx-auto text-[34px] leading-[1.25] font-bold tabular-nums ${INK}`}>
      {marks.some((mark) => mark !== null) && (
        <div className="flex pl-8 h-6 text-[17px] text-[var(--accent-text)]">{solved && cells(marks)}</div>
      )}
      <div className="flex pl-8">
        {top.map((digit, i) => <span key={i} className={`w-11 text-center ${borrowed(i) ? 'line-through decoration-2 decoration-[var(--accent-primary)]' : ''}`}>{digit}</span>)}
      </div>
      <div className="flex">
        <span className="w-8">{op === '-' ? '−' : op}</span>
        {cells(bottom)}
      </div>
      <div className="flex pl-8 mt-1 pt-1 border-t-[3px] border-current min-h-[52px]">{solved && cells(answer, 'text-[var(--success-text)]')}</div>
    </div>
  );
}

function NumberLine({ from, to, step, marks, answer, solved }) {
  const x = (number) => 28 + ((number - from) / (to - from)) * 264;
  const ticks = Array.from({ length: (to - from) / step + 1 }, (_, i) => from + i * step);
  // The two ends are the numbers to choose from; a marked number is written above its own dot.
  const ends = [from, to];
  return (
    <svg viewBox="0 0 320 104" className="w-full">
      <line x1="28" x2="292" y1="58" y2="58" stroke="var(--text-primary)" strokeWidth="3" strokeLinecap="round" />
      {ticks.map((tick) => <line key={tick} x1={x(tick)} x2={x(tick)} y1={ends.includes(tick) ? 46 : 51} y2={ends.includes(tick) ? 70 : 65} stroke="var(--text-primary)" strokeWidth={ends.includes(tick) ? 3 : 2} />)}
      {solved && answer !== undefined && <rect x={x(answer) - 27} y="74" width="54" height="27" rx="9" fill="none" stroke="var(--success)" strokeWidth="3" />}
      {ends.map((end) => <text key={end} x={x(end)} y="93" textAnchor="middle" fontSize="16" fontWeight="700" fill="var(--text-primary)">{end >= 1000 ? spaced(end) : end}</text>)}
      {marks.map((mark, i) => (
        <g key={mark}>
          <circle cx={x(mark)} cy="58" r="8" fill="var(--accent-primary)" stroke="var(--bg-surface)" strokeWidth="2" />
          <text x={x(mark)} y={i > 0 && x(mark) - x(marks[i - 1]) < 40 ? 17 : 38} textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--accent-text)">{mark >= 1000 ? spaced(mark) : mark}</text>
        </g>
      ))}
    </svg>
  );
}

function Slices({ shaded, parts }) {
  const point = (i) => {
    const angle = (i / parts) * 2 * Math.PI - Math.PI / 2;
    return `${60 + 54 * Math.cos(angle)} ${60 + 54 * Math.sin(angle)}`;
  };
  return (
    <svg viewBox="0 0 120 120" className="w-40 h-40 mx-auto">
      {Array.from({ length: parts }, (_, i) => (
        <path key={i} d={`M60 60 L${point(i)} A54 54 0 0 1 ${point(i + 1)} Z`} fill={i < shaded ? '#F59E0B' : 'var(--bg-surface)'} stroke="var(--text-primary)" strokeWidth="3" strokeLinejoin="round" />
      ))}
    </svg>
  );
}

function Bar({ shaded, parts, look, color }) {
  const layout = {
    bar: { className: 'h-14', style: { gridTemplateColumns: `repeat(${parts}, minmax(0, 1fr))` } },
    grid: { className: 'w-52 h-52 mx-auto', style: { gridTemplateColumns: 'repeat(10, minmax(0, 1fr))' } },
    bottle: { className: 'w-20 h-44 mx-auto rounded-b-2xl', style: { gridTemplateRows: `repeat(${parts}, minmax(0, 1fr))` } },
  }[look];
  return (
    <div className={`grid overflow-hidden rounded-lg border-2 border-[var(--text-primary)] ${layout.className}`} style={layout.style}>
      {Array.from({ length: parts }, (_, i) => {
        // A bottle fills from the bottom.
        const on = look === 'bottle' ? i >= parts - shaded : i < shaded;
        return <span key={i} className={look === 'grid' ? 'border border-[var(--border-strong)]' : look === 'bottle' ? 'border-b border-[var(--text-primary)] last:border-b-0' : 'border-r-2 border-[var(--text-primary)] last:border-r-0'} style={{ backgroundColor: on ? color : 'var(--bg-surface)' }} />;
      })}
    </div>
  );
}

function Fraction({ bars, answer, look, solved }) {
  const rows = [...bars.map((bar) => [bar, BLUE]), ...(answer && solved ? [[answer, '#15803D']] : [])];
  return (
    <div className="flex flex-col gap-3">
      {rows.map(([[shaded, parts], color]) =>
        look === 'round' ? (
          <Slices key={parts} shaded={shaded} parts={parts} />
        ) : (
          <div key={parts} className="flex items-center gap-3">
            <div className="flex-1 min-w-0"><Bar shaded={shaded} parts={parts} look={look} color={look === 'grid' ? '#15803D' : color} /></div>
            {rows.length + bars.length > 2 && <span className={`w-11 text-[20px] font-bold tabular-nums ${INK}`}>{shaded}/{parts}</span>}
          </div>
        )
      )}
    </div>
  );
}

function Money({ notes, answer, solved }) {
  const row = (list) => (
    <div className="flex flex-wrap justify-center gap-2">
      {list.map((sen, i) => {
        const look = moneyLook(sen);
        return <span key={i} style={look.style} className={`${look.className.replace('pressable ', '')} flex items-center justify-center`}>{ringgit(sen)}</span>;
      })}
    </div>
  );
  return (
    <div className="flex flex-col items-center gap-3">
      {row(notes)}
      {solved && <><ArrowDown size={24} weight="bold" className={INK} />{row(answer)}</>}
    </div>
  );
}

function Strip({ cells, solved }) {
  return (
    <div className="grid grid-cols-3 gap-2 text-center">
      {cells.map(([caption, text], i) => (
        <div key={caption}>
          <p className={CAPTION}>{caption}</p>
          <p className={`mt-1 h-14 rounded-xl border-2 flex items-center justify-center text-[17px] font-bold bg-[var(--bg-surface)] ${INK} ${i === cells.length - 1 ? 'border-[var(--accent-primary)]' : 'border-[var(--border-strong)]'}`}>
            {i < cells.length - 1 || solved ? text : '?'}
          </p>
        </div>
      ))}
    </div>
  );
}

function ShapePath({ shape, className }) {
  return (
    <svg viewBox="0 0 48 48" className={className}>
      <path d={SHAPES[shape]} fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinejoin="round" />
    </svg>
  );
}

function Pattern({ shapes, solved }) {
  return (
    <div className="grid grid-cols-5 gap-2">
      {shapes.map((shape, i) =>
        i < shapes.length - 1 || solved ? (
          <ShapePath key={i} shape={shape} className="w-full" />
        ) : (
          <span key={i} className={`aspect-square rounded-xl border-2 border-dashed border-[var(--accent-primary)] flex items-center justify-center text-[24px] font-bold ${INK}`}>?</span>
        )
      )}
    </div>
  );
}

function Shape({ shape, axes, solved }) {
  return (
    <div className="relative w-44 mx-auto">
      <ShapePath shape={shape} className="w-full" />
      {Boolean(axes) && solved && (
        <svg viewBox="0 0 48 48" className="absolute inset-0 w-full h-full">
          <path d="M24 7V41M-1 24H49" stroke="#DC2626" strokeWidth="2" strokeDasharray="3 2" />
        </svg>
      )}
    </div>
  );
}

function Solid({ solid }) {
  const line = { stroke: '#1D4ED8', strokeWidth: 3, strokeLinejoin: 'round' };
  return (
    <svg viewBox="0 0 120 130" className="w-36 h-40 mx-auto">
      {solid === 'cylinder' ? (
        <>
          <path d="M20 26V104A40 14 0 0 0 100 104V26" fill="#93C5FD" {...line} />
          <ellipse cx="60" cy="26" rx="40" ry="14" fill="#DBEAFE" {...line} />
        </>
      ) : (
        <>
          <path d="M60 8 18 106A42 15 0 0 0 102 106Z" fill="#93C5FD" {...line} />
          <path d="M18 106A42 15 0 0 1 102 106" fill="none" {...line} strokeWidth="2" strokeDasharray="5 5" />
        </>
      )}
    </svg>
  );
}

function Bars({ rows }) {
  const most = Math.max(...rows.map(([, count]) => count));
  return (
    <div className="flex items-end justify-around gap-3 border-b-[3px] border-[var(--text-primary)]">
      {rows.map(([label, count], i) => (
        <div key={label} className="flex-1 flex flex-col items-center gap-1">
          <span className={`text-[18px] font-bold tabular-nums ${INK}`}>{count}</span>
          <span className="w-full max-w-14 rounded-t-lg" style={{ height: (count / most) * 130, backgroundColor: RAINBOW[(i * 2 + 4) % RAINBOW.length] }} />
        </div>
      ))}
    </div>
  );
}

function Parts({ total, parts, answer, solved }) {
  const shown = (label, isAnswer) => (isAnswer && !solved ? '?' : label);
  const sum = parts.reduce((all, [, size]) => all + size, 0);
  return (
    <div className={`flex flex-col gap-1.5 text-center font-bold tabular-nums ${INK}`}>
      <span className="rounded-lg border-2 border-[var(--text-primary)] bg-[var(--bg-surface)] py-2.5 text-[20px]">{shown(total, answer === 'total')}</span>
      <div className="flex gap-1">
        {parts.map(([label, size], i) => (
          // A small part stays wide enough for its label, so sizes are close, not exact.
          <span key={i} className={`min-w-fit rounded-lg border-2 px-1 py-2.5 whitespace-nowrap ${label.length > 5 ? 'text-[14px]' : 'text-[15px]'} ${answer === i ? 'border-[var(--accent-primary)] bg-[var(--accent-tint)]' : 'border-[var(--border-strong)] bg-[var(--bg-surface)]'}`} style={{ flex: `${size / sum} 1 0` }}>
            {shown(label, answer === i)}
          </span>
        ))}
      </div>
    </div>
  );
}

const KINDS = { groups: Groups, sets: Sets, place: Place, column: Column, numberline: NumberLine, fraction: Fraction, money: Money, strip: Strip, pattern: Pattern, shape: Shape, solid: Solid, bars: Bars, parts: Parts };

export function LessonPicture({ picture, solved }) {
  if (picture.kind === 'clock') return <ClockFace hour={picture.hour} minute={picture.minute} label={picture.alt} />;
  const Kind = KINDS[picture.kind];
  return (
    <div role="img" aria-label={picture.alt} data-testid="lesson-picture" data-kind={picture.kind}>
      <div aria-hidden="true"><Kind {...picture} solved={solved} /></div>
    </div>
  );
}
