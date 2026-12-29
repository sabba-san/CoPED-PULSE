import React, { useEffect, useRef, useState } from 'react';
import { ArrowCounterClockwise, ArrowRight, CheckCircle, Circle, Copy, SealCheck, XCircle } from '@phosphor-icons/react';
import { useI18n } from '../../i18n/I18nContext';
import { BURNDOWN, CAPM_LABS, computeEvm, computeNetwork, EVM_PRESETS, isLabSolved, NETWORK, scoreLab } from '../../data/capmLabs';
import { answerCapmLab, resetCapmLab, useCapmLab } from '../../data/capmLabStore';
import { SegmentedTabs } from '../../screens/instructor/instructorUi';

const CARD = 'bg-[var(--bg-surface)] rounded-2xl p-4 card-elevated border border-[var(--border-hairline)]/60 flex flex-col gap-3';
const OPTION = 'pressable min-h-[44px] px-3 py-2 rounded-xl border text-[14px] font-semibold leading-snug';
const OPTION_OFF = 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]';
const OPTION_ON = 'bg-[var(--accent-primary)] border-[var(--accent-primary)] text-white';
const RIGHT = 'bg-[var(--success-tint)] border-[var(--success)] text-[var(--success-text)]';
const WRONG = 'bg-[var(--danger-tint)] border-[var(--danger)] text-[var(--danger)]';
const PROMPT = 'font-display text-[16px] leading-snug font-bold text-pretty text-[var(--text-primary)]';
const FOCUS = 'cursor-pointer focus:outline-none focus-visible:outline-2 focus-visible:outline-[var(--accent-primary)]';
const LABEL = { fontSize: 12, fill: 'var(--text-secondary)', textAnchor: 'middle', className: 'tabular-nums' };

const rm = (value) => `${value < 0 ? '−' : ''}RM ${Math.abs(Math.round(value)).toLocaleString('en-MY')}`;

/** Makes an SVG shape work like a button for touch, keyboard and screen readers. */
const svgButton = (label, pressed, onPress) => ({
  role: 'button',
  tabIndex: 0,
  'aria-label': label,
  'aria-pressed': pressed,
  className: FOCUS,
  onClick: onPress,
  onKeyDown: (event) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    onPress();
  },
});

function Feedback({ right, children }) {
  const { t } = useI18n();
  const ref = useRef(null);
  const Icon = right ? CheckCircle : XCircle;
  // Below a tall figure the explanation would open under the footer.
  useEffect(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    ref.current.scrollIntoView({ block: 'nearest', behavior: still ? 'auto' : 'smooth' });
  }, [children]);
  return (
    <div ref={ref} className={`scroll-mb-40 rounded-xl border p-3 flex items-start gap-2 text-[13.5px] leading-relaxed ${right ? RIGHT : WRONG}`}>
      <Icon size={18} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
      <p className="min-w-0 text-pretty">
        <strong className="font-bold">{t(right ? 'activity.correct' : 'activity.wrong')}</strong> {children}
      </p>
    </div>
  );
}

function OptionButton({ option, item, picked, onPick }) {
  const isPicked = picked === option;
  const right = isPicked && option === item.answer;
  const Icon = right ? CheckCircle : XCircle;
  return (
    <button
      type="button"
      data-option={option}
      aria-pressed={isPicked}
      disabled={picked === item.answer && !isPicked}
      onClick={() => onPick(option)}
      className={`${OPTION} flex items-center justify-between gap-2 text-left disabled:opacity-50 ${isPicked ? (right ? RIGHT : WRONG) : OPTION_OFF}`}
    >
      <span className="min-w-0">{option}</span>
      {isPicked && <Icon size={18} weight="fill" className="shrink-0" aria-hidden="true" />}
    </button>
  );
}

/** Burndown chart. With `item.tap`, the points on the Actual line are the answer options. */
function Burndown({ item, picked, onPick }) {
  const { t } = useI18n();
  const x = (day) => 40 + day * 55;
  const y = (hours) => 176 - hours * 0.32;
  const line = (values) => values.map((hours, day) => `${x(day)},${y(hours)}`).join(' ');
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-4 text-[12px] font-semibold text-[var(--text-secondary)]">
        {[['ideal', '5 4'], ['actual', undefined]].map(([key, dash]) => (
          <span key={key} className="inline-flex items-center gap-1.5">
            <svg width="22" height="4" aria-hidden="true">
              <line x2="22" y1="2" y2="2" strokeWidth="3" stroke={dash ? 'var(--text-muted)' : 'var(--accent-primary)'} strokeDasharray={dash} />
            </svg>
            {t(`capmLab.${key}`)}
          </span>
        ))}
      </div>
      <svg viewBox="0 0 340 200" role="group" aria-label={t('capmLab.chartAria')} className="w-full rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
        {[0, 100, 200, 300, 400, 500].map((hours) => (
          <g key={hours}>
            <line x1="34" x2="326" y1={y(hours)} y2={y(hours)} stroke="var(--border-hairline)" />
            <text x="17" y={y(hours) + 4} {...LABEL}>{hours}</text>
          </g>
        ))}
        {BURNDOWN.ideal.map((_, day) => <text key={day} x={x(day)} y="194" {...LABEL}>D{day}</text>)}
        <polyline points={line(BURNDOWN.ideal)} fill="none" stroke="var(--text-muted)" strokeWidth="2" strokeDasharray="5 4" />
        <polyline points={line(BURNDOWN.actual)} fill="none" stroke="var(--accent-primary)" strokeWidth="3" />
        {BURNDOWN.actual.map((hours, day) => {
          const id = `D${day}`;
          const point = { cx: x(day), cy: y(hours) };
          const isPicked = item.tap && picked === id;
          const color = !isPicked ? 'var(--accent-primary)' : id === item.answer ? 'var(--success)' : 'var(--danger)';
          const button = item.tap && item.options.includes(id) ? { 'data-option': id, ...svgButton(`${id}: ${hours}`, isPicked, () => onPick(id)) } : {};
          return (
            <g key={id} {...button}>
              <circle {...point} r="27" fill="transparent" />
              {isPicked && <circle {...point} r="12" fill="none" stroke={color} strokeWidth="3" />}
              <circle {...point} r="6" fill={color} stroke="var(--bg-canvas)" strokeWidth="1.5" />
            </g>
          );
        })}
      </svg>
      <table className="w-full text-[12px] tabular-nums text-center text-[var(--text-primary)]">
        <thead>
          <tr className="text-[var(--text-secondary)]">
            <th className="text-left font-semibold">{t('capmLab.hoursLeft')}</th>
            {BURNDOWN.ideal.map((_, day) => <th key={day} className="font-semibold">D{day}</th>)}
          </tr>
        </thead>
        <tbody>
          {['ideal', 'actual'].map((key) => (
            <tr key={key}>
              <th className="text-left font-semibold py-0.5">{t(`capmLab.${key}`)}</th>
              {BURNDOWN[key].map((hours, day) => <td key={day}>{hours}</td>)}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** One question at a time, with free movement between them. */
function Choices({ part, answers, onAnswer, onMove, next }) {
  const { t } = useI18n();
  const { items } = part;
  const [index, setIndex] = useState(() => Math.max(0, items.findIndex((item) => answers[item.id] !== item.answer)));
  const item = items[index];
  const picked = answers[item.id];
  const isLast = index === items.length - 1;
  const show = (nextIndex) => {
    setIndex(nextIndex);
    onMove();
  };
  const goNext = isLast ? next?.go : () => show(index + 1);
  const isShort = item.options.every((option) => option.length <= 12);
  const pick = (option) => picked !== item.answer && onAnswer(item.id, option);

  return (
    <article data-testid="capm-part" data-part={part.id} data-item={item.id} className={CARD}>
      <p className="text-[12.5px] font-semibold tabular-nums text-[var(--accent-text)]">
        {t('capmLab.question', { n: index + 1, total: items.length })}
      </p>
      <h3 className={PROMPT}>{item.text}</h3>
      {part.figure === 'burndown' && <Burndown item={item} picked={picked} onPick={pick} />}
      {!item.tap && (
        <div className={`grid gap-2 ${isShort ? 'grid-cols-2' : ''}`}>
          {item.options.map((option) => <OptionButton key={option} option={option} item={item} picked={picked} onPick={pick} />)}
        </div>
      )}
      <div role="status" className="empty:hidden">
        {picked && <Feedback right={picked === item.answer}>{picked === item.answer ? item.why : item.notes[picked]}</Feedback>}
      </div>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" data-action="capm-back" disabled={index === 0} onClick={() => show(index - 1)} className={`${OPTION} ${OPTION_OFF} disabled:opacity-40`}>
          {t('capmLab.back')}
        </button>
        {goNext && (
          <button type="button" data-action="capm-next" onClick={goNext} className={`${OPTION} flex items-center justify-center gap-1.5 ${picked === item.answer ? OPTION_ON : OPTION_OFF}`}>
            <span className="truncate">{isLast ? next.label : t('capmLab.next')}</span>
            <ArrowRight size={16} weight="bold" className="shrink-0" aria-hidden="true" />
          </button>
        )}
      </div>
    </article>
  );
}

/** Tap an item, then its match. The choices open under the item, so both stay on screen. */
function Match({ part, answers, onAnswer }) {
  const { t } = useI18n();
  const { items } = part;
  const firstOpen = (current) => items.find((item) => current[item.id] !== item.answer)?.id || null;
  const [openId, setOpenId] = useState(() => firstOpen(answers));
  const [message, setMessage] = useState('');

  const pick = (item, option) => {
    const right = option === item.answer;
    onAnswer(item.id, option);
    setMessage(right ? `${t('activity.correct')} ${item.why}` : `${t('activity.wrong')} ${item.notes[option]}`);
    if (right) setOpenId(firstOpen({ ...answers, [item.id]: option }));
  };

  return (
    <article data-testid="capm-part" data-part={part.id} className={CARD}>
      {items.map((item) => {
        const picked = answers[item.id];
        const solved = picked === item.answer;
        const isOpen = openId === item.id && !solved;
        return (
          <div key={item.id} data-match={item.id} className={`rounded-xl border ${solved ? RIGHT : isOpen ? 'border-[var(--accent-primary)]' : 'border-[var(--border-hairline)]'}`}>
            {solved ? (
              <div className="p-3 flex items-start gap-2 text-[13.5px] leading-relaxed">
                <CheckCircle size={18} weight="fill" className="shrink-0 mt-0.5" aria-hidden="true" />
                <div className="min-w-0">
                  <p className="font-semibold">{item.text}</p>
                  <p className="text-pretty"><strong className="font-bold">{item.answer}.</strong> {item.why}</p>
                </div>
              </div>
            ) : (
              <button type="button" aria-expanded={isOpen} onClick={() => setOpenId(isOpen ? null : item.id)} className="w-full min-h-[44px] p-3 text-left text-[14px] leading-snug font-semibold text-[var(--text-primary)]">
                {item.text}
              </button>
            )}
            {isOpen && (
              <div className="px-3 pb-3 flex flex-col gap-2">
                <div className="flex flex-wrap gap-2">
                  {item.options.map((option) => <OptionButton key={option} option={option} item={item} picked={picked} onPick={(choice) => pick(item, choice)} />)}
                </div>
                {picked && <Feedback right={false}>{item.notes[picked]}</Feedback>}
              </div>
            )}
          </div>
        );
      })}
      <p role="status" className="sr-only">{message}</p>
    </article>
  );
}

const BOXES = { A: [62, 110], B: [170, 50], C: [170, 170], D: [278, 110] };
const { nodes: TIMES } = computeNetwork(NETWORK);

function CriticalPath({ part, answers, onAnswer, next }) {
  const { t } = useI18n();
  const [item] = part.items;
  const checked = answers[item.id];
  const solved = checked === item.answer;
  const [selected, setSelected] = useState(() => (checked ? checked.split(',') : []));
  const path = [...selected].sort().join(',');
  const toggle = (id) => !solved && setSelected(selected.includes(id) ? selected.filter((other) => other !== id) : [...selected, id]);

  return (
    <article data-testid="capm-part" data-part={part.id} data-item={item.id} className={CARD}>
      <svg viewBox="-10 0 360 236" role="group" aria-label={t('capmLab.networkAria')} className="w-full rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)]">
        <defs>
          <marker id="capm-arrow" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="6" markerHeight="6" orient="auto">
            <path d="M0 0 8 4 0 8Z" fill="var(--text-muted)" />
          </marker>
        </defs>
        {['M9 110H29', 'M95 110 137 54', 'M95 110 137 166', 'M203 54 245 106', 'M203 166 245 114', 'M311 110H331'].map((d) => (
          <path key={d} d={d} fill="none" stroke="var(--text-muted)" strokeWidth="1.5" markerEnd="url(#capm-arrow)" />
        ))}
        <circle cx="4" cy="110" r="5" fill="var(--text-muted)" />
        <circle cx="337" cy="110" r="5" fill="var(--text-muted)" />
        <text x="8" y="98" {...LABEL}>{t('capmLab.start')}</text>
        <text x="330" y="98" {...LABEL}>{t('capmLab.end')}</text>
        {NETWORK.map(({ id, days }) => {
          const [cx, cy] = BOXES[id];
          const isOn = selected.includes(id);
          const time = TIMES[id];
          return (
            <g key={id} data-node={id} {...svgButton(t('capmLab.nodeAria', { id, days }), isOn, () => toggle(id))}>
              <rect x={cx - 36} y={cy - 28} width="72" height="56" fill="transparent" />
              <rect x={cx - 32} y={cy - 22} width="64" height="44" rx="10" strokeWidth="2" fill={isOn ? 'var(--accent-primary)' : 'var(--bg-surface)'} stroke={isOn ? 'var(--accent-primary)' : 'var(--border-strong)'} />
              <text x={cx} y={cy + 5} textAnchor="middle" fontSize="15" fontWeight="700" fill={isOn ? '#fff' : 'var(--text-primary)'}>{id} · {days}d</text>
              {solved && (
                <g data-testid={`times-${id}`}>
                  <text x={cx} y={cy - 28} {...LABEL}>ES {time.es} · EF {time.ef}</text>
                  <text x={cx} y={cy + 36} {...LABEL}>LS {time.ls} · LF {time.lf}</text>
                  <text x={cx} y={cy + 51} {...LABEL} fontWeight="700" fill={time.tf ? 'var(--text-primary)' : 'var(--success-text)'}>TF {time.tf}</text>
                </g>
              )}
            </g>
          );
        })}
      </svg>
      <div role="status" className="empty:hidden">
        {checked && (solved || checked === path) && (
          <Feedback right={solved}>{solved ? item.why : t(checked === 'A,C,D' ? 'capmLab.pathShorter' : 'capmLab.pathIncomplete')}</Feedback>
        )}
      </div>
      {solved ? (
        <button type="button" data-action="capm-next" onClick={next.go} className={`${OPTION} ${OPTION_ON} flex items-center justify-center gap-1.5`}>
          {next.label}
          <ArrowRight size={16} weight="bold" aria-hidden="true" />
        </button>
      ) : (
        <button type="button" data-action="capm-check" disabled={!selected.length} onClick={() => onAnswer(item.id, path)} className={`${OPTION} ${OPTION_ON} disabled:opacity-45`}>
          {t('capmLab.checkPath')}
        </button>
      )}
    </article>
  );
}

const STATUS_STYLE = { ahead: RIGHT, under: RIGHT, on: 'bg-[var(--bg-subtle)] border-[var(--border-hairline)] text-[var(--text-primary)]', behind: WRONG, over: WRONG };

function Sandbox({ part, next }) {
  const { t } = useI18n();
  const [values, setValues] = useState(EVM_PRESETS[0].values);
  const result = computeEvm(values);
  const ratio = (value) => (value === null ? '–' : value.toFixed(2));
  const limits = { bac: [1000, 50000, 500], pv: [0, values.bac, 20], ev: [0, values.bac, 20], ac: [0, values.bac * 1.5, 20] };

  const change = (key, value) => {
    const nextValues = { ...values, [key]: value };
    if (key === 'bac') {
      nextValues.pv = Math.min(values.pv, value);
      nextValues.ev = Math.min(values.ev, value);
      nextValues.ac = Math.min(values.ac, value * 1.5);
    }
    setValues(nextValues);
  };

  const cards = [
    { id: 'schedule', status: result.schedule, rows: [['SV', 'EV − PV', rm(result.sv)], ['SPI', 'EV ÷ PV', ratio(result.spi)]] },
    { id: 'cost', status: result.cost, rows: [['CV', 'EV − AC', rm(result.cv)], ['CPI', 'EV ÷ AC', ratio(result.cpi)]] },
  ];

  return (
    <article data-testid="capm-part" data-part={part.id} className={CARD}>
      <div className="grid grid-cols-2 gap-2">
        {EVM_PRESETS.map((preset) => {
          const isOn = Object.keys(values).every((key) => values[key] === preset.values[key]);
          return (
            <button key={preset.id} type="button" data-preset={preset.id} aria-pressed={isOn} onClick={() => setValues(preset.values)} className={`${OPTION} ${isOn ? OPTION_ON : OPTION_OFF}`}>
              {preset.label}
            </button>
          );
        })}
      </div>

      {Object.entries(limits).map(([key, [min, max, step]]) => (
        <label key={key} className="block">
          <span className="flex justify-between gap-2 text-[13px] font-semibold text-[var(--text-primary)]">
            <span>{t(`capmLab.${key}`)}</span>
            <span className="tabular-nums text-[var(--accent-text)]">{rm(values[key])}</span>
          </span>
          <input type="range" data-evm={key} min={min} max={max} step={step} value={values[key]} onChange={(event) => change(key, Number(event.target.value))} className="block w-full h-9 accent-[var(--accent-primary)]" />
        </label>
      ))}

      <div className="grid grid-cols-2 gap-2">
        {cards.map((card) => (
          <div key={card.id} data-testid={`evm-${card.id}`} data-status={card.status} className={`rounded-xl border p-3 flex flex-col gap-1.5 ${STATUS_STYLE[card.status]}`}>
            <p className="text-[13.5px] leading-snug font-bold">{t(`capmLab.${card.id}.${card.status}`)}</p>
            {card.rows.map(([name, formula, value]) => (
              <div key={name}>
                <p className="flex items-baseline justify-between gap-1 text-[13.5px] font-bold">
                  <span>{name}</span>
                  <span className="tabular-nums whitespace-nowrap">{value}</span>
                </p>
                <p className="text-[12px]">{formula}</p>
              </div>
            ))}
          </div>
        ))}
      </div>
      <div data-testid="evm-eac" className="rounded-xl bg-[var(--bg-subtle)] p-3 text-[13.5px] text-[var(--text-primary)]">
        <p className="flex items-baseline justify-between gap-2">
          <span><strong className="font-bold">EAC</strong> = BAC ÷ CPI</span>
          <span className="font-bold tabular-nums">{result.eac === null ? '–' : rm(result.eac)}</span>
        </p>
        <p className="text-[12.5px] leading-relaxed text-[var(--text-secondary)]">{t('capmLab.eacHelp')}</p>
      </div>

      <button type="button" data-action="capm-next" onClick={next.go} className={`${OPTION} ${OPTION_OFF} flex items-center justify-center gap-1.5`}>
        {next.label}
        <ArrowRight size={16} weight="bold" aria-hidden="true" />
      </button>
    </article>
  );
}

/** A step of the learner's own project: a prompt to copy and what to check afterwards. */
function Task({ part }) {
  const { t } = useI18n();
  const [status, setStatus] = useState('');

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(part.prompt);
      setStatus('capmLab.copied');
    } catch {
      setStatus('capmLab.copyFailed');
    }
  };

  return (
    <article data-testid="capm-part" data-part={part.id} className={CARD}>
      <p data-testid="task-prompt" className="rounded-xl bg-[var(--bg-subtle)] p-3 text-[14px] leading-relaxed whitespace-pre-line select-text text-[var(--text-primary)]">
        {part.prompt}
      </p>
      <button type="button" data-action="copy-prompt" onClick={copy} className={`${OPTION} ${OPTION_ON} flex items-center justify-center gap-1.5`}>
        <Copy size={16} weight="bold" aria-hidden="true" />
        {t('capmLab.copyPrompt')}
      </button>
      <p role="status" className="empty:hidden text-[13.5px] text-[var(--text-secondary)]">{status && t(status)}</p>
      <h3 className={PROMPT}>{t('capmLab.doneWhen')}</h3>
      <ul className="flex flex-col gap-2 text-[14px] leading-relaxed text-[var(--text-primary)]">
        {part.done.map((line) => (
          <li key={line} className="flex items-start gap-2">
            <Circle size={18} weight="bold" className="shrink-0 mt-0.5 text-[var(--accent-text)]" aria-hidden="true" />
            {line}
          </li>
        ))}
      </ul>
    </article>
  );
}

const PARTS = { choices: Choices, match: Match, path: CriticalPath, sandbox: Sandbox, task: Task };

/** The practice lab of one CAPM or Vibe Coding module. Mount with key={moduleId}. Never blocks the quiz or the certificate. */
export function CapmLab({ moduleId, email }) {
  const { t } = useI18n();
  const lab = CAPM_LABS[moduleId];
  const { answers, completed } = useCapmLab(email, moduleId);
  const [partIndex, setPartIndex] = useState(0);
  const [round, setRound] = useState(0);
  const startRef = useRef(null);

  const part = lab.parts[partIndex];
  const following = lab.parts[partIndex + 1];
  const Part = PARTS[part.kind];
  const { score, total } = scoreLab(lab, answers);

  const toStart = () => startRef.current.scrollIntoView({ block: 'start' });
  const openPart = (index) => {
    setPartIndex(index);
    toStart();
  };

  const reset = () => {
    resetCapmLab(email, moduleId);
    openPart(0);
    setRound(round + 1);
  };

  return (
    <div data-testid="capm-lab" data-lab={lab.id} data-completed={completed} className="flex flex-col gap-3">
      <div className="flex flex-col gap-1">
        <h2 className="font-display text-[18px] leading-snug font-bold text-balance text-[var(--text-primary)]">{t(`capmLab.${lab.id}`)}</h2>
        <div className="flex items-center justify-between gap-2">
          <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] font-semibold tabular-nums text-[var(--text-secondary)]">
            <span data-testid="capm-score">{t('capmLab.score', { score, total })}</span>
            {completed && (
              <span data-testid="capm-completed" className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[var(--success-tint)] border border-[var(--success-border)] text-[12px] text-[var(--success-text)] whitespace-nowrap">
                <SealCheck size={14} weight="fill" aria-hidden="true" />
                {t('capmLab.completed')}
              </span>
            )}
          </p>
          <button type="button" data-action="capm-reset" disabled={!Object.keys(answers).length} onClick={reset} className="pressable min-h-[44px] px-2 inline-flex items-center gap-1.5 text-[13px] font-semibold text-[var(--accent-text)] disabled:opacity-40 shrink-0">
            <ArrowCounterClockwise size={16} weight="bold" aria-hidden="true" />
            {t('capmLab.reset')}
          </button>
        </div>
      </div>

      {lab.parts.length > 1 && (
        <SegmentedTabs
          ariaLabel={t(`capmLab.${lab.id}`)}
          value={part.id}
          onChange={(id) => openPart(lab.parts.findIndex((entry) => entry.id === id))}
          items={lab.parts.map((entry) => ({ id: entry.id, label: t(`capmLab.${entry.id}`) }))}
        />
      )}
      <p ref={startRef} className="scroll-mt-3 text-[13.5px] leading-relaxed text-pretty text-[var(--text-secondary)]">{t(`capmLab.${part.id}.help`)}</p>

      <Part
        key={`${part.id}-${round}`}
        part={part}
        answers={answers}
        onMove={toStart}
        onAnswer={(itemId, answer) => answerCapmLab(email, moduleId, itemId, answer)}
        next={following && { label: t(`capmLab.${following.id}`), go: () => openPart(partIndex + 1) }}
      />

      {isLabSolved(lab, answers) && (
        <p role="status" className="flex items-center gap-1.5 text-[14px] font-semibold text-[var(--success-text)]">
          <SealCheck size={18} weight="fill" className="shrink-0" aria-hidden="true" />
          {t('capmLab.solved')}
        </p>
      )}
    </div>
  );
}
