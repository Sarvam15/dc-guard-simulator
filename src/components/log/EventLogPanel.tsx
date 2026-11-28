import { useRef } from 'react';
import { ScrollText, Trash2 } from 'lucide-react';
import { useLogEntryMotion } from '../../animations/useDashboardMotion';
import type { EventSeverity, SimulationEvent } from '../../types/simulation';

export interface EventLogPanelProps {
  events: SimulationEvent[];
  onClearLog: () => void;
}

interface SeverityStyle {
  badge: string;
  rowBorder: string;
  label: string;
}

function getSeverityStyle(severity: EventSeverity): SeverityStyle {
  switch (severity) {
    case 'critical':
      return {
        badge: 'border-red-500/30 bg-red-500/10 text-red-300',
        rowBorder: 'border-l-red-500',
        label: 'CRITICAL',
      };
    case 'warning':
      return {
        badge: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
        rowBorder: 'border-l-amber-500',
        label: 'WARNING',
      };
    case 'action':
      return {
        badge: 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300',
        rowBorder: 'border-l-cyan-400',
        label: 'ACTION',
      };
    case 'info':
    default:
      return {
        badge: 'border-white/10 bg-white/[0.04] text-slate-300',
        rowBorder: 'border-l-emerald-500/60',
        label: 'INFO',
      };
  }
}

function resolveLatestEventId(events: SimulationEvent[]): string | undefined {
  if (events.length === 0) return undefined;
  if (events.length === 1) return events[0].id;

  const first = events[0];
  const last = events[events.length - 1];

  const firstNum = Number(first.id.match(/(\d+)$/)?.[1] ?? NaN);
  const lastNum = Number(last.id.match(/(\d+)$/)?.[1] ?? NaN);

  if (!Number.isNaN(firstNum) && !Number.isNaN(lastNum) && firstNum !== lastNum) {
    return lastNum > firstNum ? last.id : first.id;
  }

  if (last.timestamp > first.timestamp) {
    return last.id;
  }

  return first.id;
}

export function EventLogPanel({ events, onClearLog }: EventLogPanelProps) {
  const listRef = useRef<HTMLUListElement>(null);
  const latestEventId = resolveLatestEventId(events);

  useLogEntryMotion(listRef, latestEventId);

  return (
    <section
      data-animate="panel"
      aria-label="System Event Log"
      className="studio-card dg-entrance flex flex-col p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cyan-400">
            <ScrollText className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              EVENT AUDIT LOG
            </h2>
            <p className="font-mono text-[10px] text-slate-400">
              SEQUENTIAL SYSTEM EVENT LEDGER
            </p>
          </div>
          <span className="rounded-full border border-white/10 bg-white/[0.04] px-2 py-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
            {events.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearLog}
          disabled={events.length === 0}
          className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 font-mono text-[11px] font-medium text-slate-300 transition-all hover:border-white/20 hover:text-white studio-pressable disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Clear Log</span>
        </button>
      </div>

      <div className="mt-4 flex-1 overflow-hidden">
        {events.length === 0 ? (
          <div className="flex h-48 items-center justify-center font-mono text-xs text-slate-500">
            NO AUDIT ENTRIES RECORDED
          </div>
        ) : (
          <ul
            ref={listRef}
            className="dc-scrollbar max-h-72 space-y-2 overflow-y-auto pr-1"
          >
            {events.map((evt) => {
              const sev = getSeverityStyle(evt.severity);
              return (
                <li
                  key={evt.id}
                  className={`flex flex-col gap-1 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3 border-l-2 ${sev.rowBorder} transition-colors hover:bg-white/[0.04]`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] text-slate-500 tabular-nums">
                      {evt.timestamp}
                    </span>
                    <span
                      className={`rounded-full border px-2 py-0.5 font-mono text-[9px] font-bold tracking-wider ${sev.badge}`}
                    >
                      {sev.label}
                    </span>
                  </div>
                  <p className="font-mono text-xs text-slate-200 leading-relaxed">
                    {evt.message}
                  </p>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
