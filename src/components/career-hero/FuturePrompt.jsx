// Closing beat. After WEM settles, the 4th "chapter" — what's next — fades up.
// One question, one address. No marketing.

export function FuturePrompt({ progress, onNext }) {
  // Starts only after the chapter HUD has fully faded (it's gone by 0.93), so the
  // two never render on top of each other.
  if (progress < 0.93) return null;
  const o = Math.min(1, (progress - 0.93) / 0.06);   // 0 at 0.93, 1 at 0.99+

  return (
    <div
      className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none"
      style={{ opacity: o }}
      aria-hidden={o < 0.1}
    >
      <div className="font-mono text-[10px] tracking-[0.32em] text-[#4ECDC4] mb-6">
        CHAPTER 4 · TBD
      </div>
      <h2 className="text-white text-4xl md:text-6xl font-bold tracking-tight leading-[1.05] mb-6">
        What's next?
      </h2>
      <p className="text-white/65 text-base md:text-lg max-w-lg mb-8">
        Honestly not sure yet. Email me if you've got something interesting.
      </p>
      <a
        href="mailto:elad.ser@gmail.com"
        className="text-[#4ECDC4] text-lg md:text-xl font-mono tracking-wider underline decoration-[#4ECDC4]/40 underline-offset-8 hover:decoration-[#4ECDC4] pointer-events-auto transition-colors"
      >
        elad.ser@gmail.com
      </a>

      {/* The hero used to stop dead here, at the point a visitor is most engaged and
          has seen none of the actual work. */}
      {onNext && (
        <button
          type="button"
          onClick={onNext}
          className="group mt-12 flex flex-col items-center gap-2 font-mono text-xs tracking-[0.24em] text-white/50 hover:text-[#4ECDC4] pointer-events-auto transition-colors"
        >
          <span>OR SEE WHAT I'VE BUILT</span>
          <span className="text-base transition-transform group-hover:translate-y-0.5" aria-hidden="true">↓</span>
        </button>
      )}
      <div className="mt-6 flex items-center gap-5 font-mono text-xs text-white/50 tracking-wider">
        <a
          href="https://github.com/eladser"
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 -my-2 hover:text-[#4ECDC4] transition-colors pointer-events-auto"
        >
          github
        </a>
        <span aria-hidden="true">·</span>
        <a
          href="https://linkedin.com/in/eladser"
          target="_blank"
          rel="noopener noreferrer"
          className="py-2 -my-2 hover:text-[#4ECDC4] transition-colors pointer-events-auto"
        >
          linkedin
        </a>
      </div>
    </div>
  );
}
