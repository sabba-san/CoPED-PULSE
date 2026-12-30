import { useState } from 'react';

const COLORS = ['#F43F5E', '#F59E0B', '#22C55E', '#0EA5E9', '#A855F7', '#FACC15'];

/** One burst when it mounts. Give it a new key to play it again. CSS hides it when reduced motion is on. */
export default function Confetti() {
    const [pieces] = useState(() =>
        Array.from({ length: 24 }, (_, i) => ({
            left: `${Math.random() * 100}%`,
            backgroundColor: COLORS[i % COLORS.length],
            animationDelay: `${Math.random() * 0.25}s`,
            '--drift': `${Math.round((Math.random() - 0.5) * 120)}px`,
        }))
    );

    return (
        <div className="confetti pointer-events-none fixed inset-0 z-[60] overflow-hidden" aria-hidden="true">
            {pieces.map((style, i) => (
                <span key={i} style={style} />
            ))}
        </div>
    );
}
