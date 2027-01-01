// Character-by-character snippet typing for the active chapter.
// Restarts when the chapter changes. 30ms/char, +50ms after punctuation, +100ms on newline.

import { useEffect, useState, useMemo } from 'react';

function activeIndex(p) {
  // Switch at the bridge midpoints, while the stream is faded out (see below)
  if (p < 0.40) return 0;
  if (p < 0.75) return 1;
  return 2;
}

// Bell over the two bridge windows — the stream clears out so the caption owns the
// beat (they used to collide: caption max-w-2xl centered vs stream max-w-lg right).
function bridgeBell(p) {
  if (p >= 0.30 && p <= 0.50) return Math.sin(((p - 0.30) / 0.20) * Math.PI);
  if (p >= 0.65 && p <= 0.85) return Math.sin(((p - 0.65) / 0.20) * Math.PI);
  return 0;
}

export function TerminalStream({ chapters, progress }) {
  const idx = useMemo(() => activeIndex(progress), [progress]);
  const snippet = chapters[idx].snippet;
  const full = useMemo(() => snippet.join('\n'), [snippet]);
  const [shown, setShown] = useState('');

  useEffect(() => {
    setShown('');
    let i = 0;
    let cancelled = false;
    const tick = () => {
      if (cancelled || i >= full.length) return;
      const ch = full[i];
      setShown((s) => s + ch);
      i++;
      let delay = 30;
      if (ch === '\n') delay = 100;
      else if (/[.,;:)}]/.test(ch)) delay = 80;
      setTimeout(tick, delay);
    };
    const start = setTimeout(tick, 250);
    return () => { cancelled = true; clearTimeout(start); };
  }, [full]);

  // Tail fade: clear out for the FuturePrompt at the end of the hero
  const tailFade = progress > 0.90 ? Math.max(0, 1 - (progress - 0.90) / 0.05) : 1;
  const fade = tailFade * (1 - bridgeBell(progress));

  return (
    // Wide windows only: below that the machines need the corner.
    // Fixed box, text anchored top-left so typing grows downward into empty space.
    // Bottom-anchored growth pushed every line up per newline — this one element
    // was the page's entire CLS (0.129 across a chapter).
    <div
      className="hidden min-[1800px]:block absolute bottom-10 right-10 w-[32rem] h-[120px] font-mono text-xs leading-relaxed text-white/75 pointer-events-none select-none whitespace-pre"
      style={{ opacity: fade }}
    >
      <span className="text-[#4ECDC4]/70">{'>'} </span>
      <span>{shown}</span>
      <span className="inline-block w-[7px] h-[1em] align-[-2px] bg-[#4ECDC4]/80 ml-px animate-pulse" />
    </div>
  );
}
