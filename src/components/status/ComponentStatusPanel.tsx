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
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : sensorStatus === 'MONITORING'
        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
        : 'border-slate-700 bg-slate-800/70 text-slate-300';

  const mcuBadgeClass =
    microcontrollerStatus === 'TRIP_LOGIC_ACTIVE'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : microcontrollerStatus === 'LOCKOUT_WAIT'
        ? 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
        : microcontrollerStatus === 'PROCESSING'
          ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
          : 'border-slate-700 bg-slate-800/70 text-slate-300';

  const relayConnected = relay === 'CONNECTED';
  const buzzerActive = buzzer === 'ACTIVE';

  const ledColorClass =
    led === 'CRITICAL'
      ? 'bg-red-500 border-red-300'
      : led === 'WARNING'
        ? 'bg-amber-400 border-amber-200'
        : 'bg-emerald-400 border-emerald-200';

  const ledBadgeClass =
    led === 'CRITICAL'
      ? 'border-red-500/40 bg-red-500/10 text-red-300'
      : led === 'WARNING'
        ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
        : 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300';

  return (
    <section
      data-animate="panel"
      aria-label="Protection Hardware Pipeline Status"
      className="dc-panel dg-entrance rounded-xl p-5"
    >
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          <h2 className="font-mono text-xs font-semibold uppercase tracking-widest text-slate-200">
            PROTECTION PIPELINE STATUS
          </h2>
        </div>
        <span className="font-mono text-[11px] text-slate-400">
          SENSOR → MCU → RELAY / ALERTS
        </span>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
        {/* 1. CURRENT SENSOR */}
        <div className="dc-subpanel flex flex-col justify-between rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              CURRENT SENSOR
            </span>
            <Radio className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <span
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-semibold ${sensorBadgeClass}`}
            >
              {formatSensorLabel(sensorStatus)}
            </span>
            <p className="mt-2 text-[11px] text-slate-400">
              Simulated sensor signal
            </p>
          </div>
        </div>

        {/* 2. MICROCONTROLLER */}
        <div className="dc-subpanel flex flex-col justify-between rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              MICROCONTROLLER
            </span>
            <Cpu className="h-4 w-4 text-cyan-400" aria-hidden="true" />
          </div>
          <div className="mt-3">
            <span
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-semibold ${mcuBadgeClass}`}
            >
              {formatMcuLabel(microcontrollerStatus)}
            </span>
            <p className="mt-2 text-[11px] text-slate-400">
              {microcontrollerStatus === 'TRIP_LOGIC_ACTIVE'
                ? 'Fault logic active'
                : microcontrollerStatus === 'LOCKOUT_WAIT'
                  ? 'Latch reset pending'
                  : 'Threshold comparator'}
            </p>
          </div>
        </div>

        {/* 3. RELAY */}
        <div className="dc-subpanel flex flex-col justify-between rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              RELAY
            </span>
            <Power
              className={`h-4 w-4 ${relayConnected ? 'text-emerald-400' : 'text-cyan-400'}`}
              aria-hidden="true"
            />
          </div>

          <div className="my-2 flex items-center justify-center rounded border border-slate-800 bg-[#090d16] px-2 py-1">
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
                fill="#090d16"
                stroke={relayConnected ? '#10b981' : '#475569'}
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
                fill="#151d2e"
                stroke="#94a3b8"
                strokeWidth="2"
              />
            </svg>
          </div>

          <div>
            <span
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                relayConnected
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-cyan-500/40 bg-cyan-500/10 text-cyan-300'
              }`}
            >
              {relayConnected ? 'Connected' : 'Disconnected'}
            </span>
          </div>
        </div>

        {/* 4. BUZZER */}
        <div className="dc-subpanel flex flex-col justify-between rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              BUZZER
            </span>
            <Bell
              className={`h-4 w-4 ${buzzerActive ? 'text-amber-400' : 'text-slate-500'}`}
              aria-hidden="true"
            />
          </div>

          <div className="my-2 flex items-center justify-center">
            <div className="relative flex h-10 w-10 items-center justify-center">
              <div
                ref={buzzerRingRef}
                className={`absolute inset-0 rounded-full border-2 ${
                  buzzerActive ? 'border-amber-400/70' : 'border-slate-700/40 opacity-0'
                }`}
              />
              <div
                className={`flex h-7 w-7 items-center justify-center rounded-full border ${
                  buzzerActive
                    ? 'border-amber-400 bg-amber-500/20 text-amber-300'
                    : 'border-slate-700 bg-[#090d16] text-slate-500'
                }`}
              >
                <Bell className="h-3.5 w-3.5" aria-hidden="true" />
              </div>
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-semibold ${
                buzzerActive
                  ? 'border-amber-500/40 bg-amber-500/10 text-amber-300'
                  : 'border-slate-700 bg-slate-800/70 text-slate-400'
              }`}
            >
              {buzzerActive ? 'Active' : 'Inactive'}
            </span>
          </div>
        </div>

        {/* 5. LED */}
        <div className="dc-subpanel flex flex-col justify-between rounded-lg p-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="font-mono text-[10px] font-semibold uppercase tracking-wider text-slate-400">
              LED
            </span>
            <Lightbulb className="h-4 w-4 text-slate-400" aria-hidden="true" />
          </div>

          <div className="my-2 flex items-center justify-center">
            <div className="flex h-10 w-10 items-center justify-center rounded-full border border-slate-800 bg-[#090d16]">
              <div
                ref={ledRef}
                className={`h-5 w-5 rounded-full border ${ledColorClass}`}
                aria-label={`Status LED ${formatLedLabel(led)}`}
              />
            </div>
          </div>

          <div>
            <span
              className={`inline-flex rounded border px-2 py-0.5 font-mono text-xs font-semibold ${ledBadgeClass}`}
            >
              {formatLedLabel(led)}
            </span>
          </div>
        </div>
      </div>
    </section>
  );
}
