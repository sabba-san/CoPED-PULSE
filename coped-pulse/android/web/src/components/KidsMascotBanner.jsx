import React, { useEffect, useState } from 'react';
import {
  CheckCircle,
  Lightbulb,
  Medal,
  Sparkle,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Trophy,
} from '@phosphor-icons/react';
import pulseOwieImg from '../assets/pulse-owie.jpg';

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

// Backwards-compatible alias
export const isKidsPrimaryCourse = isSchoolFunCourse;

const FUN_FACTS_BY_COURSE = {
  'web-19': {
    ms: [
      '10 sa bersamaan dengan 1 puluh! Contohnya, 42 ada 4 puluh dan 2 sa.',
      'Nombor genap sentiasa berakhir dengan 0, 2, 4, 6, atau 8.',
      'Dalam tambah, tukar susunan nombor tetap beri jawapan sama: 3 + 5 = 5 + 3!',
    ],
    en: [
      '10 ones equal 1 ten! For example, 42 has 4 tens and 2 ones.',
      'Even numbers always end with 0, 2, 4, 6, or 8.',
      'In addition, swapping order gives the same total: 3 + 5 = 5 + 3!',
    ],
  },
  'web-20': {
    ms: [
      'Setengah (1/2) ialah separuh daripada satu penuh — dua bahagian sama besar!',
      '100 sen bersamaan dengan RM 1.00. Dua syiling 50 sen = RM 1!',
      '1 jam ada 60 minit, jadi setengah jam bersamaan 30 minit.',
    ],
    en: [
      'One half (1/2) is two equal parts of one whole!',
      '100 sen equals RM 1.00. Two 50-sen coins make RM 1!',
      '1 hour has 60 minutes, so half an hour is 30 minutes.',
    ],
  },
  'web-21': {
    ms: [
      '1 meter (m) = 100 sentimeter (cm), dan 1 kilogram (kg) = 1,000 gram (g)!',
      'Prisma mempunyai 2 tapak rata yang sama bentuk dan saiz pada kedua-dua hujungnya.',
      'Carta palang memudahkan kita banding data paling tinggi dan paling rendah sepintas lalu.',
    ],
    en: [
      '1 meter (m) = 100 centimeters (cm), and 1 kilogram (kg) = 1,000 grams (g)!',
      'A prism has 2 identical flat bases at both ends.',
      'Bar charts let us spot the highest and lowest values at a glance.',
    ],
  },
  'web-22': {
    ms: [
      'Tip Algebra: Operasi yang dilakukan di sebelah kiri persamaan mesti dilakukan di sebelah kanan juga!',
      'Nombor nisbah ialah nombor yang boleh ditulis sebagai pecahan a/b (dengan b ≠ 0).',
      'Teorem Pythagoras: a² + b² = c² hanya berlaku untuk segi tiga bersudut tegak.',
    ],
    en: [
      'Algebra Tip: Whatever operation you apply to the left side of an equation, do the same to the right!',
      'A rational number can always be written as a fraction a/b (where b ≠ 0).',
      'Pythagoras Theorem: a² + b² = c² applies strictly to right-angled triangles.',
    ],
  },
  'web-23': {
    ms: [
      'Graf kuadratik f(x) = ax² + bx + c berbentuk "senyum" (∪) jika a > 0, dan "masam" (∩) jika a < 0!',
      'Dalam asas nombor (cth. Asas 2), hanya digit 0 dan 1 digunakan — asas kepada semua komputer.',
      'Pernyataan matematik yang sah mestilah boleh ditentukan sama ada BENAR atau PALSU sahaja.',
    ],
    en: [
      'Quadratic f(x) = ax² + bx + c opens upward (∪) when a > 0 and downward (∩) when a < 0!',
      'Base-2 (binary) uses only digits 0 and 1 — the exact language computers run on.',
      'A valid mathematical statement must be strictly TRUE or FALSE, never both.',
    ],
  },
  'web-24': {
    ms: [
      'Tip Add Math: Hukum Indeks — aᵐ × aⁿ = aᵐ⁺ⁿ dan a⁰ = 1 (untuk a ≠ 0).',
      'Pembezaan (d/dx) mengukur kadar perubahan serta-merta, iaitu kecerunan lengkung pada satu titik.',
      'Vektor mempunyai kedua-dua magnitud (saiz) dan arah — bukan nombor biasa sahaja!',
    ],
    en: [
      'Add Math Tip: Index Laws — aᵐ × aⁿ = aᵐ⁺ⁿ and a⁰ = 1 (for a ≠ 0).',
      'Differentiation (d/dx) measures instantaneous rate of change — the gradient of a curve at a point.',
      'A vector carries both magnitude and direction, unlike a plain scalar.',
    ],
  },
};

function getMascotLines({ tier, mood, lang, completedCount, totalChapters }) {
  const isKssm = tier === 'kssm';
  if (mood === 'correct') {
    return lang === 'ms'
      ? [
          isKssm
            ? 'Mantap! 100% tepat! Pulse & Owie tabik dengan penguasaan kamu!'
            : 'Tahniah! 100% tepat! Pulse & Owie sangat bangga dengan kamu!',
          'Bintang baharu berjaya dibuka! Sedia untuk cabaran seterusnya?',
        ]
      : [
          isKssm
            ? 'Nailed it — 100%! Pulse & Owie are impressed with your mastery!'
            : 'Woohoo — 100% right! Pulse & Owie are so proud of you!',
          'New badge unlocked! Ready for the next challenge?',
        ];
  }
  if (mood === 'retry') {
    return lang === 'ms'
      ? [
          'Hampir tepat! Semak semula jawapan dan cuba lagi — Pulse & Owie sedia bantu!',
          'Kesilapan adalah cara terbaik untuk belajar. Kamu pasti boleh capai 100%!',
        ]
      : [
          'So close! Review the tricky question and try again — Pulse & Owie are cheering you on!',
          'Every try makes your brain stronger. You can hit 100% on the next attempt!',
        ];
  }
  if (mood === 'labSolved') {
    return lang === 'ms'
      ? [
          'Bijak! Makmal interaktif berjaya diselesaikan! Jom ke Nota atau Kuiz.',
          'Hebat sekali! Kamu faham konsep di sebalik eksperimen ini.',
        ]
      : [
          'Brilliant! You solved the interactive lab! Ready for Notes or Quiz?',
          'Awesome work! You unlocked the concept behind this experiment.',
        ];
  }
  if (mood === 'quiz') {
    return lang === 'ms'
      ? [
          isKssm
            ? 'Masa kuiz! Baca setiap langkah pengiraan dengan teliti — sasarkan 100%!'
            : 'Masa kuiz! Baca soalan perlahan-lahan — Pulse & Owie yakin kamu boleh!',
          'Ketik pilihan terbaik dan tekan Semak Jawapan apabila sedia.',
        ]
      : [
          isKssm
            ? 'Quiz time! Double-check each step carefully — aim for 100%!'
            : 'Quiz time! Read each question slowly — Pulse & Owie know you got this!',
          'Pick your best answer and tap Check Answer when ready.',
        ];
  }
  if (mood === 'lesson') {
    const progressLine =
      completedCount > 0
        ? lang === 'ms'
          ? `Hebat! ${completedCount}/${totalChapters} bab siap. Teruskan momentum kamu!`
          : `Awesome! ${completedCount}/${totalChapters} chapters done. Keep the momentum going!`
        : lang === 'ms'
        ? isKssm
          ? 'Jom kuasai konsep teras dan uji pemahaman di Makmal interaktif bersama Pulse & Owie!'
          : 'Jom baca nota ringkas dan cuba aktiviti seronok bersama Pulse & Owie!'
        : isKssm
        ? "Let's master the core concept and test it in the interactive Lab with Pulse & Owie!"
        : "Let's read the short notes and try the fun activity with Pulse & Owie!";
    return [
      progressLine,
      lang === 'ms'
        ? 'Ketik Pulse & Owie bila-bila masa untuk tip semangat, atau tekan ikon pembesar suara!'
        : 'Tap Pulse & Owie anytime for a fresh tip, or tap the speaker icon to listen!',
    ];
  }
  // intro
  return lang === 'ms'
    ? [
        isKssm
          ? 'Hai! Kami Pulse & Owie. Jom kuasai Matematik KSSM dan kumpul semua lencana!'
          : 'Hai! Saya Pulse dan ini Owie. Jom teroka Matematik KSSR dan kumpul bintang bersama!',
        'Selesaikan setiap bab dan kuiz untuk membuka sijil rasmi CoPED PULSE!',
      ]
    : [
        isKssm
          ? "Hi! We're Pulse & Owie. Let's crush KSSM Math and unlock every badge!"
          : "Hi! I'm Pulse and this is Owie. Let's explore KSSR Math and collect stars together!",
        'Complete every chapter and quiz to unlock your official CoPED PULSE certificate!',
      ];
}

export function KidsMascotBanner({
  course,
  variant = 'intro',
  mood,
  lang = 'en',
  completedCount = 0,
  totalChapters = 0,
}) {
  const tier = getSchoolTier(course) || 'kssr';
  const activeMood = mood || variant;
  const lines = getMascotLines({ tier, mood: activeMood, lang, completedCount, totalChapters });

  const [tipIndex, setTipIndex] = useState(0);
  const [bouncing, setBouncing] = useState(false);
  const [speaking, setSpeaking] = useState(false);

  const canSpeak = typeof window !== 'undefined' && 'speechSynthesis' in window;
  const currentLine = lines[tipIndex % lines.length];

  useEffect(() => {
    setTipIndex(0);
    if (activeMood === 'correct' || activeMood === 'labSolved') {
      setBouncing(true);
      const timer = setTimeout(() => setBouncing(false), 550);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [activeMood]);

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

  const handleTapMascot = () => {
    setTipIndex((prev) => (prev + 1) % lines.length);
    setBouncing(true);
    setTimeout(() => setBouncing(false), 450);
  };

  const handleToggleSpeak = (e) => {
    e.stopPropagation();
    if (!canSpeak) return;
    try {
      if (speaking) {
        window.speechSynthesis.cancel();
        setSpeaking(false);
        return;
      }
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(currentLine);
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

  const zoneLabel =
    tier === 'kssm'
      ? lang === 'ms'
        ? 'Pulse & Owie · Zon Matematik KSSM'
        : 'Pulse & Owie · KSSM Math Zone'
      : lang === 'ms'
      ? 'Pulse & Owie · Zon Ceria KSSR'
      : 'Pulse & Owie · KSSR Fun Zone';

  const cardTone =
    activeMood === 'correct' || activeMood === 'labSolved'
      ? 'bg-[var(--success-tint)] border-[var(--success)]'
      : 'bg-[var(--warm-tint)] border-[var(--warm-border)]';

  return (
    <div
      data-testid="kids-mascot-banner"
      role="button"
      tabIndex={0}
      onClick={handleTapMascot}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          handleTapMascot();
        }
      }}
      className={`pressable rounded-2xl border-2 p-3 flex items-center gap-3 shadow-xs transition-colors cursor-pointer select-none ${cardTone}`}
    >
      <img
        src={pulseOwieImg}
        alt="Pulse and Owie"
        className={`w-12 h-12 rounded-full object-cover border-2 border-[var(--accent-primary)] bg-[#f3f0ff] shrink-0 ${
          bouncing ? 'animate-kids-bounce' : ''
        }`}
      />
      <div className="min-w-0 flex-1">
        <div className="inline-flex items-center gap-1 text-[10.5px] font-display font-bold uppercase tracking-wide text-[var(--accent-text)]">
          <Sparkle size={12} weight="fill" aria-hidden="true" />
          <span>{zoneLabel}</span>
        </div>
        <p className="text-[12.5px] leading-snug font-medium text-[var(--warm-text)] mt-0.5">
          {currentLine}
        </p>
      </div>
      {canSpeak && (
        <button
          type="button"
          onClick={handleToggleSpeak}
          aria-label={speaking ? 'Stop reading' : 'Read aloud'}
          data-testid="kids-tts-btn"
          className="pressable w-9 h-9 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-text)] flex items-center justify-center shrink-0"
        >
          {speaking ? (
            <SpeakerSlash size={17} weight="bold" aria-hidden="true" />
          ) : (
            <SpeakerHigh size={17} weight="bold" aria-hidden="true" />
          )}
        </button>
      )}
    </div>
  );
}

export function KidsBadgeShelf({
  completedCount = 0,
  totalChapters = 3,
  quizPassed = false,
  lang = 'en',
}) {
  const halfTarget = Math.max(1, Math.ceil(totalChapters / 2));
  const badges = [
    {
      id: 'explorer',
      unlocked: completedCount >= 1,
      icon: Star,
      label: lang === 'ms' ? 'Peneroka' : 'Explorer',
      sub: lang === 'ms' ? '1+ Bab' : '1+ Chapter',
    },
    {
      id: 'champ',
      unlocked: completedCount >= halfTarget,
      icon: Trophy,
      label: lang === 'ms' ? 'Juara Bab' : 'Chapter Champ',
      sub: `${Math.min(completedCount, halfTarget)}/${halfTarget}`,
    },
    {
      id: 'quiz-star',
      unlocked: quizPassed || (totalChapters > 0 && completedCount >= totalChapters),
      icon: Medal,
      label: lang === 'ms' ? 'Bintang Kuiz' : 'Quiz Star',
      sub: lang === 'ms' ? '100% Kuiz' : '100% Quiz',
    },
  ];

  const unlockedCount = badges.filter((b) => b.unlocked).length;

  return (
    <section
      data-testid="kids-badge-shelf"
      className="rounded-2xl bg-[var(--bg-surface)] border-2 border-[var(--border-hairline)] p-3.5 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="font-display text-[12px] font-bold uppercase tracking-wide text-[var(--accent-text)]">
          {lang === 'ms' ? 'Lencana Anda' : 'Your Badges'}
        </span>
        <span className="px-2 py-0.5 rounded-full bg-[var(--warm-tint)] border border-[var(--warm-border)] text-[11px] font-display font-bold text-[var(--warm-text)] tabular-nums">
          {unlockedCount} / {badges.length}
        </span>
      </div>
      <div className="grid grid-cols-3 gap-2">
        {badges.map((b) => {
          const Icon = b.icon;
          return (
            <div
              key={b.id}
              className={`rounded-xl p-2.5 flex flex-col items-center text-center gap-1 border transition-all ${
                b.unlocked
                  ? 'bg-[var(--warm-tint)] border-[var(--warm-border)] text-[var(--warm-text)]'
                  : 'bg-[var(--bg-subtle)]/60 border-[var(--border-hairline)] text-[var(--text-muted)] opacity-75'
              }`}
            >
              <span
                className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  b.unlocked
                    ? 'bg-[var(--accent-primary)] text-white'
                    : 'bg-[var(--bg-container)] text-[var(--text-muted)]'
                }`}
              >
                {b.unlocked ? (
                  <CheckCircle size={17} weight="fill" aria-hidden="true" />
                ) : (
                  <Icon size={17} weight="duotone" aria-hidden="true" />
                )}
              </span>
              <span className="font-display text-[11px] font-bold leading-tight">{b.label}</span>
              <span className="text-[10px] opacity-80">{b.sub}</span>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function KidsFunFactCard({ course, lang = 'en' }) {
  const tier = getSchoolTier(course) || 'kssr';
  const pack = FUN_FACTS_BY_COURSE[course?.id] || FUN_FACTS_BY_COURSE['web-19'];
  const list = lang === 'ms' ? pack.ms : pack.en;
  const [idx, setIdx] = useState(0);

  return (
    <button
      type="button"
      data-testid="kids-fun-fact"
      onClick={() => setIdx((prev) => (prev + 1) % list.length)}
      className="pressable w-full text-left rounded-2xl bg-[var(--warm-tint)] border-2 border-[var(--warm-border)] p-3.5 flex items-start gap-3 transition-all"
    >
      <span className="w-8 h-8 rounded-xl bg-[var(--bg-surface)] border border-[var(--warm-border)] text-[var(--warm)] flex items-center justify-center shrink-0 mt-0.5">
        <Lightbulb size={18} weight="fill" aria-hidden="true" />
      </span>
      <div className="min-w-0 flex-1">
        <div className="flex items-center justify-between gap-2">
          <span className="font-display text-[11px] font-bold uppercase tracking-wide text-[var(--accent-text)]">
            {tier === 'kssm'
              ? lang === 'ms'
                ? 'Tip Pantas Matematik'
                : 'Quick Math Hack'
              : lang === 'ms'
              ? 'Tahukah Anda?'
              : 'Did You Know?'}
          </span>
          <span className="text-[10.5px] font-display font-semibold text-[var(--warm-text)] opacity-80 tabular-nums">
            {idx + 1}/{list.length} · {lang === 'ms' ? 'Ketik lagi' : 'Tap next'}
          </span>
        </div>
        <p className="text-[12.5px] leading-relaxed font-medium text-[var(--warm-text)] mt-1">
          {list[idx]}
        </p>
      </div>
    </button>
  );
}
