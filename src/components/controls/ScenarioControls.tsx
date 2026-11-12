import {
  AlertTriangle,
  CheckCircle2,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Zap,
} from 'lucide-react';
import { SCENARIO_META } from '../../config/simulationConfig';
import type { SimulationScenario, SystemState } from '../../types/simulation';

export interface ScenarioControlsProps {
  scenario: SimulationScenario;
  systemState: SystemState;
  onSelectScenario: (scenario: SimulationScenario) => void;
  onReset: () => void;
  presentationMode?: boolean;
}

interface ScenarioButtonConfig {
  id: SimulationScenario;
  label: string;
  description: string;
  activeBorder: string;
  activeBg: string;
  activeDot: string;
  iconColor: string;
}

const SCENARIO_BUTTONS: ScenarioButtonConfig[] = [
  {
    id: 'NORMAL',
    label: SCENARIO_META.NORMAL.label,
    description: SCENARIO_META.NORMAL.description,
    activeBorder: 'border-emerald-500/60',
    activeBg: 'bg-emerald-500/10',
    activeDot: 'bg-emerald-400',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'OVERLOAD',
    label: SCENARIO_META.OVERLOAD.label,
    description: SCENARIO_META.OVERLOAD.description,
    activeBorder: 'border-amber-500/60',
    activeBg: 'bg-amber-500/10',
    activeDot: 'bg-amber-400',
    iconColor: 'text-amber-400',
  },
  {
    id: 'SHORT_CIRCUIT',
    label: SCENARIO_META.SHORT_CIRCUIT.label,
    description: SCENARIO_META.SHORT_CIRCUIT.description,
    activeBorder: 'border-red-500/60',
    activeBg: 'bg-red-500/10',
    activeDot: 'bg-red-400',
    iconColor: 'text-red-400',
  },
];

function renderScenarioIcon(id: SimulationScenario, className: string) {
  switch (id) {
    case 'NORMAL':
      return <CheckCircle2 className={className} aria-hidden="true" />;
    case 'OVERLOAD':
      return <AlertTriangle className={className} aria-hidden="true" />;
    case 'SHORT_CIRCUIT':
      return <Zap className={className} aria-hidden="true" />;
  }
}

export function ScenarioControls({
  scenario,
  systemState,
  onSelectScenario,
  onReset,
  presentationMode = false,
}: ScenarioControlsProps) {
  const isProtected = systemState === 'PROTECTED';

  return (
    <section
      data-animate="panel"
      aria-label="Operating Scenario Controls"
      className="dc-panel dg-entrance rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-200">
            SCENARIO CONTROLS
          </h2>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          ACTIVE:{' '}
          <span className="font-semibold text-cyan-300">
            {SCENARIO_META[scenario].shortLabel.toUpperCase()}
          </span>
        </span>
      </div>

      {isProtected && (
        <div className="mt-3.5 flex flex-col gap-2.5 rounded-lg border border-cyan-500/40 bg-cyan-500/10 p-3">
          <div className="flex items-start gap-2">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-cyan-100">
              System is latched in <span className="font-mono font-semibold">PROTECTED</span>{' '}
              lockout. Reset the protection relay to re-engage monitoring.
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-md border border-cyan-400 bg-cyan-500/20 px-3 py-1.5 font-mono text-xs font-semibold tracking-wider text-cyan-100 transition-colors hover:bg-cyan-500/30"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            QUICK RESET TO NORMAL
          </button>
        </div>
      )}

      <div
        className={
          presentationMode
            ? 'mt-3.5 grid grid-cols-1 gap-3 md:grid-cols-3'
            : 'mt-4 flex flex-col gap-2.5'
        }
      >
        {SCENARIO_BUTTONS.map((btn) => {
          const isActive = scenario === btn.id;
          return (
            <button
              key={btn.id}
              type="button"
              onClick={() => onSelectScenario(btn.id)}
              aria-pressed={isActive}
              className={`group flex w-full flex-col rounded-lg border p-3.5 text-left transition-colors ${
                isActive
                  ? `${btn.activeBorder} ${btn.activeBg}`
                  : 'border-slate-800 bg-[#151d2e] hover:border-slate-700 hover:bg-slate-800/70'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  {renderScenarioIcon(btn.id, `h-4 w-4 shrink-0 ${btn.iconColor}`)}
                  <span className="font-mono text-xs font-bold tracking-wider text-slate-100">
                    {btn.label}
                  </span>
                </div>
                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded border border-slate-700 bg-[#090d16] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-slate-200">
                    <span className={`h-1.5 w-1.5 rounded-full ${btn.activeDot}`} />
                    ACTIVE
                  </span>
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 group-hover:text-slate-300">
                    SELECT
                  </span>
                )}
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                {btn.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
