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
        badge: 'border-red-500/40 bg-red-500/10 text-red-300',
        rowBorder: 'border-l-red-500',
        label: 'CRITICAL',
      };
    case 'warning':
      return {
        badge: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
        rowBorder: 'border-l-amber-500',
        label: 'WARNING',
      };
    case 'action':
      return {
        badge: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
        rowBorder: 'border-l-cyan-400',
        label: 'ACTION',
      };
    case 'info':
    default:
      return {
        badge: 'border-slate-700 bg-slate-800/70 text-slate-300',
        rowBorder: 'border-l-emerald-500/70',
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
      className="dc-panel dg-entrance flex flex-col rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <ScrollText className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-200">
            EVENT LOG
          </h2>
          <span className="rounded border border-slate-800 bg-[#151d2e] px-1.5 py-0.5 font-mono text-[10px] text-slate-400 tabular-nums">
            {events.length}
          </span>
        </div>

        <button
          type="button"
          onClick={onClearLog}
          disabled={events.length === 0}
          className="inline-flex items-center gap-1.5 rounded-md border border-slate-700 bg-[#151d2e] px-2.5 py-1 font-mono text-[11px] font-medium text-slate-300 transition-colors hover:border-slate-500 hover:text-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <Trash2 className="h-3 w-3" aria-hidden="true" />
          <span>Clear Log</span>
        </button>
      </div>

      {events.length === 0 ? (
        <div className="mt-4 flex min-h-[180px] items-center justify-center rounded-lg border border-dashed border-slate-800 bg-[#090d16] p-4 text-center">
          <p className="font-mono text-xs text-slate-500">
            No events recorded. Select a scenario or adjust threshold to log state transitions.
          </p>
        </div>
      ) : (
        <ul
          ref={listRef}
          className="dc-scrollbar mt-3 max-h-[280px] space-y-2 overflow-y-auto pr-1"
        >
          {events.map((event) => {
            const style = getSeverityStyle(event.severity);
            const isLatest = event.id === latestEventId;

            return (
              <li
                key={event.id}
                data-log-item={isLatest ? 'latest' : undefined}
                className={`rounded-md border border-slate-800 border-l-2 bg-[#090d16] px-3 py-2 ${style.rowBorder}`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-[11px] text-slate-400 tabular-nums">
                      {event.timestamp}
                    </span>
                    <span
                      className={`rounded border px-1.5 py-0.5 font-mono text-[9px] font-semibold tracking-wider ${style.badge}`}
                    >
                      {style.label}
                    </span>
                  </div>
                  <span className="font-mono text-[10px] text-slate-500">
                    {event.state}
                  </span>
                </div>
                <p className="mt-1 text-xs leading-relaxed text-slate-200">
                  {event.message}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
