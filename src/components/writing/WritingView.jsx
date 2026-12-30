// Index only. The posts themselves live at real prerendered URLs (/writing/<slug>/)
// so they can be indexed and ranked on their own — rendering the full text here too
// would just be the same content at a second URL.

import { m } from 'framer-motion';
import { POSTS } from './posts';

// Real posts on dev.to, newest first. Permalinks, checked 2026-12-30.
const DEVTO = [
  { date: '2026-12-30', title: 'Opening a 1 GB JSON file in a browser tab, with Blood and WebAssembly', url: 'https://dev.to/eladser/opening-a-1-gb-json-file-in-a-browser-tab-with-blood-and-webassembly-5d95' },
  { date: '2026-12-24', title: 'Which local model can run a coding agent on your card? mtop 1.9 tests it', url: 'https://dev.to/eladser/which-local-model-can-run-a-coding-agent-on-your-card-mtop-19-tests-it-5dd1' },
  { date: '2026-12-10', title: 'Did the agent run the tests? Seerlens 1.8 flags edits nothing checked', url: 'https://dev.to/eladser/did-the-agent-run-the-tests-seerlens-18-flags-edits-nothing-checked-h8a' },
  { date: '2026-12-08', title: 'Cache hits and misses on every request in an ASP.NET Core debug dashboard', url: 'https://dev.to/eladser/cache-hits-and-misses-on-every-request-in-an-aspnet-core-debug-dashboard-4o06' },
  { date: '2026-12-07', title: 'Your local LLM server in Grafana: mtop 1.8', url: 'https://dev.to/eladser/your-local-llm-server-in-grafana-mtop-18-13en' },
  { date: '2026-12-02', title: 'Dapper queries in an ASP.NET Core debug dashboard, without wrapping your connections', url: 'https://dev.to/eladser/dapper-queries-in-an-aspnet-core-debug-dashboard-without-wrapping-your-connections-33dj' },
  { date: '2026-12-02', title: 'How much context still fits on your GPU? mtop 1.7 works it out', url: 'https://dev.to/eladser/how-much-context-still-fits-on-your-gpu-mtop-17-works-it-out-55ap' },
  { date: '2026-12-01', title: 'Diffing two runs of the same AI agent', url: 'https://dev.to/eladser/diffing-two-runs-of-the-same-ai-agent-4a41' },
  { date: '2026-11-17', title: 'Why is my local model slow? mtop 1.6 tries to tell you', url: 'https://dev.to/eladser/why-is-my-local-model-slow-mtop-16-tries-to-tell-you-2cnc' },
  { date: '2026-11-17', title: 'An N+1 query looks like a staircase', url: 'https://dev.to/eladser/an-n1-query-looks-like-a-staircase-54pi' },
  { date: '2026-06-13', title: "Don't mutate CommandText in an EF Core interceptor (a mistake I shipped)", url: 'https://dev.to/eladser/dont-mutate-commandtext-in-an-ef-core-interceptor-a-mistake-i-shipped-51o5' },
  { date: '2026-06-07', title: 'I built a local Network tab for LLM calls (with evals), in .NET', url: 'https://dev.to/eladser/i-built-a-local-network-tab-for-llm-calls-with-evals-in-net-4b2h' },
];

export function WritingView({ onNext }) {
  return (
    <div className="max-w-2xl w-full">
      <m.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-10">
        <h1 className="text-2xl sm:text-3xl font-bold mb-2 text-white">Writing</h1>
        <p className="text-base text-zinc-300">Occasional notes. Mostly things that cost me an evening.</p>
      </m.div>

      {POSTS.map((post, i) => (
        <m.a
          key={post.slug}
          href={`/writing/${post.slug}/`}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 + i * 0.05 }}
          className="group block pb-8 mb-8 border-b border-white/10"
        >
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-3 font-mono text-[11px] text-zinc-500">
            <time dateTime={post.date}>
              {new Date(post.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}
            </time>
            <span className="text-zinc-700" aria-hidden="true">·</span>
            <span>{post.readingTime}</span>
            <span className="text-zinc-700" aria-hidden="true">·</span>
            {post.tags.map((t, n) => (
              <span key={t} className="text-[#4ECDC4]">
                {n > 0 && <span className="text-zinc-700 mr-3" aria-hidden="true">·</span>}
                {t}
              </span>
            ))}
          </div>

          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white leading-[1.2] mb-2 transition-colors group-hover:text-[#4ECDC4]">
            {post.title}
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed mb-3">{post.dek}</p>
          <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 transition-colors group-hover:text-[#4ECDC4]">
            read
            <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
          </span>
        </m.a>
      ))}

      <m.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.25 }} className="mt-2 mb-10">
        <h2 className="font-mono text-[11px] uppercase tracking-[0.24em] text-zinc-500 mb-4">
          Elsewhere — <a href="https://dev.to/eladser" target="_blank" rel="noopener noreferrer" className="hover:text-[#4ECDC4] transition-colors lowercase tracking-normal">dev.to/eladser</a>
        </h2>
        {DEVTO.map((p) => (
          <a
            key={p.url}
            href={p.url}
            target="_blank"
            rel="noopener noreferrer"
            className="group flex items-baseline gap-3 py-1.5"
          >
            <time dateTime={p.date} className="font-mono text-[10px] text-zinc-600 shrink-0 w-[76px] tabular-nums">{p.date}</time>
            <span className="text-sm text-zinc-400 group-hover:text-[#4ECDC4] transition-colors leading-snug">{p.title}</span>
          </a>
        ))}
      </m.div>

      {onNext}
    </div>
  );
}
