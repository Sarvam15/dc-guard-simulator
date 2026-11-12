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
      className="dc-panel dg-entrance rounded-xl p-5"
    >
      <div className="flex items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Gauge className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-200">
            THRESHOLD CONFIGURATION
          </h2>
        </div>
        <span className="rounded border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-0.5 font-mono text-xs font-bold text-cyan-300 tabular-nums">
          {thresholdAmps.toFixed(1)} A
        </span>
      </div>

      <div className="mt-4 space-y-4">
        <div>
          <div className="mb-2 flex items-center justify-between text-xs">
            <label
              htmlFor="threshold-range-slider"
              className="font-mono text-[11px] uppercase tracking-wider text-slate-400"
            >
              Trip Limit (Amperes)
            </label>
            <span className="font-mono text-[11px] text-slate-400 tabular-nums">
              {SIMULATION_CONFIG.minThresholdAmps.toFixed(1)} A –{' '}
              {SIMULATION_CONFIG.maxThresholdAmps.toFixed(1)} A
            </span>
          </div>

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

          <div className="mt-1.5 flex justify-between font-mono text-[10px] text-slate-500 tabular-nums">
            <span>{SIMULATION_CONFIG.minThresholdAmps.toFixed(1)} A</span>
            <span>2.5 A</span>
            <span>{SIMULATION_CONFIG.maxThresholdAmps.toFixed(1)} A</span>
          </div>
        </div>

        <div>
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            QUICK PRESETS
          </span>
          <div className="mt-2 grid grid-cols-4 gap-2">
            {SIMULATION_CONFIG.presetThresholds.map((preset) => {
              const isSelected = Math.abs(thresholdAmps - preset) < 0.001;
              return (
                <button
                  key={preset}
                  type="button"
                  disabled={disabled}
                  onClick={() => onChangeThreshold(preset)}
                  aria-pressed={isSelected}
                  className={`rounded-md border px-2 py-1.5 font-mono text-xs font-semibold tabular-nums transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${
                    isSelected
                      ? 'border-cyan-400 bg-cyan-500/20 text-cyan-200'
                      : 'border-slate-800 bg-[#151d2e] text-slate-300 hover:border-slate-600 hover:text-slate-100'
                  }`}
                >
                  {preset.toFixed(1)} A
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-lg border border-slate-800 bg-[#090d16] p-3">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" aria-hidden="true" />
          <p className="text-xs leading-relaxed text-slate-400">
            Lowering the threshold triggers warning and sustained overload trip logic earlier.
            Current exceeding{' '}
            <span className="font-mono text-slate-200">{thresholdAmps.toFixed(1)} A</span> for{' '}
            <span className="font-mono text-slate-200">
              {(SIMULATION_CONFIG.overloadTripDurationMs / 1000).toFixed(2)} s
            </span>{' '}
            commands the protection relay to open.
          </p>
        </div>
      </div>
    </section>
  );
}
