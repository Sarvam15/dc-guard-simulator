export type SystemState =
  | 'IDLE'
  | 'NORMAL'
  | 'WARNING'
  | 'OVERLOAD'
  | 'SHORT_CIRCUIT'
  | 'PROTECTED';

export type SimulationScenario = 'NORMAL' | 'OVERLOAD' | 'SHORT_CIRCUIT';

export type FaultOrigin = 'NONE' | 'OVERLOAD' | 'SHORT_CIRCUIT';

export type RelayState = 'CONNECTED' | 'DISCONNECTED';

export type BuzzerState = 'INACTIVE' | 'ACTIVE';

export type LedState = 'NORMAL' | 'WARNING' | 'CRITICAL';

export type SensorStatus = 'STANDBY' | 'MONITORING' | 'FAULT_SIGNAL';

export type MicrocontrollerStatus =
  | 'STANDBY'
  | 'PROCESSING'
  | 'TRIP_LOGIC_ACTIVE'
  | 'LOCKOUT_WAIT';

export type EventSeverity = 'info' | 'warning' | 'critical' | 'action';

export interface TelemetryPoint {
  id: number;
  timestamp: string;
  elapsedSec: number;
  currentAmps: number;
  thresholdAmps: number;
  state: SystemState;
  scenario: SimulationScenario;
}

export interface FaultMarker {
  id: string;
  timestamp: string;
  elapsedSec: number;
  type: 'WARNING' | 'OVERLOAD' | 'SHORT_CIRCUIT' | 'PROTECTED' | 'RESET';
  label: string;
  currentAmps: number;
}

export interface SimulationEvent {
  id: string;
  timestamp: string;
  message: string;
  severity: EventSeverity;
  state: SystemState;
}

export interface SimulationSnapshot {
  state: SystemState;
  scenario: SimulationScenario;
  faultOrigin: FaultOrigin;
  currentAmps: number;
  peakCurrentAmps: number;
  thresholdAmps: number;
  overloadElapsedMs: number;
  overloadTripDurationMs: number;
  relay: RelayState;
  buzzer: BuzzerState;
  led: LedState;
  sensorStatus: SensorStatus;
  microcontrollerStatus: MicrocontrollerStatus;
  history: TelemetryPoint[];
  faultMarkers: FaultMarker[];
  events: SimulationEvent[];
  tickCount: number;
  isRunning: boolean;
}
