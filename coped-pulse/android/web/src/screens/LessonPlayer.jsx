import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowCounterClockwise,
  ArrowRight,
  BookOpenText,
  Camera,
  Check,
  CheckCircle,
  Code,
  FileText,
  GraduationCap,
  Info,
  Lightbulb,
  Play,
  Question,
  Sparkle,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { SpotlightTutorial } from '../components/SpotlightTutorial';

const STAGE_TABS = [
  { key: 0, label: 'Concept' },
  { key: 1, label: 'Lab' },
  { key: 2, label: 'Notes' },
  { key: 3, label: 'Quiz' },
];

const STYLE_KEYS = ['visual', 'story', 'shortcut'];

function buildParabolaPath(a, c) {
  const pts = [];
  for (let x = -4; x <= 4; x += 0.25) {
    const y = a * x * x + c;
    const svgX = 140 + x * 28;
    const svgY = 100 - y * 14;
    if (svgY >= -20 && svgY <= 220) {
      pts.push(`${pts.length === 0 ? 'M' : 'L'} ${svgX.toFixed(1)} ${svgY.toFixed(1)}`);
    }
  }
  return pts.join(' ');
}

export function LessonPlayer({
  course,
  node,
  initialStage,
  isAuthenticated = false,
  isEnrolled = true,
  ftueActive,
  ftueStep,
  onFtueNext,
  onFtueSkip,
  onReplayTutorial,
  onStageChange,
  onEnrollFromTopic,
  onOpenCourseIntro,
  onClose,
  onCompleteNode,
  onOpenProfileCerts,
}) {
  const [stage, setStage] = useState(initialStage ?? node?.stage ?? 0);
  const [showCommercialConfirm, setShowCommercialConfirm] = useState(false);
  const [teachingStyle, setTeachingStyle] = useState('visual');

  useEffect(() => {
    setStage(initialStage ?? node?.stage ?? 0);
    setFeedback(null);
    setShowCommercialConfirm(false);
  }, [course?.id, node?.id, initialStage]);

  const isCommercial = course.billingType !== 'free' && Number(course.price || 0) > 0;

  const updateStage = (nextStage) => {
    setStage(nextStage);
    setFeedback(null);
    onStageChange?.(nextStage);
  };

  const handleEnrollClick = () => {
    if (!isAuthenticated) {
      onEnrollFromTopic?.(course, node, stage);
      return;
    }
    if (isCommercial) {
      setShowCommercialConfirm(true);
      return;
    }
    onEnrollFromTopic?.(course, node, stage);
  };

  // Python Runner Sandbox state
  const [pyLimit, setPyLimit] = useState(4);
  const [pyStep, setPyStep] = useState(1);
  const [pyHasRun, setPyHasRun] = useState(false);

  // Linear Balance Scale state (2x + 5 = 13)
  const [balance, setBalance] = useState({ a: 2, b: 5, r: 13, tilt: 0 });

  // Quadratic Parabola state
  const [quad, setQuad] = useState({ a: 1, c: 0 });

  // Data / Business Break-even state
  const [bizPrice, setBizPrice] = useState(20);
  const [bizUnits, setBizUnits] = useState(20);

  // Notes & Worksheet & Quiz state
  const [noteUnderstood, setNoteUnderstood] = useState(false);
  const [worksheetMode, setWorksheetMode] = useState('idle'); // 'idle' | 'sample' | 'uploaded'
  const [uploadedName, setUploadedName] = useState('');
  const [selectedOption, setSelectedOption] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fileInputRef = useRef(null);

  const pyTerms = useMemo(() => {
    const items = [];
    for (let i = 1; i <= pyLimit; i++) {
      items.push(i * pyStep);
    }
    return items;
  }, [pyLimit, pyStep]);
  const pyTotal = pyTerms.reduce((acc, v) => acc + v, 0);
  const isPythonSolved = pyHasRun && pyTotal === 30;

  const isBalanceSolved = balance.a === 1 && balance.b === 0 && balance.r === 4;
  const isQuadSolved = quad.a === -1 && quad.c === 4;

  const bizFixedCost = 400;
  const bizUnitCost = 10;
  const bizMargin = bizPrice - bizUnitCost;
  const bizProfit = bizMargin * bizUnits - bizFixedCost;
  const isDataSolved = bizProfit >= 200;

  const sandboxSolved =
    course.interactiveKind === 'python'
      ? isPythonSolved
      : course.interactiveKind === 'quadratic'
      ? isQuadSolved
      : course.interactiveKind === 'data'
      ? isDataSolved
      : isBalanceSolved;

  const handleBalanceOp = (op) => {
    setFeedback(null);
    setBalance((prev) => {
      if (op === 'sub5' && prev.b === 5) {
        return { a: prev.a, b: 0, r: prev.r - 5, tilt: 0 };
      }
      if (op === 'div2' && prev.b === 0 && prev.a === 2) {
        return { a: 1, b: 0, r: prev.r / 2, tilt: 0 };
      }
      if (op === 'div2' && prev.b !== 0) {
        return { ...prev, tilt: -5 };
      }
      return { ...prev, tilt: 5 };
    });
  };

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadedName(file.name);
    setWorksheetMode('uploaded');
  };

  const handlePrimaryAction = () => {
    if (stage === 0) {
      updateStage(1);
      return;
    }

    if (stage === 1) {
      if (sandboxSolved) {
        updateStage(2);
      } else {
        setFeedback({
          ok: false,
          title: 'Keep experimenting',
          message:
            course.interactiveKind === 'python'
              ? 'Try limit = 5 and step = 2, then tap Run Python to reach Total = 30.'
              : course.interactiveKind === 'quadratic'
              ? 'Slide a to -1 and c to 4 to match f(x) = -x² + 4.'
              : course.interactiveKind === 'data'
              ? 'Increase selling price or units sold until Net Profit reaches RM 200.'
              : 'Remove +5 from both pans first, then divide both sides by 2.',
        });
      }
      return;
    }

    if (stage === 2) {
      updateStage(3);
      return;
    }

    // Stage 3: Quiz validation
    if (!selectedOption) {
      setFeedback({
        ok: false,
        title: 'Choose an answer',
        message: 'Select one option below before checking your answer.',
      });
      return;
    }

    if (selectedOption === course.lesson.quizAnswer) {
      setFeedback({
        ok: true,
        title: `Correct · +${node?.xp || 50} XP earned`,
        message: course.lesson.quizExplanation,
        isFinal: true,
      });
    } else {
      setFeedback({
        ok: false,
        title: 'Not quite yet',
        message: 'Review the worked steps in Notes or switch Teaching Styles, then try again.',
      });
    }
  };

  const activeStyle =
    course.lesson.teachingStyles[teachingStyle] || course.lesson.teachingStyles.visual;

  return (
    <div className="fixed inset-0 z-40 max-w-[460px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden">
      {/* Top Bar */}
      <header
        className="px-4 pb-3 bg-[var(--bg-surface)] border-b border-[var(--border-hairline)] shrink-0 space-y-3"
        style={{ paddingTop: 'max(0.875rem, env(safe-area-inset-top, 0.875rem))' }}
      >
        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lesson"
            className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-primary)] active:scale-[0.95] transition-transform shrink-0"
          >
            <X size={18} weight="bold" />
          </button>

          <div className="min-w-0 text-center">
            <p className="text-[11px] font-medium text-[var(--text-muted)] truncate">
              {course.unitCode}
            </p>
            <h1 className="font-display text-sm font-bold text-[var(--text-primary)] truncate">
              {course.unitTitle}
            </h1>
          </div>

          <button
            type="button"
            onClick={onReplayTutorial}
            aria-label="Show lesson guide"
            className="w-10 h-10 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--accent-primary)] active:scale-[0.95] transition-transform shrink-0"
          >
            <Question size={18} weight="bold" />
          </button>
        </div>

        {/* 4-Step Segmented Progress Bar */}
        <div className="grid grid-cols-4 gap-1.5" role="tablist" aria-label="Lesson stages">
          {STAGE_TABS.map((tab) => {
            const active = stage === tab.key;
            const passed = tab.key < stage;
            return (
              <button
                key={tab.key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateStage(tab.key)}
                className="flex flex-col items-center gap-1 py-1"
              >
                <span
                  className={`w-full h-1.5 rounded-full transition-colors ${
                    active
                      ? 'bg-[var(--accent-primary)]'
                      : passed
                      ? 'bg-[var(--success)]'
                      : 'bg-[var(--border-hairline)]'
                  }`}
                />
                <span
                  className={`text-[11px] font-display ${
                    active
                      ? 'font-bold text-[var(--accent-primary)]'
                      : 'font-medium text-[var(--text-muted)]'
                  }`}
                >
                  {tab.label}
                </span>
              </button>
            );
          })}
        </div>

        {/* Un-enrolled Preview Banner (Visible across every media tab) */}
        {!isEnrolled && (
          <div className="rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] px-3 py-2 flex items-center justify-between gap-2">
            <span className="text-[11px] font-display font-semibold text-[var(--accent-text)] truncate">
              Topic preview · Not enrolled yet
            </span>
            {onOpenCourseIntro && (
              <button
                type="button"
                onClick={() => onOpenCourseIntro(course.id)}
                className="text-[11px] font-display font-bold text-[var(--accent-primary)] underline shrink-0"
              >
                Course info
              </button>
            )}
          </div>
        )}
      </header>

      {/* Main Scrollable Lesson Body */}
      <div className="flex-1 overflow-y-auto scroll-contain no-scrollbar px-4 py-5 space-y-5">
        {/* STAGE 0: CONCEPT + TEACHING STYLE SWITCHER */}
        {stage === 0 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <p className="text-xs font-medium text-[var(--accent-primary)]">
                {course.title}
              </p>
              <h2 className="font-display text-xl font-bold text-[var(--text-primary)] leading-snug">
                {course.lesson.headline}
              </h2>
            </div>

            {/* Signature Detail: Teaching Style Switcher */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-[var(--text-secondary)]">
                  Pick how you want this explained
                </span>
              </div>
              <div
                className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-[var(--bg-subtle)] border border-[var(--border-hairline)]"
                role="tablist"
                aria-label="Teaching style"
              >
                {STYLE_KEYS.map((key) => {
                  const styleObj = course.lesson.teachingStyles[key];
                  const active = teachingStyle === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      role="tab"
                      aria-selected={active}
                      onClick={() => setTeachingStyle(key)}
                      className={`min-h-[38px] px-2 rounded-lg text-xs font-display font-semibold transition-all ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--accent-primary)] border border-[var(--border-hairline)]'
                          : 'text-[var(--text-secondary)]'
                      }`}
                    >
                      {styleObj.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Teaching Style Card */}
            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
              <div className="flex items-start gap-3">
                <span className="w-9 h-9 rounded-xl bg-[var(--accent-tint)] text-[var(--accent-primary)] flex items-center justify-center shrink-0">
                  <Lightbulb size={20} weight="duotone" />
                </span>
                <p className="text-sm font-medium text-[var(--text-primary)] leading-relaxed">
                  {activeStyle.summary}
                </p>
              </div>

              <ol className="space-y-3 pt-2 border-t border-[var(--border-hairline)]">
                {activeStyle.points.map((pt, idx) => (
                  <li key={idx} className="flex items-start gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    <span className="w-6 h-6 rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                      {idx + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ol>
            </section>
          </div>
        )}

        {/* STAGE 1: SUBJECT-TRUE INTERACTIVE SANDBOX */}
        {stage === 1 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                Interactive lab
              </h2>
              <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
                {course.lesson.sandboxPrompt}
              </p>
            </div>

            {/* SANDBOX A: PYTHON LIVE RUNNER */}
            {course.interactiveKind === 'python' && (
              <div className="space-y-4">
                <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] overflow-hidden">
                  <div className="px-4 py-2.5 bg-[var(--bg-subtle)] border-b border-[var(--border-hairline)] flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-[var(--text-primary)]">
                      <Code size={15} className="text-[var(--accent-primary)]" />
                      score_loop.py
                    </span>
                    <span className="text-[11px] font-medium text-[var(--text-muted)]">
                      Target output: 30
                    </span>
                  </div>

                  <pre className="p-4 font-mono text-xs sm:text-sm leading-relaxed text-[var(--text-primary)] overflow-x-auto bg-[var(--bg-surface)]">
{`limit = ${pyLimit}
step = ${pyStep}
total = 0

for n in range(1, limit + 1):
    total += n * step

print("Total =", total)`}
                  </pre>

                  <div className="p-4 bg-[var(--bg-canvas)] border-t border-[var(--border-hairline)] space-y-3">
                    <div className="grid grid-cols-2 gap-3">
                      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-[var(--text-secondary)]">limit</span>
                          <span className="font-mono font-bold text-[var(--accent-primary)] tabular-nums">{pyLimit}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPyLimit((v) => Math.max(1, v - 1));
                              setPyHasRun(false);
                              setFeedback(null);
                            }}
                            className="flex-1 min-h-[38px] rounded-lg bg-[var(--bg-subtle)] font-bold text-base"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPyLimit((v) => Math.min(8, v + 1));
                              setPyHasRun(false);
                              setFeedback(null);
                            }}
                            className="flex-1 min-h-[38px] rounded-lg bg-[var(--bg-subtle)] font-bold text-base"
                          >
                            +
                          </button>
                        </div>
                      </div>

                      <div className="rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-3 space-y-2">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-mono font-semibold text-[var(--text-secondary)]">step</span>
                          <span className="font-mono font-bold text-[var(--accent-primary)] tabular-nums">{pyStep}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setPyStep((v) => Math.max(1, v - 1));
                              setPyHasRun(false);
                              setFeedback(null);
                            }}
                            className="flex-1 min-h-[38px] rounded-lg bg-[var(--bg-subtle)] font-bold text-base"
                          >
                            −
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPyStep((v) => Math.min(5, v + 1));
                              setPyHasRun(false);
                              setFeedback(null);
                            }}
                            className="flex-1 min-h-[38px] rounded-lg bg-[var(--bg-subtle)] font-bold text-base"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setPyHasRun(true);
                        setFeedback(null);
                      }}
                      className="w-full min-h-[44px] rounded-xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[var(--accent-text)] font-display text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                    >
                      <Play size={15} weight="fill" />
                      <span>Run Python</span>
                    </button>

                    {pyHasRun && (
                      <div
                        className={`rounded-xl p-3 border font-mono text-xs space-y-1 ${
                          isPythonSolved
                            ? 'bg-[var(--success-tint)] border-[var(--success-border)] text-[var(--success-text)]'
                            : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                        }`}
                      >
                        <p className="opacity-75">Trace: {pyTerms.join(' + ')}</p>
                        <p className="font-bold">Total = {pyTotal}</p>
                        {isPythonSolved && (
                          <p className="font-sans font-semibold pt-1">
                            Target reached! Tap Continue below to review the cheat sheet.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* SANDBOX B: 2D LINEAR BALANCE SCALE */}
            {course.interactiveKind === 'balance' && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
                <div className="text-center">
                  <span className="inline-block px-3.5 py-1.5 rounded-xl bg-[var(--accent-tint)] font-mono text-lg font-bold text-[var(--accent-text)] tabular-nums">
                    {balance.a === 1 ? 'x' : `${balance.a}x`}
                    {balance.b > 0 ? ` + ${balance.b}` : ''} = {balance.r}
                  </span>
                </div>

                {/* Visual Two-Pan Scale */}
                <div className="py-5 px-2 flex flex-col items-center">
                  <div
                    className="w-full max-w-[290px] transition-transform duration-300 ease-out"
                    style={{ transform: `rotate(${balance.tilt}deg)` }}
                  >
                    <div className="grid grid-cols-2 gap-4 items-end px-2 pb-1">
                      <div className="min-h-[56px] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2 flex flex-wrap items-center justify-center gap-1.5">
                        {Array.from({ length: balance.a }).map((_, idx) => (
                          <span
                            key={`x-${idx}`}
                            className="w-8 h-8 rounded-lg bg-[var(--accent-primary)] text-white font-mono text-xs font-bold flex items-center justify-center"
                          >
                            x
                          </span>
                        ))}
                        {balance.b > 0 && (
                          <span className="px-2.5 h-8 rounded-lg bg-[var(--warm-tint)] border border-[var(--warm-border)] text-[var(--warm-text)] font-mono text-xs font-bold flex items-center justify-center">
                            +{balance.b}
                          </span>
                        )}
                      </div>

                      <div className="min-h-[56px] rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2 flex items-center justify-center">
                        <span className="px-3.5 h-9 rounded-lg bg-[var(--success-tint)] border border-[var(--success-border)] text-[var(--success-text)] font-mono text-sm font-bold flex items-center justify-center tabular-nums">
                          {balance.r}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 rounded-full bg-[var(--accent-primary)]" />
                  </div>
                  <div className="w-0 h-0 border-l-[12px] border-l-transparent border-r-[12px] border-r-transparent border-b-[16px] border-b-[var(--border-strong)] mt-0.5" />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => handleBalanceOp('sub5')}
                    disabled={balance.b === 0}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-primary)] disabled:opacity-40 active:scale-[0.98] transition-transform"
                  >
                    Subtract 5 (both sides)
                  </button>
                  <button
                    type="button"
                    onClick={() => handleBalanceOp('div2')}
                    disabled={balance.a === 1}
                    className="min-h-[44px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-primary)] disabled:opacity-40 active:scale-[0.98] transition-transform"
                  >
                    Divide by 2 (both sides)
                  </button>
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  {isBalanceSolved ? (
                    <span className="inline-flex items-center gap-1.5 font-semibold text-[var(--success-text)]">
                      <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                      Solved cleanly: x = 4
                    </span>
                  ) : (
                    <span className="text-[var(--text-muted)]">
                      {balance.tilt !== 0
                        ? 'Tip: Remove +5 before dividing by 2.'
                        : 'Apply the same operation to both sides.'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setBalance({ a: 2, b: 5, r: 13, tilt: 0 });
                      setFeedback(null);
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--accent-primary)]"
                  >
                    <ArrowCounterClockwise size={14} />
                    Reset
                  </button>
                </div>
              </div>
            )}

            {/* SANDBOX C: QUADRATIC PARABOLA GRAPH */}
            {course.interactiveKind === 'quadratic' && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm font-bold text-[var(--accent-text)] bg-[var(--accent-tint)] px-3 py-1 rounded-lg tabular-nums">
                    f(x) = {quad.a === 1 ? '' : quad.a === -1 ? '-' : quad.a}x²
                    {quad.c >= 0 ? ` + ${quad.c}` : ` - ${Math.abs(quad.c)}`}
                  </span>
                  <span className="text-xs font-medium text-[var(--text-muted)]">
                    {quad.a > 0 ? 'Minimum (∪)' : quad.a < 0 ? 'Maximum (∩)' : 'Flat line'}
                  </span>
                </div>

                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-2">
                  <svg viewBox="0 0 280 200" className="w-full h-44" role="img" aria-label="Interactive quadratic parabola graph">
                    <line x1="0" y1="100" x2="280" y2="100" stroke="#CBD5E1" strokeWidth="1.5" />
                    <line x1="140" y1="0" x2="140" y2="200" stroke="#CBD5E1" strokeWidth="1.5" />
                    <path
                      d={buildParabolaPath(quad.a, quad.c)}
                      fill="none"
                      stroke="#1D4ED8"
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <circle
                      cx="140"
                      cy={Math.max(12, Math.min(188, 100 - quad.c * 14))}
                      r="5.5"
                      fill="#059669"
                    />
                  </svg>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>Curvature (a)</span>
                      <span className="font-mono text-[var(--accent-primary)]">{quad.a}</span>
                    </div>
                    <input
                      type="range"
                      min="-2"
                      max="2"
                      step="0.5"
                      value={quad.a}
                      onChange={(e) => {
                        setQuad((q) => ({ ...q, a: Number(e.target.value) }));
                        setFeedback(null);
                      }}
                      className="w-full accent-[#1D4ED8]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>y-intercept (c)</span>
                      <span className="font-mono text-[var(--success)]">{quad.c}</span>
                    </div>
                    <input
                      type="range"
                      min="-4"
                      max="5"
                      step="1"
                      value={quad.c}
                      onChange={(e) => {
                        setQuad((q) => ({ ...q, c: Number(e.target.value) }));
                        setFeedback(null);
                      }}
                      className="w-full accent-[#059669]"
                    />
                  </label>
                </div>

                {isQuadSolved && (
                  <p className="text-xs font-semibold text-[var(--success-text)] flex items-center gap-1.5">
                    <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                    Matched f(x) = -x² + 4! Arch peak sits at (0, 4).
                  </p>
                )}
              </div>
            )}

            {/* SANDBOX D: DATA & BREAK-EVEN SIMULATOR */}
            {course.interactiveKind === 'data' && (
              <div className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-4">
                <div className="grid grid-cols-2 gap-2.5 tabular-nums">
                  <div className="rounded-xl bg-[var(--bg-canvas)] p-3 border border-[var(--border-hairline)]">
                    <p className="text-[11px] text-[var(--text-muted)]">Margin / unit</p>
                    <p className="font-mono text-base font-bold text-[var(--text-primary)]">
                      RM {bizMargin}
                    </p>
                  </div>
                  <div
                    className={`rounded-xl p-3 border ${
                      isDataSolved
                        ? 'bg-[var(--success-tint)] border-[var(--success-border)]'
                        : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)]'
                    }`}
                  >
                    <p className="text-[11px] text-[var(--text-muted)]">Net profit</p>
                    <p
                      className={`font-mono text-base font-bold ${
                        bizProfit >= 200
                          ? 'text-[var(--success-text)]'
                          : bizProfit < 0
                          ? 'text-[var(--danger)]'
                          : 'text-[var(--text-primary)]'
                      }`}
                    >
                      RM {bizProfit}
                    </p>
                  </div>
                </div>

                <div className="space-y-3">
                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>Selling price (cost RM 10)</span>
                      <span className="font-mono text-[var(--accent-primary)]">RM {bizPrice}</span>
                    </div>
                    <input
                      type="range"
                      min="12"
                      max="35"
                      step="1"
                      value={bizPrice}
                      onChange={(e) => {
                        setBizPrice(Number(e.target.value));
                        setFeedback(null);
                      }}
                      className="w-full accent-[#1D4ED8]"
                    />
                  </label>

                  <label className="block space-y-1">
                    <div className="flex justify-between text-xs font-semibold tabular-nums">
                      <span>Units sold (fixed cost RM 400)</span>
                      <span className="font-mono text-[var(--accent-primary)]">{bizUnits} units</span>
                    </div>
                    <input
                      type="range"
                      min="10"
                      max="60"
                      step="5"
                      value={bizUnits}
                      onChange={(e) => {
                        setBizUnits(Number(e.target.value));
                        setFeedback(null);
                      }}
                      className="w-full accent-[#1D4ED8]"
                    />
                  </label>
                </div>

                {isDataSolved && (
                  <p className="text-xs font-semibold text-[var(--success-text)] flex items-center gap-1.5">
                    <CheckCircle size={16} weight="fill" className="text-[var(--success)]" />
                    Profitable model reached (RM {bizProfit} net profit).
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* STAGE 2: WORKED CHEAT SHEET */}
        {stage === 2 && (
          <div className="space-y-4">
            <div className="space-y-1">
              <h2 className="font-display text-lg font-bold text-[var(--text-primary)]">
                {course.lesson.noteTitle}
              </h2>
              <p className="text-sm text-[var(--text-secondary)]">
                Keep this summary handy before taking the quick check.
              </p>
            </div>

            <div className="rounded-2xl bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] p-4">
              <pre className="font-mono text-xs sm:text-sm font-semibold text-[var(--accent-text)] whitespace-pre-wrap leading-relaxed">
                {course.lesson.noteFormula}
              </pre>
            </div>

            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3">
              {course.lesson.noteSteps.map((stepText, idx) => (
                <div key={idx} className="flex items-start gap-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                  <span className="w-6 h-6 rounded-full bg-[var(--bg-subtle)] text-[var(--text-primary)] font-display text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 tabular-nums">
                    {idx + 1}
                  </span>
                  <span>{stepText}</span>
                </div>
              ))}
            </section>

            <button
              type="button"
              onClick={() => setNoteUnderstood((v) => !v)}
              className={`w-full min-h-[46px] px-4 rounded-xl border text-sm font-display font-semibold flex items-center justify-center gap-2 transition-colors ${
                noteUnderstood
                  ? 'bg-[var(--success-tint)] border-[var(--success-border)] text-[var(--success-text)]'
                  : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] text-[var(--text-primary)]'
              }`}
            >
              <Check size={16} weight="bold" />
              <span>{noteUnderstood ? 'Marked as clear' : 'Mark notes as clear'}</span>
            </button>
          </div>
        )}

        {/* STAGE 3: HONEST WORKSHEET CHECK + MASTERY QUIZ */}
        {stage === 3 && (
          <div className="space-y-5">
            {/* Optional Transparent Written Working Check */}
            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <FileText size={18} className="text-[var(--accent-primary)]" />
                  <h2 className="font-display text-sm font-bold text-[var(--text-primary)]">
                    Practice working check (optional)
                  </h2>
                </div>
                {worksheetMode !== 'idle' && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                      worksheetMode === 'sample'
                        ? 'bg-[var(--success-tint)] text-[var(--success-text)]'
                        : 'bg-[var(--warm-tint)] text-[var(--warm-text)]'
                    }`}
                  >
                    {worksheetMode === 'sample' ? 'Verified steps' : 'Needs self-review'}
                  </span>
                )}
              </div>

              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Snap a photo of your notebook working or inspect the model worked sheet to compare each step.
              </p>

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*,.pdf"
                capture="environment"
                onChange={handleFileChange}
                className="hidden"
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="min-h-[42px] px-3 rounded-xl bg-[var(--bg-subtle)] text-xs font-display font-semibold text-[var(--text-primary)] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <Camera size={15} weight="bold" />
                  <span>Scan working</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorksheetMode('sample')}
                  className="min-h-[42px] px-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-xs font-display font-semibold text-[var(--accent-primary)] inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform"
                >
                  <BookOpenText size={15} weight="bold" />
                  <span>Model steps</span>
                </button>
              </div>

              {worksheetMode === 'sample' && (
                <div className="rounded-xl bg-[var(--bg-canvas)] border border-[var(--border-hairline)] p-3 space-y-1 font-mono text-xs text-[var(--text-primary)]">
                  {course.lesson.worksheetSample.map((line, i) => (
                    <p key={i} className={i === 0 ? 'font-bold text-[var(--accent-text)]' : ''}>
                      {line}
                    </p>
                  ))}
                </div>
              )}

              {worksheetMode === 'uploaded' && (
                <div className="rounded-xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3 text-xs text-[var(--warm-text)] space-y-1">
                  <p className="font-semibold flex items-center gap-1.5">
                    <Info size={15} weight="fill" />
                    Attached: {uploadedName}
                  </p>
                  <p>
                    Offline mode cannot OCR handwriting automatically — tap &ldquo;Model steps&rdquo; above to verify each line yourself.
                  </p>
                </div>
              )}
            </section>

            {/* Mastery Quiz */}
            <section className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3.5">
              <div className="space-y-1">
                <span className="text-xs font-display font-semibold text-[var(--accent-primary)]">
                  Chapter mastery check
                </span>
                <h2 className="font-display text-base font-bold text-[var(--text-primary)] leading-snug">
                  {course.lesson.quizQuestion}
                </h2>
              </div>

              <div className="space-y-2">
                {course.lesson.quizOptions.map((option) => {
                  const selected = selectedOption === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => {
                        setSelectedOption(option);
                        setFeedback(null);
                      }}
                      className={`w-full min-h-[48px] px-4 py-3 rounded-xl border text-left text-sm font-display font-semibold flex items-center justify-between gap-2 transition-all active:scale-[0.99] ${
                        selected
                          ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)] text-[var(--accent-text)]'
                          : 'bg-[var(--bg-canvas)] border-[var(--border-hairline)] text-[var(--text-primary)]'
                      }`}
                    >
                      <span>{option}</span>
                      <span
                        className={`w-5 h-5 rounded-full border flex items-center justify-center shrink-0 ${
                          selected
                            ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white'
                            : 'border-[var(--border-strong)]'
                        }`}
                      >
                        {selected && <Check size={12} weight="bold" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>
        )}

        {/* Inline Feedback Banner */}
        {feedback && (
          <div
            role="status"
            className={`rounded-2xl p-4 border space-y-2 ${
              feedback.ok
                ? 'bg-[var(--success-tint)] border-[var(--success-border)] text-[var(--success-text)]'
                : 'bg-[var(--warm-tint)] border-[var(--warm-border)] text-[var(--warm-text)]'
            }`}
          >
            <div className="flex items-center gap-2 font-display text-sm font-bold">
              {feedback.ok ? (
                <CheckCircle size={18} weight="fill" />
              ) : (
                <WarningCircle size={18} weight="fill" />
              )}
              <span>{feedback.title}</span>
            </div>
            <p className="text-xs leading-relaxed">{feedback.message}</p>

            {feedback.isFinal && (
              <div className="pt-2 flex gap-2">
                {!isEnrolled ? (
                  <button
                    type="button"
                    onClick={handleEnrollClick}
                    className="w-full min-h-[46px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
                  >
                    <GraduationCap size={16} weight="bold" />
                    <span>
                      {isCommercial
                        ? `Enroll in Course (RM ${course.price}) to save progress`
                        : 'Enroll in Course to save progress'}
                    </span>
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteNode(course.id, node?.id || 'n4', node?.xp || 50, true);
                        onClose();
                      }}
                      className="flex-1 min-h-[44px] rounded-xl bg-[var(--success)] text-white font-display text-xs font-semibold"
                    >
                      Save progress
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onCompleteNode(course.id, node?.id || 'n5', node?.xp || 100, true);
                        onClose();
                        onOpenProfileCerts();
                      }}
                      className="flex-1 min-h-[44px] rounded-xl bg-[var(--accent-primary)] text-white font-display text-xs font-semibold inline-flex items-center justify-center gap-1"
                    >
                      <Sparkle size={14} weight="fill" />
                      <span>View certificate</span>
                    </button>
                  </>
                )}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Sticky Primary CTA (Always shows Enroll CTA across every media stage if not enrolled) */}
      {!feedback?.isFinal && (
        <footer
          className="px-4 pt-3 bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] shrink-0 space-y-2"
          style={{ paddingBottom: 'max(0.875rem, env(safe-area-inset-bottom, 0.875rem))' }}
        >
          {!isEnrolled ? (
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleEnrollClick}
                className="flex-1 min-h-[48px] px-3.5 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold inline-flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
              >
                <GraduationCap size={17} weight="bold" />
                <span>
                  {isCommercial ? `Enroll · RM ${course.price}` : 'Enroll in Course'}
                </span>
              </button>
              <button
                type="button"
                onClick={handlePrimaryAction}
                className="min-h-[48px] px-3.5 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-primary)] font-display text-xs font-semibold inline-flex items-center justify-center gap-1.5 active:scale-[0.98] transition-transform shrink-0"
              >
                <span>
                  {stage === 0
                    ? 'Lab'
                    : stage === 1
                    ? 'Notes'
                    : stage === 2
                    ? 'Quiz'
                    : 'Check'}
                </span>
                <ArrowRight size={14} weight="bold" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="w-full min-h-[48px] rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-sm font-semibold flex items-center justify-center gap-2 active:scale-[0.98] transition-transform"
            >
              <span>
                {stage === 0
                  ? 'Try interactive lab'
                  : stage === 1
                  ? sandboxSolved
                    ? 'Continue to notes'
                    : 'Check lab progress'
                  : stage === 2
                  ? 'Continue to quiz'
                  : 'Check answer'}
              </span>
              <ArrowRight size={16} weight="bold" />
            </button>
          )}
        </footer>
      )}

      {/* Commercial Course Enroll Confirmation Modal */}
      {showCommercialConfirm && (
        <div
          className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/50 flex items-end justify-center"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm commercial course enrollment"
          onClick={() => setShowCommercialConfirm(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full rounded-t-3xl bg-[var(--bg-surface)] border-t border-[var(--border-hairline)] p-5 space-y-4"
            style={{ paddingBottom: 'calc(1.25rem + env(safe-area-inset-bottom, 0px))' }}
          >
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[var(--text-primary)]">
                Confirm course enrollment
              </h2>
              <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                Enroll in <strong className="text-[var(--text-primary)]">{course.title}</strong> (RM {course.price} one-time fee) to save your progress and unlock certification.
              </p>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => setShowCommercialConfirm(false)}
                className="min-h-[46px] rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] font-display text-sm font-semibold text-[var(--text-primary)]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowCommercialConfirm(false);
                  onEnrollFromTopic?.(course, node, stage);
                }}
                className="min-h-[46px] rounded-xl bg-[var(--accent-primary)] font-display text-sm font-semibold text-white active:scale-[0.98] transition-transform"
              >
                Enroll · RM {course.price}
              </button>
            </div>
          </div>
        </div>
      )}

      <SpotlightTutorial
        active={ftueActive}
        step={ftueStep}
        onNext={onFtueNext}
        onSkip={onFtueSkip}
      />
    </div>
  );
}
