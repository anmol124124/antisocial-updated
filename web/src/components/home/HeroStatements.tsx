'use client';

import { useEffect, useState } from 'react';

import type { Statement } from '@/lib/hero';

const SEP = ' · ';
const TYPE_MS = 62;
const DELETE_MS = 34;
const HOLD_MS = 2500;
const START_DELAY_MS = 550;
const BETWEEN_MS = 380;

const full = (s: Statement) => `${s.lead}${SEP}${s.reply}`;

/** How much two lines share at the start ("Not anti-"), so only the words that change are deleted. */
function sharedStart(a: string, b: string): number {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return i;
}

/**
 * The line under the hero headline (Home Hero brief, Dec 2026): it types a
 * statement, holds it for about 2.5 seconds, backspaces the words that change,
 * types the next and loops, with a blinking cursor. First half white, second
 * half red. One line on desktop; on phones the red half sits on a second line.
 *
 * The longest statement is laid out invisibly underneath, so the box keeps a
 * fixed size (centred under the headline) and the headline and buttons never
 * move; the text types from the box's left edge, so it doesn't drift. It starts after the
 * first-visit intro; with reduced motion the first statement simply shows.
 * Screen readers get every statement as plain text instead.
 */
export function HeroStatements({ statements }: { statements: Statement[] }) {
  const lines = statements.map(full);
  const [index, setIndex] = useState(0);
  const [count, setCount] = useState(lines[0]?.length ?? 0);
  const [phase, setPhase] = useState<'waiting' | 'typing' | 'holding' | 'deleting' | 'still'>('waiting');

  // Start once the intro is over (or straight away), or stay still for reduced motion.
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setPhase('still');
      return;
    }
    let timer: ReturnType<typeof setTimeout>;
    const begin = () => {
      timer = setTimeout(() => {
        setCount(0);
        setPhase('typing');
      }, START_DELAY_MS);
    };
    if (document.documentElement.classList.contains('intro')) {
      window.addEventListener('ast:intro-done', begin, { once: true });
    } else {
      begin();
    }
    return () => {
      clearTimeout(timer);
      window.removeEventListener('ast:intro-done', begin);
    };
  }, []);

  useEffect(() => {
    const line = lines[index] ?? '';
    const next = lines[(index + 1) % lines.length] ?? '';
    let timer: ReturnType<typeof setTimeout> | undefined;
    if (phase === 'typing') {
      timer = count < line.length
        ? setTimeout(() => setCount((c) => c + 1), TYPE_MS + Math.random() * 30)
        : setTimeout(() => setPhase('holding'), 0);
    } else if (phase === 'holding' && lines.length > 1) {
      timer = setTimeout(() => setPhase('deleting'), HOLD_MS);
    } else if (phase === 'deleting') {
      const keep = sharedStart(line, next);
      timer = count > keep
        ? setTimeout(() => setCount((c) => c - 1), DELETE_MS)
        : setTimeout(() => {
            setIndex((i) => (i + 1) % lines.length);
            setPhase('typing');
          }, BETWEEN_MS);
    }
    return () => clearTimeout(timer);
    // `lines` is derived from props that don't change while the page is open.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase, count, index]);

  if (!lines.length) return null;
  const longest = statements.reduce((a, b) => (full(b).length > full(a).length ? b : a));
  // Before it starts, the first statement in full: hidden by CSS while JavaScript
  // is about to type it, simply shown without JavaScript.
  const shown = phase === 'waiting' || phase === 'still' ? lines[0] : lines[index].slice(0, count);

  return (
    <span className="hero-statement inline-grid" data-ready={phase !== 'waiting'}>
      <span className="sr-only">{statements.map(full).join('. ')}.</span>
      {/* Holds the space of the longest statement, invisibly. */}
      <span aria-hidden className="invisible col-start-1 row-start-1">
        <Parts text={full(longest)} lead={longest.lead} />
        <Cursor />
      </span>
      <span aria-hidden className="hero-typed col-start-1 row-start-1 justify-self-start text-left">
        <Parts text={shown} lead={statements[phase === 'still' ? 0 : index].lead} />
        <Cursor />
      </span>
    </span>
  );
}

/** The typed text split into its white half, the separator (a line break on phones) and its red half. */
function Parts({ text, lead }: { text: string; lead: string }) {
  const white = text.slice(0, lead.length);
  const sep = text.slice(lead.length, lead.length + SEP.length);
  const red = text.slice(lead.length + SEP.length);
  return (
    <>
      <span className="text-white">{white}</span>
      {sep && (
        <>
          <span className="hidden text-white sm:inline">{sep}</span>
          <br className="sm:hidden" />
        </>
      )}
      {red && <span className="text-signal">{red}</span>}
    </>
  );
}

function Cursor() {
  return (
    <span
      aria-hidden
      className="ml-[0.06em] inline-block h-[0.86em] w-[0.07em] translate-y-[0.1em] bg-signal align-baseline animate-[blink_1s_steps(1)_infinite]"
    />
  );
}
