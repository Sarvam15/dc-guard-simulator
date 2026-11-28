import {
  AlertTriangle,
  Clock,
  RotateCcw,
  ShieldAlert,
  Zap,
} from 'lucide-react';
import type { FaultMarker, SystemState } from '../../types/simulation';

export interface FaultTimelineStripProps {
  currentAmps: number;
  peakCurrentAmps: number;
  thresholdAmps: number;
  overloadElapsedMs: number;
  overloadTripDurationMs: number;
  faultMarkers: FaultMarker[];
  state?: SystemState;
  presentationMode?: boolean;
  className?: string;
}

const MARKER_PILL_STYLES: Record<
  FaultMarker['type'],
  {
    container: string;
    dot: string;
    label: string;
    icon: typeof AlertTriangle;
  }
> = {
  WARNING: {
    container: 'border-amber-500/30 bg-amber-500/10 text-amber-200',
    dot: 'bg-amber-400 studio-led-active',
    label: 'text-amber-300',
    icon: AlertTriangle,
  },
  OVERLOAD: {
    container: 'border-red-500/30 bg-red-500/10 text-red-200',
    dot: 'bg-red-400 studio-led-active',
    label: 'text-red-300',
    icon: ShieldAlert,
  },
  SHORT_CIRCUIT: {
    container: 'border-red-500/50 bg-red-500/15 text-red-100',
    dot: 'bg-red-500 studio-led-active',
    label: 'text-red-200',
    icon: Zap,
  },
  PROTECTED: {
    container: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-200',
    dot: 'bg-cyan-400 studio-led-active',
    label: 'text-cyan-300',
    icon: ShieldAlert,
  },
  RESET: {
    container: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-200',
    dot: 'bg-cyan-400',
    label: 'text-cyan-300',
    icon: RotateCcw,
  },
};

export function FaultTimelineStrip({
  currentAmps,
  peakCurrentAmps,
  thresholdAmps,
  overloadElapsedMs,
  overloadTripDurationMs,
  faultMarkers,
  state = 'NORMAL',
  presentationMode: _presentationMode = false,
  className = '',
}: FaultTimelineStripProps) {
  const marginDelta = currentAmps - thresholdAmps;
  const isOverThreshold = marginDelta > 0.004;
  const marginText = isOverThreshold
    ? `+${marginDelta.toFixed(2)} A over`
    : `${Math.abs(marginDelta).toFixed(2)} A headroom`;

  const marginColorClass = isOverThreshold
    ? state === 'WARNING'
      ? 'text-amber-400'
      : 'text-red-400'
    : state === 'IDLE'
      ? 'text-slate-300'
      : 'text-cyan-400';

  const peakOverThreshold = peakCurrentAmps > thresholdAmps;
  const peakColorClass = peakOverThreshold
    ? 'text-red-400'
    : state === 'IDLE'
      ? 'text-slate-200'
      : 'text-cyan-400';

  const safeDuration = overloadTripDurationMs > 0 ? overloadTripDurationMs : 1;
  const persistenceRatio = Math.min(
    1,
    Math.max(0, overloadElapsedMs / safeDuration),
  );

  const recentMarkers = faultMarkers.slice(-5);

  return (
    <section
      data-animate="panel"
      aria-label="Fault Timeline and Telemetry Margin"
      className={`studio-card dg-entrance p-4 sm:p-5 ${className}`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-2.5">
          <div className="flex h-6 w-6 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cyan-400">
            <Clock className="h-3.5 w-3.5" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              FAULT INCIDENT TIMELINE & THRESHOLD MARGIN
            </h3>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest">
            PERSISTENCE:
          </span>
          <span className="font-mono text-xs font-bold text-white tabular-nums">
            {(overloadElapsedMs / 1000).toFixed(2)}s / {(safeDuration / 1000).toFixed(2)}s
          </span>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="studio-card-elevated p-3">
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block mb-1">
            CURRENT MARGIN
          </span>
          <span className={`font-mono text-base font-bold tabular-nums ${marginColorClass}`}>
            {marginText}
          </span>
        </div>

        <div className="studio-card-elevated p-3">
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block mb-1">
            PEAK DETECTED
          </span>
          <span className={`font-mono text-base font-bold tabular-nums ${peakColorClass}`}>
            {peakCurrentAmps.toFixed(2)} A
          </span>
        </div>

        <div className="studio-card-elevated p-3">
          <span className="font-mono text-[9px] uppercase tracking-wider text-slate-400 block mb-1">
            THERMAL RATIO
          </span>
          <div className="flex items-center gap-2 mt-1">
            <div className="h-2 flex-1 rounded-full bg-black/40 overflow-hidden border border-white/[0.06]">
              <div
                className="h-full bg-cyan-400 rounded-full transition-all duration-200"
                style={{ width: `${Math.round(persistenceRatio * 100)}%` }}
              />
            </div>
            <span className="font-mono text-xs font-bold text-white tabular-nums">
              {Math.round(persistenceRatio * 100)}%
            </span>
          </div>
        </div>
      </div>

      {recentMarkers.length > 0 && (
        <div className="mt-4 flex flex-wrap gap-2 pt-3 border-t border-white/[0.06]">
          <span className="font-mono text-[10px] text-slate-500 self-center uppercase tracking-widest mr-1">
            RECENT TRIPS:
          </span>
          {recentMarkers.map((marker, i) => {
            const style = MARKER_PILL_STYLES[marker.type];
            const Icon = style.icon;
            return (
              <span
                key={i}
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${style.container}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} />
                <Icon className="h-3 w-3" />
                <span>{marker.type}</span>
                <span className="opacity-70 tabular-nums">{marker.currentAmps.toFixed(2)}A</span>
              </span>
            );
          })}
        </div>
      )}
    </section>
  );
}
