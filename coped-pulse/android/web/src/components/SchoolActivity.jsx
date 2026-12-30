import React, { useState } from 'react';
import { ArrowCounterClockwise, ArrowRight, CheckCircle, Lightbulb, Minus, Plus, Star, WarningCircle } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';
import { initActivity, isActivitySolved } from '../data/schoolActivities';
import { Confetti } from './Confetti';
import { PulseMascot } from './PulseOwieAvatar';

const PANEL = 'rounded-xl bg-[var(--bg-subtle)] p-3';
const OPTION = 'pressable min-h-[44px] px-3 py-2 rounded-xl border text-[14px] font-semibold text-balance';
const OPTION_OFF = 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]';
const OPTION_ON = 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white';

/** Keeps {1, 2, 3} and 3(x + 2) on one line. */
const keepMath = (text) => text.replace(/\{[^}]*\}|\w*\([^)]{1,9}\)/g, (math) => math.replace(/ /g, '\u00A0'));

export const ringgit = (sen) => (sen < 100 ? `${sen} sen` : `RM${sen % 100 ? (sen / 100).toFixed(2) : sen / 100}`);

function Stepper({ label, value, min, max, step = 1, onChange }) {
  const { t } = useI18n();
  const button = 'pressable w-11 h-11 shrink-0 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] flex items-center justify-center disabled:opacity-40';
  return (
    <div className={`${PANEL} flex items-center gap-2`}>
      <span className="flex-1 min-w-0 text-[13.5px] font-semibold text-[var(--text-primary)]">{label}</span>
      <button type="button" aria-label={`${t('activity.less')}: ${label}`} disabled={value <= min} onClick={() => onChange(Math.max(min, value - step))} className={button}>
        <Minus size={18} weight="bold" aria-hidden="true" />
      </button>
      <span className="min-w-12 text-center text-[17px] font-bold tabular-nums text-[var(--accent-text)]">{String(value).replace('-', '−')}</span>
      <button type="button" aria-label={`${t('activity.more')}: ${label}`} disabled={value >= max} onClick={() => onChange(Math.min(max, value + step))} className={button}>
        <Plus size={18} weight="bold" aria-hidden="true" />
      </button>
    </div>
  );
}

export const SHAPES = {
  triangle: 'M24 5 44 42H4Z',
  circle: 'M24 4a20 20 0 1 1 0 40a20 20 0 1 1 0-40Z',
  square: 'M6 6H42V42H6Z',
  rectangle: 'M3 12H45V36H3Z',
  pyramid: 'M24 4 45 34 27 45 3 34ZM24 4 27 45',
  pentagon: 'M24 4 43 18 36 40H12L5 18Z',
  hexagon: 'M14 7H34L44 24 34 41H14L4 24Z',
  octagon: 'M16 4H32L44 16V32L32 44H16L4 32V16Z',
};

function Picture({ picture }) {
  const shape = picture.startsWith('shape:') && SHAPES[picture.slice(6)];
  if (shape) {
    return (
      <svg viewBox="0 0 48 48" className="w-12 h-12 shrink-0" aria-hidden="true">
        <path d={shape} fill="#FDE68A" stroke="#D97706" strokeWidth="2.5" strokeLinejoin="round" />
      </svg>
    );
  }
  // 'x + y' is two groups to count, one per line.
  const groups = picture.split(' + ');
  return (
    <span aria-hidden="true" className={groups.length > 1 ? 'w-full flex flex-col text-[24px] leading-snug' : 'text-[38px] leading-none'}>
      {groups.map((group, i) => <span key={i}>{group}</span>)}
    </span>
  );
}

/** Tens and ones made of real things. Tap a big picture button to add one more. */
function Blocks({ problem, value, onChange }) {
  const { t } = useI18n();
  const places = [
    { label: t('place.tens'), add: '+10', tint: 'bg-[#DBEAFE]', button: 'bg-[#2563EB]', size: 10 },
    { label: t('place.ones'), add: '+1', tint: 'bg-[#FEF3C7]', button: 'bg-[#B45309]', size: 1 },
  ];
  const set = (place, count) => onChange(value.map((v, i) => (i === place ? count : v)));
  return (
    <>
      <div className="grid grid-cols-2 gap-2">
        {places.map(({ label, add, tint, button, size }, place) => (
          <div key={label} className={`${tint} rounded-2xl p-2.5 flex flex-col gap-2 text-[#0F172A]`}>
            <p className="flex items-baseline justify-between px-1 text-[14px] font-bold">
              {label}
              <span className="text-[26px] leading-none font-extrabold tabular-nums">{value[place]}</span>
            </p>
            <div className="flex-1 min-h-[176px] flex flex-wrap content-start gap-1.5" aria-hidden="true">
              {Array.from({ length: value[place] }, (_, i) =>
                size === 10 ? (
                  <span key={i} className="animate-companion-pop grid grid-cols-5 gap-px rounded-lg bg-white p-1 text-[9.5px] leading-[1.25]">
                    {Array.from({ length: 10 }, (_, j) => <span key={j}>{problem.icon}</span>)}
                  </span>
                ) : (
                  <span key={i} className="animate-companion-pop w-[42px] text-center text-[32px] leading-[1.25]">{problem.icon}</span>
                )
              )}
            </div>
            <div className="flex gap-1.5">
              <button type="button" aria-label={`${t('activity.less')}: ${label}`} disabled={value[place] <= 0} onClick={() => set(place, value[place] - 1)} className="pressable w-12 h-14 shrink-0 rounded-xl bg-white flex items-center justify-center disabled:opacity-40">
                <Minus size={20} weight="bold" aria-hidden="true" />
              </button>
              <button type="button" aria-label={`${t('activity.more')}: ${label}`} disabled={value[place] >= 9} onClick={() => set(place, value[place] + 1)} className={`pressable flex-1 h-14 rounded-xl ${button} text-white text-[19px] font-extrabold disabled:opacity-40`}>
                <span aria-hidden="true">{problem.icon}</span> {add}
              </button>
            </div>
          </div>
        ))}
      </div>
      <Readout>{`${t('activity.tensOnes', { tens: value[0], ones: value[1] })} = ${value[0] * 10 + value[1]}`}</Readout>
    </>
  );
}

export const RAINBOW = ['#F43F5E', '#F97316', '#EAB308', '#22C55E', '#0EA5E9', '#6366F1', '#A855F7'];

function Fraction({ problem, value, onChange }) {
  const { t } = useI18n();
  const shaded = value.filter(Boolean).length;
  return (
    <>
      <div className="grid gap-1.5" style={{ gridTemplateColumns: `repeat(${problem.parts <= 7 ? problem.parts : 5}, 1fr)` }}>
        {value.map((on, i) => (
          <button
            key={i}
            type="button"
            aria-pressed={on}
            aria-label={t('activity.part', { n: i + 1 })}
            onClick={() => onChange(value.map((v, j) => (j === i ? !v : v)))}
            style={on ? { backgroundColor: RAINBOW[i % RAINBOW.length], borderColor: RAINBOW[i % RAINBOW.length] } : undefined}
            className={`pressable h-20 rounded-xl border-2 ${on ? 'animate-companion-pop' : 'bg-[var(--bg-surface)] border-[var(--border-strong)]'}`}
          />
        ))}
      </div>
      <Readout>{problem.decimal ? `${shaded}/${problem.parts} = ${shaded / problem.parts}` : `${shaded}/${problem.parts}`}</Readout>
    </>
  );
}

/** Each value has its own colour. Sen are round like coins. */
const MONEY_COLORS = { 10000: '#7C3AED', 5000: '#0F766E', 2000: '#C2410C', 1000: '#DC2626', 500: '#15803D', 100: '#2563EB' };
export const moneyLook = (sen) => ({
  style: { backgroundColor: MONEY_COLORS[sen] || '#A16207' },
  className: `pressable text-white font-extrabold tabular-nums border-2 border-white/60 shadow-sm ${sen < 100 ? 'w-14 h-14 rounded-full text-[12.5px]' : 'min-w-[72px] h-12 px-2 rounded-lg text-[16px]'}`,
});

function Money({ problem, value, onChange }) {
  const { t } = useI18n();
  return (
    <>
      <div className={`${PANEL} min-h-[76px] flex flex-wrap items-center content-start gap-1.5`}>
        {value.length === 0 && <span className="text-[13px] text-[var(--text-secondary)]">{t('activity.trayEmpty')}</span>}
        {value.map((sen, i) => (
          <button key={i} type="button" aria-label={t('activity.removeNote', { note: ringgit(sen) })} onClick={() => onChange(value.filter((_, j) => j !== i))} {...moneyLook(sen)}>
            {ringgit(sen)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {problem.notes.map((sen) => (
          <button key={sen} type="button" onClick={() => onChange([...value, sen])} {...moneyLook(sen)}>
            {ringgit(sen)}
          </button>
        ))}
      </div>
      <Readout>{`${t('activity.total')}: RM${(value.reduce((a, b) => a + b, 0) / 100).toFixed(2)}`}</Readout>
    </>
  );
}

export function ClockFace({ hour, minute, label, className = 'w-52 h-52 mx-auto' }) {
  const hand = (deg, length) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x1: 100, y1: 100, x2: 100 + length * Math.cos(rad), y2: 100 + length * Math.sin(rad) };
  };
  return (
    <svg viewBox="0 0 200 200" className={className} role="img" aria-label={label}>
      <circle cx="100" cy="100" r="94" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="4" />
      {Array.from({ length: 12 }, (_, i) => {
        const p = hand((i + 1) * 30, 76);
        return (
          <text key={i} x={p.x2} y={p.y2} textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="700" fill="var(--text-primary)">
            {i + 1}
          </text>
        );
      })}
      <line {...hand(hour * 30 + minute / 2, 42)} stroke="var(--text-primary)" strokeWidth="7" strokeLinecap="round" />
      <line {...hand(minute * 6, 62)} stroke="var(--accent-primary)" strokeWidth="5" strokeLinecap="round" />
      <circle cx="100" cy="100" r="6" fill="var(--text-primary)" />
    </svg>
  );
}

function Clock({ problem, value, onChange }) {
  const { t } = useI18n();
  const time = `${problem.hour}:${String(value).padStart(2, '0')}`;
  return (
    <>
      <ClockFace hour={problem.hour} minute={value} label={time} />
      <Stepper label={t('activity.minute')} value={value} min={0} max={55} step={5} onChange={onChange} />
      <Readout>{time}</Readout>
    </>
  );
}

function Choices({ problem, value, onChange, showRight }) {
  const { t } = useI18n();
  return problem.items.map((item, i) => (
    <fieldset key={item.label} className={PANEL}>
      <legend className="float-left w-full mb-2 text-[14px] font-semibold text-[var(--text-primary)]">
        <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
          {item.picture && <Picture picture={item.picture} />}
          <span className={item.picture ? 'flex-1 min-w-0 text-[16px]' : ''}>{item.label}</span>
          {showRight && value[i] === item.answer && <CheckCircle size={24} weight="fill" className="text-[var(--success)]" role="img" aria-label={t('activity.correct')} />}
        </span>
      </legend>
      <div className="clear-both flex flex-wrap gap-2">
        {item.options.map((option) => (
          <button key={option} type="button" aria-pressed={value[i] === option} onClick={() => onChange(value.map((v, j) => (j === i ? option : v)))} className={`${OPTION} flex-1 ${value[i] === option ? OPTION_ON : OPTION_OFF}`}>
            {option}
          </button>
        ))}
      </div>
    </fieldset>
  ));
}

function Sequence({ problem, value, onChange }) {
  const { t } = useI18n();
  return (
    <>
      <p className="text-[13px] text-[var(--text-secondary)]">{t('activity.tapInOrder')}</p>
      {problem.shuffle.map((step) => {
        const position = value.indexOf(step);
        const picked = position >= 0;
        return (
          <button key={step} type="button" aria-pressed={picked} onClick={() => onChange(picked ? value.filter((v) => v !== step) : [...value, step])} className={`${OPTION} w-full flex items-center gap-3 text-left ${picked ? OPTION_ON : OPTION_OFF}`}>
            <span className="w-6 h-6 shrink-0 rounded-full border border-current flex items-center justify-center text-[12px] tabular-nums">{picked ? position + 1 : ''}</span>
            <span>{problem.steps[step]}</span>
          </button>
        );
      })}
    </>
  );
}

const AXIS = { stroke: 'var(--border-strong)', strokeWidth: 1.5 };
const LABEL = { fontSize: 11, textAnchor: 'middle', fill: 'var(--text-secondary)' };

/** Live pictures for `adjust` problems, drawn in a 280 x 170 box (the number line is cropped to its middle). */
const DRAWINGS = {
  numberline: ({ problem, value }) => {
    const { min, max } = problem.params[0];
    const x = (n) => 15 + ((n - min) * 250) / (max - min);
    return (
      <>
        <line x1="8" y1="85" x2="272" y2="85" {...AXIS} />
        {Array.from({ length: max - min + 1 }, (_, i) => min + i).map((n) => (
          <g key={n}>
            <line x1={x(n)} y1="79" x2={x(n)} y2="91" {...AXIS} />
            {(max - min <= 10 || n % 2 === 0) && <text x={x(n)} y="108" {...LABEL}>{String(n).replace('-', '−')}</text>}
          </g>
        ))}
        {problem.ray && <line x1={x(value.n)} y1="62" x2="272" y2="62" stroke="var(--accent-primary)" strokeWidth="3" />}
        <circle cx={x(value.n)} cy={problem.ray ? 62 : 85} r="7" fill={problem.ray ? 'var(--bg-surface)' : 'var(--accent-primary)'} stroke="var(--accent-primary)" strokeWidth="3" />
      </>
    );
  },
  bars: ({ problem, value }) => (
    <>
      {Array.from({ length: 9 }, (_, n) => (
        <g key={n}>
          <line x1="30" y1={145 - n * 16} x2="270" y2={145 - n * 16} stroke="var(--border-hairline)" />
          <text x="18" y={149 - n * 16} {...LABEL}>{n}</text>
        </g>
      ))}
      {problem.params.map((p, i) => (
        <g key={p.key}>
          {p.icon ? (
            Array.from({ length: value[p.key] }, (_, n) => (
              <text key={n} x={74 + i * 76} y={142 - n * 16} fontSize="15" textAnchor="middle">{p.icon}</text>
            ))
          ) : (
            <rect x={52 + i * 76} y={145 - value[p.key] * 16} width="44" height={value[p.key] * 16} rx="3" fill="var(--accent-primary)" />
          )}
          <text x={74 + i * 76} y="162" {...LABEL}>{p.label}</text>
        </g>
      ))}
    </>
  ),
  grid: ({ problem, value }) => {
    const unit = 135 / problem.size;
    const x = (n) => 75 + n * unit;
    const y = (n) => 148 - n * unit;
    return (
      <>
        {Array.from({ length: problem.size + 1 }, (_, n) => (
          <g key={n}>
            <line x1={x(n)} y1={y(0)} x2={x(n)} y2={y(problem.size)} stroke="var(--border-strong)" strokeWidth={n ? 0.5 : 1.5} />
            <line x1={x(0)} y1={y(n)} x2={x(problem.size)} y2={y(n)} stroke="var(--border-strong)" strokeWidth={n ? 0.5 : 1.5} />
            <text x={x(n)} y="163" {...LABEL}>{n}</text>
            <text x="63" y={y(n) + 4} {...LABEL}>{n}</text>
          </g>
        ))}
        {problem.marks?.map(([name, mx, my]) => (
          <g key={name}>
            <circle cx={x(mx)} cy={y(my)} r="4" fill="var(--text-primary)" />
            <text x={x(mx)} y={y(my) - 8} {...LABEL} fontWeight="700">{name}</text>
          </g>
        ))}
        {problem.token ? (
          <text x={x(value.x)} y={y(value.y) + 8} fontSize="24" textAnchor="middle">{problem.token}</text>
        ) : (
          <circle cx={x(value.x)} cy={y(value.y)} r="7" fill="var(--accent-primary)" />
        )}
      </>
    );
  },
  rect: ({ value }) => {
    const width = value.w * 10;
    const height = (value.h ?? value.w) * 10;
    return (
      <>
        <rect x={140 - width / 2} y={85 - height / 2} width={width} height={height} fill="var(--accent-tint)" stroke="var(--accent-primary)" strokeWidth="2.5" />
        <text x="140" y="89" {...LABEL}>{`${value.w} × ${value.h ?? value.w}`}</text>
      </>
    );
  },
  triangle: ({ problem, value }) => {
    const top = 155 - value.h * 9.5;
    const right = 110 + problem.base * 9.5;
    return (
      <>
        <polygon points={`110,155 ${right},155 110,${top}`} fill="var(--accent-tint)" stroke="var(--accent-primary)" strokeWidth="2.5" />
        <path d="M110 145h10v10" fill="none" {...AXIS} />
        <text x={(110 + right) / 2} y="168" {...LABEL}>{problem.base} m</text>
        <text x="90" y={(155 + top) / 2} {...LABEL}>{value.h} m</text>
      </>
    );
  },
  angle: ({ value }) => {
    const rad = (value.y * Math.PI) / 180;
    return (
      <>
        <line x1="20" y1="140" x2="260" y2="140" stroke="var(--text-primary)" strokeWidth="2.5" />
        <line x1="140" y1="140" x2={140 - 115 * Math.cos(rad)} y2={140 - 115 * Math.sin(rad)} stroke="var(--accent-primary)" strokeWidth="3" />
        <text x="112" y="158" {...LABEL}>y = {value.y}°</text>
        <text x="168" y="158" {...LABEL}>65°</text>
      </>
    );
  },
  motion: ({ value }) => {
    const x = (hours) => 40 + hours * 44;
    const y = (km) => 145 - km * 2.1;
    return (
      <>
        <path d="M40 15V145H265" fill="none" {...AXIS} />
        {[1, 2, 3, 4, 5].map((h) => <text key={h} x={x(h)} y="160" {...LABEL}>{h} j</text>)}
        {[15, 30, 45, 60].map((km) => <text key={km} x="24" y={y(km) + 4} {...LABEL}>{km}</text>)}
        <line x1={x(0)} y1={y(0)} x2={x(value.t)} y2={y(value.d)} stroke="var(--accent-primary)" strokeWidth="3" />
        <circle cx={x(value.t)} cy={y(value.d)} r="5" fill="var(--accent-primary)" />
      </>
    );
  },
  parabola: ({ value }) => {
    const x = (n) => 140 + n * 17;
    const y = (n) => 90 - n * 15;
    const points = Array.from({ length: 41 }, (_, i) => value.h - 2.5 + i * 0.125).map((n) => `${x(n)},${y((n - value.h) ** 2 + value.k)}`);
    return (
      <>
        <path d="M10 90H270M140 5V168" {...AXIS} />
        {[-4, -2, 2, 4].map((n) => (
          <g key={n}>
            <text x={x(n)} y="103" {...LABEL}>{String(n).replace('-', '−')}</text>
            <text x="129" y={y(n) + 4} {...LABEL}>{String(n).replace('-', '−')}</text>
          </g>
        ))}
        <polyline points={points.join(' ')} fill="none" stroke="var(--accent-primary)" strokeWidth="3" />
        <circle cx={x(value.h)} cy={y(value.k)} r="5" fill="var(--accent-primary)" />
      </>
    );
  },
  vector: ({ problem, value }) => {
    const x = (n) => 60 + n * 22;
    const y = (n) => 152 - n * 22;
    const [ax, ay] = problem.first;
    return (
      <>
        <path d={`M60 8V152H240`} fill="none" {...AXIS} />
        <line x1={x(0)} y1={y(0)} x2={x(ax)} y2={y(ay)} stroke="var(--text-primary)" strokeWidth="3" />
        <text x={x(ax / 2)} y={y(ay / 2) + 16} {...LABEL} fontWeight="700">a</text>
        <line x1={x(ax)} y1={y(ay)} x2={x(ax + value.x)} y2={y(ay + value.y)} stroke="var(--accent-primary)" strokeWidth="3" />
        <circle cx={x(ax + value.x)} cy={y(ay + value.y)} r="5" fill="var(--accent-primary)" />
        <line x1={x(0)} y1={y(0)} x2={x(ax + value.x)} y2={y(ay + value.y)} stroke="var(--success)" strokeWidth="2" strokeDasharray="5 4" />
      </>
    );
  },
};

function Adjust({ problem, value, onChange }) {
  const Drawing = DRAWINGS[problem.draw];
  const text = problem.read(value).replace(/(^|[\s(=])-(?=\d)/g, '$1−');
  return (
    <>
      {Drawing && (
        <svg viewBox={problem.draw === 'numberline' ? '0 40 280 80' : '0 0 280 170'} className="w-full rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]" role="img" aria-label={text}>
          <Drawing problem={problem} value={value} />
        </svg>
      )}
      {problem.params.map((p) => (
        <Stepper key={p.key} label={p.label} value={value[p.key]} min={p.min} max={p.max} step={p.step} onChange={(v) => onChange({ ...value, [p.key]: v })} />
      ))}
      <Readout>{text}</Readout>
    </>
  );
}

function Readout({ children }) {
  return (
    <p data-testid="activity-readout" className="text-center text-[15px] font-bold tabular-nums text-[var(--text-primary)]">
      {children}
    </p>
  );
}

const WIDGETS = { blocks: Blocks, fraction: Fraction, money: Money, clock: Clock, choices: Choices, sequence: Sequence, adjust: Adjust };

/** Runs one module's activities in order. Mount with key={module.id} so progress resets per module. */
export function SchoolActivity({ problems, onSolved, kids = false, modCeria = false }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState(() => initActivity(problems[0]));
  const [status, setStatus] = useState('idle'); // idle | wrong | correct
  const [hintOpen, setHintOpen] = useState(false);

  const problem = problems[index];
  const isLast = index === problems.length - 1;
  const Widget = WIDGETS[problem.kind];
  const stars = index + (status === 'correct' ? 1 : 0);
  const prompt = <h2 className="font-display text-[17px] leading-snug font-bold text-pretty text-[var(--text-primary)]">{keepMath(problem.prompt)}</h2>;

  const show = (nextIndex) => {
    setIndex(nextIndex);
    setValue(initActivity(problems[nextIndex]));
    setStatus('idle');
    setHintOpen(false);
  };

  const check = () => {
    const solved = isActivitySolved(problem, value);
    setStatus(solved ? 'correct' : 'wrong');
    if (solved && isLast) onSolved();
  };

  return (
    <article data-testid="school-activity" data-kind={problem.kind} className="bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3">
      {kids && modCeria && status === 'correct' && <Confetti key={index} />}
      <div className="flex items-center justify-between gap-2">
        <p className="text-[12.5px] font-semibold tabular-nums text-[var(--accent-text)]">
          {t('activity.count', { n: index + 1, total: problems.length })}
        </p>
        {kids && (
          <p role="img" aria-label={t('activity.stars', { n: stars, total: problems.length })} data-testid="activity-stars" data-stars={stars} className="flex gap-1">
            {problems.map((_, i) => (
              <Star key={i} size={28} weight="fill" aria-hidden="true" className={i < stars ? 'animate-companion-pop text-[#FACC15]' : 'text-[var(--border-strong)] opacity-40'} />
            ))}
          </p>
        )}
      </div>
      {kids && modCeria ? (
        <div className="flex items-end gap-2">
          <PulseMascot key={status} mood={status === 'correct' ? 'celebrate' : status === 'wrong' ? 'encourage' : 'idle'} className="w-16 h-[74px]" />
          <div className="flex-1 min-w-0 rounded-2xl rounded-bl-sm bg-[var(--accent-tint)] px-3.5 py-3">{prompt}</div>
        </div>
      ) : (
        prompt
      )}

      <fieldset disabled={status === 'correct'} className="min-w-0 flex flex-col gap-3">
        <Widget
          problem={problem}
          value={value}
          showRight={kids && status === 'wrong'}
          onChange={(next) => {
            setValue(next);
            setStatus('idle');
          }}
        />
      </fieldset>

      {hintOpen && status !== 'correct' && (
        <p className="rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3 text-[13.5px] leading-relaxed text-[var(--warm-text)]">{problem.hint}</p>
      )}

      <div role="status" className="empty:hidden">
        {status === 'correct' && (
          <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--success-text)]">
            <CheckCircle size={18} weight="fill" aria-hidden="true" />
            {t(isLast ? (kids ? 'activity.kidsAllDone' : 'activity.allDone') : kids ? 'activity.kidsCorrect' : 'activity.correct')}
          </p>
        )}
        {status === 'wrong' && (
          <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--warm-text)]">
            <WarningCircle size={18} weight="fill" aria-hidden="true" />
            {t(kids ? 'activity.kidsWrong' : 'activity.wrong')}
          </p>
        )}
      </div>

      {status === 'correct' ? (
        <button type="button" data-action="activity-next" onClick={() => show(isLast ? 0 : index + 1)} className={`${OPTION} min-h-[48px] flex items-center justify-center gap-2 ${isLast ? OPTION_OFF : OPTION_ON}`}>
          {isLast ? t('activity.again') : t('activity.next')}
          {isLast ? <ArrowCounterClockwise size={17} weight="bold" aria-hidden="true" /> : <ArrowRight size={17} weight="bold" aria-hidden="true" />}
        </button>
      ) : (
        <div className="grid grid-cols-2 gap-2">
          <button type="button" data-action="activity-hint" aria-expanded={hintOpen} onClick={() => setHintOpen((open) => !open)} className={`${OPTION} min-h-[48px] flex items-center justify-center gap-2 ${OPTION_OFF}`}>
            <Lightbulb size={17} weight="bold" aria-hidden="true" />
            {t('activity.hint')}
          </button>
          <button type="button" data-action="activity-check" onClick={check} className={`${OPTION} min-h-[48px] ${OPTION_ON}`}>
            {t('activity.check')}
          </button>
        </div>
      )}
    </article>
  );
}
