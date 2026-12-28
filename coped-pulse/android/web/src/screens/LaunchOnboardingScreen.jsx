import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Backpack,
  Briefcase,
  CheckCircle,
  Function as FunctionIcon,
  GraduationCap,
  PencilSimple,
  SignIn,
  Student,
  UserPlus,
} from '@phosphor-icons/react';
import { LanguageToggle } from '../components/LanguageToggle';
import { TopicBar, TopicPicker } from '../components/TopicPicker';
import { getChosenTopics, getInterestGroup, MIN_INTERESTS } from '../data/interestTopics';
import { useI18n } from '../i18n/I18nContext';
import { pushBackHandler } from '../utils/backStack';

const TRACK_OPTIONS = [
  { id: 'professional', Icon: Briefcase, testId: 'launch-track-professional' },
  { id: 'school', Icon: Backpack, testId: 'launch-track-school' },
];

const LEVEL_OPTIONS = [
  { id: 'kids', Icon: PencilSimple, testId: 'launch-level-kids' },
  { id: 'teen', Icon: Student, testId: 'launch-level-teen' },
  { id: 'addmath', Icon: FunctionIcon, testId: 'launch-level-addmath' },
];

const PRIMARY =
  'pressable w-full h-12 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14.5px] font-semibold flex items-center justify-center gap-2 disabled:opacity-45';
const SECONDARY =
  'pressable h-12 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5';

function ChoiceCards({ options, value, onChange, labelKey, ariaLabel }) {
  const { t } = useI18n();
  return (
    <div role="radiogroup" aria-label={ariaLabel} className="flex flex-col gap-3">
      {options.map(({ id, Icon, testId }) => {
        const active = value === id;
        return (
          <button
            key={id}
            type="button"
            role="radio"
            aria-checked={active}
            data-testid={testId}
            onClick={() => onChange(id)}
            className={`pressable w-full min-h-[80px] p-4 rounded-2xl text-left flex items-center gap-3.5 border-2 ${
              active
                ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Icon size={26} weight={active ? 'fill' : 'duotone'} className="shrink-0 text-[var(--accent-text)]" aria-hidden="true" />
            <span className="min-w-0 flex-1">
              <span className="block font-display text-[15.5px] font-bold text-[var(--text-primary)]">{t(`${labelKey}.${id}`)}</span>
              <span className="block text-[13px] text-[var(--text-secondary)]">{t(`${labelKey}.${id}.sub`)}</span>
            </span>
            <span aria-hidden="true" className="topic-check shrink-0 text-[var(--accent-primary)]">
              <CheckCircle size={24} weight="fill" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/**
 * First-launch intro, one question per step: purpose, school level (school only), topics, then how to enter.
 * Nothing is saved until the learner enters, so closing the app midway starts the intro again.
 */
export function LaunchOnboardingScreen({ onExploreGuest, onOpenSignIn, onOpenRegister }) {
  const { t, lang } = useI18n();
  const [step, setStep] = useState('track');
  const [goingBack, setGoingBack] = useState(false);
  const [track, setTrack] = useState(null);
  const [schoolLevel, setSchoolLevel] = useState(null);
  const [topicsByGroup, setTopicsByGroup] = useState({});
  const [skipped, setSkipped] = useState(false);
  const titleRef = useRef(null);
  const bodyRef = useRef(null);

  // Until "work" is chosen the longer school path is assumed, so the bar never moves backwards.
  const steps = track === 'professional' ? ['track', 'topics', 'ready'] : ['track', 'level', 'topics', 'ready'];
  const position = steps.indexOf(step);
  const group = getInterestGroup({ track, schoolLevel });
  const topicIds = topicsByGroup[group] || [];
  const chosen = skipped ? [] : getChosenTopics(group, topicIds);

  const goTo = (nextStep, back = false) => {
    setGoingBack(back);
    setStep(nextStep);
  };
  const goNext = () => goTo(steps[position + 1]);
  const goBack = () => goTo(steps[position - 1], true);
  const finishTopics = (skip) => {
    setSkipped(skip);
    goNext();
  };

  const backRef = useRef(() => false);
  backRef.current = () => {
    if (position === 0) return false;
    goBack();
    return true;
  };
  useEffect(() => pushBackHandler(() => backRef.current()), []);

  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    bodyRef.current.scrollTo(0, 0);
    titleRef.current.focus({ preventScroll: true });
  }, [step]);

  const choice = () => ({
    track,
    ...(track === 'school' ? { schoolLevel } : {}),
    interests: chosen.map((topic) => topic.id),
    onboarded: true,
  });

  return (
    <div
      data-testid="launch-onboarding-screen"
      data-step={step}
      className="fade-in h-[100dvh] max-w-[430px] mx-auto bg-[var(--bg-canvas)] text-[var(--text-primary)] flex flex-col overflow-hidden"
    >
      <header className="shrink-0 px-5 pb-3 flex flex-col gap-3" style={{ paddingTop: 'max(1rem, env(safe-area-inset-top, 1rem))' }}>
        <div className="h-11 flex items-center justify-between gap-2">
          {position === 0 ? (
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-xl bg-[var(--accent-primary)] text-white flex items-center justify-center">
                <GraduationCap size={20} weight="fill" aria-hidden="true" />
              </span>
              <span className="font-display text-[18px] font-bold tracking-tight text-[var(--text-primary)]">
                <span className="text-[var(--accent-text)]">CoPED</span> PULSE
              </span>
            </div>
          ) : (
            <button
              type="button"
              data-testid="launch-back"
              onClick={goBack}
              aria-label={t('common.back')}
              className="pressable w-11 h-11 rounded-xl bg-[var(--bg-subtle)] text-[var(--text-primary)] flex items-center justify-center"
            >
              <ArrowLeft size={19} weight="bold" aria-hidden="true" />
            </button>
          )}
          {step === 'topics' ? (
            <button
              type="button"
              data-testid="launch-skip-topics"
              onClick={() => finishTopics(true)}
              className="pressable h-11 px-3 -mr-3 rounded-xl font-display text-[13.5px] font-semibold text-[var(--accent-text)]"
            >
              {t('intro.skip')}
            </button>
          ) : (
            <LanguageToggle compact />
          )}
        </div>

        <div className="flex items-center gap-3">
          <div
            role="progressbar"
            aria-label={t('intro.progress')}
            aria-valuemin={1}
            aria-valuemax={steps.length}
            aria-valuenow={position + 1}
            className="flex-1 h-1.5 rounded-full bg-[var(--bg-container)] overflow-hidden"
          >
            <div
              data-testid="launch-progress"
              className="w-full h-full rounded-full bg-[var(--accent-primary)] transition-transform duration-[450ms] ease-[var(--ease-screen)] motion-reduce:transition-none"
              style={{ transform: `translateX(${((position + 1) / steps.length) * 100 - 100}%)` }}
            />
          </div>
          <span className="shrink-0 text-[12.5px] tabular-nums text-[var(--text-secondary)]">
            {t('intro.step', { current: position + 1, total: steps.length })}
          </span>
        </div>
      </header>

      <main ref={bodyRef} className="flex-1 min-h-0 overflow-y-auto overflow-x-hidden scroll-contain no-scrollbar px-5">
        <div key={step} className={`step-in ${goingBack ? 'step-in-back' : ''} pt-6 pb-8 flex flex-col gap-6`}>
          <div className="flex flex-col gap-2">
            <h1 ref={titleRef} tabIndex={-1} className="font-display text-[25px] leading-[1.25] font-bold tracking-[-0.01em] text-balance outline-none">
              {t(`intro.${step}Title`)}
            </h1>
            <p className="text-[14.5px] leading-relaxed text-pretty text-[var(--text-secondary)]">
              {step === 'ready' && chosen.length === 0 ? t('intro.readyBodySkipped') : t(`intro.${step}Body`, { min: MIN_INTERESTS })}
            </p>
          </div>

          {step === 'track' && (
            <ChoiceCards options={TRACK_OPTIONS} value={track} onChange={setTrack} labelKey="intro.track" ariaLabel={t('intro.trackTitle')} />
          )}
          {step === 'level' && (
            <ChoiceCards options={LEVEL_OPTIONS} value={schoolLevel} onChange={setSchoolLevel} labelKey="intro.level" ariaLabel={t('intro.levelTitle')} />
          )}
          {step === 'topics' && (
            <TopicPicker group={group} selected={topicIds} onChange={(ids) => setTopicsByGroup((prev) => ({ ...prev, [group]: ids }))} />
          )}
          {step === 'ready' && chosen.length > 0 && (
            <ul data-testid="launch-chosen" className="flex flex-wrap gap-2">
              {chosen.map((topic) => (
                <li key={topic.id} className="h-9 px-3.5 rounded-full bg-[var(--accent-tint)] border border-[var(--accent-tint-border)] text-[13px] font-semibold text-[var(--accent-text)] inline-flex items-center">
                  {topic[lang]}
                </li>
              ))}
            </ul>
          )}
        </div>
      </main>

      <footer
        className="shrink-0 px-5 pt-3 flex flex-col gap-2.5 border-t border-[var(--border-hairline)] bg-[var(--bg-canvas)]"
        style={{ paddingBottom: 'max(1.25rem, env(safe-area-inset-bottom, 1.25rem))' }}
      >
        {step === 'topics' && <TopicBar count={topicIds.length} label={t('common.continue')} onSubmit={() => finishTopics(false)} />}

        {(step === 'track' || step === 'level') && (
          <button type="button" data-testid="launch-continue" disabled={step === 'track' ? !track : !schoolLevel} onClick={goNext} className={PRIMARY}>
            {t('common.continue')}
          </button>
        )}
        {step === 'track' && (
          <button
            type="button"
            data-testid="launch-have-account"
            onClick={() => onOpenSignIn({})}
            className="pressable h-11 rounded-xl text-[13.5px] text-[var(--text-secondary)]"
          >
            {t('intro.haveAccount')} <span className="font-semibold text-[var(--accent-text)]">{t('intro.signIn')}</span>
          </button>
        )}

        {step === 'ready' && (
          <>
            <button type="button" data-testid="launch-explore-guest" onClick={() => onExploreGuest(choice())} className={PRIMARY}>
              <span>{t('intro.guest')}</span>
              <ArrowRight size={17} weight="bold" aria-hidden="true" />
            </button>
            <div className="grid grid-cols-2 gap-2.5">
              <button type="button" data-testid="launch-sign-in" onClick={() => onOpenSignIn(choice())} className={SECONDARY}>
                <SignIn size={16} weight="bold" aria-hidden="true" />
                <span>{t('intro.signIn')}</span>
              </button>
              <button type="button" data-testid="launch-register" onClick={() => onOpenRegister(choice())} className={SECONDARY}>
                <UserPlus size={16} weight="bold" aria-hidden="true" />
                <span>{t('intro.register')}</span>
              </button>
            </div>
          </>
        )}
      </footer>
    </div>
  );
}
