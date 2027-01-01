// Thin row of real numbers (lives in the catch band under the hero). Downloads
// and stars are fetched live (same sessionStorage caching idea as useGitHubStars);
// the release count is year-scoped and only goes up, re-checked 2026-12-05.

import { useEffect, useRef, useState } from 'react';
import { useInView } from 'framer-motion';
import { fetchStars } from '../../hooks/useGitHubStars';
import { PROJECTS } from '../../data/projects';

const RELEASES_2026 = 41;
const TTL_MS = 30 * 60 * 1000;

function useMetric(key, fetcher, fallback, enabled) {
  const [v, setV] = useState(() => {
    try {
      const raw = sessionStorage.getItem(key);
      if (raw) {
        const { v: val, ts } = JSON.parse(raw);
        if (Date.now() - ts < TTL_MS) return val;
      }
    } catch { /* fine */ }
    return fallback;
  });
  useEffect(() => {
    if (!enabled) return;
    try {
      const raw = sessionStorage.getItem(key);
      if (raw && Date.now() - JSON.parse(raw).ts < TTL_MS) return;
    } catch { /* fine */ }
    let cancelled = false;
    fetcher()
      .then((n) => {
        if (cancelled || !n) return;
        try { sessionStorage.setItem(key, JSON.stringify({ v: n, ts: Date.now() })); } catch { /* fine */ }
        setV(n);
      })
      .catch(() => { /* fallback already shown */ });
    return () => { cancelled = true; };
  }, [key, fetcher, enabled]);
  return v;
}

const sumStars = async () => {
  const all = await fetchStars();
  return all && Object.values(all).reduce((a, b) => a + b, 0);
};

async function fetchNuget() {
  const sums = await Promise.all(
    ['seerlens', 'aspnetdebugdashboard'].map(async (prefix) => {
      const r = await fetch(`https://azuresearch-usnc.nuget.org/query?q=${prefix}&take=20`);
      if (!r.ok) return 0;
      const d = await r.json();
      return d.data
        .filter((p) => p.id.toLowerCase().startsWith(prefix))
        .reduce((s, p) => s + (p.totalDownloads || 0), 0);
    })
  );
  return sums[0] + sums[1];
}

const Num = ({ children }) => <span className="text-[#4ECDC4] tabular-nums">{children}</span>;

export function MetricsStrip() {
  // It sits below the whole hero, so nothing is fetched until someone gets there
  const ref = useRef(null);
  const seen = useInView(ref, { once: true });
  const nuget = useMetric('m-nuget', fetchNuget, 12042, seen);
  const stars = useMetric('m-stars', sumStars, 61, seen);
  const live = PROJECTS.filter((p) => p.links.live).length;

  return (
    <div ref={ref} className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[11px] text-zinc-500 border-y border-white/10 py-2.5">
      <a
        href="https://www.nuget.org/profiles/eladser"
        target="_blank"
        rel="noopener noreferrer"
        className="py-2 -my-2 hover:text-zinc-300 transition-colors"
      >
        <Num>{nuget.toLocaleString()}</Num> NuGet downloads
      </a>
      <span className="text-zinc-700" aria-hidden="true">·</span>
      <span><Num>{RELEASES_2026}</Num> releases in 2026</span>
      <span className="text-zinc-700" aria-hidden="true">·</span>
      <span><Num>{live}</Num> live demos</span>
      <span className="text-zinc-700" aria-hidden="true">·</span>
      <a
        href="https://github.com/eladser"
        target="_blank"
        rel="noopener noreferrer"
        className="py-2 -my-2 hover:text-zinc-300 transition-colors"
      >
        ★ <Num>{stars.toLocaleString()}</Num> on GitHub
      </a>
    </div>
  );
}
