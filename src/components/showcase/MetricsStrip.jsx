// Thin row of real numbers (lives in the catch band under the hero). Downloads
// and stars are fetched live (same sessionStorage caching idea as useGitHubStars);
// the release count is year-scoped and only goes up, re-checked 2026-12-05.

import { useEffect, useState } from 'react';
import { PROJECTS } from '../../data/projects';

const RELEASES_2026 = 41;
const TTL_MS = 30 * 60 * 1000;

function useMetric(key, fetcher, fallback) {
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
  }, [key, fetcher]);
  return v;
}

async function fetchStars() {
  const r = await fetch('https://api.github.com/users/eladser/repos?per_page=100');
  if (!r.ok) return null;
  const repos = await r.json();
  return repos.reduce((s, x) => s + (x.stargazers_count || 0), 0);
}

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
  const nuget = useMetric('m-nuget', fetchNuget, 6478);
  const stars = useMetric('m-stars', fetchStars, 56);
  const live = PROJECTS.filter((p) => p.links.live).length;

  return (
    <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1.5 font-mono text-[11px] text-zinc-500 border-y border-white/10 py-2.5">
      <a
        href="https://www.nuget.org/profiles/eladser"
        target="_blank"
        rel="noopener noreferrer"
        className="hover:text-zinc-300 transition-colors"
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
        className="hover:text-zinc-300 transition-colors"
      >
        ★ <Num>{stars.toLocaleString()}</Num> on GitHub
      </a>
    </div>
  );
}
