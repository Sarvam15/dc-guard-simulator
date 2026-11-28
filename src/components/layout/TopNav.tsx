import { BookOpen, Cpu, Maximize2, Minimize2, RefreshCw, RotateCcw, Shield } from 'lucide-react';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';
import type { SystemState } from '../../types/simulation';

export interface TopNavProps {
  systemState: SystemState;
  presentationMode: boolean;
  onTogglePresentationMode: () => void;
  onOpenIntro: () => void;
  onReset: () => void;
  onReplayBoot?: () => void;
}

interface StatusPillStyle {
  label: string;
  dotClass: string;
  badgeClass: string;
}

function getStatusPillStyle(state: SystemState): StatusPillStyle {
  switch (state) {
    case 'NORMAL':
      return {
        label: 'NORMAL',
        dotClass: 'bg-emerald-400 studio-led-active',
        badgeClass: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
      };
    case 'WARNING':
      return {
        label: 'WARNING',
        dotClass: 'bg-amber-400 studio-led-active',
        badgeClass: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
      };
    case 'OVERLOAD':
      return {
        label: 'OVERLOAD',
        dotClass: 'bg-red-400 studio-led-active',
        badgeClass: 'border-red-500/30 bg-red-500/10 text-red-300',
      };
    case 'SHORT_CIRCUIT':
      return {
        label: 'CRITICAL FAULT',
        dotClass: 'bg-red-500 studio-led-active',
        badgeClass: 'border-red-500/50 bg-red-500/15 text-red-200',
      };
    case 'PROTECTED':
      return {
        label: 'PROTECTED',
        dotClass: 'bg-cyan-400 studio-led-active',
        badgeClass: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
      };
    case 'IDLE':
    default:
      return {
        label: 'IDLE',
        dotClass: 'bg-slate-400',
        badgeClass: 'border-white/10 bg-white/[0.04] text-slate-300',
      };
  }
}

export function TopNav({
  systemState,
  presentationMode,
  onTogglePresentationMode,
  onOpenIntro,
  onReset,
  onReplayBoot,
}: TopNavProps) {
  const statusStyle = getStatusPillStyle(systemState);
  const isProtected = systemState === 'PROTECTED';

  return (
    <header
      data-animate="nav"
      className="dg-entrance sticky top-0 z-40 border-b border-white/[0.07] bg-[#07080b]/90 backdrop-blur-xl px-4 py-3 sm:px-6 transition-all"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-cyan-400 shadow-inner">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-mono text-base font-bold tracking-tight text-white sm:text-lg">
                  {SIMULATION_CONFIG.appName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] font-medium tracking-wider text-slate-400">
                  <Cpu className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                  SIMULATION
                </span>
              </div>
              <p className="font-mono text-[11px] text-slate-400 tracking-wide">
                {SIMULATION_CONFIG.appSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          {/* Status pill */}
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-xs font-semibold tracking-wider ${statusStyle.badgeClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusStyle.dotClass}`} />
            <span className="text-[10px] opacity-70">SYS:</span>
            <span>{statusStyle.label}</span>
          </div>

          {/* Presentation Mode Toggle */}
          <button
            type="button"
            onClick={onTogglePresentationMode}
            aria-pressed={presentationMode}
            className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono font-medium transition-all studio-pressable ${
              presentationMode
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200'
                : 'border-white/10 bg-white/[0.03] text-slate-300 hover:border-white/20 hover:text-white'
            }`}
          >
            {presentationMode ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{presentationMode ? 'STANDARD VIEW' : 'PRESENTATION MODE'}</span>
          </button>

          {/* Guide / Blueprint */}
          <button
            type="button"
            onClick={onOpenIntro}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-mono font-medium text-slate-300 transition-all hover:border-white/20 hover:text-white studio-pressable"
          >
            <BookOpen className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>GUIDE</span>
          </button>

          {/* Replay Boot Sequence (if provided) */}
          {onReplayBoot && (
            <button
              type="button"
              onClick={onReplayBoot}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs font-mono font-medium text-slate-400 transition-all hover:border-white/20 hover:text-slate-200 studio-pressable"
              title="Replay Opening Boot Sequence"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>BOOT</span>
            </button>
          )}

          {/* Reset button */}
          <button
            type="button"
            data-testid="reset-button"
            onClick={onReset}
            className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-mono text-xs font-bold tracking-wider transition-all studio-pressable ${
              isProtected
                ? 'border-cyan-400 bg-cyan-400 text-slate-950 shadow-lg shadow-cyan-400/25 animate-pulse'
                : 'border-white/10 bg-white/[0.04] text-slate-200 hover:border-white/20 hover:bg-white/[0.08]'
            }`}
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>RESET</span>
          </button>
        </div>
      </div>
    </header>
  );
}
