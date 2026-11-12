export const SIMULATION_CONFIG = {
  appName: 'DC GUARD',
  appSubtitle: 'DC ELECTRICAL PROTECTION MONITORING SYSTEM',
  simulationDisclaimer:
    'SOFTWARE SIMULATION ONLY — All telemetry values are mathematically generated for educational demonstration and do not originate from physical sensors or control real hardware.',
  technicalDistinctionNote:
    'Technical Note: A single current threshold detects overcurrent magnitude, but cannot by itself reliably distinguish a gradual overload from a low-impedance short circuit. DC GUARD models Overload (sustained overcurrent trip) and Short-Circuit (explicit critical fault scenario) as distinct operating modes.',
  tickIntervalMs: 250,
  maxHistoryPoints: 60,
  maxEventLogEntries: 80,
  maxFaultMarkers: 24,
  minThresholdAmps: 0.5,
  maxThresholdAmps: 5.0,
  thresholdStepAmps: 0.1,
  defaultThresholdAmps: 2.0,
  overloadTripDurationMs: 2250,
  shortCircuitHoldTicksBeforeProtected: 3,
  gaugeMaxAmps: 10.0,
  nominalSupplyVoltageV: 12.0,
  presetThresholds: [1.0, 2.0, 3.0, 4.0] as const,
} as const;

export const SCENARIO_META = {
  NORMAL: {
    label: 'NORMAL OPERATION',
    shortLabel: 'Normal',
    description:
      'Simulated load current remains safely below the configured threshold. Relay stays connected and alert outputs remain inactive.',
  },
  OVERLOAD: {
    label: 'OVERLOAD SIMULATION',
    shortLabel: 'Overload',
    description:
      'Simulated current ramps progressively above the threshold. Warning activates first; sustained overcurrent triggers relay disconnection.',
  },
  SHORT_CIRCUIT: {
    label: 'SHORT-CIRCUIT SIMULATION',
    shortLabel: 'Short Circuit',
    description:
      'Explicitly triggers a critical short-circuit fault scenario with a sharp current spike and immediate protection trip.',
  },
} as const;
