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
  badge: string;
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
    badge: 'STEADY STATE',
    description: SCENARIO_META.NORMAL.description,
    activeBorder: 'border-emerald-500/50',
    activeBg: 'bg-emerald-500/[0.08]',
    activeDot: 'bg-emerald-400 studio-led-active',
    iconColor: 'text-emerald-400',
  },
  {
    id: 'OVERLOAD',
    label: SCENARIO_META.OVERLOAD.label,
    badge: 'THERMAL RAMP',
    description: SCENARIO_META.OVERLOAD.description,
    activeBorder: 'border-amber-500/50',
    activeBg: 'bg-amber-500/[0.08]',
    activeDot: 'bg-amber-400 studio-led-active',
    iconColor: 'text-amber-400',
  },
  {
    id: 'SHORT_CIRCUIT',
    label: SCENARIO_META.SHORT_CIRCUIT.label,
    badge: 'INSTANT TRIP',
    description: SCENARIO_META.SHORT_CIRCUIT.description,
    activeBorder: 'border-red-500/60',
    activeBg: 'bg-red-500/[0.12]',
    activeDot: 'bg-red-500 studio-led-active',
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
      className="studio-card dg-entrance p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cyan-400">
            <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              FAULT SCENARIO CONTROLS
            </h2>
            <p className="font-mono text-[10px] text-slate-400">
              SIMULATED LOAD CONDITIONAL PROFILES
            </p>
          </div>
        </div>
        <span className="font-mono text-[11px] rounded-full border border-white/10 bg-white/[0.04] px-2.5 py-0.5 text-slate-400">
          ACTIVE:{' '}
          <span className="font-bold text-cyan-300">
            {SCENARIO_META[scenario].shortLabel.toUpperCase()}
          </span>
        </span>
      </div>

      {isProtected && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-cyan-500/40 bg-cyan-500/10 p-4 animate-in fade-in">
          <div className="flex items-start gap-2.5">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-cyan-300" aria-hidden="true" />
            <p className="text-xs leading-relaxed text-cyan-100 font-sans">
              System is locked in <span className="font-mono font-bold text-white">PROTECTED</span> state.
              The mechanical breaker has isolated the DC load. Reset the system to restore normal operation.
            </p>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-400 px-4 py-2 font-mono text-xs font-bold tracking-wider text-slate-950 transition-all hover:bg-cyan-300 studio-pressable shadow-md shadow-cyan-400/20"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            RESET SYSTEM CONTACTS
          </button>
        </div>
      )}

      <div
        className={
          presentationMode
            ? 'mt-4 grid grid-cols-1 gap-3.5 md:grid-cols-3'
            : 'mt-4 flex flex-col gap-3'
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
              className={`group flex w-full flex-col rounded-xl border p-4 text-left transition-all studio-pressable ${
                isActive
                  ? `${btn.activeBorder} ${btn.activeBg} shadow-lg shadow-black/40`
                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/20 hover:bg-white/[0.05]'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <div
                    className={`flex h-7 w-7 items-center justify-center rounded-lg border ${
                      isActive
                        ? 'border-white/20 bg-white/10'
                        : 'border-white/[0.06] bg-white/[0.02]'
                    }`}
                  >
                    {renderScenarioIcon(btn.id, `h-4 w-4 shrink-0 ${btn.iconColor}`)}
                  </div>
                  <div>
                    <span className="font-mono text-xs font-bold tracking-wide text-white block">
                      {btn.label}
                    </span>
                    <span className="font-mono text-[9px] uppercase tracking-widest text-slate-400">
                      {btn.badge}
                    </span>
                  </div>
                </div>

                {isActive ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/40 px-2.5 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white">
                    <span className={`h-1.5 w-1.5 rounded-full ${btn.activeDot}`} />
                    ENGAGED
                  </span>
                ) : (
                  <span className="font-mono text-[10px] uppercase tracking-wider text-slate-500 group-hover:text-slate-300">
                    SELECT →
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs leading-relaxed text-slate-400 font-sans">
                {btn.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
