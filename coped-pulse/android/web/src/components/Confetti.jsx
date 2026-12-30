import React, { useEffect, useMemo, useState } from 'react';

const COLORS = ['#f43f5e', '#f59e0b', '#22c55e', '#0ea5e9', '#a855f7', '#facc15'];

/** One-shot confetti burst for Mod Ceria courses. CSS hides it when the device asks for less motion. */
export function Confetti() {
  const [visible, setVisible] = useState(true);
  const pieces = useMemo(
    () =>
      Array.from({ length: 24 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        drift: `${Math.round((Math.random() - 0.5) * 120)}px`,
        delay: `${Math.random() * 0.25}s`,
        color: COLORS[i % COLORS.length],
      })),
    []
  );

  useEffect(() => {
    const timer = setTimeout(() => setVisible(false), 1800);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div className="confetti fixed inset-0 z-[60] pointer-events-none overflow-hidden" aria-hidden="true">
      {pieces.map((p, i) => (
        <span
          key={i}
          style={{ left: p.left, backgroundColor: p.color, animationDelay: p.delay, '--drift': p.drift }}
        />
      ))}
    </div>
  );
}
