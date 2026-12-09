'use client';

/**
 * Text that hums with current: every few seconds the letters jitter in place
 * for a moment (with a faint red glow), then hold still, then again. Each
 * letter has its own small offset and timing, so it never moves as a block,
 * and no letter ever leaves its place. Letters from `redFrom` on are red.
 * CSS only ("electric" in globals.css); still with reduced motion.
 */
export function Electric({ text, redFrom }: { text: string; redFrom: number }) {
  return (
    <>
      {[...text].map((ch, i) =>
        ch === ' ' ? (
          ' '
        ) : (
          <span
            key={i}
            className={`electric ${i % 2 ? 'electric-b' : ''} ${i >= redFrom ? 'text-signal' : ''}`}
            style={{ animationDelay: `${(i % 3) * 0.03}s` }}
          >
            {ch}
          </span>
        ),
      )}
    </>
  );
}
