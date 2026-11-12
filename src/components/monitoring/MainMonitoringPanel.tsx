import { useRef } from 'react';
import {
  Activity,
  AlertOctagon,
  AlertTriangle,
  Info,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  useAnimatedNumber,
  useGaugeMotion,
  useStateTransitionMotion,
} from '../../animations/useDashboardMotion';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';
import type {
  FaultOrigin,
  SimulationScenario,
  SystemState,
} from '../../types/simulation';

export interface MainMonitoringPanelProps {
  currentAmps: number;
  peakCurrentAmps: number;
  thresholdAmps: number;
  state: SystemState;
  scenario: SimulationScenario;
  faultOrigin: FaultOrigin;
  overloadElapsedMs: number;
  overloadTripDurationMs: number;
  presentationMode?: boolean;
  onReset: () => void;
}

interface StateVisuals {
  label: string;
  badgeClass: string;
  readoutClass: string;
  barClass: string;
  needleColor: string;
}

function getStateVisuals(state: SystemState): StateVisuals {
  switch (state) {
    case 'NORMAL':
      return {
        label: 'NORMAL',
        badgeClass: 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300',
        readoutClass: 'text-emerald-400',
        barClass: 'bg-emerald-500',
        needleColor: '#10b981',
      };
    case 'WARNING':
      return {
        label: 'WARNING',
        badgeClass: 'border-amber-500/40 bg-amber-500/10 text-amber-300',
        readoutClass: 'text-amber-400',
        barClass: 'bg-amber-500',
        needleColor: '#f59e0b',
      };
    case 'OVERLOAD':
      return {
        label: 'OVERLOAD',
        badgeClass: 'border-red-500/40 bg-red-500/10 text-red-300',
        readoutClass: 'text-red-400',
        barClass: 'bg-red-500',
        needleColor: '#ef4444',
      };
    case 'SHORT_CIRCUIT':
      return {
        label: 'CRITICAL FAULT',
        badgeClass: 'border-red-500/60 bg-red-500/15 text-red-200',
        readoutClass: 'text-red-400',
        barClass: 'bg-red-500',
        needleColor: '#ef4444',
      };
    case 'PROTECTED':
      return {
        label: 'PROTECTED',
        badgeClass: 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300',
        readoutClass: 'text-cyan-300',
        barClass: 'bg-cyan-400',
        needleColor: '#22d3ee',
      };
    case 'IDLE':
    default:
      return {
        label: 'IDLE',
        badgeClass: 'border-slate-700 bg-slate-800/70 text-slate-300',
        readoutClass: 'text-slate-300',
        barClass: 'bg-slate-500',
        needleColor: '#94a3b8',
      };
  }
}

const GAUGE_CX = 140;
const GAUGE_CY = 128;
const GAUGE_RADIUS = 86;
const GAUGE_ARC_LEN = 2 * Math.PI * GAUGE_RADIUS * (240 / 360);

function polarToCartesian(cx: number, cy: number, r: number, angleFromTopDeg: number) {
  const rad = ((angleFromTopDeg - 90) * Math.PI) / 180;
  return {
    x: cx + r * Math.cos(rad),
    y: cy + r * Math.sin(rad),
  };
}

const GAUGE_TICKS = [0, 1.25, 2.5, 3.75, 5, 6.25, 7.5, 8.75, 10].map((val, idx) => {
  const ratio = val / SIMULATION_CONFIG.gaugeMaxAmps;
  const angle = -120 + ratio * 240;
  const isMajor = idx % 2 === 0;
  const inner = polarToCartesian(GAUGE_CX, GAUGE_CY, isMajor ? 72 : 77, angle);
  const outer = polarToCartesian(GAUGE_CX, GAUGE_CY, 84, angle);
  const labelPos = polarToCartesian(GAUGE_CX, GAUGE_CY, 59, angle);
  return {
    val,
    isMajor,
    inner,
    outer,
    labelPos,
  };
});

export function MainMonitoringPanel({
  currentAmps,
  peakCurrentAmps,
  thresholdAmps,
  state,
  scenario,
  faultOrigin,
  overloadElapsedMs,
  overloadTripDurationMs,
  presentationMode = false,
  onReset,
}: MainMonitoringPanelProps) {
  const panelRef = useRef<HTMLElement>(null);
  const badgeRef = useRef<HTMLDivElement>(null);
  const currentReadoutRef = useRef<HTMLSpanElement>(null);
  const barRef = useRef<HTMLDivElement>(null);
  const needleRef = useRef<SVGGElement>(null);
  const markerRef = useRef<SVGGElement>(null);

  const clampedFillRatio = Math.min(
    1,
    Math.max(0, currentAmps / SIMULATION_CONFIG.gaugeMaxAmps),
  );
  const clampedMarkerRatio = Math.min(
    1,
    Math.max(0, thresholdAmps / SIMULATION_CONFIG.gaugeMaxAmps),
  );

  useAnimatedNumber(currentReadoutRef, currentAmps, 2);
  useGaugeMotion(barRef, needleRef, clampedFillRatio, clampedMarkerRatio, markerRef);
  useStateTransitionMotion(badgeRef, panelRef, state);

  const visuals = getStateVisuals(state);
  const thresholdUtilization =
    thresholdAmps > 0 ? Math.round((currentAmps / thresholdAmps) * 100) : 0;
  const overloadProgress =
    overloadTripDurationMs > 0
      ? Math.min(100, Math.round((overloadElapsedMs / overloadTripDurationMs) * 100))
      : 0;

  const arcStart = polarToCartesian(GAUGE_CX, GAUGE_CY, GAUGE_RADIUS, -120);
  const arcEnd = polarToCartesian(GAUGE_CX, GAUGE_CY, GAUGE_RADIUS, 120);
  const trackArcPath = `M ${arcStart.x.toFixed(2)} ${arcStart.y.toFixed(2)} A ${GAUGE_RADIUS} ${GAUGE_RADIUS} 0 1 1 ${arcEnd.x.toFixed(2)} ${arcEnd.y.toFixed(2)}`;

  const safeZoneLen = clampedMarkerRatio * GAUGE_ARC_LEN;
  const faultZoneLen = Math.max(0, GAUGE_ARC_LEN - safeZoneLen);

  return (
    <section
      ref={panelRef}
      data-animate="panel"
      aria-label="Primary Current Monitoring Panel"
      className="dc-panel dg-entrance rounded-xl p-5 sm:p-6"
    >
      {/* Header row */}
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-800 pb-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold uppercase tracking-widest text-slate-400">
              <Activity className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
              PRIMARY TELEMETRY
            </span>
            <span className="rounded border border-slate-700 bg-[#151d2e] px-2 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-cyan-300">
              SIMULATED READING
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-400">
            Active Scenario:{' '}
            <span className="font-mono font-medium text-slate-200">{scenario}</span>
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className="font-mono text-[10px] uppercase tracking-widest text-slate-500">
            SYSTEM STATUS
          </span>
          <div
            ref={badgeRef}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-1.5 font-mono text-xs font-bold tracking-wider ${visuals.badgeClass}`}
          >
            {state === 'PROTECTED' ? (
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
            ) : state === 'OVERLOAD' || state === 'SHORT_CIRCUIT' ? (
              <AlertOctagon className="h-3.5 w-3.5" aria-hidden="true" />
            ) : state === 'WARNING' ? (
              <AlertTriangle className="h-3.5 w-3.5" aria-hidden="true" />
            ) : null}
            <span>{visuals.label}</span>
          </div>
        </div>
      </div>

      {/* Protected lockout reset banner */}
      {state === 'PROTECTED' && (
        <div
          role="alert"
          className="mt-4 flex flex-col gap-3 rounded-lg border border-cyan-500/40 bg-cyan-500/10 p-3.5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-start gap-2.5">
            <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-cyan-300" aria-hidden="true" />
            <div>
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cyan-200">
                PROTECTION TRIP LATCHED — RELAY DISCONNECTED
              </p>
              <p className="mt-0.5 text-xs text-slate-300">
                Fault origin:{' '}
                <span className="font-mono font-semibold text-cyan-200">
                  {faultOrigin === 'SHORT_CIRCUIT'
                    ? 'SHORT-CIRCUIT FAULT'
                    : 'SUSTAINED OVERLOAD'}
                </span>
                . Circuit isolated at 0.00 A. Reset the protection latch to restore normal monitoring.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md border border-cyan-400 bg-cyan-500/20 px-3.5 py-2 font-mono text-xs font-semibold tracking-wider text-cyan-100 transition-colors hover:bg-cyan-500/30"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            RESET SYSTEM
          </button>
        </div>
      )}

      {/* Main telemetry & 240-deg industrial gauge */}
      <div className="mt-5 grid grid-cols-1 items-center gap-6 md:grid-cols-12">
        {/* Left: Digital Hero Readout + Linear Bar */}
        <div className="flex flex-col justify-between gap-5 md:col-span-7">
          <div>
            <span className="font-mono text-[11px] font-semibold uppercase tracking-widest text-slate-400">
              CURRENT READING
            </span>
            <div className="mt-1 flex items-baseline gap-2.5">
              <span
                ref={currentReadoutRef}
                className={`font-mono font-bold tracking-tight tabular-nums ${visuals.readoutClass} ${
                  presentationMode
                    ? 'text-6xl sm:text-7xl'
                    : 'text-5xl sm:text-6xl'
                }`}
              />
              <span
                className={`font-mono font-semibold text-slate-400 ${
                  presentationMode ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                }`}
              >
                A
              </span>
            </div>
            <p className="mt-1.5 font-mono text-xs text-slate-400 tabular-nums">
              {thresholdUtilization}% of {thresholdAmps.toFixed(1)} A threshold
            </p>
          </div>

          {/* Horizontal linear bar + threshold marker */}
          <div className="space-y-2">
            <div className="flex items-center justify-between font-mono text-[11px] text-slate-400 tabular-nums">
              <span>0.0 A</span>
              <span className="text-cyan-300">
                THRESHOLD: {thresholdAmps.toFixed(1)} A
              </span>
              <span>{SIMULATION_CONFIG.gaugeMaxAmps.toFixed(1)} A</span>
            </div>
            <div className="relative h-3.5 w-full overflow-hidden rounded border border-slate-800 bg-[#090d16]">
              <div
                ref={barRef}
                className={`h-full w-full origin-left ${visuals.barClass}`}
                style={{ transform: 'scaleX(0)' }}
              />
              <div
                aria-hidden="true"
                className="absolute top-0 bottom-0 w-0.5 bg-cyan-300"
                style={{ left: `${(clampedMarkerRatio * 100).toFixed(2)}%` }}
              />
            </div>
          </div>

          {/* Key metrics row */}
          <div className="grid grid-cols-3 gap-2.5">
            <div className="dc-subpanel rounded-lg p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                THRESHOLD
              </div>
              <div className="mt-1 font-mono text-base font-bold text-cyan-300 tabular-nums">
                {thresholdAmps.toFixed(1)} A
              </div>
            </div>
            <div className="dc-subpanel rounded-lg p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                PEAK LOAD
              </div>
              <div className="mt-1 font-mono text-base font-bold text-slate-100 tabular-nums">
                {peakCurrentAmps.toFixed(2)} A
              </div>
            </div>
            <div className="dc-subpanel rounded-lg p-3">
              <div className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                BUS VOLTAGE
              </div>
              <div className="mt-1 font-mono text-base font-bold text-slate-200 tabular-nums">
                {SIMULATION_CONFIG.nominalSupplyVoltageV.toFixed(1)} V
              </div>
            </div>
          </div>

          {/* Overload sustained trip timer progress */}
          {state === 'OVERLOAD' && (
            <div className="rounded-lg border border-red-500/30 bg-red-500/10 p-3">
              <div className="flex items-center justify-between font-mono text-[11px] text-red-200">
                <span>SUSTAINED OVERLOAD TRIP TIMER</span>
                <span className="tabular-nums">
                  {(overloadElapsedMs / 1000).toFixed(2)}s /{' '}
                  {(overloadTripDurationMs / 1000).toFixed(2)}s
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-900">
                <div
                  className="h-full bg-red-500 transition-[width] duration-150"
                  style={{ width: `${overloadProgress}%` }}
                />
              </div>
            </div>
          )}
        </div>

        {/* Right: 240-degree Industrial SVG Arc Gauge */}
        <div className="flex flex-col items-center justify-center md:col-span-5">
          <div className="dc-subpanel flex w-full max-w-[300px] flex-col items-center rounded-xl p-4">
            <svg
              viewBox="0 0 280 220"
              className="h-auto w-full"
              role="img"
              aria-label={`Current gauge reading ${currentAmps.toFixed(2)} amperes with threshold at ${thresholdAmps.toFixed(1)} amperes`}
            >
              {/* Outer instrument ring */}
              <circle
                cx={GAUGE_CX}
                cy={GAUGE_CY}
                r={102}
                fill="#090d16"
                stroke="#1e293b"
                strokeWidth={1.5}
              />

              {/* Background 240-deg arc track */}
              <path
                d={trackArcPath}
                fill="none"
                stroke="#1e293b"
                strokeWidth={12}
                strokeLinecap="butt"
              />

              {/* Safe zone arc segment (0 to threshold) */}
              <path
                d={trackArcPath}
                fill="none"
                stroke="#10b981"
                strokeOpacity={0.35}
                strokeWidth={12}
                strokeDasharray={`${safeZoneLen.toFixed(2)} ${GAUGE_ARC_LEN.toFixed(2)}`}
                strokeLinecap="butt"
              />

              {/* Over-threshold zone arc segment (threshold to max) */}
              <path
                d={trackArcPath}
                fill="none"
                stroke="#ef4444"
                strokeOpacity={0.35}
                strokeWidth={12}
                strokeDasharray={`${faultZoneLen.toFixed(2)} ${GAUGE_ARC_LEN.toFixed(2)}`}
                strokeDashoffset={(-safeZoneLen).toFixed(2)}
                strokeLinecap="butt"
              />

              {/* Scale ticks & numeric labels */}
              {GAUGE_TICKS.map((tick) => (
                <g key={tick.val}>
                  <line
                    x1={tick.inner.x}
                    y1={tick.inner.y}
                    x2={tick.outer.x}
                    y2={tick.outer.y}
                    stroke={tick.isMajor ? '#94a3b8' : '#475569'}
                    strokeWidth={tick.isMajor ? 2 : 1}
                  />
                  {tick.isMajor && (
                    <text
                      x={tick.labelPos.x}
                      y={tick.labelPos.y}
                      textAnchor="middle"
                      dominantBaseline="central"
                      fill="#94a3b8"
                      fontSize="10"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {tick.val.toFixed(0)}
                    </text>
                  )}
                </g>
              ))}

              {/* Threshold Marker Group (symmetric transparent bounding circle so GSAP center center = dial center) */}
              <g ref={markerRef}>
                <circle
                  cx={GAUGE_CX}
                  cy={GAUGE_CY}
                  r={98}
                  fill="transparent"
                  stroke="none"
                  pointerEvents="none"
                />
                <polygon
                  points={`${GAUGE_CX},37 ${GAUGE_CX - 5},28 ${GAUGE_CX + 5},28`}
                  fill="#22d3ee"
                />
                <line
                  x1={GAUGE_CX}
                  y1={36}
                  x2={GAUGE_CX}
                  y2={50}
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                />
              </g>

              {/* Animated Needle Group (symmetric transparent bounding circle so GSAP center center = dial center) */}
              <g ref={needleRef}>
                <circle
                  cx={GAUGE_CX}
                  cy={GAUGE_CY}
                  r={96}
                  fill="transparent"
                  stroke="none"
                  pointerEvents="none"
                />
                <line
                  x1={GAUGE_CX}
                  y1={GAUGE_CY + 14}
                  x2={GAUGE_CX}
                  y2={GAUGE_CY - 74}
                  stroke={visuals.needleColor}
                  strokeWidth={3}
                  strokeLinecap="round"
                />
                <circle
                  cx={GAUGE_CX}
                  cy={GAUGE_CY}
                  r={7}
                  fill="#151d2e"
                  stroke={visuals.needleColor}
                  strokeWidth={2.5}
                />
                <circle cx={GAUGE_CX} cy={GAUGE_CY} r={2.5} fill="#f1f5f9" />
              </g>

              {/* Bottom dial legend */}
              <text
                x={GAUGE_CX}
                y={184}
                textAnchor="middle"
                fill="#64748b"
                fontSize="9"
                fontFamily="JetBrains Mono, monospace"
                letterSpacing="1.5"
              >
                DC LOAD (AMPS)
              </text>
              <text
                x={GAUGE_CX}
                y={200}
                textAnchor="middle"
                fill="#22d3ee"
                fontSize="10"
                fontFamily="JetBrains Mono, monospace"
              >
                TRIP @ {thresholdAmps.toFixed(1)} A
              </text>
            </svg>
          </div>
        </div>
      </div>

      {/* Technical distinction note */}
      <div className="mt-5 flex items-start gap-2.5 rounded-lg border border-slate-800 bg-[#090d16] p-3">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-slate-400">
          {SIMULATION_CONFIG.technicalDistinctionNote}
        </p>
      </div>
    </section>
  );
}
