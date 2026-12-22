import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  Crown,
  Eyeglasses,
  LockSimple,
  ShieldCheck,
  SpeakerHigh,
  SpeakerSlash,
} from '@phosphor-icons/react';
import { PulseOwieAvatar } from './PulseOwieAvatar';

const KSSR_COURSE_IDS = new Set(['web-19', 'web-20', 'web-21']);
const KSSM_COURSE_IDS = new Set(['web-22', 'web-23', 'web-24']);

export function getSchoolTier(course) {
  if (!course) return null;
  if (
    KSSR_COURSE_IDS.has(course.id) ||
    /kssr/i.test(`${course.badgeCode || ''} ${course.title || ''}`)
  ) {
    return 'kssr';
  }
  if (
    KSSM_COURSE_IDS.has(course.id) ||
    course.audience === 'school' ||
    /kssm/i.test(`${course.badgeCode || ''} ${course.title || ''}`)
  ) {
    return 'kssm';
  }
  return null;
}

export function isSchoolFunCourse(course) {
  return Boolean(getSchoolTier(course));
}

export const isKidsPrimaryCourse = isSchoolFunCourse;

const FUN_FACTS_BY_COURSE = {
  'web-19': {
    ms: [
      '10 sa sama dengan 1 puluh. Contohnya, 42 ada 4 puluh dan 2 sa.',
      'Nombor genap sentiasa berakhir dengan 0, 2, 4, 6, atau 8.',
      'Dalam tambah, tukar susunan tetap beri jawapan sama: 3 + 5 = 5 + 3.',
    ],
    en: [
      '10 ones equal 1 ten. For example, 42 has 4 tens and 2 ones.',
      'Even numbers always end with 0, 2, 4, 6, or 8.',
      'In addition, swapping order gives the same total: 3 + 5 = 5 + 3.',
    ],
  },
  'web-20': {
    ms: [
      'Setengah (1/2) ialah dua bahagian yang sama besar.',
      '100 sen sama dengan RM 1.00. Dua syiling 50 sen = RM 1.',
      '1 jam ada 60 minit, jadi setengah jam ialah 30 minit.',
    ],
    en: [
      'One half (1/2) is two equal parts of one whole.',
      '100 sen equals RM 1.00. Two 50-sen coins make RM 1.',
      '1 hour has 60 minutes, so half an hour is 30 minutes.',
    ],
  },
  'web-21': {
    ms: [
      '1 meter = 100 sentimeter, dan 1 kilogram = 1,000 gram.',
      'Prisma mempunyai 2 tapak rata yang sama bentuk pada kedua-dua hujung.',
      'Carta palang memudahkan kita banding nilai tertinggi dan terendah.',
    ],
    en: [
      '1 meter = 100 centimeters, and 1 kilogram = 1,000 grams.',
      'A prism has 2 identical flat bases at both ends.',
      'Bar charts let you spot the highest and lowest values quickly.',
    ],
  },
  'web-22': {
    ms: [
      'Operasi di sebelah kiri persamaan mesti dilakukan di sebelah kanan juga.',
      'Nombor nisbah boleh ditulis sebagai pecahan a/b dengan b ≠ 0.',
      'Teorem Pythagoras: a² + b² = c² untuk segi tiga bersudut tegak.',
    ],
    en: [
      'Whatever you do to the left side of an equation, do to the right too.',
      'A rational number can be written as a fraction a/b where b ≠ 0.',
      'Pythagoras Theorem: a² + b² = c² applies to right-angled triangles.',
    ],
  },
  'web-23': {
    ms: [
      'Graf f(x) = ax² + bx + c terbuka ke atas (∪) jika a > 0, dan ke bawah (∩) jika a < 0.',
      'Nombor asas 2 (binari) hanya guna digit 0 dan 1.',
      'Pernyataan matematik yang sah mestilah BENAR atau PALSU sahaja.',
    ],
    en: [
      'f(x) = ax² + bx + c opens upward (∪) when a > 0, downward (∩) when a < 0.',
      'Base-2 (binary) uses only digits 0 and 1.',
      'A valid math statement must be strictly TRUE or FALSE.',
    ],
  },
  'web-24': {
    ms: [
      'Hukum Indeks: aᵐ × aⁿ = aᵐ⁺ⁿ dan a⁰ = 1 (untuk a ≠ 0).',
      'Pembezaan (d/dx) mencari kecerunan lengkung pada satu titik.',
      'Vektor mempunyai magnitud dan arah.',
    ],
    en: [
      'Index Laws: aᵐ × aⁿ = aᵐ⁺ⁿ and a⁰ = 1 (for a ≠ 0).',
      'Differentiation (d/dx) finds the gradient of a curve at a point.',
      'A vector carries both magnitude and direction.',
    ],
  },
};

export function getCourseFunFacts(course, lang = 'en') {
  const pack = FUN_FACTS_BY_COURSE[course?.id] || FUN_FACTS_BY_COURSE['web-19'];
  return lang === 'ms' ? pack.ms : pack.en;
}

function useSpeechHelper(lang) {
  const [speaking, setSpeaking] = useState(false);
  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    return () => {
      if (canSpeak) {
        try {
          window.speechSynthesis.cancel();
        } catch {
          // ignore
        }
      }
    };
  }, [canSpeak]);

  const speak = (text) => {
    if (!canSpeak || !text) return;
    try {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = lang === 'ms' ? 'ms-MY' : 'en-US';
      utter.rate = 0.98;
      utter.onend = () => setSpeaking(false);
      utter.onerror = () => setSpeaking(false);
      setSpeaking(true);
      window.speechSynthesis.speak(utter);
    } catch {
      setSpeaking(false);
    }
  };

  const stop = () => {
    if (!canSpeak) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore
    }
    setSpeaking(false);
  };

  return { canSpeak, speaking, speak, stop };
}

/**
 * Course Intro: Double-Bezel Pulse & Owie Mission Card + Unlockable Gear.
 * Inherits 100% of the user's chosen theme color.
 */
export function KidsCourseMissionCard({
  course,
  lang = 'en',
  completedCount = 0,
  totalChapters = 3,
  quizPassed = false,
}) {
  const halfTarget = Math.max(1, Math.ceil(totalChapters / 2));

  const gearItems = [
    {
      id: 'goggles',
      unlocked: completedCount >= 1,
      icon: Eyeglasses,
      label: lang === 'ms' ? 'Gogal Peneroka' : 'Explorer Goggles',
      sub: lang === 'ms' ? '1+ Bab' : '1+ Module',
    },
    {
      id: 'shield',
      unlocked: completedCount >= halfTarget,
      icon: ShieldCheck,
      label: lang === 'ms' ? 'Perisai Formula' : 'Formula Shield',
      sub: `${Math.min(completedCount, halfTarget)}/${halfTarget} ${lang === 'ms' ? 'Bab' : 'Modules'}`,
    },
    {
      id: 'crown',
      unlocked: quizPassed || (totalChapters > 0 && completedCount >= totalChapters),
      icon: Crown,
      label: lang === 'ms' ? 'Mahkota Matematik' : 'Math Crown',
      sub: lang === 'ms' ? 'Semua Kuiz' : 'All Quizzes',
    },
  ];

  const unlockedGearIds = gearItems.filter((g) => g.unlocked).map((g) => g.id);

  const greetings = useMemo(() => {
    if (completedCount >= totalChapters && totalChapters > 0) {
      return lang === 'ms'
        ? [
            'Semua gear Pulse telah dibuka. Sijil anda sudah sedia.',
            'Ulang kaji mana-mana bab bila-bila masa.',
          ]
        : [
            'All of Pulse’s gear is equipped. Your certificate is ready.',
            'Revisit any module whenever you want to practice.',
          ];
    }
    return lang === 'ms'
      ? [
          'Siapkan bab dan kuiz untuk membuka gear Pulse.',
          'Di dalam kelas, Owie boleh buang 1 jawapan salah semasa kuiz.',
        ]
      : [
          'Clear modules and quizzes to equip Pulse.',
          'Inside quizzes, Owie can remove 1 wrong answer whenever you need a hint.',
        ];
  }, [completedCount, totalChapters, lang]);

  const [msgIdx, setMsgIdx] = useState(0);
  const [mood, setMood] = useState(
    completedCount >= totalChapters && totalChapters > 0 ? 'celebrate' : 'idle'
  );
  const { canSpeak, speaking, speak } = useSpeechHelper(lang);
  const currentGreeting = greetings[msgIdx % greetings.length];

  const handleTapHero = () => {
    setMsgIdx((prev) => (prev + 1) % greetings.length);
    setMood('talking');
    setTimeout(() => {
      setMood(completedCount >= totalChapters && totalChapters > 0 ? 'celebrate' : 'idle');
    }, 520);
  };

  return (
    <section data-testid="kids-mission-card" className="kids-bezel-shell">
      <div className="kids-bezel-core overflow-hidden">
        {/* Interactive Pulse & Owie Header */}
        <div
          role="button"
          tabIndex={0}
          onClick={handleTapHero}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleTapHero();
            }
          }}
          className="pressable p-4 flex items-center gap-3.5 cursor-pointer select-none"
        >
          <PulseOwieAvatar mood={mood} size="lg" equippedGear={unlockedGearIds} />

          <div className="min-w-0 flex-1 space-y-1">
            <div className="flex items-center justify-between gap-2">
              <span className="font-display text-[14px] font-bold text-[var(--text-primary)]">
                Pulse &amp; Owie
              </span>
              {canSpeak && (
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMood('talking');
                    speak(currentGreeting);
                    setTimeout(() => setMood('idle'), 520);
                  }}
                  aria-label={speaking ? 'Stop reading' : 'Listen'}
                  data-testid="kids-tts-btn"
                  className="pressable w-11 h-11 rounded-2xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
                >
                  {speaking ? (
                    <SpeakerSlash size={18} weight="bold" aria-hidden="true" />
                  ) : (
                    <SpeakerHigh size={18} weight="bold" aria-hidden="true" />
                  )}
                </button>
              )}
            </div>
            <p className="text-[13px] leading-snug text-[var(--text-secondary)]">
              {currentGreeting}
            </p>
          </div>
        </div>

        {/* Clean Unlockable Gear Strip */}
        <div
          className="px-4 pb-4 pt-3 border-t border-[var(--border-hairline)]/60 space-y-2.5"
          data-testid="kids-badge-shelf"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[12.5px] font-semibold text-[var(--text-primary)]">
              {lang === 'ms' ? 'Gear Pulse' : "Pulse's Gear"}
            </span>
            <span className="text-[12px] font-display font-semibold text-[var(--accent-text)] tabular-nums">
              {unlockedGearIds.length} / {gearItems.length}
            </span>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            {gearItems.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.id}
                  className={`rounded-2xl p-2.5 flex flex-col items-center text-center gap-1 transition-colors ${
                    g.unlocked
                      ? 'bg-[var(--accent-tint)] text-[var(--accent-text)]'
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)]'
                  }`}
                >
                  <span
                    className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                      g.unlocked
                        ? 'bg-[var(--accent-primary)] text-white'
                        : 'bg-[var(--bg-surface)] text-[var(--text-muted)]'
                    }`}
                  >
                    {g.unlocked ? (
                      <Icon size={18} weight="fill" aria-hidden="true" />
                    ) : (
                      <LockSimple size={15} weight="bold" aria-hidden="true" />
                    )}
                  </span>
                  <span className="font-display text-[11px] font-semibold leading-tight text-[var(--text-primary)]">
                    {g.label}
                  </span>
                  <span className="text-[10px] text-[var(--text-secondary)] leading-tight">
                    {g.unlocked ? (lang === 'ms' ? 'Dibuka' : 'Equipped') : g.sub}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Concept Stage: Tap-anywhere Double-Bezel Dialogue Card.
 * Reduced from 3 buttons to 1 explicit button (44x44px Listen).
 */
export function KidsDialogueStage({ course, module, lang = 'en' }) {
  const facts = getCourseFunFacts(course, lang);
  const factLine = facts[(module?.order || 1) % facts.length] || facts[0];

  const beats = useMemo(() => {
    const modTitle = module?.title || course?.title || 'Matematik';
    const rawDesc = (module?.desc || '').trim();
    const shortDesc = rawDesc.length > 115 ? `${rawDesc.slice(0, 112).trim()}…` : rawDesc;

    if (lang === 'ms') {
      return [
        {
          speaker: 'Pulse',
          text: `Hari ini kita belajar "${modTitle}".`,
        },
        {
          speaker: 'Owie',
          text: shortDesc || 'Tonton video atau baca nota di bawah, kemudian cuba aktiviti dan kuiz.',
        },
        {
          speaker: 'Pulse & Owie',
          text: factLine,
        },
      ];
    }

    return [
      {
        speaker: 'Pulse',
        text: `Today we are learning "${modTitle}".`,
      },
      {
        speaker: 'Owie',
        text: shortDesc || 'Watch the video or read the notes below, then try the lab and quiz.',
      },
      {
        speaker: 'Pulse & Owie',
        text: factLine,
      },
    ];
  }, [course?.title, module?.title, module?.desc, lang, factLine]);

  const [beatIdx, setBeatIdx] = useState(0);
  const [mood, setMood] = useState('idle');
  const { canSpeak, speaking, speak, stop } = useSpeechHelper(lang);

  useEffect(() => {
    setBeatIdx(0);
    stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [module?.id]);

  const currentBeat = beats[beatIdx] || beats[0];

  const handleAdvance = () => {
    stop();
    setBeatIdx((prev) => (prev + 1) % beats.length);
    setMood('talking');
    setTimeout(() => setMood('idle'), 500);
  };

  return (
    <section data-testid="kids-dialogue-stage" className="kids-bezel-shell">
      <div
        role="button"
        tabIndex={0}
        onClick={handleAdvance}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            handleAdvance();
          }
        }}
        data-testid="kids-dialogue-card"
        className="kids-bezel-core pressable p-3.5 flex items-center gap-3 cursor-pointer select-none"
      >
        <PulseOwieAvatar mood={mood} size="md" />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[12px] font-bold text-[var(--accent-text)]">
              {currentBeat.speaker}
            </span>
            <div className="flex items-center gap-1" aria-label={`${beatIdx + 1} of ${beats.length}`}>
              {beats.map((_, i) => (
                <span
                  key={i}
                  className={`h-1.5 rounded-full transition-all duration-300 ${
                    i === beatIdx ? 'w-4 bg-[var(--accent-primary)]' : 'w-1.5 bg-[var(--border-strong)]'
                  }`}
                />
              ))}
            </div>
          </div>

          <p
            data-testid="kids-dialogue-text"
            className="text-[13px] leading-snug text-[var(--text-primary)]"
          >
            {currentBeat.text}
          </p>

          <span className="block text-[11px] font-medium text-[var(--text-muted)]">
            {lang === 'ms' ? 'Ketik kad untuk teruskan' : 'Tap card for next'}
          </span>
        </div>

        {canSpeak && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setMood('talking');
              speak(currentBeat.text);
              setTimeout(() => setMood('idle'), 500);
            }}
            aria-label={speaking ? 'Stop reading' : 'Listen'}
            data-testid="kids-tts-btn"
            className="pressable w-11 h-11 rounded-2xl bg-[var(--accent-tint)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
          >
            {speaking ? (
              <SpeakerSlash size={18} weight="bold" aria-hidden="true" />
            ) : (
              <SpeakerHigh size={18} weight="bold" aria-hidden="true" />
            )}
          </button>
        )}
      </div>
    </section>
  );
}

/**
 * Quiz Stage: Non-overlapping inline Pulse & Owie Helper Bar.
 * Sits cleanly under the quiz choices — zero pop-up drawer covering Option D.
 * Only 1 clear action button ("Remove 1 wrong answer").
 */
export function KidsQuizHelperBar({
  course,
  mood = 'quiz',
  lang = 'en',
  canUseQuizHint = false,
  quizHintUsed = false,
  onRequestQuizHint,
}) {
  const facts = getCourseFunFacts(course, lang);
  const [tapPulse, setTapPulse] = useState(false);
  const { speak } = useSpeechHelper(lang);

  const avatarMood =
    mood === 'correct'
      ? 'celebrate'
      : mood === 'retry'
      ? 'encourage'
      : quizHintUsed
      ? 'thinking'
      : tapPulse
      ? 'talking'
      : 'idle';

  const message =
    mood === 'correct'
      ? lang === 'ms'
        ? 'Tepat 100%! Pulse & Owie bangga dengan kamu.'
        : '100% right! Pulse & Owie are proud of you.'
      : mood === 'retry'
      ? lang === 'ms'
        ? 'Hampir tepat. Cuba lagi — Owie boleh bantu.'
        : 'Almost there. Try again — Owie can help.'
      : quizHintUsed
      ? facts[0]
      : lang === 'ms'
      ? 'Perlukan petunjuk? Owie boleh buang 1 jawapan salah.'
      : 'Need a hint? Owie can remove 1 wrong answer.';

  const handleTapAvatar = () => {
    setTapPulse(true);
    speak(message);
    setTimeout(() => setTapPulse(false), 500);
  };

  return (
    <div
      data-testid="kids-quiz-helper"
      className="kids-bezel-shell"
    >
      <div className="kids-bezel-core p-3 space-y-2.5">
        <div
          role="button"
          tabIndex={0}
          onClick={handleTapAvatar}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleTapAvatar();
            }
          }}
          className="flex items-center gap-3 cursor-pointer select-none"
        >
          <PulseOwieAvatar mood={avatarMood} size="sm" />
          <p
            data-testid="kids-quiz-helper-msg"
            className="text-[12.5px] leading-snug text-[var(--text-primary)] flex-1"
          >
            {message}
          </p>
        </div>

        {canUseQuizHint && (
          <button
            type="button"
            disabled={quizHintUsed}
            onClick={onRequestQuizHint}
            data-testid="kids-hint-btn"
            className={`pressable w-full h-11 px-4 rounded-xl font-display text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              quizHintUsed
                ? 'bg-[var(--success-tint)] text-[var(--success-text)]'
                : 'bg-[var(--accent-tint)] text-[var(--accent-text)] hover:bg-[var(--accent-primary)] hover:text-white'
            }`}
          >
            {quizHintUsed && <CheckCircle size={17} weight="fill" aria-hidden="true" />}
            <span>
              {quizHintUsed
                ? lang === 'ms'
                  ? '1 jawapan salah dibuang'
                  : '1 wrong answer removed'
                : lang === 'ms'
                ? 'Buang 1 jawapan salah'
                : 'Remove 1 wrong answer'}
            </span>
          </button>
        )}
      </div>
    </div>
  );
}

/**
 * Lab & Notes Stages: Single compact animated buddy at bottom-right.
 * Tap once to see/hear a brief auto-dismissing tip — no multi-button drawer.
 */
export function KidsMiniBuddy({ course, mood = 'lesson', lang = 'en' }) {
  const facts = getCourseFunFacts(course, lang);
  const [factIdx, setFactIdx] = useState(0);
  const [bubbleText, setBubbleText] = useState('');
  const [tapTalking, setTapTalking] = useState(false);
  const { speak } = useSpeechHelper(lang);

  useEffect(() => {
    if (mood === 'labSolved') {
      const msg =
        lang === 'ms'
          ? 'Makmal selesai! Sedia untuk Nota atau Kuiz?'
          : 'Lab solved! Ready for Notes or the Quiz?';
      setBubbleText(msg);
      const timer = setTimeout(() => setBubbleText(''), 4200);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [mood, lang]);

  const handleTap = () => {
    const nextFact = facts[factIdx % facts.length];
    setFactIdx((prev) => (prev + 1) % facts.length);
    setBubbleText(nextFact);
    setTapTalking(true);
    speak(nextFact);
    setTimeout(() => setTapTalking(false), 520);
  };

  const avatarMood = mood === 'labSolved' ? 'celebrate' : tapTalking ? 'talking' : 'idle';

  return (
    <div
      className="pointer-events-none fixed inset-x-0 z-30 max-w-[430px] mx-auto px-3.5 flex flex-col items-end gap-2"
      style={{ bottom: 'calc(4.75rem + env(safe-area-inset-bottom, 0px))' }}
    >
      {bubbleText && (
        <button
          type="button"
          onClick={() => setBubbleText('')}
          data-testid="kids-mini-bubble"
          className="pointer-events-auto max-w-[270px] text-left rounded-2xl rounded-br-sm px-3.5 py-2.5 bg-[var(--bg-surface)] border border-[var(--border-hairline)] shadow-lg text-[12.5px] leading-snug text-[var(--text-primary)] animate-card-rise"
        >
          {bubbleText}
        </button>
      )}

      <button
        type="button"
        onClick={handleTap}
        aria-label={lang === 'ms' ? 'Dengar tip Pulse dan Owie' : 'Hear a tip from Pulse and Owie'}
        data-testid="kids-mini-buddy"
        className="pointer-events-auto pressable w-14 h-14 rounded-full bg-[var(--bg-surface)] border-2 border-[var(--accent-primary)] shadow-lg flex items-center justify-center p-1"
      >
        <PulseOwieAvatar mood={avatarMood} size="sm" />
      </button>
    </div>
  );
}

// Backwards-compatible exports
export const KidsMascotBanner = KidsCourseMissionCard;
export const KidsBadgeShelf = () => null;
export const KidsFunFactCard = () => null;
export const KidsFloatingCompanion = KidsMiniBuddy;
