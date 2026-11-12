import { BookOpen, Cpu, Maximize2, Minimize2, RotateCcw, Shield } from 'lucide-react';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';
import type { SystemState } from '../../types/simulation';

export interface TopNavProps {
  systemState: SystemState;
  presentationMode: boolean;
  onTogglePresentationMode: () => void;
  onOpenIntro: () => void;
  onReset: () => void;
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
        dotClass: 'bg-emerald-400',
        badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
      };
    case 'WARNING':
      return {
        label: 'WARNING',
        dotClass: 'bg-amber-400',
        badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
      };
    case 'OVERLOAD':
      return {
        label: 'OVERLOAD',
        dotClass: 'bg-red-400',
        badgeClass: 'border-red-500/40 bg-red-500/10 text-red-300',
      };
    case 'SHORT_CIRCUIT':
      return {
        label: 'CRITICAL FAULT',
        dotClass: 'bg-red-500',
        badgeClass: 'border-red-500/60 bg-red-500/15 text-red-200',
      };
    case 'PROTECTED':
      return {
        label: 'PROTECTED',
        dotClass: 'bg-cyan-400',
        badgeClass: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
      };
    case 'IDLE':
    default:
      return {
        label: 'IDLE',
        dotClass: 'bg-slate-400',
        badgeClass: 'border-slate-700 bg-slate-800/70 text-slate-300',
      };
  }
}

export function TopNav({
  systemState,
  presentationMode,
  onTogglePresentationMode,
  onOpenIntro,
  onReset,
}: TopNavProps) {
  const statusStyle = getStatusPillStyle(systemState);
  const isProtected = systemState === 'PROTECTED';

  return (
    <header
      data-animate="nav"
      className="dg-entrance border-b border-slate-800 bg-[#0f1522] px-4 py-3 sm:px-6"
    >
      <div className="mx-auto flex max-w-[1440px] flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap items-center gap-3 sm:gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-cyan-500/30 bg-[#151d2e] text-cyan-400">
              <Shield className="h-5 w-5" aria-hidden="true" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="font-mono text-base font-bold tracking-wider text-slate-100 sm:text-lg">
                  {SIMULATION_CONFIG.appName}
                </h1>
                <span className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-[#151d2e] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-widest text-cyan-300">
                  <Cpu className="h-3 w-3 text-cyan-400" aria-hidden="true" />
                  SOFTWARE SIMULATION
                </span>
              </div>
              <p className="font-mono text-[11px] tracking-wider text-slate-400">
                {SIMULATION_CONFIG.appSubtitle}
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
          <div
            role="status"
            aria-live="polite"
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold tracking-wider ${statusStyle.badgeClass}`}
          >
            <span className={`h-2 w-2 rounded-full ${statusStyle.dotClass}`} />
            <span className="text-[10px] text-slate-400">SYS:</span>
            <span>{statusStyle.label}</span>
          </div>

          <button
            type="button"
            onClick={onTogglePresentationMode}
            aria-pressed={presentationMode}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              presentationMode
                ? 'border-cyan-500/50 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/20'
                : 'border-slate-700 bg-[#151d2e] text-slate-300 hover:border-slate-600 hover:text-slate-100'
            }`}
          >
            {presentationMode ? (
              <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
            )}
            <span>{presentationMode ? 'Standard View' : 'Presentation Mode'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenIntro}
            className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#151d2e] px-3 py-1.5 text-xs font-medium text-slate-300 transition-colors hover:border-slate-600 hover:text-slate-100"
          >
            <BookOpen className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
            <span>Guide</span>
          </button>

          <button
            type="button"
            data-testid="reset-button"
            onClick={onReset}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 font-mono text-xs font-semibold tracking-wide transition-colors ${
              isProtected
                ? 'border-cyan-400 bg-cyan-500/20 text-cyan-100 hover:bg-cyan-500/30'
                : 'border-slate-700 bg-[#151d2e] text-slate-200 hover:border-slate-500 hover:bg-slate-800'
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
