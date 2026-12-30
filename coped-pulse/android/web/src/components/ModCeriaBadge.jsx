import React from 'react';
import { isModCeria } from '../config/learningConfig';

export function ModCeriaBadge({ course }) {
  if (!isModCeria(course)) return null;
  return (
    <span data-testid="mod-ceria-badge" className="px-2.5 py-0.5 rounded-full bg-[#0369A1] text-white text-[11px] font-display font-semibold">
      <span aria-hidden="true">🌈</span> Mod Ceria
    </span>
  );
}
