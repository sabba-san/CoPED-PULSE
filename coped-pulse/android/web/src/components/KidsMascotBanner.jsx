import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle,
  Info,
  Lightbulb,
  Medal,
  SpeakerHigh,
  SpeakerSlash,
  Star,
  Trophy,
} from '@phosphor-icons/react';
import { getCourseLevel } from '../config/learningConfig';
import { localizeLength } from '../i18n/I18nContext';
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
  'web-26': {
    ms: [
      'Dalam ubahan songsang, hasil darab dua kuantiti sentiasa sama.',
      'Matriks tidak mempunyai songsangan jika penentunya 0.',
      'Jika faktor skala ialah k, luas imej ialah k² kali luas objek.',
    ],
    en: [
      'In inverse variation, the product of the two quantities stays the same.',
      'A matrix has no inverse when its determinant is 0.',
      'With scale factor k, the image area is k² times the object area.',
    ],
  },
  'web-27': {
    ms: [
      'Pengamiran ialah songsangan pembezaan. Jangan lupa pemalar c.',
      'π radian sama dengan 180°.',
      'Pilih atur mementingkan susunan. Gabungan tidak.',
    ],
    en: [
      'Integration reverses differentiation. Do not forget the constant c.',
      'π radians equal 180°.',
      'Order matters in permutations. It does not in combinations.',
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

function TopicGlyph({ label, fill, ink }) {
  return (
    <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
      <rect x="6" y="6" width="44" height="44" rx="12" fill={fill} />
      <text x="28" y="34.5" textAnchor="middle" fontSize={label.length > 3 ? 15 : 19} fontWeight="700" fill={ink}>
        {label}
      </text>
    </svg>
  );
}

/**
 * Mini colorful topic illustration SVG for the 2-column School Mode topic tiles.
 */
function TopicTileArt({ title = '' }) {
  const lower = String(title).toLowerCase();
  if (/pecahan|fraction|nisbah|peratus/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <circle cx="28" cy="28" r="22" fill="#FDE047" />
        <path d="M28 28 L28 6 A22 22 0 0 1 50 28 Z" fill="#38BDF8" />
        <path d="M28 28 L50 28 A22 22 0 0 1 28 50 Z" fill="#F472B6" />
        <path d="M28 28 L28 50 A22 22 0 0 1 6 28 A22 22 0 0 1 28 6 Z" fill="#34D399" />
        <circle cx="28" cy="28" r="22" fill="none" stroke="#FFFFFF" strokeWidth="2.5" />
      </svg>
    );
  }
  if (/wang|\brm|insurans|cukai/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="6" y="14" width="32" height="22" rx="5" fill="#60A5FA" stroke="#1D4ED8" strokeWidth="1.5" />
        <circle cx="22" cy="25" r="5" fill="#DBEAFE" />
        <circle cx="38" cy="34" r="10" fill="#FACC15" stroke="#CA8A04" strokeWidth="1.5" />
        <text x="38" y="38" textAnchor="middle" fontSize="9" fontWeight="700" fill="#713F12">RM</text>
      </svg>
    );
  }
  if (/operasi (tambah|tolak)|tambah dan tolak|darab|bahagi/.test(lower)) {
    return <TopicGlyph label={/darab|bahagi/.test(lower) ? '× ÷' : '+ −'} fill="#D1FAE5" ink="#065F46" />;
  }
  if (/\bmasa\b/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <circle cx="28" cy="28" r="21" fill="#FEF3C7" stroke="#B45309" strokeWidth="2.5" />
        <path d="M28 16 V28 L36 33" fill="none" stroke="#B45309" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (/\bdata\b|kebarangkalian/.test(lower) && !/bentuk/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="9" y="28" width="10" height="18" rx="2.5" fill="#38BDF8" />
        <rect x="23" y="12" width="10" height="34" rx="2.5" fill="#34D399" />
        <rect x="37" y="21" width="10" height="25" rx="2.5" fill="#F59E0B" />
      </svg>
    );
  }
  if (/ukuran|panjang|jisim|bentuk|prisma|poligon|sudut|perimeter|luas|pythagoras|geometri|segi tiga|membulat|transformasi/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <polygon points="28,8 48,44 8,44" fill="#A78BFA" stroke="#6D28D9" strokeWidth="1.8" strokeLinejoin="round" />
        <circle cx="28" cy="31" r="7" fill="#FEF08A" />
      </svg>
    );
  }
  if (/graf|kuadratik|fungsi|pembezaan|pengamiran|vektor|janjang/.test(lower)) {
    return (
      <svg viewBox="0 0 56 56" className="w-12 h-12 shrink-0" aria-hidden="true">
        <rect x="8" y="8" width="40" height="40" rx="10" fill="#E0F2FE" />
        <path d="M14 40 Q28 10 42 40" fill="none" stroke="#0284C7" strokeWidth="3.2" strokeLinecap="round" />
        <circle cx="28" cy="25" r="3.5" fill="#F43F5E" />
      </svg>
    );
  }
  if (/algebra|persamaan|linear|matriks|ubahan|surd/.test(lower)) {
    return <TopicGlyph label="x = ?" fill="#EDE9FE" ink="#5B21B6" />;
  }
  if (/\bset\b|logik/.test(lower)) {
    return <TopicGlyph label="{ }" fill="#EDE9FE" ink="#5B21B6" />;
  }
  return <TopicGlyph label="123" fill="#E0F2FE" ink="#075985" />;
}

/**
 * Group 2 School Course Details Home Layout (v2.9.5 layout integrated into v2.9.6):
 * - Banner (Animated Pulse & Owie + speech bubble + Listen)
 * - Course Title & Subtitle
 * - 2-Column Topic Tiles: current unfinished module + next 3, then "Lihat semua topik"
 * - "Tahukah Anda?" / "Tip Matematik" sunny card
 * - Badges only (NO Gear)
 * - "Maklumat kursus" trigger (About, Outcomes, Reviews; Q&A/Forum only for teen, hidden for kids)
 */
export function KidsConceptCourseHome({
  course,
  lang = 'en',
  completedNodeIds = [],
  onSelectModule,
  onOpenCourseInfo,
}) {
  const level = getCourseLevel(course); // 'kids' | 'teen'
  const isKids = level === 'kids';
  const modules = course?.syllabusModules || [];
  const completedSet = useMemo(() => new Set(completedNodeIds || []), [completedNodeIds]);
  const completedCount = modules.filter((m) => completedSet.has(m.id)).length;
  const totalChapters = modules.length;
  const halfTarget = Math.max(1, Math.ceil(totalChapters / 2));

  // Tiles: current unfinished module + next 3, then "Lihat semua topik"
  const [showAllTopics, setShowAllTopics] = useState(false);
  const firstUnfinishedIdx = useMemo(() => {
    const idx = modules.findIndex((m) => !completedSet.has(m.id));
    return idx >= 0 ? idx : 0;
  }, [modules, completedSet]);

  const visibleModuleEntries = useMemo(() => {
    const indexed = modules.map((mod, idx) => ({ mod, idx }));
    if (showAllTopics || indexed.length <= 4) return indexed;
    return indexed.slice(firstUnfinishedIdx, firstUnfinishedIdx + 4);
  }, [modules, showAllTopics, firstUnfinishedIdx]);

  const facts = getCourseFunFacts(course, lang);
  const [factIdx, setFactIdx] = useState(0);

  const greetings = useMemo(() => {
    if (isKids) {
      return lang === 'ms'
        ? [
            'Jom belajar matematik bersama Pulse & Owie!',
            'Pilih mana-mana topik di bawah untuk mula bermain & belajar.',
          ]
        : [
            "Let's explore math together with Pulse & Owie!",
            'Tap any topic below to start learning and earning badges.',
          ];
    }
    return lang === 'ms'
      ? [
          'Jom kuasai Matematik KSSM langkah demi langkah bersama Pulse & Owie!',
          'Pilih topik di bawah atau tekan Uji Minda untuk terus ke kuiz.',
        ]
      : [
          "Let's master KSSM Math step by step with Pulse & Owie!",
          'Pick a topic below or tap Take quiz to jump straight into a quiz.',
        ];
  }, [isKids, lang]);

  const [msgIdx, setMsgIdx] = useState(0);
  const [mood, setMood] = useState(
    totalChapters > 0 && completedCount >= totalChapters ? 'celebrate' : 'idle'
  );
  const { canSpeak, speaking, speak } = useSpeechHelper(lang);
  const currentGreeting = greetings[msgIdx % greetings.length];

  const handleTapBanner = () => {
    setMsgIdx((prev) => (prev + 1) % greetings.length);
    setMood('talking');
    setTimeout(() => {
      setMood(totalChapters > 0 && completedCount >= totalChapters ? 'celebrate' : 'idle');
    }, 520);
  };

  // Badges ONLY (NO Gear)
  const badges = [
    {
      id: 'explorer',
      unlocked: completedCount >= 1,
      icon: Star,
      ring: 'bg-[#FEF3C7] text-[#D97706] border-[#FBBF24]',
      label: lang === 'ms' ? 'Peneroka' : 'Explorer',
      sub: lang === 'ms' ? '1+ Topik' : '1+ Topic',
    },
    {
      id: 'champ',
      unlocked: completedCount >= halfTarget,
      icon: Trophy,
      ring: 'bg-[#E0F2FE] text-[#0284C7] border-[#38BDF8]',
      label: lang === 'ms' ? 'Juara Topik' : 'Topic Champ',
      sub: `${Math.min(completedCount, halfTarget)}/${halfTarget}`,
    },
    {
      id: 'master',
      unlocked: totalChapters > 0 && completedCount >= totalChapters,
      icon: Medal,
      ring: 'bg-[#FCE7F3] text-[#DB2777] border-[#F472B6]',
      label: lang === 'ms' ? 'Bintang Kuiz' : 'Quiz Star',
      sub: lang === 'ms' ? 'Semua Topik' : 'All Topics',
    },
  ];
  const unlockedBadgesCount = badges.filter((b) => b.unlocked).length;

  return (
    <div
      data-testid="school-course-home"
      data-school-level={level}
      className="flex flex-col gap-4"
    >
      {/* 1. Top Animated Pulse & Owie Banner + Speech Bubble */}
      <section data-testid="kids-mission-card" className="kids-card">
        <div
          role="button"
          tabIndex={0}
          onClick={handleTapBanner}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              handleTapBanner();
            }
          }}
          className="pressable p-3.5 flex items-center gap-3 cursor-pointer select-none"
        >
          <PulseOwieAvatar mood={mood} size="lg" />
          <div className="min-w-0 flex-1 rounded-2xl rounded-tl-sm bg-[var(--bg-subtle)] px-3 py-2.5">
            <p className="text-[13px] leading-snug font-medium text-[var(--text-primary)]">
              {currentGreeting}
            </p>
          </div>
          {canSpeak && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setMood('talking');
                speak(currentGreeting);
                setTimeout(() => setMood('idle'), 520);
              }}
              aria-label={lang === 'ms' ? (speaking ? 'Henti baca' : 'Dengar') : speaking ? 'Stop reading' : 'Listen'}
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

      {/* 2. Course Title & Subtitle */}
      <div className="space-y-1 px-0.5">
        <div className="flex items-center justify-between gap-2">
          <span className="px-2.5 py-0.5 rounded-full bg-[var(--accent-tint)] text-[var(--accent-text)] text-[12px] font-display font-semibold">
            {course.badgeCode || course.level}
          </span>
          <span className="text-[12px] font-display font-semibold text-[var(--text-secondary)] tabular-nums">
            {completedCount}/{totalChapters} {lang === 'ms' ? 'topik' : 'topics'}
          </span>
        </div>
        <h2 className="font-display text-[20px] leading-7 font-bold tracking-tight text-[var(--text-primary)]">
          {course.title}
        </h2>
        <p className="text-[12.5px] text-[var(--text-secondary)]">
          {course.level} · {course.topic} · {localizeLength(course.duration, lang)}
        </p>
      </div>

      {/* 3. 2-Column Visual Topic Tiles (current unfinished + next 3, then "Lihat semua topik") */}
      <section className="space-y-2.5" data-testid="school-topic-tiles">
        <div className="grid grid-cols-2 gap-3">
          {visibleModuleEntries.map(({ mod, idx }) => {
            const done = completedSet.has(mod.id);
            const isCurrent = idx === firstUnfinishedIdx && !done;
            return (
              <button
                key={mod.id}
                type="button"
                data-testid={`topic-tile-${idx}`}
                onClick={() => onSelectModule?.(idx)}
                className={`pressable relative rounded-2xl bg-[var(--bg-surface)] p-3.5 text-center flex flex-col items-center gap-2 card-elevated ${
                  isCurrent
                    ? 'ring-2 ring-[var(--accent-primary)]'
                    : 'border border-[var(--border-hairline)]'
                }`}
              >
                {done && (
                  <span className="absolute top-2.5 right-2.5 text-[var(--success)]">
                    <CheckCircle size={18} weight="fill" aria-hidden="true" />
                  </span>
                )}
                <TopicTileArt title={mod.title} />
                <div className="space-y-0.5 min-w-0 w-full">
                  <p className="font-display text-[13px] font-bold text-[var(--text-primary)] line-clamp-2 leading-snug">
                    {mod.title}
                  </p>
                  <p className="text-[12px] text-[var(--text-secondary)] truncate">
                    {done
                      ? lang === 'ms'
                        ? 'Selesai'
                        : 'Completed'
                      : isCurrent
                      ? lang === 'ms'
                        ? 'Topik semasa'
                        : 'Current topic'
                      : mod.duration}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {modules.length > 4 && (
          <button
            type="button"
            data-testid="school-view-all-topics"
            onClick={() => setShowAllTopics((v) => !v)}
            className="pressable w-full h-11 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--accent-text)] font-display text-[13px] font-semibold"
          >
            {showAllTopics
              ? lang === 'ms'
                ? 'Tunjuk kurang topik'
                : 'Show fewer topics'
              : lang === 'ms'
              ? `Lihat semua topik (${modules.length})`
              : `Show all topics (${modules.length})`}
          </button>
        )}
      </section>

      {/* 4. Tahukah Anda? / Tip Matematik Card */}
      <button
        type="button"
        data-testid="school-tahukah-anda"
        onClick={() => setFactIdx((prev) => (prev + 1) % facts.length)}
        className="pressable w-full text-left rounded-2xl bg-[var(--warm-tint)] border border-[var(--warm-border)] p-3.5 flex items-start gap-3"
      >
        <span className="w-9 h-9 rounded-xl bg-[var(--bg-surface)] text-[var(--warm)] flex items-center justify-center shrink-0">
          <Lightbulb size={19} weight="fill" aria-hidden="true" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <span className="font-display text-[12px] font-bold text-[var(--warm-text)]">
              {isKids
                ? lang === 'ms'
                  ? 'Tahukah Anda?'
                  : 'Did you know?'
                : lang === 'ms'
                ? 'Tip Matematik'
                : 'Math Tip'}
            </span>
            <span className="text-[12px] font-medium text-[var(--warm-text)] opacity-80 tabular-nums">
              {factIdx + 1}/{facts.length}
            </span>
          </div>
          <p className="text-[12.5px] leading-snug text-[var(--warm-text)] mt-1">
            {facts[factIdx % facts.length]}
          </p>
        </div>
      </button>

      {/* 5. Circular Badges Only (NO Gear) */}
      <section
        data-testid="kids-badge-shelf"
        className="rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] p-4 space-y-3 card-elevated"
      >
        <div className="flex items-center justify-between gap-2">
          <h3 className="font-display text-[14px] font-bold text-[var(--text-primary)]">
            {lang === 'ms' ? 'Lencana Anda' : 'Your Badges'}
          </h3>
          <span className="text-[12px] font-display font-semibold text-[var(--accent-text)] tabular-nums">
            {unlockedBadgesCount} / {badges.length}
          </span>
        </div>

        <div className="grid grid-cols-3 gap-2.5">
          {badges.map((b) => {
            const Icon = b.icon;
            return (
              <div
                key={b.id}
                className="flex flex-col items-center text-center gap-1.5"
              >
                <span
                  className={`w-14 h-14 rounded-full border-2 flex items-center justify-center shadow-xs ${
                    b.unlocked
                      ? b.ring
                      : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] border-[var(--border-hairline)]'
                  }`}
                >
                  <Icon size={26} weight="fill" aria-hidden="true" />
                </span>
                <span className="font-display text-[12px] font-bold text-[var(--text-primary)] leading-tight">
                  {b.label}
                </span>
                <span className="text-[12px] text-[var(--text-secondary)] leading-tight">
                  {b.sub}
                </span>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. "Maklumat kursus" disclosure button (About, Outcomes, Reviews; Q&A/Forum only for teen) */}
      <button
        type="button"
        data-testid="school-course-info-btn"
        onClick={onOpenCourseInfo}
        className="pressable w-full h-11 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--border-hairline)] text-[var(--text-primary)] font-display text-[13px] font-semibold flex items-center justify-between gap-2"
      >
        <span className="inline-flex items-center gap-2">
          <Info size={17} weight="duotone" className="text-[var(--accent-text)]" aria-hidden="true" />
          <span>{lang === 'ms' ? 'Maklumat kursus' : 'Course info'}</span>
        </span>
        <span className="text-[12px] text-[var(--text-secondary)]">
          {isKids
            ? lang === 'ms'
              ? 'Tentang · Hasil · Ulasan'
              : 'About · Outcomes · Reviews'
            : lang === 'ms'
            ? 'Tentang · Q&A · Forum'
            : 'About · Q&A · Forum'}
        </span>
      </button>
    </div>
  );
}

// Legacy alias kept for compatibility
export const KidsCourseMissionCard = KidsConceptCourseHome;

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
    <section data-testid="kids-dialogue-stage" className="kids-card">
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
        className="pressable p-3.5 flex items-center gap-3 cursor-pointer select-none"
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
                  className={`h-1.5 rounded-full transition-colors ${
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

          <span className="block text-[12px] font-medium text-[var(--text-muted)]">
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
            aria-label={lang === 'ms' ? (speaking ? 'Henti baca' : 'Dengar') : speaking ? 'Stop reading' : 'Listen'}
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
 * Quiz Stage: Non-overlapping inline Pulse & Owie Helper Bar (Group 3 rules).
 * - Strict conceptHint: ONLY shown when question.conceptHint is authored (NEVER derived!).
 * - Step 1: "Petunjuk Konsep" (only if conceptHint exists).
 * - Step 2: "Buang 1 jawapan salah" (never called 50/50; hidden on Professional Final Assessment).
 */
export function KidsQuizHelperBar({
  mood = 'quiz',
  lang = 'en',
  conceptHint = '',
  hintRevealed = false,
  onRevealConceptHint,
  canRemoveWrong = false,
  removeWrongUsed = false,
  onRequestRemoveWrong,
  isLatihan = false,
  extraStar = false,
}) {
  const [tapPulse, setTapPulse] = useState(false);
  const { speak } = useSpeechHelper(lang);

  const hasConceptHint = Boolean(conceptHint && String(conceptHint).trim());
  const showRemoveBtn = canRemoveWrong && (!hasConceptHint || hintRevealed);

  const avatarMood =
    mood === 'correct'
      ? 'celebrate'
      : mood === 'retry'
      ? 'encourage'
      : hintRevealed || removeWrongUsed
      ? 'thinking'
      : tapPulse
      ? 'talking'
      : 'idle';

  const message =
    mood === 'correct'
      ? isLatihan
        ? lang === 'ms'
          ? 'Latihan selesai! Pulse & Owie bangga dengan usaha kamu.'
          : 'Practice complete! Pulse & Owie are proud of your effort.'
        : extraStar
        ? lang === 'ms'
          ? '100% cubaan pertama! Kamu dapat Bintang Tambahan!'
          : '100% on the first try! You earned an Extra Star!'
        : lang === 'ms'
        ? 'Tahniah, lulus! Sedia untuk modul seterusnya?'
        : 'Well done, passed! Ready for the next module?'
      : mood === 'retry'
      ? lang === 'ms'
        ? 'Hampir tepat. Soalan yang salah akan kembali. Cuba lagi!'
        : 'Almost there. Missed questions will return. Try again!'
      : hintRevealed && hasConceptHint
      ? conceptHint
      : removeWrongUsed
      ? lang === 'ms'
        ? '1 jawapan salah telah dibuang. Pilih jawapan terbaik!'
        : '1 wrong answer removed. Pick your best choice!'
      : lang === 'ms'
      ? 'Perlukan bantuan? Pulse & Owie sedia membantu.'
      : 'Need a hand? Pulse & Owie are here to help.';

  const handleTapAvatar = () => {
    setTapPulse(true);
    speak(message);
    setTimeout(() => setTapPulse(false), 500);
  };

  return (
    <div data-testid="kids-quiz-helper" className="rounded-2xl bg-[var(--bg-subtle)]">
      <div className="p-3 space-y-2.5">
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

        {/* Step 1: Concept Hint (ONLY shown when question.conceptHint is authored) */}
        {hasConceptHint && !hintRevealed && mood === 'quiz' && (
          <button
            type="button"
            onClick={onRevealConceptHint}
            data-testid="quiz-concept-hint-btn"
            className="pressable w-full h-11 px-4 rounded-xl bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] text-[var(--accent-text)] font-display text-[13px] font-semibold inline-flex items-center justify-center gap-2"
          >
            <Lightbulb size={17} weight="fill" aria-hidden="true" />
            <span>{lang === 'ms' ? 'Petunjuk Konsep' : 'Concept Hint'}</span>
          </button>
        )}

        {/* Step 2: Remove 1 wrong answer (never called 50/50) */}
        {showRemoveBtn && mood === 'quiz' && (
          <button
            type="button"
            disabled={removeWrongUsed}
            onClick={onRequestRemoveWrong}
            data-testid="kids-hint-btn"
            className={`pressable w-full h-11 px-4 rounded-xl font-display text-[13px] font-semibold inline-flex items-center justify-center gap-2 transition-colors ${
              removeWrongUsed
                ? 'bg-[var(--success-tint)] text-[var(--success-text)]'
                : 'bg-[var(--bg-surface)] border border-[var(--accent-tint-border)] text-[var(--accent-text)]'
            }`}
          >
            {removeWrongUsed && <CheckCircle size={17} weight="fill" aria-hidden="true" />}
            <span>
              {removeWrongUsed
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
        className="pointer-events-auto pressable h-14 px-2.5 rounded-full bg-[var(--bg-surface)] border border-[var(--border-strong)] shadow-lg flex items-center justify-center"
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
