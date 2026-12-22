import React from 'react';
import { Sparkle } from '@phosphor-icons/react';
import pulseOwieImg from '../assets/pulse-owie.jpg';

const KSSR_COURSE_IDS = new Set(['web-19', 'web-20', 'web-21']);

export function isKidsPrimaryCourse(course) {
  if (!course) return false;
  return (
    KSSR_COURSE_IDS.has(course.id) ||
    /kssr/i.test(`${course.badgeCode || ''} ${course.title || ''}`)
  );
}

export function KidsMascotBanner({ variant = 'intro', lang = 'en', completedCount = 0, totalChapters = 0 }) {
  const copy = {
    intro:
      lang === 'ms'
        ? 'Hai! Saya Pulse dan ini Owie. Jom teroka Matematik KSSR dan kumpul bintang bersama!'
        : "Hi! I'm Pulse and this is Owie. Let's explore KSSR Math and collect stars together!",
    lesson:
      completedCount > 0
        ? lang === 'ms'
          ? `Hebat! ${completedCount}/${totalChapters} bab siap. Pulse & Owie bangga dengan kamu!`
          : `Awesome! ${completedCount}/${totalChapters} chapters done. Pulse & Owie are cheering for you!`
        : lang === 'ms'
        ? 'Jom baca nota ringkas dan cuba aktiviti seronok bersama Pulse & Owie!'
        : "Let's read the short notes and try the fun activity with Pulse & Owie!",
    quiz:
      lang === 'ms'
        ? 'Masa kuiz! Pulse & Owie yakin kamu pasti boleh!'
        : 'Quiz time! Pulse & Owie know you got this!',
  };

  return (
    <div
      data-testid="kids-mascot-banner"
      className="rounded-2xl bg-[var(--warm-tint)] border-2 border-[var(--warm-border)] p-3 flex items-center gap-3 shadow-xs"
    >
      <img
        src={pulseOwieImg}
        alt="Pulse and Owie"
        className="w-12 h-12 rounded-full object-cover border-2 border-[var(--accent-primary)] bg-[#f3f0ff] shrink-0"
      />
      <div className="min-w-0 flex-1">
        <div className="inline-flex items-center gap-1 text-[10.5px] font-display font-bold uppercase tracking-wide text-[var(--accent-text)]">
          <Sparkle size={12} weight="fill" aria-hidden="true" />
          <span>{lang === 'ms' ? 'Pulse & Owie · Zon Ceria KSSR' : 'Pulse & Owie · KSSR Fun Zone'}</span>
        </div>
        <p className="text-[12.5px] leading-snug font-medium text-[var(--warm-text)] mt-0.5">
          {copy[variant] || copy.intro}
        </p>
      </div>
    </div>
  );
}
