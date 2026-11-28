import { ArrowDown, BookOpen, RefreshCw } from 'lucide-react';
import type { SystemState } from '../../types/simulation';
import { GradientASCII } from '../backgrounds/GradientASCII';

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
      aria-label="DC GUARD Introduction and Mission Overview"
      className="relative pt-12 pb-16 sm:pt-20 sm:pb-24 border-b border-white/[0.06] overflow-hidden"
    >
      {/* Interactive Gradient ASCII Background Layer (React Bits) */}
      <div className="absolute inset-0 opacity-20 pointer-events-auto z-0 select-none">
        <GradientASCII
          colors={['#00f0ff', '#1e3fd8', '#07080b', '#38bdf8']}
          shape="horizon"
          characters=" =+xX0S8#@<>/^"
          cellSize={18}
          density={0.7}
          glyphOpacity={0.65}
          glow={0.2}
          speed={0.35}
          gradientOpacity={0.4}
          mouseInteraction={true}
          scrambleRadius={0.15}
          clickEffect="burst"
        />
      </div>

      {/* Background ambient lighting */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-cyan-500/[0.04] blur-[140px] pointer-events-none rounded-full z-0" />

      <div className="mx-auto max-w-5xl px-4 sm:px-6 text-center relative z-10">
        {/* Micro-status pill (Bonanza Studios inspired) */}
        <div className="hero-anim-pill inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-xs font-mono text-slate-300 backdrop-blur-md mb-8">
          <span
            className={`h-2 w-2 rounded-full ${
              isNormal
                ? 'bg-emerald-400 studio-led-active'
                : isWarning
                  ? 'bg-amber-400 studio-led-active'
                  : 'bg-red-400 studio-led-active'
            }`}
          />
          <span className="font-semibold tracking-wider text-slate-200">
            DC GUARD v2.4
          </span>
          <span className="text-white/20">|</span>
          <span className="text-slate-400 text-[11px] tracking-wide">
            HIGH-PRECISION ELECTRICAL PROTECTION
          </span>
        </div>

        {/* Hero Title */}
        <h1 className="hero-anim-title text-3xl sm:text-5xl lg:text-6xl font-bold tracking-tight text-white mb-6 leading-[1.08]">
          <span className="hero-title-line block">SOLID-STATE & MECHANICAL</span>
          <span className="hero-title-line block bg-gradient-to-r from-cyan-300 via-white to-slate-300 bg-clip-text text-transparent">
            DC ELECTRICAL PROTECTION.
          </span>
        </h1>

        {/* Lead narrative */}
        <p className="hero-anim-narrative mx-auto max-w-2xl text-base sm:text-lg text-slate-400 leading-relaxed font-normal mb-10">
          Live college engineering demonstration of continuous DC current monitoring,
          instantaneous electromagnetic short-circuit interruption, and inverse-time
          thermal overload detection.
        </p>

        {/* Live Telemetry Bar */}
        <div className="hero-anim-telemetry mx-auto max-w-3xl rounded-2xl border border-white/[0.08] bg-white/[0.02] p-4 backdrop-blur-xl mb-10 shadow-2xl shadow-black/60">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 divide-y sm:divide-y-0 sm:divide-x divide-white/[0.06]">
            <div className="px-3 py-1 text-left sm:text-center">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block mb-1">
                ACTIVE LOAD
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-cyan-400 tabular-nums">
                {currentAmps.toFixed(2)} <span className="text-sm font-normal text-slate-400">A</span>
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block mb-1">
                LIMIT THRESHOLD
              </span>
              <span className="font-mono text-xl sm:text-2xl font-bold text-slate-200 tabular-nums">
                {thresholdAmps.toFixed(1)} <span className="text-sm font-normal text-slate-400">A</span>
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block mb-1">
                MECHANICAL BREAKER
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-bold ${
                  relayConnected ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {relayConnected ? 'CLOSED' : 'OPEN (TRIPPED)'}
              </span>
            </div>

            <div className="px-3 py-1 text-left sm:text-center pt-3 sm:pt-1">
              <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500 block mb-1">
                SYSTEM STATUS
              </span>
              <span
                className={`font-mono text-base sm:text-lg font-bold ${
                  isNormal
                    ? 'text-emerald-400'
                    : isWarning
                      ? 'text-amber-400'
                      : 'text-red-400'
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
            className="flex items-center gap-2 rounded-full bg-cyan-400 px-6 py-3 font-mono text-xs font-bold uppercase tracking-wider text-slate-950 transition-all hover:bg-cyan-300 studio-pressable shadow-lg shadow-cyan-400/20"
          >
            <span>ENGAGE APPARATUS</span>
            <ArrowDown className="h-4 w-4" />
          </button>

          <button
            type="button"
            onClick={onOpenGuide}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-5 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-200 transition-all hover:border-white/20 hover:bg-white/[0.08] studio-pressable"
          >
            <BookOpen className="h-4 w-4 text-cyan-400" />
            <span>PRESENTATION GUIDE</span>
          </button>

          <button
            type="button"
            onClick={onReplayBoot}
            className="flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-4 py-3 font-mono text-xs font-semibold uppercase tracking-wider text-slate-400 transition-all hover:text-slate-200 hover:border-white/20 studio-pressable"
            title="Replay Cinematic Boot Sequence"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>REPLAY BOOT</span>
          </button>
        </div>

        {/* Scroll hint */}
        <div className="hero-anim-scroll mt-16 flex flex-col items-center gap-2 text-slate-500">
          <span className="font-mono text-[10px] uppercase tracking-widest">
            SCROLL TO ZOOM INTO APPARATUS
          </span>
          <div className="h-8 w-5 rounded-full border border-white/20 p-1 flex justify-center">
            <span className="h-1.5 w-1 rounded-full bg-cyan-400 animate-bounce" />
          </div>
        </div>
      </div>
    </section>
  );
}
