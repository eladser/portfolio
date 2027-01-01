import { useState, useEffect, useRef, useCallback, lazy, Suspense } from 'react';
import { m, AnimatePresence } from 'framer-motion';
import { Terminal, X, Gamepad2 } from 'lucide-react';
import { CareerHeroStatic } from './CareerHeroStatic';
import { useEnable3D } from '../hooks/useEnable3D';
const CareerHero3D = lazy(() => import('./CareerHero3D'));
import { PROJECTS } from '../data/projects';
import { FeaturedProjectCard } from './showcase/FeaturedProjectCard';
import { ProjectCard } from './showcase/ProjectCard';
import { MetricsStrip } from './showcase/MetricsStrip';
import { useHideOnScroll } from '../hooks/useHideOnScroll';
import { HERO_PIN_DISTANCE } from '../data/career';
import { WritingView } from './writing/WritingView';
import GitHubActivity from './GitHubActivity';
import GitHubHeatmap from './GitHubHeatmap';
import { ScrambleText } from './textfx';
import TerminalComponent from './Terminal';
import { StackUsageViz } from './StackUsageViz';
import useEasterEggs from '../hooks/useEasterEggs';
import { useSound } from '../contexts/SoundContext';
import { useHoldKey } from '../hooks/useHoldKey';
import { useFastScrollDetector } from '../hooks/useFastScrollDetector';
import { ManifestoOverlay } from './easter-eggs/ManifestoOverlay';
import { VerboseOverlay } from './easter-eggs/VerboseOverlay';

const debugMessages = [
  { time: '09:42:01', type: 'info', msg: 'GET /api/portfolio 200 OK (3ms)' },
  { time: '09:42:01', type: 'info', msg: 'Resolving dependencies...' },
  { time: '09:42:02', type: 'success', msg: 'SignalR connection established' },
  { time: '09:42:02', type: 'warn', msg: 'Cache miss: profile_data' },
  { time: '09:42:03', type: 'info', msg: 'SELECT * FROM skills WHERE years > 5' },
  { time: '09:42:03', type: 'success', msg: '14 rows returned' },
  { time: '09:42:04', type: 'info', msg: 'You found this. Nice.' },
  { time: '09:42:05', type: 'warn', msg: 'TODO: fix that one bug from 2019' },
];

const navItems = [
  { id: 'home', label: 'Home' },
  { id: 'projects', label: 'Showcase' },
  { id: 'writing', label: 'Writing' },
  { id: 'about', label: 'About' },
];

const VIEW_IDS = navItems.map((n) => n.id);

// Every view used to be a dead end, and none of them had a URL. Reading the hash on
// load makes a post shareable; writing it back means back/forward work.
const viewFromHash = () => {
  const h = window.location.hash.replace('#', '');
  return VIEW_IDS.includes(h) ? h : 'home';
};

// Hands one view off to the next instead of stopping.
const NextUp = ({ label, onGo }) => (
  <button
    type="button"
    onClick={onGo}
    className="group mt-10 inline-flex items-center gap-3 font-mono text-[11px] uppercase tracking-[0.2em] text-zinc-500 transition-colors hover:text-[#4ECDC4]"
  >
    <span className="text-zinc-700 transition-colors group-hover:text-[#4ECDC4]/50">next</span>
    <span>{label}</span>
    <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
  </button>
);

const Portfolio = () => {
  const [view, setView] = useState(viewFromHash);
  const [showConsole, setShowConsole] = useState(false);
  const homeScrollRef = useRef(null);
  const navShown = useHideOnScroll();
  const consoleRef = useRef(null);
  const consoleCloseButtonRef = useRef(null);
  const consoleTriggerRef = useRef(null);

  const isDark = true;

  // Easter eggs and sound effects
  const { konamiActivated } = useEasterEggs();
  const { playSound } = useSound();
  const enable3D = useEnable3D();

  // M5b easter eggs: manifesto, verbose mode, fast-scroll WARN
  const [showManifesto, setShowManifesto] = useState(false);
  const [showVerbose, setShowVerbose] = useState(false);
  const [injectedTerminalLine, setInjectedTerminalLine] = useState(null);
  const terminalCommands = {
    whoami: {
      description: 'Show who you are talking to',
      execute: () => {
        setShowManifesto(true);
        return 'elad-sertshuk · see panel ↗';
      },
    },
  };
  useHoldKey('Backquote', 3000, useCallback(() => setShowVerbose((v) => !v), []));
  useFastScrollDetector(homeScrollRef, { heroDistance: HERO_PIN_DISTANCE, thresholdMs: 2500 },
    useCallback((elapsedMs) => {
      const secs = (elapsedMs / 1000).toFixed(1);
      setInjectedTerminalLine({ type: 'error', content: `WARN: you blinked through 10 years of work in ${secs} seconds` });
    }, []));

  useEffect(() => {
    if (viewFromHash() !== view) {
      window.history.replaceState(null, '', view === 'home' ? ' ' : `#${view}`);
    }
    const onHash = () => setView(viewFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, [view]);

  useEffect(() => {
    if (!showConsole) return;

    const focusableElements = consoleRef.current?.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    if (!focusableElements || focusableElements.length === 0) return;

    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    const handleTabKey = (e) => {
      if (e.key !== 'Tab') return;

      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    };

    document.addEventListener('keydown', handleTabKey);
    return () => document.removeEventListener('keydown', handleTabKey);
  }, [showConsole]);

  useEffect(() => {
    if (showConsole) {
      consoleTriggerRef.current = document.activeElement;
      setTimeout(() => consoleCloseButtonRef.current?.focus(), 100);
    } else if (consoleTriggerRef.current) {
      consoleTriggerRef.current.focus();
      consoleTriggerRef.current = null;
    }
  }, [showConsole]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.ctrlKey && e.shiftKey && e.key === 'D') {
        e.preventDefault();
        setShowConsole(prev => !prev);
        return;
      }

      if (e.key === 'Escape' && showConsole) {
        setShowConsole(false);
        return;
      }

      if (document.activeElement.tagName === 'INPUT' || document.activeElement.tagName === 'TEXTAREA') {
        return;
      }

      const n = Number(e.key);
      if (n >= 1 && n <= VIEW_IDS.length) setView(VIEW_IDS[n - 1]);
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [showConsole]);

  return (
    <div className="h-screen w-screen overflow-hidden bg-[#0a0a0a] text-white">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-[#4ECDC4] focus:text-black focus:px-4 focus:py-2 focus:rounded">
        Skip to main content
      </a>
      <a href="#main-nav" className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:bg-[#4ECDC4] focus:text-black focus:px-4 focus:py-2 focus:rounded">
        Skip to navigation
      </a>

      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}
      />

      <div
        aria-hidden="true"
        className="fixed inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse at center, transparent 20%, #0a0a0a 70%)'
        }}
      />

      <AnimatePresence>
        {showConsole && (
          <m.div
            ref={consoleRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="console-title"
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className={`fixed bottom-4 right-4 w-96 rounded-lg border shadow-2xl z-50 overflow-hidden ${
              isDark ? 'bg-[#1a1a1a] border-white/10' : 'bg-white border-black/10'
            }`}
          >
            <div className={`flex items-center justify-between px-3 py-2 border-b ${
              isDark ? 'border-white/10 bg-white/5' : 'border-black/10 bg-black/5'
            }`}>
              <div className="flex items-center gap-2">
                <Terminal size={14} aria-hidden="true" />
                <span id="console-title" className="text-xs font-mono">debug.console</span>
              </div>
              <button
                ref={consoleCloseButtonRef}
                onClick={() => setShowConsole(false)}
                aria-label="Close debug console"
                className="text-gray-300 hover:text-zinc-300 transition-colors"
              >
                <X size={14} aria-hidden="true" />
              </button>
            </div>
            <div
              role="log"
              aria-live="polite"
              aria-atomic="false"
              className="p-3 font-mono text-xs space-y-1 max-h-48 overflow-y-auto"
            >
              {debugMessages.map((log, i) => (
                <m.div
                  key={i}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.1 }}
                  className="flex gap-2"
                >
                  <span className="text-gray-300">{log.time}</span>
                  <span className={
                    log.type === 'success' ? 'text-green-400' :
                    log.type === 'warn' ? 'text-yellow-400' :
                    log.type === 'error' ? 'text-red-400' :
                    'text-blue-400'
                  }>[{log.type.toUpperCase()}]</span>
                  <span className="text-zinc-300">{log.msg}</span>
                </m.div>
              ))}
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* Hides on scroll-down. It's fixed over three scrolling views, so no amount of
          bottom padding stops content passing under it — it was smearing the stack
          chart and the project cards. Also opaque now instead of bg-white/10, which
          let text read straight through the pill. */}
      <nav
        id="main-nav"
        role="navigation"
        aria-label="Main navigation"
        className={`fixed bottom-6 left-1/2 -translate-x-1/2 z-50 transition-[opacity,transform] duration-300 ease-out ${
          navShown ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6 pointer-events-none'
        }`}
      >
        <m.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className={`flex items-center gap-1 p-1.5 rounded-2xl backdrop-blur-xl ${
            isDark ? 'bg-[#111]/90 border border-white/10' : 'bg-white/90 border border-black/10'
          }`}
        >
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => {
                playSound('click');
                setView(item.id);
              }}
              onMouseEnter={() => playSound('hover')}
              aria-current={view === item.id ? 'page' : undefined}
              className={`relative px-5 py-2.5 rounded-xl text-sm font-medium transition-all duration-300 ${
                view === item.id
                  ? isDark ? 'text-white' : 'text-black'
                  : isDark ? 'text-gray-300 hover:text-white' : 'text-gray-300 hover:text-black'
              }`}
            >
              {view === item.id && (
                <m.div
                  layoutId="navIndicator"
                  className={`absolute inset-0 rounded-xl ${
                    isDark ? 'bg-white/15' : 'bg-black/10'
                  }`}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                />
              )}
              <span className="relative z-10">{item.label}</span>
            </button>
          ))}
        </m.div>
      </nav>

      <main id="main-content" className="h-full w-full">
        <AnimatePresence mode="wait">
          {view === 'home' && (
            <m.div
              key="home"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              ref={homeScrollRef}
              className="relative h-full w-full overflow-y-auto overflow-x-hidden"
            >
              {enable3D ? (
                /* The fallback must reserve exactly the hero's footprint. It used to be
                   <CareerHeroStatic/> — a tall text list — so whenever the lazy chunk
                   landed after first paint the swap shifted the whole page (a
                   reproducible 0.267 CLS). The static version is still the real
                   reduced-motion experience below. */
                <Suspense fallback={<div className="w-full bg-[#0a0a0a]" style={{ minHeight: '100dvh' }} aria-hidden="true" />}>
                  <CareerHero3D scroller={homeScrollRef} onNext={() => setView('projects')} />
                </Suspense>
              ) : (
                <CareerHeroStatic />
              )}
              {/* Past the pin the page used to be footer-only black — momentum
                  scrollers fell off the site right after the closing prompt. */}
              <section className="px-5 sm:px-12 pt-14 pb-2 max-w-4xl" aria-label="Proof of work">
                <MetricsStrip />
                <button
                  type="button"
                  onClick={() => setView('projects')}
                  className="group mt-7 flex items-center gap-3 font-mono text-sm tracking-[0.22em] text-[#4ECDC4] hover:text-white transition-colors"
                >
                  SEE WHAT I'VE BUILT
                  <span className="transition-transform group-hover:translate-x-1" aria-hidden="true">→</span>
                </button>
              </section>
              {/* Thin footer below the hero — right-aligned so it doesn't collide with
                  the centered nav pill OR the bottom-left LiveStrip widget. */}
              <footer className="flex justify-end px-10 pt-10 pb-24 font-mono text-[10px] tracking-[0.24em] text-white/35 uppercase">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 justify-end text-right">
                  <span>&copy; {new Date().getFullYear()}</span>
                  <span aria-hidden="true">&middot;</span>
                  <a
                    href="https://github.com/eladser"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 -my-2 text-white/60 hover:text-[#4ECDC4] transition-colors lowercase tracking-normal"
                  >
                    github
                  </a>
                  <span aria-hidden="true">&middot;</span>
                  <a
                    href="https://linkedin.com/in/eladser"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="py-2 -my-2 text-white/60 hover:text-[#4ECDC4] transition-colors lowercase tracking-normal"
                  >
                    linkedin
                  </a>
                  <span aria-hidden="true">&middot;</span>
                  <a
                    href="mailto:elad.ser@gmail.com"
                    className="py-2 -my-2 text-white/60 hover:text-[#4ECDC4] transition-colors lowercase tracking-normal"
                  >
                    elad.ser@gmail.com
                  </a>
                  <span aria-hidden="true">&middot;</span>
                  <span>react + vite + webcodecs</span>
                </div>
              </footer>
          </m.div>
        )}

        {view === 'projects' && (
          <m.div
            key="projects"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative h-full w-full overflow-auto"
          >
            <div className="min-h-full flex items-center justify-center px-4 sm:px-8 pt-12 sm:pt-24 pb-32 sm:pb-40">
              <div className="max-w-5xl w-full">
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-8 sm:mb-12"
                >
                  <h1 className={`text-2xl sm:text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                    <ScrambleText text="Showcase" />
                  </h1>
                  <p className={`text-base ${isDark ? 'text-zinc-300' : 'text-zinc-300'}`}>
                    Some things I've built over the years
                  </p>
                </m.div>

                <div className="mb-12">
                  {PROJECTS.filter((p) => p.featured).map((p) => (
                    <FeaturedProjectCard key={p.id} project={p} />
                  ))}
                  <div className="grid md:grid-cols-2 gap-5">
                    {PROJECTS.filter((p) => !p.featured).map((p, i) => (
                      <ProjectCard key={p.id} project={p} index={i} />
                    ))}
                  </div>
                </div>

                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 }}
                  className="mb-8"
                >
                  <h3 className={`text-base sm:text-lg font-semibold mb-2 ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Try the Terminal
                  </h3>
                  <p className={`text-sm mb-4 ${isDark ? 'text-zinc-300' : 'text-zinc-300'}`}>
                    Interactive terminal with commands about me
                  </p>

                  <TerminalComponent
                    isDark={isDark}
                    commands={terminalCommands}
                    injectedLine={injectedTerminalLine}
                  />
                </m.div>

                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.55 }}
                  className={`text-center pt-6 border-t ${isDark ? 'border-white/10' : 'border-black/10'}`}
                >
                  <p className={`text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-300'}`}>
                    If any of this looks useful, email me.{' '}
                    <a
                      href="mailto:elad.ser@gmail.com"
                      className={`underline underline-offset-2 ${
                        isDark ? 'text-zinc-300 hover:text-white' : 'text-zinc-700 hover:text-zinc-900'
                      }`}
                    >
                      Send me an email
                    </a>
                  </p>
                  <NextUp label="how I think about this" onGo={() => setView('writing')} />
                </m.div>
              </div>
            </div>
          </m.div>
        )}

        {view === 'writing' && (
          <m.div
            key="writing"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative h-full w-full overflow-auto"
          >
            <div className="min-h-full flex items-start justify-center px-4 sm:px-8 pt-12 sm:pt-24 pb-32 sm:pb-40">
              <WritingView onNext={<NextUp label="a bit about me" onGo={() => setView('about')} />} />
            </div>
          </m.div>
        )}

        {view === 'about' && (
          <m.div
            key="about"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.3 }}
            className="relative h-full w-full overflow-auto"
          >
            <div className="min-h-full flex items-center justify-center px-4 sm:px-8 pt-12 sm:pt-24 pb-32 sm:pb-40">
              <div className="max-w-2xl w-full">
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mb-6 sm:mb-8"
                >
                  <h1 className={`text-2xl sm:text-3xl font-bold mb-2 ${isDark ? 'text-white' : 'text-zinc-900'}`}>
                    <ScrambleText text="About" />
                  </h1>
                </m.div>

                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="space-y-6"
                >
                  <p className={`text-base sm:text-lg leading-relaxed ${isDark ? 'text-zinc-300' : 'text-zinc-700'}`}>
                    Most of my work is C# and .NET. The stuff I find interesting is the invisible plumbing.
                    Middleware, debug tools, internal libraries that everyone uses but nobody talks about.
                  </p>
                  <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-300'}`}>
                    Career-wise, mostly enterprise backends and real-time stuff with SignalR. Enough frontend
                    to be useful when I need to be. Lately I keep coming back to DX tooling. The kind that
                    saves you two seconds, a few hundred times a day.
                  </p>
                  <p className={`leading-relaxed ${isDark ? 'text-gray-300' : 'text-gray-300'}`}>
                    Current side project is{' '}
                    <a
                      href="https://github.com/eladser/seerlens"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#4ECDC4] hover:underline"
                    >
                      Seerlens
                    </a>
                    , local devtools for AI calls. Think browser Network tab, pointed at your LLM calls.
                    It catches the kind of regression you can't see in a stack trace: a prompt tweak that
                    quietly makes answers worse.
                  </p>
                </m.div>

                {/* Hairlines and a labelled column, same as the showcase. These were two
                    rounded cards above an ASCII-art class declaration, which read like a
                    2015 GitHub README next to everything else on the site. */}
                <m.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="grid grid-cols-1 sm:grid-cols-2 gap-8 sm:gap-12 mt-10 pt-8 border-t border-white/10"
                >
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#4ECDC4] mb-3">
                      Currently
                    </div>
                    <p className="leading-relaxed text-gray-300 text-sm">
                      Leading R&amp;D at WEM on grid-scale battery dispatch. Building Seerlens
                      on the side, local devtools for AI calls. Open to new opportunities.
                    </p>
                  </div>

                  <div className="sm:border-l sm:border-white/10 sm:pl-12">
                    <div className="text-[10px] font-mono uppercase tracking-[0.2em] text-[#4ECDC4] mb-3">
                      Tools
                    </div>
                    {/* Separator trails the word rather than leading the next one, so a
                        wrap can't start a line with a stray dot. */}
                    <div className="flex flex-wrap gap-x-3 gap-y-1.5 text-xs font-mono text-zinc-400">
                      {['Rider', 'VS Code', 'DataGrip', 'Windows Terminal', 'Git'].map((t, i, all) => (
                        <span key={t}>
                          {t}
                          {i < all.length - 1 && <span className="text-zinc-700 ml-3" aria-hidden="true">·</span>}
                        </span>
                      ))}
                    </div>
                  </div>
                </m.div>

                <div className="space-y-6 mt-10">
                  <m.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <StackUsageViz />
                  </m.div>

                  <m.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35 }}
                  >
                    <GitHubHeatmap isDark={isDark} username="eladser" />
                  </m.div>

                  <m.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                  >
                    <GitHubActivity isDark={isDark} username="eladser" useRealData={true} />
                  </m.div>
                </div>

                <m.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.45 }}
                  className={`mt-10 pt-6 border-t ${isDark ? 'border-white/10' : 'border-black/10'}`}
                >
                  <p className={`text-sm ${isDark ? 'text-zinc-300' : 'text-zinc-300'}`}>
                    Email's the easiest way to reach me.{' '}
                    <a
                      href="mailto:elad.ser@gmail.com"
                      className={`underline underline-offset-2 ${
                        isDark ? 'text-zinc-300 hover:text-white' : 'text-zinc-700 hover:text-zinc-900'
                      }`}
                    >
                      elad.ser@gmail.com
                    </a>
                  </p>
                  <NextUp label="back to the top" onGo={() => setView('home')} />
                </m.div>
              </div>
            </div>
          </m.div>
        )}
        </AnimatePresence>
      </main>

      {/* Konami Code Easter Egg Notification */}
      <AnimatePresence>
        {konamiActivated && (
          <m.div
            initial={{ opacity: 0, scale: 0.8, y: 50 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 50 }}
            transition={{ type: "spring", duration: 0.5 }}
            className="fixed bottom-24 left-1/2 -translate-x-1/2 z-50 px-6 py-4 rounded-2xl backdrop-blur-xl bg-[#0a0a0a]/95 border border-[#4ECDC4]/40 shadow-2xl shadow-[#4ECDC4]/10"
          >
            <div className="flex items-center gap-3">
              <Gamepad2 className="w-7 h-7 text-[#4ECDC4]" strokeWidth={1.5} aria-hidden="true" />
              <div>
                <div className="text-white font-bold text-lg">Konami Code Activated</div>
                <div className="text-[#4ECDC4]/80 text-sm">Secret developer mode unlocked</div>
              </div>
            </div>
          </m.div>
        )}
      </AnimatePresence>

      {/* M5b easter eggs */}
      <ManifestoOverlay open={showManifesto} onClose={() => setShowManifesto(false)} />
      <VerboseOverlay open={showVerbose} onClose={() => setShowVerbose(false)} scroller={homeScrollRef} />
    </div>
  );
};

export default Portfolio;
