import React from 'react';
import { ArrowDown, CheckCircle, XCircle } from '@phosphor-icons/react';
import { keepNumbers, solveColumn } from '../data/lessonCards';
import { useI18n } from '../i18n/I18nContext';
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

function Groups({ rows, pair, best }) {
  const counts = rows.map(([, , count]) => count);
  const most = Math.max(...counts);
  const fewest = Math.min(...counts);
  return (
    <div className="flex flex-col gap-2">
      {rows.map(([label, icon, count, crossed = 0]) => (
        <div key={label} className={best && count === most ? 'rounded-xl bg-[var(--accent-tint)] outline outline-2 outline-offset-4 outline-[var(--accent-primary)]' : ''}>
          <p className={CAPTION}>{label}</p>
          {/* Every row has the same columns, so things pair up one to one. */}
          <div className="grid" style={{ gridTemplateColumns: `repeat(${Math.max(most, 6)}, minmax(0, 1fr))` }}>
            {Array.from({ length: count }, (_, i) => (
              <span key={i} className={`relative flex items-center justify-center leading-none ${most > 8 ? 'h-9 text-[24px]' : most > 6 ? 'h-10 text-[30px]' : 'h-12 text-[34px]'} ${pair && i >= fewest ? 'rounded-lg bg-[#FEF3C7] outline outline-2 -outline-offset-2 outline-[#D97706]' : ''}`}>
                {DRAWN[icon] ? <svg viewBox="0 0 32 32" className={most > 6 ? 'w-8 h-8' : 'w-10 h-10'}>{DRAWN[icon]}</svg> : icon}
                {i >= count - crossed && (
                  <svg viewBox="0 0 24 24" className={`absolute inset-0 m-auto ${most > 6 ? 'w-8 h-8' : 'w-10 h-10'}`}>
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
  const { t } = useI18n();
  const pile = (count) => Array.from({ length: count }, (_, i) => <span key={i} className="text-[30px] leading-none">{icon}</span>);
  if (loose && !solved) return <div className="flex flex-wrap justify-center gap-1.5">{pile(sets * each + rest)}</div>;
  return (
    <div className="flex flex-col gap-2">
      <div className={`grid gap-2 ${sets === 4 ? 'grid-cols-2' : 'grid-cols-3'}`}>
        {Array.from({ length: sets }, (_, i) => (
          <div key={i} className="rounded-xl border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2 flex flex-wrap justify-center gap-1">{pile(each)}</div>
        ))}
      </div>
      {rest > 0 && <div className="flex items-center justify-center gap-1.5"><span className={CAPTION}>{t('picture.left')}</span>{pile(rest)}</div>}
    </div>
  );
}

const PLACES = [
  { size: 1000, label: 'place.thousands', color: '#7C3AED' },
  { size: 100, label: 'place.hundreds', color: '#BE123C' },
  { size: 10, label: 'place.tens', color: BLUE },
  { size: 1, label: 'place.ones', color: '#B45309' },
];

/** Up to 99: sticks of ten and single cubes. Above that: discs marked 1000, 100, 10 and 1. */
function Place({ value, worth }) {
  const { t } = useI18n();
  const blocks = value < 100;
  const places = PLACES.filter(({ size }) => size <= value);
  const discSize = places.length > 3 ? 'w-[26px] h-[26px]' : 'w-8 h-8';
  return (
    <div className="grid gap-2" style={{ gridTemplateColumns: blocks ? '3fr 1fr' : `repeat(${places.length}, minmax(0, 1fr))` }}>
      {places.map(({ size, label, color }) => {
        const digit = Math.floor(value / size) % 10;
        return (
          <div key={size} className="flex flex-col items-center gap-1.5">
            <span className={places.length > 3 ? CAPTION.replace('14px', '12px') : CAPTION}>{t(label)}</span>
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
            {worth && <span className={`text-[18px] font-bold tabular-nums ${INK}`}>= {digit * size}</span>}
          </div>
        );
      })}
    </div>
  );
}

/** `heads` names the columns, `order` numbers them from the right, `tags` labels the two numbers, `money` puts the point before sen. */
function Column({ a, op, b, solved, heads, order, tags, money }) {
  const { t } = useI18n();
  const { top, bottom, marks, answer } = solveColumn({ a, op, b });
  const width = top.length;
  const point = (i, sign = '.') => money && i === width - 3 && <span key="point" className="w-3 text-center">{sign}</span>;
  const cells = (digits, className = '', sign = '.') => digits.map((digit, i) => <React.Fragment key={i}><span className={`w-11 text-center ${className}`}>{digit}</span>{point(i, sign)}</React.Fragment>);
  const tag = (i) => tags && <span className={`self-center pl-2 ${CAPTION}`}>{tags[i]}</span>;
  const borrowed = (i) => solved && op === '-' && marks[i] !== null;
  return (
    <div className={`w-fit mx-auto text-[34px] leading-[1.25] font-bold tabular-nums ${INK}`}>
      {order && (
        <div className="flex pl-8 mb-1 text-[15px] leading-7">
          {top.map((_, i) => <span key={i} className="w-11 flex justify-center"><span className="w-7 h-7 rounded-full bg-[#1D4ED8] text-white text-center">{width - i}</span></span>)}
        </div>
      )}
      {heads && (
        <div className="flex pl-8 text-[13px] leading-6">
          {money
            ? <><span className="text-center" style={{ width: (width - 2) * 44 }}>RM</span><span className="w-3" /><span className="w-[88px] text-center">sen</span></>
            : PLACES.slice(-width).map(({ size, label }) => <span key={size} className="w-11 text-center">{t(`${label}Short`)}</span>)}
        </div>
      )}
      {marks.some((mark) => mark !== null) && (
        <div className="flex pl-8 h-6 text-[17px] text-[var(--accent-text)]">{solved && cells(marks, '', '')}</div>
      )}
      <div className="flex pl-8">
        {top.map((digit, i) => <React.Fragment key={i}><span className={`w-11 text-center ${borrowed(i) ? 'line-through decoration-2 decoration-[var(--accent-primary)]' : ''}`}>{digit}</span>{point(i)}</React.Fragment>)}
        {tag(0)}
      </div>
      <div className="flex">
        <span className="w-8">{op === '-' ? '−' : op}</span>
        {cells(bottom)}
        {tag(1)}
      </div>
      <div className="flex pl-8 mt-1 pt-1 border-t-[3px] border-current min-h-[52px]">{solved && cells(answer, 'text-[var(--success-text)]')}</div>
    </div>
  );
}

/** `hop` draws a jump from the marked number to the answer. */
function NumberLine({ from, to, step, marks, answer, solved, hop }) {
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
          <text x={x(mark)} y={hop ? 93 : i > 0 && x(mark) - x(marks[i - 1]) < 40 ? 17 : 38} textAnchor="middle" fontSize="19" fontWeight="800" fill="var(--accent-text)">{mark >= 1000 ? spaced(mark) : mark}</text>
        </g>
      ))}
      {hop && (
        <>
          <path d={`M${x(marks[0])} 48Q${(x(marks[0]) + x(answer)) / 2} 0 ${x(answer)} 40`} fill="none" stroke="var(--success)" strokeWidth="4" strokeLinecap="round" />
          <path d={`M${x(answer) - 8} 32L${x(answer)} 42L${x(answer) + 8} 32`} fill="none" stroke="var(--success)" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      )}
    </svg>
  );
}

function Slices({ shaded, parts, className = 'w-40 h-40 mx-auto' }) {
  const point = (i) => {
    const angle = (i / parts) * 2 * Math.PI - Math.PI / 2;
    return `${60 + 54 * Math.cos(angle)} ${60 + 54 * Math.sin(angle)}`;
  };
  return (
    <svg viewBox="0 0 120 120" className={className}>
      {parts === 1 ? <circle cx="60" cy="60" r="54" fill="#F59E0B" stroke="var(--text-primary)" strokeWidth="3" /> : Array.from({ length: parts }, (_, i) => (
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
      {rows.map(([[shaded, parts], color], i) =>
        look === 'round' ? (
          <Slices key={i} shaded={shaded} parts={parts} />
        ) : (
          <div key={i} className="flex items-center gap-3">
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

const EDGE = { stroke: '#1D4ED8', strokeWidth: 3, strokeLinejoin: 'round' };
const HIDDEN = { ...EDGE, fill: 'none', strokeWidth: 2, strokeDasharray: '5 5' };
/** Drawn in a 120 x 130 box. Dashed lines are the edges at the back. */
const SOLIDS = {
  cylinder: <><path d="M20 26V104A40 14 0 0 0 100 104V26" fill="#93C5FD" {...EDGE} /><ellipse cx="60" cy="26" rx="40" ry="14" fill="#DBEAFE" {...EDGE} /></>,
  cone: <><path d="M60 8 18 106A42 15 0 0 0 102 106Z" fill="#93C5FD" {...EDGE} /><path d="M18 106A42 15 0 0 1 102 106" {...HIDDEN} /></>,
  cube: <><path d="M14 46H78V110H14Z" fill="#93C5FD" {...EDGE} /><path d="M14 46 42 20H106L78 46Z" fill="#DBEAFE" {...EDGE} /><path d="M78 46 106 20V84L78 110Z" fill="#60A5FA" {...EDGE} /><path d="M42 20V84H106M42 84 14 110" {...HIDDEN} /></>,
  cuboid: <><path d="M6 62H88V108H6Z" fill="#93C5FD" {...EDGE} /><path d="M6 62 32 40H114L88 62Z" fill="#DBEAFE" {...EDGE} /><path d="M88 62 114 40V86L88 108Z" fill="#60A5FA" {...EDGE} /><path d="M32 40V86H114M32 86 6 108" {...HIDDEN} /></>,
  sphere: <><circle cx="60" cy="66" r="48" fill="#93C5FD" {...EDGE} /><path d="M12 66A48 15 0 0 0 108 66" fill="none" {...EDGE} strokeWidth="2" /><path d="M12 66A48 15 0 0 1 108 66" {...HIDDEN} /></>,
  pyramid: <><path d="M60 10 12 92 76 116Z" fill="#93C5FD" {...EDGE} /><path d="M60 10 76 116 110 86Z" fill="#60A5FA" {...EDGE} /><path d="M12 92 46 70 110 86M46 70 60 10" {...HIDDEN} /></>,
  prism: <><path d="M34 34 10 100H58Z" fill="#DBEAFE" {...EDGE} /><path d="M34 34 86 16 110 82 58 100Z" fill="#60A5FA" {...EDGE} /><path d="M86 16 62 82H110M62 82 10 100" {...HIDDEN} /></>,
};

function Solid({ solid, className = 'w-36 h-40 mx-auto' }) {
  return <svg viewBox="0 0 120 130" className={className}>{SOLIDS[solid]}</svg>;
}

function Bars({ rows, title }) {
  const most = Math.max(...rows.map(([, count]) => count));
  return (
    <div>
    {title && <p className={`mb-2 text-center text-[16px] font-bold ${INK}`}>{title}</p>}
    <div className="flex items-end justify-around gap-3 border-b-[3px] border-[var(--text-primary)]">
      {rows.map(([label, count], i) => (
        <div key={label} className="flex-1 flex flex-col items-center gap-1">
          <span className={`text-[18px] font-bold tabular-nums ${INK}`}>{count}</span>
          <span className="w-full max-w-14 rounded-t-lg" style={{ height: (count / most) * 130, backgroundColor: RAINBOW[(i * 2 + 4) % RAINBOW.length] }} />
        </div>
      ))}
    </div>
    <div className="mt-1.5 flex justify-around gap-3">
      {rows.map(([label]) => <span key={label} className={`flex-1 text-center ${CAPTION}`}>{label}</span>)}
    </div>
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

/** A regular shape with n equal sides, in a 48 x 48 box. */
const regular = (n) => `M${Array.from({ length: n }, (_, i) => {
  const angle = ((i + (n % 2 ? 0 : 0.5)) / n) * 2 * Math.PI - Math.PI / 2;
  return `${(24 + 20 * Math.cos(angle)).toFixed(1)} ${(24 + 20 * Math.sin(angle)).toFixed(1)}`;
}).join('L')}Z`;

const FLAT = { fill: '#FDE68A', stroke: '#D97706', strokeWidth: 2.5, strokeLinejoin: 'round' };
const RED_FOLD = { fill: 'none', stroke: '#DC2626', strokeWidth: 2.5, strokeDasharray: '4 3' };

/** One-off drawings for tiles. */
const SKETCHES = {
  uneven: ['0 0 48 48', <><circle cx="24" cy="24" r="20" fill="#fff" stroke="#0F172A" strokeWidth="2" /><path d="M14 6.7A20 20 0 0 0 14 41.3Z" fill="#F59E0B" stroke="#0F172A" strokeWidth="2" /></>],
  crooked: ['0 0 48 48', <path d="M8 10 30 4 45 20 36 34 40 44 6 38Z" {...FLAT} />],
  heart: ['0 0 48 48', <><path d="M24 43C4 28 3 17 7 11 12 4 21 6 24 14 27 6 36 4 41 11 45 17 44 28 24 43Z" fill="#F9A8D4" stroke="#BE185D" strokeWidth="2.5" /><path d="M24 2V47" {...RED_FOLD} /></>],
  net: ['0 0 64 50', <path d="M17 1H33V17H63V33H33V49H17V33H1V17H17ZM17 17H33M17 33H33M17 17V33M33 17V33M48 17V33" fill="#BFDBFE" stroke="#1D4ED8" strokeWidth="2" strokeLinejoin="round" />],
  short: ['0 0 60 14', <path d="M8 7H34" stroke="#0F172A" strokeWidth="8" strokeLinecap="round" />],
  long: ['0 0 60 14', <path d="M6 7H54" stroke="#2563EB" strokeWidth="6" strokeLinecap="round" />],
  aligned: ['0 0 160 76', <><rect x="20" y="12" width="124" height="18" rx="5" fill="#F97316" /><rect x="20" y="46" width="78" height="18" rx="5" fill="#0EA5E9" /><path d="M20 2V74" {...RED_FOLD} /></>],
  rod: ['0 0 14 82', Array.from({ length: 10 }, (_, i) => <rect key={i} x="3" y={1 + i * 8} width="8" height="7.4" rx="1.5" fill={BLUE} />)],
  cubes: ['0 0 60 26', Array.from({ length: 10 }, (_, i) => <rect key={i} x={2 + (i % 5) * 12} y={2 + Math.floor(i / 5) * 12} width="9" height="9" rx="1.5" fill="#B45309" />)],
  rods: ['0 0 92 62', Array.from({ length: 100 }, (_, i) => <rect key={i} x={2 + (i % 10) * 9} y={1 + Math.floor(i / 10) * 6} width="5.4" height="5.4" rx="1" fill={BLUE} />)],
  flat: ['0 0 62 62', Array.from({ length: 100 }, (_, i) => <rect key={i} x={1 + (i % 10) * 6} y={1 + Math.floor(i / 10) * 6} width="5.6" height="5.6" rx=".6" fill="#BE123C" />)],
  share: ['0 0 48 48', <g stroke="#0F172A" strokeWidth="1.5"><path d="M24 24V3A21 21 0 0 1 24 45Z" fill="#FACC15" /><path d="M24 24V45A21 21 0 0 1 3 24Z" fill="#38BDF8" /><path d="M24 24H3A21 21 0 0 1 24 3Z" fill="#4ADE80" /></g>],
  grid: ['0 0 130 112', (
    <>
      {[0, 1, 2, 3, 4].map((n) => <path key={n} d={`M${24 + n * 24} 4V88M24 ${n < 4 ? 4 + n * 28 : 88}H120`} stroke="#64748B" strokeWidth="1.5" />)}
      {[1, 2, 3, 4].map((n) => <text key={n} x={12 + n * 24} y="105" fontSize="14" fontWeight="700" textAnchor="middle" fill="#0F172A">{n}</text>)}
      {[1, 2, 3].map((n) => <text key={n} x="12" y={107 - n * 28} fontSize="14" fontWeight="700" textAnchor="middle" fill="#0F172A">{n}</text>)}
      <rect x="73" y="33" width="22" height="26" fill="#FACC15" />
      <text x="84" y="53" fontSize="18" textAnchor="middle">⭐</text>
    </>
  )],
};
const sketch = (name, className) => <svg viewBox={SKETCHES[name][0]} className={className}>{SKETCHES[name][1]}</svg>;

const IS_TEXT = /^[\p{L}\d\s.,%?+−×÷=-]+$/u;

function Stacked({ top, bottom, focus }) {
  const look = (part) => (!focus || focus === part ? '' : 'opacity-35');
  return (
    <span className="inline-flex flex-col items-center text-[28px] leading-[1.15] font-extrabold tabular-nums">
      <span className={look('top')}>{top}</span>
      <span className="w-full min-w-7 border-t-[3px] border-current" />
      <span className={look('bottom')}>{bottom}</span>
    </span>
  );
}

function Tally({ count }) {
  return (
    <svg viewBox="0 0 60 48" className="w-20 h-16">
      {Array.from({ length: Math.min(count, 4) }, (_, i) => <path key={i} d={`M${12 + i * 12} 5V43`} stroke="#0F172A" strokeWidth="4" strokeLinecap="round" />)}
      {count === 5 && <path d="M3 38 57 10" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />}
    </svg>
  );
}

/** What is drawn on a tile. The list is in data/lessonCards.js. `lone` means it has the row to itself. */
function Thing({ name, lone }) {
  const [type, a, b] = name.split(':');
  const box = lone ? 'w-36 h-36' : 'w-[72px] h-[72px]';
  const [n, d] = (a || type).split('/');
  if (SKETCHES[name]) {
    if (name === 'aligned' || name === 'grid') return sketch(name, 'w-52');
    return sketch(name, name === 'short' || name === 'long' ? 'w-16 h-6' : box);
  }
  if (name === 'yes') return <CheckCircle size={44} weight="fill" color="#15803D" />;
  if (name === 'no') return <XCircle size={44} weight="fill" color="#DC2626" />;
  if (type === 'solid') return <Solid solid={a} className={box} />;
  if (type === 'shape') return <ShapePath shape={a} className={box} />;
  if (type === 'poly') return <svg viewBox="0 0 48 48" className={box}><path d={regular(Number(a))} {...FLAT} /></svg>;
  if (type === 'bar') {
    const [width, height] = a.split('x').map(Number);
    return <span className="h-16 flex items-end"><span className="rounded-md bg-[#F97316]" style={{ width, height }} /></span>;
  }
  if (type === 'pie') return <Slices shaded={Number(n)} parts={Number(d)} className={box} />;
  if (type === 'parts') return <div className="w-52"><Bar shaded={Number(n)} parts={Number(d)} look="bar" color={BLUE} /></div>;
  if (type === 'hundred') {
    return (
      <span className={`grid grid-cols-10 border-2 border-[#0F172A] ${lone ? 'w-40 h-40' : 'w-24 h-24'}`}>
        {Array.from({ length: 100 }, (_, i) => <span key={i} className="border-[0.5px] border-[#94A3B8]" style={{ backgroundColor: i < Number(a) ? '#15803D' : '#fff' }} />)}
      </span>
    );
  }
  if (type === 'clock') return <ClockFace hour={Number(a)} minute={Number(b)} className={lone ? 'w-44 h-44' : 'w-28 h-28'} />;
  if (type === 'tally') return <Tally count={Number(a)} />;
  if (type === 'pack') return <span className="grid grid-cols-5 gap-px text-[13px] leading-[1.3]">{Array.from({ length: 10 }, (_, i) => <span key={i}>{a}</span>)}</span>;
  if (type === 'sen') {
    const look = moneyLook(Number(a));
    return <span style={look.style} className={`${look.className.replace('pressable ', '')} flex items-center justify-center`}>{ringgit(Number(a))}</span>;
  }
  if (type === 'digits') {
    const digits = a.split('');
    return (
      <span className="text-[30px] leading-tight font-extrabold tabular-nums whitespace-nowrap">
        {digits.map((digit, i) => (
          <span key={i} className={`${i === Number(b) ? 'rounded-md bg-[#1D4ED8] text-white px-1' : ''} ${digits.length > 3 && i === digits.length - 4 ? 'mr-1.5' : ''}`}>{digit}</span>
        ))}
      </span>
    );
  }
  if (type === 'frac') return <Stacked top={n} bottom={d} focus={b} />;
  if (/^\d+\/\d+$/.test(name)) return <Stacked top={n} bottom={d} />;
  if (IS_TEXT.test(name)) return <span className={`${name.length > 6 ? 'text-[20px]' : 'text-[26px]'} leading-tight font-extrabold tabular-nums whitespace-nowrap`}>{keepNumbers(name)}</span>;
  const icons = name.match(/\p{Regional_Indicator}{2}|.\uFE0F?/gu);
  return <span className={`flex flex-wrap justify-center gap-0.5 leading-none ${icons.length > 2 ? 'max-w-[72px] text-[26px]' : icons.length > 1 ? 'text-[28px]' : lone ? 'text-[84px]' : 'text-[44px]'}`}>{icons.map((icon, i) => <span key={i}>{icon}</span>)}</span>;
}

/** The tiles are light in dark mode too, so what is drawn on them keeps its own dark ink. */
const TILE_INK = { color: '#0F172A', '--text-primary': '#0F172A', '--bg-surface': '#FFFFFF', '--border-strong': '#94A3B8', '--accent-primary': '#2563EB' };
const TILE_COLORS = ['#DBEAFE', '#FEF3C7', '#DCFCE7', '#FCE7F3'];

/** The same number or thing keeps its colour in every row. A sign stays with the tile after it. */
function Tiles({ rows }) {
  const seen = [];
  const colorOf = (name) => {
    if (!seen.includes(name)) seen.push(name);
    return TILE_COLORS[seen.indexOf(name) % TILE_COLORS.length];
  };
  return (
    <div className="flex flex-col items-center gap-3">
      {rows.map((row, r) => (
        <div key={r} className="flex flex-wrap items-center justify-center gap-2">
          {row.map((item, i) => {
            if (typeof item === 'string') return null;
            const [name, caption] = item;
            return (
              <span key={i} className="inline-flex items-center gap-2">
                {typeof row[i - 1] === 'string' && <span className={`text-[26px] leading-none font-extrabold ${INK}`}>{row[i - 1]}</span>}
                <span style={{ ...TILE_INK, backgroundColor: colorOf(name) }} className="min-w-[52px] rounded-2xl p-2.5 flex flex-col items-center justify-center gap-1.5">
                  <Thing name={name} lone={rows.length === 1 && row.length === 1} />
                  {caption && <span className="max-w-[120px] text-center text-[15px] leading-tight font-bold">{keepNumbers(caption)}</span>}
                </span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
}

/** The heavy side goes down. `big` is the side drawn larger. */
function Scale({ left, right, heavy, big }) {
  const drop = heavy === 'left' ? 1 : -1;
  const pan = ([icon, label], side) => {
    const down = heavy === side;
    return (
      <div className={`flex-1 flex flex-col items-center ${down ? 'pt-8' : 'pb-8'}`}>
        <span className={`leading-none ${big === side ? 'text-[64px]' : big ? 'text-[34px]' : 'text-[48px]'}`}>{icon}</span>
        <span className="mt-1 w-24 h-3 rounded-b-full bg-[#64748B]" />
        <span className={`mt-1.5 text-center text-[15px] leading-tight font-bold ${INK}`}>{label}</span>
      </div>
    );
  };
  return (
    <div>
      <div className="flex items-end">{pan(left, 'left')}{pan(right, 'right')}</div>
      <svg viewBox="0 0 280 70" className="w-full">
        <path d={`M60 ${20 + drop * 12} 220 ${20 - drop * 12}`} stroke="#B45309" strokeWidth="8" strokeLinecap="round" />
        <path d="M140 20 116 66H164Z" fill="#F59E0B" stroke="#B45309" strokeWidth="3" strokeLinejoin="round" />
      </svg>
    </div>
  );
}

const KINDS = { groups: Groups, sets: Sets, place: Place, column: Column, numberline: NumberLine, fraction: Fraction, money: Money, strip: Strip, pattern: Pattern, shape: Shape, solid: Solid, bars: Bars, parts: Parts, tiles: Tiles, scale: Scale };

/** A picture with no `alt` only repeats the sentence beside it, so screen readers skip it. */
export function LessonPicture({ picture, solved }) {
  if (picture.kind === 'clock') return <ClockFace hour={picture.hour} minute={picture.minute} label={picture.alt} />;
  const Kind = KINDS[picture.kind];
  return (
    <div {...(picture.alt ? { role: 'img', 'aria-label': picture.alt } : { 'aria-hidden': true })} data-testid="lesson-picture" data-kind={picture.kind}>
      <div aria-hidden="true"><Kind solved={solved} {...picture} /></div>
    </div>
  );
}
