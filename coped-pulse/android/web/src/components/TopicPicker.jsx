import React, { useState } from 'react';
import {
  ArrowUpRight,
  CalendarCheck,
  ChartBar,
  ChartLine,
  ChartPieSlice,
  Check,
  Circle,
  Clock,
  Coins,
  DiceFive,
  Divide,
  Exam,
  Flag,
  Function as FunctionIcon,
  Graph,
  GridNine,
  Hash,
  Infinity as InfinityIcon,
  Intersect,
  Kanban,
  ListChecks,
  MathOperations,
  Money,
  Percent,
  PlusMinus,
  Polygon,
  Radical,
  Ruler,
  Shapes,
  Speedometer,
  TrendUp,
  UsersThree,
  Warning,
  WaveSine,
} from '@phosphor-icons/react';
import { BottomSheet } from './BottomSheet';
import { getChosenTopics, getInterestGroup, INTEREST_TOPICS, MIN_INTERESTS, replaceGroupInterests } from '../data/interestTopics';
import { useI18n } from '../i18n/I18nContext';

const ICONS = {
  ArrowUpRight, CalendarCheck, ChartBar, ChartLine, ChartPieSlice, Circle, Clock, Coins, DiceFive, Divide, Exam, Flag,
  Function: FunctionIcon, Graph, GridNine, Hash, Infinity: InfinityIcon, Intersect, Kanban, ListChecks, MathOperations,
  Money, Percent, PlusMinus, Polygon, Radical, Ruler, Shapes, Speedometer, TrendUp, UsersThree, Warning, WaveSine,
};

export function TopicPicker({ group, selected, onChange }) {
  const { t, lang } = useI18n();
  const toggle = (id) => onChange(selected.includes(id) ? selected.filter((entry) => entry !== id) : [...selected, id]);

  return (
    <div role="group" aria-label={t('intro.topicsTitle')} className="grid grid-cols-2 gap-2.5">
      {INTEREST_TOPICS[group].map((topic) => {
        const Icon = ICONS[topic.icon];
        const active = selected.includes(topic.id);
        return (
          <button
            key={topic.id}
            type="button"
            role="checkbox"
            aria-checked={active}
            data-topic={topic.id}
            onClick={() => toggle(topic.id)}
            className={`pressable relative min-h-[92px] p-3 rounded-2xl text-left flex flex-col justify-between gap-2.5 border-2 ${
              active
                ? 'bg-[var(--accent-tint)] border-[var(--accent-primary)]'
                : 'bg-[var(--bg-surface)] border-[var(--border-hairline)] hover:border-[var(--border-strong)]'
            }`}
          >
            <Icon size={24} weight={active ? 'fill' : 'duotone'} className="text-[var(--accent-text)]" aria-hidden="true" />
            <span className="font-display text-[14px] leading-snug font-semibold text-[var(--text-primary)] [overflow-wrap:anywhere]">
              {topic[lang]}
            </span>
            <span
              aria-hidden="true"
              className="topic-check absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[var(--accent-primary)] text-white flex items-center justify-center"
            >
              <Check size={14} weight="bold" />
            </span>
          </button>
        );
      })}
    </div>
  );
}

/** The counter beside the button that stays disabled until enough topics are chosen. */
export function TopicBar({ count, label, onSubmit }) {
  const { t } = useI18n();
  const enough = count >= MIN_INTERESTS;
  return (
    <div className="flex items-center justify-between gap-3">
      <p role="status" data-testid="topic-count" className="text-[13.5px] font-semibold tabular-nums text-[var(--text-secondary)]">
        {enough ? t('intro.countEnough', { count }) : t('intro.count', { count, min: MIN_INTERESTS })}
      </p>
      <button
        type="button"
        data-testid="topic-submit"
        disabled={!enough}
        onClick={onSubmit}
        className="pressable h-12 min-w-[148px] px-6 rounded-xl bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white font-display text-[14.5px] font-semibold disabled:opacity-45"
      >
        {label}
      </button>
    </div>
  );
}

/** "My topics" for the learner's current group. Nothing is saved until Save. */
export function TopicSheet({ open, onClose, prefs, onSave }) {
  const { t } = useI18n();
  return (
    <BottomSheet open={open} onClose={onClose} title={t('intro.myTopics')}>
      <TopicSheetBody prefs={prefs} onClose={onClose} onSave={onSave} />
    </BottomSheet>
  );
}

function TopicSheetBody({ prefs, onClose, onSave }) {
  const { t } = useI18n();
  const group = getInterestGroup(prefs);
  const [selected, setSelected] = useState(() => getChosenTopics(group, prefs?.interests).map((topic) => topic.id));
  return (
    <div className="flex flex-col gap-3">
      <p className="text-[13px] text-[var(--text-secondary)]">{t('intro.topicsBody', { min: MIN_INTERESTS })}</p>
      <div className="max-h-[52dvh] overflow-y-auto scroll-contain no-scrollbar -mx-1 px-1 py-1">
        <TopicPicker group={group} selected={selected} onChange={setSelected} />
      </div>
      <TopicBar
        count={selected.length}
        label={t('common.save')}
        onSubmit={() => {
          onSave({ interests: replaceGroupInterests(prefs?.interests, group, selected) });
          onClose();
        }}
      />
    </div>
  );
}
