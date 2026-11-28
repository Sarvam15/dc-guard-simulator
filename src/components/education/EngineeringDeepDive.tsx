import {
  AlertTriangle,
  BookOpen,
  Layers,
  Zap,
} from 'lucide-react';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';

export function EngineeringDeepDive() {
  return (
    <section
      aria-label="Engineering Theory: Overload vs Short-Circuit"
      className="mt-12 pt-10 border-t border-white/[0.08]"
    >
      <div className="mb-8 text-center max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3.5 py-1 text-xs font-mono text-cyan-300 mb-4">
          <BookOpen className="h-3.5 w-3.5" />
          <span>COLLEGE PRESENTATION TECHNICAL THEORY</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white mb-3">
          OVERLOAD VS SHORT-CIRCUIT: THE CRITICAL DISTINCTION
        </h2>
        <p className="text-sm text-slate-400 font-sans leading-relaxed">
          In real-world DC power engineering, an overcurrent condition has two fundamentally
          different physical manifestations. A basic threshold measurement alone cannot
          distinguish them without temporal analysis.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Overload Card */}
        <div className="studio-card p-6">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-400">
                <AlertTriangle className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-mono text-sm font-bold text-white">
                  ELECTRICAL OVERLOAD
                </h3>
                <span className="font-mono text-[10px] text-amber-400 tracking-wider">
                  THERMAL ACCUMULATION PHENOMENON
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-amber-300 border border-amber-500/30 bg-amber-500/10 px-2.5 py-0.5 rounded-full">
              1.1x – 2.5x NOMINAL
            </span>
          </div>

          <div className="space-y-3 font-sans text-xs text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white font-mono">Physical Cause:</strong> Connecting too many
              parallel DC loads, stalled mechanical motor rotors, or progressive component degradation.
            </p>
            <p>
              <strong className="text-white font-mono">Hazard Mechanism:</strong> Joule heating (
              <span className="font-mono text-cyan-300">Q = I² R · t</span>). Over time, sustained
              heat degrades cable insulation, melts terminal blocks, and poses fire risks if not isolated.
            </p>
            <p>
              <strong className="text-white font-mono">Protection Strategy:</strong>{' '}
              <em className="text-amber-300">Inverse-Time Delay ($I²t$ curve)</em>. Brief load spikes
              (such as motor inrush current during startup) are permitted safely, while sustained
              overcurrent trips after a calibrated interval (e.g., 2.5 seconds).
            </p>
          </div>
        </div>

        {/* Short-Circuit Card */}
        <div className="studio-card p-6">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] pb-4 mb-4">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-lg border border-red-500/40 bg-red-500/15 text-red-400">
                <Zap className="h-4 w-4" />
              </div>
              <div>
                <h3 className="font-mono text-sm font-bold text-white">
                  SHORT-CIRCUIT FAULT
                </h3>
                <span className="font-mono text-[10px] text-red-400 tracking-wider">
                  ZERO-IMPEDANCE HARD FAULT
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-bold text-red-300 border border-red-500/40 bg-red-500/15 px-2.5 py-0.5 rounded-full">
              5x – 10x+ PEAK
            </span>
          </div>

          <div className="space-y-3 font-sans text-xs text-slate-300 leading-relaxed">
            <p>
              <strong className="text-white font-mono">Physical Cause:</strong> Direct conductor contact,
              punctured dielectric, severed insulation, or catastrophic power semiconductor failure.
            </p>
            <p>
              <strong className="text-white font-mono">Hazard Mechanism:</strong> Massive explosive
              current surge, intense electromagnetic forces, rapid vaporisation, and violent electric arcing.
            </p>
            <p>
              <strong className="text-white font-mono">Protection Strategy:</strong>{' '}
              <em className="text-red-300">Instantaneous Electromagnetic Interruption</em>. No intentional
              delay. The relay or electronic solid-state switch must latch open within milliseconds to prevent
              equipment destruction.
            </p>
          </div>
        </div>
      </div>

      {/* Comparison Matrix Table */}
      <div className="studio-card p-6 mt-6 overflow-x-auto">
        <h4 className="font-mono text-xs font-bold uppercase tracking-wider text-white mb-4 flex items-center gap-2">
          <Layers className="h-4 w-4 text-cyan-400" />
          COMPARATIVE ENGINEERING ANALYSIS MATRIX
        </h4>

        <table className="w-full text-left font-sans text-xs border-collapse">
          <thead>
            <tr className="border-b border-white/10 text-slate-400 font-mono text-[11px]">
              <th className="py-2.5 pr-4">CHARACTERISTIC</th>
              <th className="py-2.5 px-4 text-amber-300">OVERLOAD CONDITION</th>
              <th className="py-2.5 pl-4 text-red-300">SHORT-CIRCUIT CONDITION</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.06] text-slate-300">
            <tr>
              <td className="py-3 pr-4 font-mono font-semibold text-slate-200">Current Magnitude</td>
              <td className="py-3 px-4">Moderate overcurrent (110% – 250% limit)</td>
              <td className="py-3 pl-4 font-semibold text-red-200">Massive instantaneous surge (&gt;500%)</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-mono font-semibold text-slate-200">Response Time</td>
              <td className="py-3 px-4">Intentional thermal delay (seconds)</td>
              <td className="py-3 pl-4 font-semibold text-red-200">Sub-cycle / instantaneous (&lt;100 ms)</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-mono font-semibold text-slate-200">Trip Actuator</td>
              <td className="py-3 px-4">Bimetallic strip or inverse $I²t$ DSP algorithm</td>
              <td className="py-3 pl-4">Magnetic solenoid or fast solid-state gate drive</td>
            </tr>
            <tr>
              <td className="py-3 pr-4 font-mono font-semibold text-slate-200">Audible / Visual Warning</td>
              <td className="py-3 px-4">Amber pulse warning before relay trip</td>
              <td className="py-3 pl-4">Instant continuous buzzer and critical red strobe</td>
            </tr>
          </tbody>
        </table>
      </div>

      {/* Technical simulation disclaimer */}
      <div className="mt-6 rounded-2xl border border-white/10 bg-white/[0.02] p-5 text-center">
        <span className="font-mono text-[10px] uppercase tracking-widest text-cyan-400 block mb-1">
          EDUCATIONAL SIMULATION NOTICE
        </span>
        <p className="font-mono text-xs text-slate-400 max-w-2xl mx-auto leading-relaxed">
          {SIMULATION_CONFIG.technicalDistinctionNote}
        </p>
      </div>
    </section>
  );
}
