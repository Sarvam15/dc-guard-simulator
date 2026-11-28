import { useRef } from 'react';
import {
  Activity,
  Bell,
  Cpu,
  Lightbulb,
  Power,
  Radio,
} from 'lucide-react';
import {
  useAlertMotion,
  useRelayMotion,
} from '../../animations/useDashboardMotion';
import type {
  BuzzerState,
  LedState,
  MicrocontrollerStatus,
  RelayState,
  SensorStatus,
} from '../../types/simulation';

export interface ComponentStatusPanelProps {
  sensorStatus: SensorStatus;
  microcontrollerStatus: MicrocontrollerStatus;
  relay: RelayState;
  buzzer: BuzzerState;
  led: LedState;
}

function formatSensorLabel(status: SensorStatus): string {
  switch (status) {
    case 'MONITORING':
      return 'Monitoring';
    case 'FAULT_SIGNAL':
      return 'Fault Signal';
    case 'STANDBY':
    default:
      return 'Standby';
  }
}

function formatMcuLabel(status: MicrocontrollerStatus): string {
  switch (status) {
    case 'PROCESSING':
      return 'Processing';
    case 'TRIP_LOGIC_ACTIVE':
      return 'Trip Logic Active';
    case 'LOCKOUT_WAIT':
      return 'Lockout Wait';
    case 'STANDBY':
    default:
      return 'Standby';
  }
}

function formatLedLabel(state: LedState): string {
  switch (state) {
    case 'CRITICAL':
      return 'Critical';
    case 'WARNING':
      return 'Warning';
    case 'NORMAL':
    default:
      return 'Normal';
  }
}

export function ComponentStatusPanel({
  sensorStatus,
  microcontrollerStatus,
  relay,
  buzzer,
  led,
}: ComponentStatusPanelProps) {
  const armatureRef = useRef<SVGGElement>(null);
  const ledRef = useRef<HTMLDivElement>(null);
  const buzzerRingRef = useRef<HTMLDivElement>(null);

  useRelayMotion(armatureRef, relay);
  useAlertMotion(ledRef, buzzerRingRef, led, buzzer);

  const sensorBadgeClass =
    sensorStatus === 'FAULT_SIGNAL'
      ? 'border-red-500/30 bg-red-500/10 text-red-300'
      : sensorStatus === 'MONITORING'
        ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
        : 'border-white/10 bg-white/[0.04] text-slate-300';

  const mcuBadgeClass =
    microcontrollerStatus === 'TRIP_LOGIC_ACTIVE'
      ? 'border-red-500/30 bg-red-500/10 text-red-300'
      : microcontrollerStatus === 'LOCKOUT_WAIT'
        ? 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
        : microcontrollerStatus === 'PROCESSING'
          ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
          : 'border-white/10 bg-white/[0.04] text-slate-300';

  const relayConnected = relay === 'CONNECTED';
  const buzzerActive = buzzer === 'ACTIVE';

  const ledColorClass =
    led === 'CRITICAL'
      ? 'bg-red-500 border-red-300 shadow-[0_0_12px_rgba(239,68,68,0.6)]'
      : led === 'WARNING'
        ? 'bg-amber-400 border-amber-200 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
        : 'bg-emerald-400 border-emerald-200 shadow-[0_0_8px_rgba(16,185,129,0.4)]';

  const ledBadgeClass =
    led === 'CRITICAL'
      ? 'border-red-500/30 bg-red-500/10 text-red-300'
      : led === 'WARNING'
        ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300';

  return (
    <section
      data-animate="panel"
      aria-label="Protection Hardware Pipeline Status"
      className="studio-card dg-entrance p-5 sm:p-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3.5">
        <div className="flex items-center gap-2.5">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.03] text-cyan-400">
            <Activity className="h-4 w-4" aria-hidden="true" />
          </div>
          <div>
            <h2 className="font-mono text-xs font-bold uppercase tracking-wider text-white">
              PROTECTION HARDWARE PIPELINE
            </h2>
            <p className="font-mono text-[10px] text-slate-400">
              HALL SENSOR → MCU COMPARATOR → SOLENOID RELAY → AUDIBLE/OPTICAL
            </p>
          </div>
        </div>
        <span className="font-mono text-[10px] tracking-widest text-slate-400 uppercase rounded-full border border-white/10 bg-white/[0.03] px-3 py-1">
          5 ACTUATOR STAGES
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* 1. CURRENT SENSOR */}
        <div className="studio-card-elevated flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              01 SENSOR
            </span>
            <Radio className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${sensorBadgeClass}`}
            >
              {formatSensorLabel(sensorStatus)}
            </span>
            <p className="mt-2 text-[11px] text-slate-400 font-sans">
              Hall-effect transducer
            </p>
          </div>
        </div>

        {/* 2. MICROCONTROLLER */}
        <div className="studio-card-elevated flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              02 MCU LOGIC
            </span>
            <Cpu className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-4">
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${mcuBadgeClass}`}
            >
              {formatMcuLabel(microcontrollerStatus)}
            </span>
            <p className="mt-2 text-[11px] text-slate-400 font-sans">
              {microcontrollerStatus === 'TRIP_LOGIC_ACTIVE'
                ? 'Fault latching active'
                : microcontrollerStatus === 'LOCKOUT_WAIT'
                  ? 'Awaiting reset command'
                  : 'Hardware comparator'}
            </p>
          </div>
        </div>

        {/* 3. RELAY */}
        <div className="studio-card-elevated flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              03 MECHANICAL RELAY
            </span>
            <Power
              className={`h-4 w-4 ${relayConnected ? 'text-emerald-400' : 'text-cyan-400'}`}
              aria-hidden="true"
            />
          </div>

          <div className="my-2.5 flex items-center justify-center rounded-lg border border-white/[0.08] bg-[#07080b] p-2">
            <svg
              viewBox="0 0 88 44"
              className="h-10 w-24"
              role="img"
              aria-label={`Relay switch ${relayConnected ? 'Connected' : 'Disconnected'}`}
            >
              {/* Left terminal trace & pivot */}
              <line
                x1="4"
                y1="28"
                x2="20"
                y2="28"
                stroke="#64748b"
                strokeWidth="2.5"
              />
              {/* Right stationary contact & terminal trace */}
              <line
                x1="66"
                y1="28"
                x2="84"
                y2="28"
                stroke="#64748b"
                strokeWidth="2.5"
              />
              <circle
                cx="66"
                cy="28"
                r="3.5"
                fill="#07080b"
                stroke={relayConnected ? '#10b981' : '#64748b'}
                strokeWidth="2"
              />

              {/* Animated mechanical armature: left center = (20, 28) */}
              <g ref={armatureRef}>
                <line
                  x1="20"
                  y1="28"
                  x2="65"
                  y2="28"
                  stroke={relayConnected ? '#10b981' : '#22d3ee'}
                  strokeWidth="3.5"
                  strokeLinecap="round"
                />
                <circle
                  cx="64"
                  cy="28"
                  r="2.2"
                  fill={relayConnected ? '#6ee7b7' : '#67e8f9'}
                />
              </g>

              {/* Pivot cap */}
              <circle
                cx="20"
                cy="28"
                r="4"
                fill="#13161f"
                stroke="#94a3b8"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                relayConnected
                  ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300'
                  : 'border-cyan-500/30 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {relayConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* 4. BUZZER */}
        <div className="studio-card-elevated flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              04 ACOUSTIC BUZZER
            </span>
            <Bell
              className={`h-4 w-4 ${buzzerActive ? 'text-amber-400' : 'text-slate-500'}`}
              aria-hidden="true"
            />
          </div>

          <div className="my-2.5 flex items-center justify-center">
            <div className="relative flex h-10 w-10 items-center justify-center">
              <div
                ref={buzzerRingRef}
                className={`absolute inset-0 rounded-full border-2 ${
                  buzzerActive ? 'border-amber-400/70' : 'border-white/10 opacity-0'
                }`}
              />
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                  buzzerActive
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                    : 'border-white/10 bg-[#07080b] text-slate-500'
                }`}
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${
                buzzerActive
                  ? 'border-amber-500/30 bg-amber-500/10 text-amber-300'
                  : 'border-white/10 bg-white/[0.04] text-slate-400'
              }`}
            >
              {buzzerActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* 5. LED */}
        <div className="studio-card-elevated flex flex-col justify-between p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-slate-400">
              05 OPTICAL LED
            </span>
            <Lightbulb className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="my-2.5 flex items-center justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-white/[0.08] bg-[#07080b]">
              <div
                ref={ledRef}
                className={`h-5 w-5 rounded-full border ${ledColorClass}`}
                aria-label={`Status LED ${formatLedLabel(led)}`}
              />
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded-full border px-2.5 py-0.5 font-mono text-xs font-semibold ${ledBadgeClass}`}
            >
              {formatLedLabel(led)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
