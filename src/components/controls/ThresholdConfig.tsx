import { Gauge, Info } from 'lucide-react';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';

export interface ThresholdConfigProps {
  thresholdAmps: number;
  onChangeThreshold: (value: number) => void;
  disabled?: boolean;
}

export function ThresholdConfig({
  thresholdAmps,
  onChangeThreshold,
  disabled = false,
}: ThresholdConfigProps) {
  return (
    <section
      data-animate="panel"
      aria-label="Overcurrent Threshold Configuration"
      className="studio-card dg-entrance p-5 sm:p-6"
    >
      <div className="flex items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cyan-400">
            <Gauge className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              THRESHOLD CALIBRATION
            </h2>
            <p className="font-mono text-[10px] text-slate-400">
              CURRENT TRIP BOUNDARY CONFIGURATION
            </p>
          </div>
        </div>
        <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 font-mono text-xs font-bold text-cyan-300 tabular-nums">
          {thresholdAmps.toFixed(1)} A
        </span>
      </div>

      <div className="mt-5 space-y-5">
        <div>
          <div className="mb-2.5 flex items-center justify-between text-xs">
            <label
              htmlFor="threshold-range-slider"
              className="font-mono text-[11px] uppercase tracking-wider text-slate-300 font-semibold"
            >
              Trip Limit (Amperes)
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {SIMULATION_CONFIG.minThresholdAmps.toFixed(1)} A –{' '}
              {SIMULATION_CONFIG.maxThresholdAmps.toFixed(1)} A
            </span>
          </div>

          <div className="relative py-2">
            <input
              id="threshold-range-slider"
              type="range"
              min={SIMULATION_CONFIG.minThresholdAmps}
              max={SIMULATION_CONFIG.maxThresholdAmps}
              step={SIMULATION_CONFIG.thresholdStepAmps}
              value={thresholdAmps}
              disabled={disabled}
              onChange={(event) => onChangeThreshold(Number(event.target.value))}
              aria-label="Current Threshold (Amperes)"
              className="dc-slider w-full disabled:cursor-not-allowed disabled:opacity-50"
            />
          </div>

          <div className="mt-1 flex justify-between font-mono text-[10px] text-slate-500 tabular-nums">
            <span>{SIMULATION_CONFIG.minThresholdAmps.toFixed(1)} A (MIN)</span>
            <span>2.5 A (NOMINAL)</span>
            <span>{SIMULATION_CONFIG.maxThresholdAmps.toFixed(1)} A (MAX)</span>
          </div>
        </div>

        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-400 font-semibold block mb-2">
            CALIBRATED PRESETS
          </span>
          <div className="grid grid-cols-4 gap-2">
            {SIMULATION_CONFIG.presetThresholds.map((preset) => {
              const isSelected = Math.abs(thresholdAmps - preset) < 0.001;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChangeThreshold(preset)}
                  aria-pressed={isSelected}
                  className={`rounded-xl border py-2 px-1 font-mono text-xs font-bold tabular-nums transition-all studio-pressable disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200 shadow-md shadow-cyan-950/40'
                      : 'border-white/[0.08] bg-white/[0.02] text-slate-300 hover:border-white/20 hover:text-white'
                  }`}
                >
                  {preset.toFixed(1)} A
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-xl border border-white/[0.06] bg-white/[0.02] p-3.5">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-400 font-sans">
            Lowering the threshold triggers warning and sustained overload trip logic earlier.
            Current exceeding{' '}
            <span className="font-mono font-semibold text-white">{thresholdAmps.toFixed(1)} A</span> for{' '}
            <span className="font-mono font-semibold text-cyan-300">
              {(SIMULATION_CONFIG.overloadTripDurationMs / 1000).toFixed(2)} s
            </span>{' '}
            commands the protection relay to isolate the circuit.
          </p>
        </div>
      </div>
    </section>
  );
}
