import { ArrowDown, BookOpen, RefreshCw } from 'lucide-react';
import type { SystemState } from '../../types/simulation';

export interface StudioHeroProps {
  systemState: SystemState;
  currentAmps: number;
  thresholdAmps: number;
  relayConnected: boolean;
  onScrollToApparatus: () => void;
  onOpenGuide: () => void;
  onReplayBoot: () => void;
}

export function StudioHero({
  systemState,
  currentAmps,
  thresholdAmps,
  relayConnected,
  onScrollToApparatus,
  onOpenGuide,
  onReplayBoot,
}: StudioHeroProps) {
  const isNormal = systemState === 'NORMAL' || systemState === 'IDLE';
  const isWarning = systemState === 'WARNING' || systemState === 'OVERLOAD';

  return (
    <section
      id="hero-section"
      aria-label="DC GUARD Introduction and Mission Overview"
      className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-white/[0.06] overflow-hidden"
    >
      {/* Background ambient lighting arc */}
      <div className="hero-center-arc absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[350px] bg-cyan-500/[0.04] blur-[140px] pointer-events-none rounded-full z-0" />

      {/* High-legibility contrast scrim over background ASCII */}
      <div className="absolute inset-0 bg-radial from-[#07080b]/92 via-[#07080b]/65 to-transparent pointer-events-none z-0" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] max-w-full h-[550px] bg-[#07080b]/80 blur-3xl pointer-events-none rounded-full z-0" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center relative z-10">
        {/* Micro-status pill (Bonanza Studios inspired) */}
        <div className="hero-anim-pill inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0e14]/90 px-4 py-1.5 text-xs font-mono text-slate-200 backdrop-blur-xl mb-8 shadow-xl shadow-black/50">
          <span
            className={`h-2 w-2 rounded-full ${
              isNormal
                ? 'bg-emerald-400 studio-led-active shadow-[0_0_8px_rgba(52,211,153,0.8)]'
                : isWarning
                  ? 'bg-amber-400 studio-led-active shadow-[0_0_8px_rgba(251,191,36,0.8)]'
                  : 'bg-red-400 studio-led-active shadow-[0_0_8px_rgba(248,113,113,0.8)]'
            }`}
          />
          <span className="font-semibold tracking-wider text-slate-100">
            DC GUARD v2.4
          </span>
          <span className="text-white/25">|</span>
          <span className="text-slate-300 text-[11px] font-medium tracking-wide">
            HIGH-PRECISION ELECTRICAL PROTECTION
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="hero-anim-title text-3xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white mb-6 leading-[1.08] drop-shadow-[0_4px_24px_rgba(0,0,0,0.95)]">
          <span className="hero-title-line block">SOLID-STATE & MECHANICAL</span>
          <span className="hero-title-line block bg-gradient-to-r from-cyan-300 via-white to-slate-200 bg-clip-text text-transparent">
            DC ELECTRICAL PROTECTION.
          </span>
        </h1>

        {/* Lead narrative */}
        <p className="hero-anim-narrative mx-auto max-w-2xl text-base sm:text-lg text-slate-200 leading-relaxed font-normal mb-10 drop-shadow-[0_2px_12px_rgba(0,0,0,0.9)]">
          Live college engineering demonstration of continuous DC current monitoring,
          instantaneous electromagnetic short-circuit interruption, and inverse-time
          thermal overload detection.
        </p>

        {/* Live Telemetry Bar */}
        <div className="hero-anim-telemetry mx-auto max-w-3xl rounded-2xl border border-white/12 bg-[#0b0e14]/95 p-4 backdrop-blur-2xl mb-10 shadow-2xl shadow-black/80">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.08]">
            <div className="px-3 py-1 text-left sm:text-center">
              <span className="font-mono text-[10px] uppercase font-semibold tracking-widest text-slate-400 block mb-1">
                ACTIVE LOAD
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-cyan-300 tabular-nums drop-shadow-[0_0_12px_rgba(103,232,249,0.3)]">
                {currentAmps.toFixed(2)} <span className="text-sm font-normal text-slate-400">A</span>
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase font-semibold tracking-widest text-slate-400 block mb-1">
                LIMIT THRESHOLD
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-white tabular-nums">
                {thresholdAmps.toFixed(1)} <span className="text-sm font-normal text-slate-400">A</span>
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase font-semibold tracking-widest text-slate-400 block mb-1">
                MECHANICAL BREAKER
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-bold ${
                  relayConnected
                    ? 'text-emerald-300 drop-shadow-[0_0_8px_rgba(110,231,183,0.3)]'
                    : 'text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.3)]'
                }`}
              >
                {relayConnected ? 'CLOSED' : 'OPEN (TRIPPED)'}
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase font-semibold tracking-widest text-slate-400 block mb-1">
                SYSTEM STATUS
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-bold ${
                  isNormal
                    ? 'text-emerald-300 drop-shadow-[0_0_8px_rgba(110,231,183,0.3)]'
                    : isWarning
                      ? 'text-amber-300 drop-shadow-[0_0_8px_rgba(252,211,77,0.3)]'
                      : 'text-red-400 drop-shadow-[0_0_8px_rgba(248,113,113,0.3)]'
                }`}
              >
                {systemState}
              </span>
            </div>
          </div>
        </div>

        {/* Action CTAs */}
        <div className="hero-anim-actions flex flex-wrap items-center justify-center gap-4">
          <button
            type="button"
            onClick={onScrollToApparatus}
            className="flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 transition-all hover:bg-cyan-300 studio-pressable shadow-lg shadow-cyan-400/25"
          >
            <span>ENGAGE APPARATUS</span>
            <ArrowDown className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0e14]/90 px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-100 transition-all hover:border-cyan-400/40 hover:bg-[#121622] hover:text-white backdrop-blur-xl studio-pressable shadow-lg shadow-black/40"
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span>PRESENTATION GUIDE</span>
          </button>

          <button
            type="button"
            onClick={onReplayBoot}
            className="flex items-center gap-2 rounded-full border border-white/15 bg-[#0b0e14]/90 px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-300 transition-all hover:text-white hover:border-white/30 backdrop-blur-xl studio-pressable shadow-lg shadow-black/40"
            title="Replay Cinematic Boot Sequence"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>REPLAY BOOT</span>
          </button>
        </div>

        {/* Scroll hint */}
        <div className="hero-anim-scroll mt-16 flex flex-col items-center gap-2 text-slate-400">
          <span className="font-mono text-[10px] uppercase font-semibold tracking-widest text-slate-400">
            SCROLL TO ZOOM INTO APPARATUS
          </span>
          <div className="h-8 w-5 rounded-full border border-white/20 p-1 flex justify-center bg-black/40">
            <span className="h-1.5 w-1 rounded-full bg-cyan-400 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}
