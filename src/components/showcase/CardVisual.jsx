import { useEffect, useRef } from 'react';

// One small real visual per non-featured project card — each shows the actual
// thing the tool does, in about 70px. Pure CSS animation (keyframes in
// index.css), so the global reduced-motion rule freezes all of them. The lava
// strip is the one video, and checks reduced motion itself.

const BOX = 'relative h-[72px] mb-4 rounded border border-white/[0.07] bg-black/30 overflow-hidden font-mono select-none pointer-events-none';

function ConfigDiff() {
  return (
    <div className={`${BOX} px-3 py-2 text-[10px] leading-[1.6]`} aria-hidden="true">
      <div className="grid grid-cols-[1fr_14px_1fr] gap-x-2 text-zinc-500">
        <span className="rounded-sm px-1 -mx-1" style={{ animation: 'cvPulse 3s infinite' }}>
          timeout: <span className="text-red-400/80 line-through">30</span>
        </span>
        <span className="text-zinc-600">→</span>
        <span className="rounded-sm px-1 -mx-1" style={{ animation: 'cvPulse 3s infinite' }}>
          timeout: <span className="text-[#4ECDC4]">45</span>
        </span>
        <span>retries: 3</span>
        <span className="text-zinc-700">=</span>
        <span>retries: 3 <span className="text-zinc-700">(moved)</span></span>
        <span>tls: true</span>
        <span className="text-zinc-700">=</span>
        <span>"true" <span className="text-zinc-700">(coerced)</span></span>
      </div>
    </div>
  );
}

function CsharpTicker() {
  return (
    <div className={`${BOX} px-3 py-2 text-[10px] leading-[1.7]`} aria-hidden="true">
      <div className="text-zinc-500">{'{ "user_id": 7, "is_admin": false }'}</div>
      <div className="text-zinc-600 my-0.5">↓ json → c#</div>
      <div
        className="text-[#4ECDC4] whitespace-nowrap overflow-hidden border-r border-[#4ECDC4]/70"
        style={{ width: 0, animation: 'cvType 7s steps(31, end) infinite' }}
      >
        public int UserId {'{ get; set; }'}
      </div>
    </div>
  );
}

function ScoreRing() {
  return (
    <div className={`${BOX} flex items-center gap-4 px-4`} aria-hidden="true">
      <svg width="56" height="56" viewBox="0 0 56 56" className="-rotate-90 shrink-0">
        <circle cx="28" cy="28" r="24" fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="4" />
        <circle
          cx="28" cy="28" r="24" fill="none"
          stroke="#a78bfa" strokeWidth="4" strokeLinecap="round"
          strokeDasharray="150.8"
          style={{ animation: 'cvRing 8s ease-in-out infinite' }}
        />
      </svg>
      <div className="text-[10px] leading-[1.7]">
        <div className="text-white text-sm tabular-nums">2847 <span className="text-zinc-500 text-[10px]">M+ score</span></div>
        <div className="text-zinc-500">next upgrade: <span className="text-purple-300">+14 from a +10 key</span></div>
      </div>
    </div>
  );
}

const ERAS = [
  { y: '1996', style: { color: '#00e000', fontFamily: 'serif', background: '#1a1a1a' } },
  { y: '1999', style: { color: '#ffcc00', fontFamily: 'serif', background: '#00007a' } },
  { y: '2001', style: { color: '#fff', fontFamily: 'sans-serif', background: '#e2541f', fontStyle: 'italic' } },
  { y: '2004', style: { color: '#1a3c6e', fontFamily: 'sans-serif', background: 'linear-gradient(#dce9f7, #b7d0ea)' } },
  { y: '2007', style: { color: '#fff', fontFamily: 'sans-serif', background: 'linear-gradient(#5a9bd4, #2a5d9c)', borderRadius: 8, textShadow: '0 1px 2px rgba(0,0,0,.5)' } },
  { y: '2012', style: { color: '#fff', fontFamily: 'sans-serif', background: '#428bca', borderRadius: 4 } },
  { y: '2020', style: { color: '#e8e8e8', fontFamily: 'sans-serif', background: '#111827', borderRadius: 10, border: '1px solid #374151' } },
  { y: '2026', style: { color: '#4ECDC4', fontFamily: 'monospace', background: '#0a0a0a', borderRadius: 6, border: '1px solid rgba(78,205,196,.4)' } },
];

function EraFlipbook() {
  return (
    <div className={`${BOX} flex items-center px-4 gap-4`} aria-hidden="true">
      <div className="relative flex-1 h-[44px]">
        {ERAS.map((e, i) => (
          <div
            key={e.y}
            className="absolute inset-0 flex items-center justify-center text-xs tracking-wide opacity-0"
            style={{ ...e.style, animation: `cvEra 9.6s infinite`, animationDelay: `${i * 1.2}s` }}
          >
            HALCYON AIRWAYS — {e.y}
          </div>
        ))}
      </div>
    </div>
  );
}

function RequestTimeline() {
  const rows = [
    { label: 'GET /orders', w: '92%', c: 'bg-zinc-500/60', d: '0s' },
    { label: 'SELECT … FROM orders', w: '34%', c: 'bg-[#4ECDC4]/60', d: '0.35s' },
    { label: 'SELECT … WHERE id = @p0', w: '58%', c: 'bg-red-400/55', d: '0.7s', chip: 'N+1 ×12' },
    { label: 'POST api.stripe.com', w: '46%', c: 'bg-purple-400/50', d: '1.05s' },
  ];
  return (
    <div className={`${BOX} px-3 py-2`} aria-hidden="true">
      {rows.map((r) => (
        <div key={r.label} className="flex items-center gap-2 h-[14px]">
          <span className="w-[140px] shrink-0 truncate text-[9px] text-zinc-500">{r.label}</span>
          <span
            className={`h-[5px] rounded-full ${r.c} origin-left`}
            style={{ width: r.w, animation: 'cvBar 6s ease-out infinite', animationDelay: r.d }}
          />
          {r.chip && <span className="text-[8px] text-red-400 shrink-0">{r.chip}</span>}
        </div>
      ))}
    </div>
  );
}

function FlightMap() {
  const flights = [
    { path: 'M 10 58 Q 90 6 170 30', dur: '9s', delay: '0s' },
    { path: 'M 30 14 Q 130 40 230 20', dur: '12s', delay: '-4s' },
    { path: 'M 200 62 Q 150 20 60 10', dur: '10s', delay: '-7s' },
  ];
  return (
    <div className={`${BOX}`} aria-hidden="true">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 240 72" preserveAspectRatio="none">
        {flights.map((f) => (
          <path key={f.path} d={f.path} fill="none" stroke="rgba(125,211,252,0.18)" strokeDasharray="3 4" strokeWidth="1" />
        ))}
      </svg>
      {flights.map((f) => (
        <span
          key={f.path}
          className="absolute w-[5px] h-[5px] rounded-full bg-sky-300"
          style={{ offsetPath: `path("${f.path}")`, animation: `cvFly ${f.dur} linear infinite`, animationDelay: f.delay }}
        />
      ))}
      <span className="absolute right-2 top-2 text-[9px] text-sky-300/80 border border-sky-300/30 rounded px-1">
        LY315 · delay +12m
      </span>
    </div>
  );
}

// Shares of the shop export in onegig's README, in onegig's own colours.
const BLOCKS = [
  { name: 'orders', size: '552 MB', bg: '#0f5c4d', fg: '#fff', at: { left: 0, top: 0, width: '56%', height: '100%' } },
  { name: 'photos', size: '264 MB', bg: '#d93a1e', fg: '#fff', at: { left: '56%', top: 0, width: '27%', height: '100%' } },
  { name: 'reviews', size: '96 MB', bg: '#f5b82e', fg: '#14202b', at: { left: '83%', top: 0, width: '17%', height: '57%' } },
  { name: '', size: '', bg: '#2a4bb0', fg: '#fff', at: { left: '83%', top: '57%', width: '17%', height: '43%' } },
];

function SizeMap() {
  return (
    <div className={BOX} aria-hidden="true">
      {BLOCKS.map((b, i) => (
        <div key={b.bg} className="absolute p-px" style={b.at}>
          <div
            className="h-full px-1.5 py-1 overflow-hidden origin-left text-[9px] leading-[1.35]"
            style={{ background: b.bg, color: b.fg, animation: 'cvBar 8s ease-out infinite', animationDelay: `${i * 0.25}s` }}
          >
            {b.name}
            <div className="opacity-80">{b.size}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

// A strip of the spillway clip, loaded once the card is on screen.
function LavaStrip() {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // a blocked autoplay leaves the poster up
    const io = new IntersectionObserver(([e]) => (e.isIntersecting ? v.play().catch(() => {}) : v.pause()));
    io.observe(v);
    return () => io.disconnect();
  }, []);
  const src = `${import.meta.env.BASE_URL}spillway-strip`;
  return (
    <div className={BOX} aria-hidden="true">
      <video ref={ref} src={`${src}.mp4`} poster={`${src}.webp`} className="w-full h-full object-cover" muted loop playsInline preload="none" tabIndex={-1} />
    </div>
  );
}

const VISUALS = {
  spillway: LavaStrip,
  onegig: SizeMap,
  simpleconfigdiff: ConfigDiff,
  'dotnet-tools': CsharpTicker,
  'wow-tools': ScoreRing,
  y2k: EraFlipbook,
  'debug-dashboard': RequestTimeline,
  aerolens: FlightMap,
};

export function CardVisual({ id }) {
  const V = VISUALS[id];
  return V ? <V /> : null;
}
