// Star counts for all repos from one request, shared by the project cards and the
// metrics strip. Cached for the tab for 30 minutes.

import { useEffect, useState } from 'react';

const KEY = 'gh-stars';
const TTL_MS = 30 * 60 * 1000;
let pending = null;

function readCache() {
  try {
    const { stars, ts } = JSON.parse(sessionStorage.getItem(KEY));
    return Date.now() - ts < TTL_MS ? stars : null;
  } catch { return null; }
}

// { 'eladser/mtop': 14, ... }, or null when GitHub errors or rate-limits
export function fetchStars() {
  const cached = readCache();
  if (cached) return Promise.resolve(cached);
  pending ??= fetch('https://api.github.com/users/eladser/repos?per_page=100')
    .then((r) => (r.ok ? r.json() : null))
    .then((repos) => {
      if (!repos) return null;
      const stars = Object.fromEntries(repos.map((r) => [r.full_name, r.stargazers_count]));
      try { sessionStorage.setItem(KEY, JSON.stringify({ stars, ts: Date.now() })); } catch { /* quota or disabled */ }
      return stars;
    })
    .catch(() => null)
    .finally(() => { pending = null; });
  return pending;
}

export function useGitHubStars(repo) {
  const [stars, setStars] = useState(() => readCache()?.[repo]);

  useEffect(() => {
    let alive = true;
    fetchStars().then((all) => { if (alive && all) setStars(all[repo]); });
    return () => { alive = false; };
  }, [repo]);

  return stars;
}
