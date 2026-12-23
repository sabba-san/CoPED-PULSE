import React, { useState } from 'react';
import { ArrowCounterClockwise, ArrowRight, CheckCircle, Lightbulb, Minus, Plus, WarningCircle } from '@phosphor-icons/react';
import { useI18n } from '../i18n/I18nContext';
import { initActivity, isActivitySolved } from '../data/schoolActivities';

const PANEL = 'rounded-xl bg-[var(--bg-subtle)] p-3';
const OPTION = 'pressable min-h-[44px] px-3 py-2 rounded-xl border text-[14px] font-semibold text-balance';
const OPTION_OFF = 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]';
const OPTION_ON = 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white';

/** Keeps {1, 2, 3} and 3(x + 2) on one line. */
const keepMath = (text) => text.replace(/\{[^}]*\}|\w*\([^)]{1,9}\)/g, (math) => math.replace(/ /g, '\u00A0'));

const ringgit = (sen) => (sen < 100 ? `${sen} sen` : `RM${sen % 100 ? (sen / 100).toFixed(2) : sen / 100}`);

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

function Blocks({ value, onChange }) {
  const [tens, ones] = value;
  return (
    <>
      <div className={`${PANEL} min-h-[104px] flex items-end gap-4`} aria-hidden="true">
        <div className="flex gap-1.5">
          {Array.from({ length: tens }, (_, i) => (
            <span key={i} className="w-3.5 h-20 rounded bg-[var(--accent-primary)]" />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {Array.from({ length: ones }, (_, i) => (
            <span key={i} className="w-4 h-4 rounded bg-[var(--warm)]" />
          ))}
        </div>
      </div>
      <Stepper label="Puluh" value={tens} min={0} max={9} onChange={(v) => onChange([v, ones])} />
      <Stepper label="Sa" value={ones} min={0} max={9} onChange={(v) => onChange([tens, v])} />
      <Readout>{`${tens} puluh ${ones} sa = ${tens * 10 + ones}`}</Readout>
    </>
  );
}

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
            className={`pressable h-14 rounded-lg border-2 ${on ? 'bg-[var(--accent-primary)] border-[var(--accent-primary)]' : 'bg-[var(--bg-surface)] border-[var(--border-strong)]'}`}
          />
        ))}
      </div>
      <Readout>{problem.decimal ? `${shaded}/${problem.parts} = ${shaded / problem.parts}` : `${shaded}/${problem.parts}`}</Readout>
    </>
  );
}

function Money({ problem, value, onChange }) {
  const { t } = useI18n();
  return (
    <>
      <div className={`${PANEL} min-h-[72px] flex flex-wrap content-start gap-1.5`}>
        {value.length === 0 && <span className="text-[13px] text-[var(--text-secondary)]">{t('activity.trayEmpty')}</span>}
        {value.map((sen, i) => (
          <button key={i} type="button" aria-label={t('activity.removeNote', { note: ringgit(sen) })} onClick={() => onChange(value.filter((_, j) => j !== i))} className={`${OPTION} ${OPTION_ON} tabular-nums`}>
            {ringgit(sen)}
          </button>
        ))}
      </div>
      <div className="grid grid-cols-4 gap-1.5">
        {problem.notes.map((sen) => (
          <button key={sen} type="button" onClick={() => onChange([...value, sen])} className={`${OPTION} ${OPTION_OFF} px-1 tabular-nums`}>
            {ringgit(sen)}
          </button>
        ))}
      </div>
      <Readout>{`${t('activity.total')}: RM${(value.reduce((a, b) => a + b, 0) / 100).toFixed(2)}`}</Readout>
    </>
  );
}

function Clock({ problem, value, onChange }) {
  const { t } = useI18n();
  const hand = (deg, length) => {
    const rad = ((deg - 90) * Math.PI) / 180;
    return { x1: 100, y1: 100, x2: 100 + length * Math.cos(rad), y2: 100 + length * Math.sin(rad) };
  };
  const time = `${problem.hour}:${String(value).padStart(2, '0')}`;
  return (
    <>
      <svg viewBox="0 0 200 200" className="w-52 h-52 mx-auto" role="img" aria-label={time}>
        <circle cx="100" cy="100" r="94" fill="var(--bg-surface)" stroke="var(--border-strong)" strokeWidth="4" />
        {Array.from({ length: 12 }, (_, i) => {
          const p = hand((i + 1) * 30, 76);
          return (
            <text key={i} x={p.x2} y={p.y2} textAnchor="middle" dominantBaseline="central" fontSize="17" fontWeight="700" fill="var(--text-primary)">
              {i + 1}
            </text>
          );
        })}
        <line {...hand(problem.hour * 30 + value / 2, 42)} stroke="var(--text-primary)" strokeWidth="7" strokeLinecap="round" />
        <line {...hand(value * 6, 62)} stroke="var(--accent-primary)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="100" cy="100" r="6" fill="var(--text-primary)" />
      </svg>
      <Stepper label={t('activity.minute')} value={value} min={0} max={55} step={5} onChange={onChange} />
      <Readout>{time}</Readout>
    </>
  );
}

function Choices({ problem, value, onChange }) {
  return problem.items.map((item, i) => (
    <fieldset key={item.label} className={PANEL}>
      <legend className="float-left w-full mb-2 text-[14px] font-semibold text-[var(--text-primary)]">{item.label}</legend>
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
          <rect x={52 + i * 76} y={145 - value[p.key] * 16} width="44" height={value[p.key] * 16} rx="3" fill="var(--accent-primary)" />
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
        <circle cx={x(value.x)} cy={y(value.y)} r="7" fill="var(--accent-primary)" />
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
export function SchoolActivity({ problems, onSolved }) {
  const { t } = useI18n();
  const [index, setIndex] = useState(0);
  const [value, setValue] = useState(() => initActivity(problems[0]));
  const [status, setStatus] = useState('idle'); // idle | wrong | correct
  const [hintOpen, setHintOpen] = useState(false);

  const problem = problems[index];
  const isLast = index === problems.length - 1;
  const Widget = WIDGETS[problem.kind];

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
      <p className="text-[12.5px] font-semibold tabular-nums text-[var(--accent-text)]">
        {t('activity.count', { n: index + 1, total: problems.length })}
      </p>
      <h2 className="font-display text-[17px] leading-snug font-bold text-pretty text-[var(--text-primary)]">{keepMath(problem.prompt)}</h2>

      <fieldset disabled={status === 'correct'} className="min-w-0 flex flex-col gap-3">
        <Widget
          problem={problem}
          value={value}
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
            {isLast ? t('activity.allDone') : t('activity.correct')}
          </p>
        )}
        {status === 'wrong' && (
          <p className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--warm-text)]">
            <WarningCircle size={18} weight="fill" aria-hidden="true" />
            {t('activity.wrong')}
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
