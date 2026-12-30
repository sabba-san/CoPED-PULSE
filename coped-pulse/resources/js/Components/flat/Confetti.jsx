import { useMemo } from 'react';

const COLORS = ['#10B981', '#F59E0B', '#2563EB', '#EF4444', '#8B5CF6', '#EC4899'];

/**
 * A one-off burst of flat confetti. Mount it (or change its `burst` key) to play it again;
 * it ignores pointer events so it never blocks what is underneath.
 */
export default function Confetti({ burst = 0, pieces = 70 }) {
    const items = useMemo(
        () =>
            Array.from({ length: pieces }, (_, i) => {
                // Pop straight up from the bottom edge in a narrow fan, then drift back down.
                const spread = (Math.random() - 0.5) * 2; // -1..1
                const power = 260 + Math.random() * 220;
                return {
                    id: i,
                    color: COLORS[i % COLORS.length],
                    width: 6 + Math.random() * 6,
                    height: 8 + Math.random() * 8,
                    round: i % 4 === 0,
                    x: spread * (120 + Math.random() * 240),
                    peak: -power,
                    fall: -power * 0.25 + 40 + Math.random() * 80,
                    rotate: (Math.random() - 0.5) * 900,
                    delay: Math.random() * 0.12,
                    duration: 1.4 + Math.random() * 0.9,
                };
            }),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [burst, pieces]
    );

    return (
        <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
            {items.map((piece) => (
                <span
                    key={piece.id}
                    className="confetti-piece"
                    style={{
                        width: piece.width,
                        height: piece.height,
                        backgroundColor: piece.color,
                        borderRadius: piece.round ? '9999px' : '2px',
                        '--confetti-x': `${piece.x}px`,
                        '--confetti-peak': `${piece.peak}px`,
                        '--confetti-fall': `${piece.fall}px`,
                        '--confetti-rotate': `${piece.rotate}deg`,
                        '--confetti-delay': `${piece.delay}s`,
                        '--confetti-duration': `${piece.duration}s`,
                    }}
                />
            ))}
        </div>
    );
}
