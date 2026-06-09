import { useEffect, useState } from 'react';

interface Props {
  words: string[];
  intervalMs?: number;
  className?: string;
}

/**
 * Cycles through `words` with a fade+slide animation, in place.
 * Used in the hero headline to make it feel alive.
 */
export function RotatingText({ words, intervalMs = 2500, className = '' }: Props) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (words.length < 2) return;
    const id = setInterval(() => setIndex(i => (i + 1) % words.length), intervalMs);
    return () => clearInterval(id);
  }, [words.length, intervalMs]);

  // Width based on the longest word — keeps layout stable
  const widest = words.reduce((m, w) => (w.length > m.length ? w : m), '');

  return (
    <span className={`relative inline-block align-bottom ${className}`}
      style={{ minWidth: `${widest.length * 0.62}ch` }}>
      {words.map((w, i) => (
        <span key={i}
          className={`absolute inset-0 transition-all duration-500 ease-out ${
            i === index
              ? 'opacity-100 translate-y-0'
              : i < index || (index === 0 && i === words.length - 1)
                ? 'opacity-0 -translate-y-3'
                : 'opacity-0 translate-y-3'
          }`}>
          {w}
        </span>
      ))}
      {/* invisible spacer to reserve height */}
      <span className="opacity-0 pointer-events-none select-none">{widest}</span>
    </span>
  );
}
