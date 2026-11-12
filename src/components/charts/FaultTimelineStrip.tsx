import {
  AlertTriangle,
  Clock,
  Gauge,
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
    container: 'border-amber-500/35 bg-amber-950/35 text-amber-200',
    dot: 'bg-[#f59e0b]',
    label: 'text-amber-300',
    icon: AlertTriangle,
  },
  OVERLOAD: {
    container: 'border-red-500/40 bg-red-950/40 text-red-200',
    dot: 'bg-[#ef4444]',
    label: 'text-red-300',
    icon: ShieldAlert,
  },
  SHORT_CIRCUIT: {
    container: 'border-red-500/60 bg-red-950/60 text-red-100',
    dot: 'bg-[#ef4444]',
    label: 'text-red-200',
    icon: Zap,
  },
  PROTECTED: {
    container: 'border-red-500/45 bg-red-950/45 text-red-200',
    dot: 'bg-[#ef4444]',
    label: 'text-red-300',
    icon: ShieldAlert,
  },
  RESET: {
    container: 'border-cyan-500/30 bg-cyan-950/30 text-cyan-200',
    dot: 'bg-[#22d3ee]',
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
  presentationMode = false,
  className = '',
}: FaultTimelineStripProps) {
  const marginDelta = currentAmps - thresholdAmps;
  const isOverThreshold = marginDelta > 0.004;
  const marginText = isOverThreshold
    ? `+${marginDelta.toFixed(2)} A over`
    : `${Math.abs(marginDelta).toFixed(2)} A headroom`;

  const marginColorClass = isOverThreshold
    ? state === 'WARNING'
      ? 'text-[#f59e0b]'
      : 'text-[#ef4444]'
    : state === 'IDLE'
      ? 'text-slate-300'
      : 'text-[#22d3ee]';

  const peakOverThreshold = peakCurrentAmps > thresholdAmps;
  const peakColorClass = peakOverThreshold
    ? 'text-[#ef4444]'
    : state === 'IDLE'
      ? 'text-slate-200'
      : 'text-[#22d3ee]';

  const safeDuration = overloadTripDurationMs > 0 ? overloadTripDurationMs : 1;
  const persistenceRatio = Math.min(
    1,
    Math.max(0, overloadElapsedMs / safeDuration),
  );
  const persistencePercent = Math.round(persistenceRatio * 100);

  const persistenceBarColor =
    persistenceRatio >= 0.75 || state === 'OVERLOAD' || state === 'PROTECTED'
      ? 'bg-[#ef4444]'
      : persistenceRatio > 0 || state === 'WARNING'
        ? 'bg-[#f59e0b]'
        : 'bg-[#22d3ee]';

  const persistenceStatusLabel =
    state === 'PROTECTED' || persistenceRatio >= 1
      ? 'TRIPPED'
      : overloadElapsedMs > 0
        ? 'ACCUMULATING'
        : 'STANDBY';

  return (
    <section
      aria-label="Fault metrics and chronological fault event timeline"
      className={`rounded-xl border border-slate-800 bg-[#0f1522] shadow-lg shadow-black/30 ${
        presentationMode ? 'p-5' : 'p-4'
      } ${className}`}
    >
      <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
        {/* Peak Simulated Current */}
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-medium uppercase tracking-wider text-slate-400 ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Peak Simulated Current
            </span>
            <Gauge className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono font-semibold tabular-nums ${
                presentationMode ? 'text-xl' : 'text-lg'
              } ${peakColorClass}`}
            >
              {peakCurrentAmps.toFixed(2)} A
            </span>
            <span
              className={`font-mono text-slate-500 tabular-nums ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Limit {thresholdAmps.toFixed(2)} A
            </span>
          </div>
        </div>

        {/* Threshold Margin */}
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-medium uppercase tracking-wider text-slate-400 ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Threshold Margin
            </span>
            <AlertTriangle
              className={`h-3.5 w-3.5 ${
                isOverThreshold ? 'text-[#f59e0b]' : 'text-slate-500'
              }`}
              aria-hidden="true"
            />
          </div>
          <div className="mt-1 flex items-baseline justify-between gap-2">
            <span
              className={`font-mono font-semibold tabular-nums ${
                presentationMode ? 'text-xl' : 'text-lg'
              } ${marginColorClass}`}
            >
              {marginText}
            </span>
            <span
              className={`font-mono text-slate-500 tabular-nums ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Now {currentAmps.toFixed(2)} A
            </span>
          </div>
        </div>

        {/* Overload Persistence Progress */}
        <div className="rounded-lg border border-slate-800/90 bg-slate-950/60 px-3.5 py-2.5">
          <div className="flex items-center justify-between gap-2">
            <span
              className={`font-medium uppercase tracking-wider text-slate-400 ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Overload Persistence
            </span>
            <span
              className={`font-mono font-medium uppercase tracking-wider ${
                presentationMode ? 'text-xs' : 'text-[10px]'
              } ${
                persistenceStatusLabel === 'TRIPPED'
                  ? 'text-[#ef4444]'
                  : persistenceStatusLabel === 'ACCUMULATING'
                    ? 'text-[#f59e0b]'
                    : 'text-slate-400'
              }`}
            >
              {persistenceStatusLabel}
            </span>
          </div>

          <div className="mt-1.5 flex items-center justify-between gap-2">
            <div
              role="progressbar"
              aria-label="Overload persistence trip timer"
              aria-valuemin={0}
              aria-valuemax={overloadTripDurationMs}
              aria-valuenow={Math.min(overloadElapsedMs, overloadTripDurationMs)}
              className="h-2.5 flex-1 overflow-hidden rounded-full border border-slate-800 bg-slate-900"
            >
              <div
                className={`h-full transition-[width] duration-150 ease-out ${persistenceBarColor}`}
                style={{ width: `${persistencePercent}%` }}
              />
            </div>
            <span
              className={`min-w-[88px] text-right font-mono text-slate-300 tabular-nums ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              {(overloadElapsedMs / 1000).toFixed(2)}s /{' '}
              {(overloadTripDurationMs / 1000).toFixed(2)}s
            </span>
          </div>
        </div>
      </div>

      {/* Chronological Horizontal Fault Event Timeline */}
      <div className="mt-3.5 border-t border-slate-800/80 pt-3">
        <div className="mb-2 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5 text-slate-400">
            <Clock className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span
              className={`font-semibold uppercase tracking-wider ${
                presentationMode ? 'text-xs' : 'text-[11px]'
              }`}
            >
              Fault Event Timeline
            </span>
          </div>
          <span
            className={`font-mono text-slate-500 tabular-nums ${
              presentationMode ? 'text-xs' : 'text-[11px]'
            }`}
          >
            {faultMarkers.length}{' '}
            {faultMarkers.length === 1 ? 'event' : 'events'}
          </span>
        </div>

        {faultMarkers.length === 0 ? (
          <div
            className={`rounded-lg border border-dashed border-slate-800 bg-slate-950/40 px-3 py-2 font-mono text-slate-500 ${
              presentationMode ? 'text-xs' : 'text-[11px]'
            }`}
          >
            No fault transitions recorded yet — fault markers will appear here
            chronologically.
          </div>
        ) : (
          <div
            className="flex items-center gap-2 overflow-x-auto pb-1"
            role="list"
            aria-label="Chronological fault transition pills"
          >
            {faultMarkers.map((marker) => {
              const pillStyle = MARKER_PILL_STYLES[marker.type];
              const Icon = pillStyle.icon;

              return (
                <div
                  key={marker.id}
                  role="listitem"
                  className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-1.5 ${pillStyle.container}`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${pillStyle.dot}`}
                    aria-hidden="true"
                  />
                  <Icon
                    className={`h-3.5 w-3.5 shrink-0 ${pillStyle.label}`}
                    aria-hidden="true"
                  />
                  <span
                    className={`font-mono font-semibold uppercase tracking-wide ${
                      presentationMode ? 'text-xs' : 'text-[11px]'
                    } ${pillStyle.label}`}
                  >
                    {marker.label}
                  </span>
                  <span
                    className={`font-mono text-slate-300/90 tabular-nums ${
                      presentationMode ? 'text-xs' : 'text-[11px]'
                    }`}
                  >
                    {marker.currentAmps.toFixed(2)} A
                  </span>
                  <span
                    className={`font-mono text-slate-400 tabular-nums ${
                      presentationMode ? 'text-xs' : 'text-[10px]'
                    }`}
                  >
                    @{marker.elapsedSec.toFixed(1)}s
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
