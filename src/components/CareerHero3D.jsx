// Pinned scroll hero: one Blender-rendered camera move through three real career chapters
// (Elbit → KLA → WEM) and an empty fourth bay. HeroFilm shows the frame for the current
// scroll position; the text layers sit over it and read their timing from filmTimeline.

import { useRef, useState, useCallback } from 'react';
import { CAREER, HERO_PIN_DISTANCE } from '../data/career';
import { HeroFilm } from './career-hero/HeroFilm';
import { frameAt, layerAt, timelineOpacity, yearLift } from './career-hero/filmTimeline';
import { HudOverlay } from './career-hero/HudOverlay';
import { TerminalStream } from './career-hero/TerminalStream';
import { YearTicker } from './career-hero/YearTicker';
import { TimelineIndicator } from './career-hero/TimelineIndicator';
import { BridgeCaption } from './career-hero/BridgeCaption';
import { FuturePrompt } from './career-hero/FuturePrompt';
import { useScrollProgress } from './career-hero/useScrollProgress';

// Also reserved as real page height below, so ScrollTrigger's pin doesn't have to
// insert a spacer after first paint.
const PIN_DISTANCE = HERO_PIN_DISTANCE;

export function CareerHero3D({ scroller, onNext }) {
  const containerRef = useRef(null);
  const progress = useScrollProgress(containerRef, { distance: PIN_DISTANCE, scroller });
  const [ready, setReady] = useState(false);
  const onReady = useCallback(() => setReady(true), []);
  // While the film is still downloading, text waits with the picture instead of running ahead
  const [loaded, setLoaded] = useState(0);
  const frame = Math.min(frameAt(progress), loaded);
  const at = (layer) => layerAt(layer, frame);

  return (
    // Outer shell reserves the pin's scroll distance from first paint. With
    // pinSpacing:false, ScrollTrigger then only switches the section to fixed/transform
    // and never touches document flow — on a real network the hero chunk mounts after
    // first paint, so a spacer inserted at that moment registered as a ~0.3 CLS.
    <div style={{ height: `calc(100dvh + ${PIN_DISTANCE}px)` }}>
    <section
      ref={containerRef}
      className="relative w-full overflow-hidden bg-[#0a0a0a]"
      style={{ height: '100dvh' }}
      aria-label="Three career chapters: defense, semiconductor, energy"
    >
      {/* Film layer (z:1) — behind the HUD */}
      <div className="absolute inset-0 z-[1]">
        <HeroFilm frame={frameAt(progress)} onReady={onReady} onFrame={setLoaded} />
      </div>

      {/* Loading state — a quiet line, not a spinner. Replaced the old black void. */}
      {!ready && (
        <div className="absolute inset-0 z-[3] flex items-center justify-center pointer-events-none">
          <div className="font-mono text-[11px] tracking-[0.32em] text-white/35 animate-pulse">
            LOADING CHAPTER 01
          </div>
        </div>
      )}

      {/* Big background year ticker — behind everything except the page bg */}
      <div className="absolute inset-0 z-[0]">
        <YearTicker chapters={CAREER} progress={at('year')} lift={yearLift(frame)} />
      </div>

      {/* Content layer */}
      <div className="relative z-[2] w-full h-full pointer-events-none">
        {/* Framing — sets the context before the visitor sees an artifact + 2014 and is
            confused. Fades out as scroll progresses; the chapter HUD takes over. */}
        <header
          className="absolute top-16 left-5 right-5 sm:top-12 sm:left-12 sm:right-auto max-w-2xl"
          style={{ opacity: Math.max(0, 1 - at('header') * 7) }}
        >
          <div className="flex items-center gap-4 sm:gap-5 mb-4 sm:mb-5">
            <picture>
              <source
                type="image/webp"
                srcSet={`${import.meta.env.BASE_URL}profile-160.webp 160w, ${import.meta.env.BASE_URL}profile-320.webp 320w`}
                sizes="80px"
              />
              <img
                src={`${import.meta.env.BASE_URL}profile.jpg`}
                alt=""
                width="80"
                height="80"
                loading="eager"
                fetchPriority="high"
                className="w-16 h-16 md:w-20 md:h-20 rounded-xl object-cover ring-1 ring-white/15"
              />
            </picture>
            <div>
              <div className="font-mono text-[9px] sm:text-[10px] tracking-[0.28em] sm:tracking-[0.32em] text-[#4ECDC4] mb-2">
                BACKEND / FULL-STACK ENGINEER · HAIFA, IL
              </div>
              <h1 className="text-white text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight leading-[1.02]">
                Elad Sertshuk
              </h1>
            </div>
          </div>
          <p className="text-white/70 text-sm sm:text-base md:text-xl leading-relaxed mb-5 sm:mb-6">
            Backend C# for about ten years now. Three jobs so far:
            {' '}<span className="text-[#4ECDC4]/90">Elbit</span> on defense simulators,
            {' '}<span className="text-[#4ECDC4]/90">KLA</span> on semiconductor fab tools (five years),
            {' '}and now <span className="text-[#4ECDC4]/90">WEM</span> on grid-scale energy,
            with a fair bit of <span className="text-[#FF6B6B]/90">LLM integration</span> mixed in lately. Also shipping <a href="https://github.com/eladser/seerlens" target="_blank" rel="noopener noreferrer" className="text-[#FF6B6B]/90 underline decoration-[#FF6B6B]/30 underline-offset-4 hover:decoration-[#FF6B6B] transition-colors pointer-events-auto">Seerlens</a> on the side, local devtools for those AI calls.
          </p>
          <div className="font-mono text-[10px] sm:text-xs tracking-[0.18em] sm:tracking-[0.24em] text-white/55 flex flex-wrap items-center gap-x-4 gap-y-2 sm:gap-5 pointer-events-auto">
            <div className="flex items-center gap-3">
              <span className="text-[#4ECDC4]">↓</span>
              <span>SCROLL</span>
            </div>
            <span className="text-white/20" aria-hidden="true">·</span>
            <a
              href="https://github.com/eladser"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 -my-2 hover:text-[#4ECDC4] transition-colors"
            >
              GITHUB
            </a>
            <a
              href="https://linkedin.com/in/eladser"
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 -my-2 hover:text-[#4ECDC4] transition-colors"
            >
              LINKEDIN
            </a>
            <a
              href="mailto:elad.ser@gmail.com"
              className="py-2 -my-2 hover:text-[#4ECDC4] transition-colors"
            >
              EMAIL
            </a>
          </div>
        </header>

        <div style={{ opacity: timelineOpacity(frame) }}>
          <TimelineIndicator chapters={CAREER} progress={at('timeline')} />
        </div>
        {CAREER.map((chap, i) => (
          <HudOverlay key={chap.id} chapter={chap} index={i} progress={at('hud')} />
        ))}
        <TerminalStream chapters={CAREER} progress={at('code')} />
        <BridgeCaption progress={at('caption')} />
        <FuturePrompt progress={at('future')} onNext={onNext} />

      </div>
    </section>
    </div>
  );
}

export default CareerHero3D;
