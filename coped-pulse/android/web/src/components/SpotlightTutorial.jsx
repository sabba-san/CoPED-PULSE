import React from 'react';
import { ArrowRight, Sparkle, X } from '@phosphor-icons/react';

const STEPS = [
  {
    step: '1 of 3',
    title: 'Switch teaching styles anytime',
    body: 'If an explanation feels dense, switch between Step-by-step, Real-life story, and Exam shortcut right inside the chapter.',
  },
  {
    step: '2 of 3',
    title: 'Experiment in the interactive lab',
    body: 'Run real Python code, balance algebra scales, or drag parabola sliders before taking any graded quiz.',
  },
  {
    step: '3 of 3',
    title: 'Verify working and earn your cert',
    body: 'Check your practice steps, finish the short quiz, and unlock a verifiable UUM CoPED certificate in your Profile.',
  },
];

export function SpotlightTutorial({ active, step, onNext, onSkip }) {
  if (!active) return null;

  const current = STEPS[step] || STEPS[0];
  const isLast = step >= STEPS.length - 1;

  return (
    <div
      className="fixed inset-0 z-50 max-w-[460px] mx-auto bg-slate-900/45 flex items-end p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Quick Lesson Guide"
    >
      <div
        className="w-full rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-5 space-y-4"
        style={{ marginBottom: 'env(safe-area-inset-bottom, 0px)' }}
      >
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[var(--accent-tint)] text-xs font-display font-semibold text-[var(--accent-text)]">
            <Sparkle size={14} weight="fill" />
            <span>Quick guide · {current.step}</span>
          </span>
          <button
            type="button"
            onClick={onSkip}
            aria-label="Skip guide"
            className="w-8 h-8 rounded-full bg-[var(--bg-subtle)] flex items-center justify-center text-[var(--text-secondary)]"
          >
            <X size={16} weight="bold" />
          </button>
        </div>

        <div className="space-y-1.5">
          <h2 className="font-display text-lg font-bold text-[var(--text-primary)] leading-snug">
            {current.title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {current.body}
          </p>
        </div>

        <div className="flex items-center justify-between pt-1 gap-3">
          <div className="flex items-center gap-1.5">
            {STEPS.map((_, idx) => (
              <span
                key={idx}
                className={`h-1.5 rounded-full transition-all ${
                  idx === step
                    ? 'w-6 bg-[var(--accent-primary)]'
                    : 'w-1.5 bg-[var(--border-strong)]'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center gap-2">
            {!isLast && (
              <button
                type="button"
                onClick={onSkip}
                className="min-h-[42px] px-3 text-xs font-display font-semibold text-[var(--text-secondary)]"
              >
                Skip
              </button>
            )}
            <button
              type="button"
              onClick={onNext}
              className="min-h-[42px] px-4 rounded-xl bg-[var(--accent-primary)] text-white text-xs font-display font-semibold inline-flex items-center gap-1.5 active:scale-[0.97] transition-transform"
            >
              <span>{isLast ? 'Start learning' : 'Next'}</span>
              <ArrowRight size={14} weight="bold" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
