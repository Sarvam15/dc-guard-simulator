import { SCENARIO_META, SIMULATION_CONFIG } from '../config/simulationConfig';
import type {
  FaultMarker,
  SimulationEvent,
  SimulationScenario,
  SimulationSnapshot,
  TelemetryPoint,
} from '../types/simulation';

export interface SimulationEngineOptions {
  autoStart?: boolean;
  now?: () => Date;
}

interface InternalState {
  snapshot: SimulationSnapshot;
  baseNormalCurrent: number;
  overloadHoldTicks: number;
  shortCircuitHoldTicks: number;
  eventSeq: number;
  markerSeq: number;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

function formatAmps(value: number): string {
  return value.toFixed(2);
}

function formatTimestamp(date: Date): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  const seconds = String(date.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function computeNominalCurrent(thresholdAmps: number): number {
  return round2(Math.min(1.2, Math.max(0.25, thresholdAmps * 0.6)));
}

function computeShortCircuitSpike(thresholdAmps: number): number {
  return round2(Math.min(9.8, Math.max(7.6, thresholdAmps * 3.4)));
}

function computeNormalOscillation(tickCount: number): number {
  return Math.sin(tickCount * 0.6) * 0.04 + Math.cos(tickCount * 0.3) * 0.02;
}

function appendEvent(
  state: InternalState,
  timestamp: string,
  message: string,
  severity: SimulationEvent['severity'],
  systemState: SimulationSnapshot['state']
): { events: SimulationEvent[]; eventSeq: number } {
  const nextSeq = state.eventSeq + 1;
  const entry: SimulationEvent = {
    id: `evt-${nextSeq}`,
    timestamp,
    message,
    severity,
    state: systemState,
  };
  const events = [...state.snapshot.events, entry].slice(-SIMULATION_CONFIG.maxEventLogEntries);
  return { events, eventSeq: nextSeq };
}

function appendMarker(
  state: InternalState,
  timestamp: string,
  type: FaultMarker['type'],
  label: string,
  currentAmps: number
): { faultMarkers: FaultMarker[]; markerSeq: number } {
  const nextSeq = state.markerSeq + 1;
  const elapsedSec = round2((state.snapshot.tickCount * SIMULATION_CONFIG.tickIntervalMs) / 1000);
  const marker: FaultMarker = {
    id: `marker-${nextSeq}`,
    timestamp,
    elapsedSec,
    type,
    label,
    currentAmps,
  };
  const faultMarkers = [...state.snapshot.faultMarkers, marker].slice(
    -SIMULATION_CONFIG.maxFaultMarkers
  );
  return { faultMarkers, markerSeq: nextSeq };
}

function cloneSnapshot(snapshot: SimulationSnapshot): SimulationSnapshot {
  return {
    ...snapshot,
    history: [...snapshot.history],
    faultMarkers: [...snapshot.faultMarkers],
    events: [...snapshot.events],
  };
}

/**
 * Pure, immutable DC electrical protection simulation state machine.
 * Every transition method returns a new SimulationEngine instance without mutating prior state.
 */
export class SimulationEngine {
  private readonly internal: InternalState;
  private readonly now: () => Date;

  constructor(internal: InternalState, now: () => Date = () => new Date()) {
    this.internal = internal;
    this.now = now;
  }

  getSnapshot(): SimulationSnapshot {
    return cloneSnapshot(this.internal.snapshot);
  }

  start(): SimulationEngine {
    const { snapshot } = this.internal;
    if (snapshot.state !== 'IDLE') {
      return snapshot.isRunning ? this : this.resume();
    }

    const timestamp = formatTimestamp(this.now());
    const nominal = computeNominalCurrent(snapshot.thresholdAmps);
    const { events, eventSeq } = appendEvent(
      this.internal,
      timestamp,
      'Current monitoring started.',
      'info',
      'NORMAL'
    );

    return new SimulationEngine(
      {
        ...this.internal,
        baseNormalCurrent: nominal,
        eventSeq,
        snapshot: {
          ...snapshot,
          state: 'NORMAL',
          isRunning: true,
          currentAmps: nominal,
          peakCurrentAmps: Math.max(snapshot.peakCurrentAmps, nominal),
          sensorStatus: 'MONITORING',
          microcontrollerStatus: 'PROCESSING',
          events,
        },
      },
      this.now
    );
  }

  pause(): SimulationEngine {
    const { snapshot } = this.internal;
    if (!snapshot.isRunning || snapshot.state === 'IDLE') {
      return this;
    }

    const timestamp = formatTimestamp(this.now());
    const { events, eventSeq } = appendEvent(
      this.internal,
      timestamp,
      'Current monitoring paused.',
      'action',
      snapshot.state
    );

    return new SimulationEngine(
      {
        ...this.internal,
        eventSeq,
        snapshot: {
          ...snapshot,
          isRunning: false,
          events,
        },
      },
      this.now
    );
  }

  resume(): SimulationEngine {
    const { snapshot } = this.internal;
    if (snapshot.state === 'IDLE') {
      return this.start();
    }
    if (snapshot.isRunning) {
      return this;
    }

    const timestamp = formatTimestamp(this.now());
    const { events, eventSeq } = appendEvent(
      this.internal,
      timestamp,
      'Current monitoring resumed.',
      'action',
      snapshot.state
    );

    return new SimulationEngine(
      {
        ...this.internal,
        eventSeq,
        snapshot: {
          ...snapshot,
          isRunning: true,
          events,
        },
      },
      this.now
    );
  }

  setThreshold(amps: number): SimulationEngine {
    const { snapshot } = this.internal;
    const clamped = round2(
      clamp(amps, SIMULATION_CONFIG.minThresholdAmps, SIMULATION_CONFIG.maxThresholdAmps)
    );
    const timestamp = formatTimestamp(this.now());
    const { events, eventSeq } = appendEvent(
      this.internal,
      timestamp,
      `Threshold configured to ${formatAmps(clamped)} A.`,
      'action',
      snapshot.state
    );

    return new SimulationEngine(
      {
        ...this.internal,
        eventSeq,
        snapshot: {
          ...snapshot,
          thresholdAmps: clamped,
          events,
        },
      },
      this.now
    );
  }

  selectScenario(scenario: SimulationScenario): SimulationEngine {
    const { snapshot } = this.internal;
    const timestamp = formatTimestamp(this.now());

    // Protection lockout cannot be bypassed by switching scenarios; only reset() restores operation.
    if (snapshot.state === 'PROTECTED') {
      const { events, eventSeq } = appendEvent(
        this.internal,
        timestamp,
        'Protection lockout active — reset required before changing scenario.',
        'warning',
        'PROTECTED'
      );
      return new SimulationEngine(
        {
          ...this.internal,
          eventSeq,
          snapshot: {
            ...snapshot,
            events,
          },
        },
        this.now
      );
    }

    // Active critical trip sequence finishes isolating the load before allowing new scenarios.
    if (snapshot.state === 'OVERLOAD' || snapshot.state === 'SHORT_CIRCUIT') {
      return this;
    }

    if (scenario === 'SHORT_CIRCUIT') {
      if (snapshot.state === 'IDLE') {
        const { events, eventSeq } = appendEvent(
          this.internal,
          timestamp,
          `Scenario selected: ${SCENARIO_META.SHORT_CIRCUIT.label}.`,
          'action',
          'IDLE'
        );
        return new SimulationEngine(
          {
            ...this.internal,
            eventSeq,
            snapshot: {
              ...snapshot,
              scenario: 'SHORT_CIRCUIT',
              events,
            },
          },
          this.now
        );
      }

      return this.enterShortCircuit(timestamp);
    }

    let nextState = this.internal;
    let nextBaseNormal = nextState.baseNormalCurrent;

    if (scenario === 'NORMAL') {
      nextBaseNormal = computeNominalCurrent(snapshot.thresholdAmps);
    }

    const { events, eventSeq } = appendEvent(
      nextState,
      timestamp,
      `Scenario selected: ${SCENARIO_META[scenario].label}.`,
      'action',
      snapshot.state
    );

    return new SimulationEngine(
      {
        ...nextState,
        baseNormalCurrent: nextBaseNormal,
        eventSeq,
        snapshot: {
          ...snapshot,
          scenario,
          events,
        },
      },
      this.now
    );
  }

  reset(): SimulationEngine {
    const { snapshot } = this.internal;
    const timestamp = formatTimestamp(this.now());
    const nominal = computeNominalCurrent(snapshot.thresholdAmps);

    const { faultMarkers, markerSeq } = appendMarker(
      this.internal,
      timestamp,
      'RESET',
      'Reset',
      nominal
    );
    const { events, eventSeq } = appendEvent(
      this.internal,
      timestamp,
      'Protection system reset — simulated relay reconnected.',
      'action',
      'NORMAL'
    );

    return new SimulationEngine(
      {
        ...this.internal,
        baseNormalCurrent: nominal,
        overloadHoldTicks: 0,
        shortCircuitHoldTicks: 0,
        eventSeq,
        markerSeq,
        snapshot: {
          ...snapshot,
          state: 'NORMAL',
          scenario: 'NORMAL',
          faultOrigin: 'NONE',
          currentAmps: nominal,
          peakCurrentAmps: nominal,
          overloadElapsedMs: 0,
          relay: 'CONNECTED',
          buzzer: 'INACTIVE',
          led: 'NORMAL',
          sensorStatus: 'MONITORING',
          microcontrollerStatus: 'PROCESSING',
          isRunning: true,
          faultMarkers,
          events,
        },
      },
      this.now
    );
  }

  clearLog(): SimulationEngine {
    if (this.internal.snapshot.events.length === 0) {
      return this;
    }

    return new SimulationEngine(
      {
        ...this.internal,
        snapshot: {
          ...this.internal.snapshot,
          events: [],
        },
      },
      this.now
    );
  }

  tick(): SimulationEngine {
    const { snapshot } = this.internal;
    if (!snapshot.isRunning || snapshot.state === 'IDLE') {
      return this;
    }

    const timestamp = formatTimestamp(this.now());
    const nextTickCount = snapshot.tickCount + 1;
    const elapsedSec = round2((nextTickCount * SIMULATION_CONFIG.tickIntervalMs) / 1000);

    // If the engine was in IDLE when SHORT_CIRCUIT was queued and then started, trigger it immediately.
    if (snapshot.scenario === 'SHORT_CIRCUIT' && snapshot.state === 'NORMAL') {
      return this.enterShortCircuit(timestamp).tick();
    }

    let nextInternal: InternalState = {
      ...this.internal,
      snapshot: {
        ...snapshot,
        tickCount: nextTickCount,
      },
    };

    if (snapshot.state === 'PROTECTED') {
      nextInternal = {
        ...nextInternal,
        snapshot: {
          ...nextInternal.snapshot,
          currentAmps: 0,
          relay: 'DISCONNECTED',
        },
      };
    } else if (snapshot.state === 'SHORT_CIRCUIT') {
      nextInternal = this.stepShortCircuitState(nextInternal, timestamp, nextTickCount);
    } else if (snapshot.state === 'OVERLOAD') {
      nextInternal = this.stepOverloadTripState(nextInternal, timestamp, nextTickCount);
    } else {
      nextInternal = this.stepMonitoringState(nextInternal, timestamp, nextTickCount);
    }

    const point: TelemetryPoint = {
      id: nextTickCount,
      timestamp,
      elapsedSec,
      currentAmps: nextInternal.snapshot.currentAmps,
      thresholdAmps: nextInternal.snapshot.thresholdAmps,
      state: nextInternal.snapshot.state,
      scenario: nextInternal.snapshot.scenario,
    };

    const history = [...nextInternal.snapshot.history, point].slice(
      -SIMULATION_CONFIG.maxHistoryPoints
    );

    return new SimulationEngine(
      {
        ...nextInternal,
        snapshot: {
          ...nextInternal.snapshot,
          history,
        },
      },
      this.now
    );
  }

  private enterShortCircuit(timestamp: string): SimulationEngine {
    const { snapshot } = this.internal;
    const spikeAmps = computeShortCircuitSpike(snapshot.thresholdAmps);
    const peakCurrentAmps = Math.max(snapshot.peakCurrentAmps, spikeAmps);

    let stateForAppend: InternalState = {
      ...this.internal,
      overloadHoldTicks: 0,
      shortCircuitHoldTicks: 0,
      snapshot: {
        ...snapshot,
        state: 'SHORT_CIRCUIT',
        scenario: 'SHORT_CIRCUIT',
        faultOrigin: 'SHORT_CIRCUIT',
        currentAmps: spikeAmps,
        peakCurrentAmps,
        led: 'CRITICAL',
        buzzer: 'ACTIVE',
        sensorStatus: 'FAULT_SIGNAL',
        microcontrollerStatus: 'TRIP_LOGIC_ACTIVE',
      },
    };

    const markerResult = appendMarker(
      stateForAppend,
      timestamp,
      'SHORT_CIRCUIT',
      'Short Circuit',
      spikeAmps
    );
    stateForAppend = {
      ...stateForAppend,
      markerSeq: markerResult.markerSeq,
      snapshot: {
        ...stateForAppend.snapshot,
        faultMarkers: markerResult.faultMarkers,
      },
    };

    const firstEvent = appendEvent(
      stateForAppend,
      timestamp,
      `Explicit short-circuit fault scenario triggered (spike to ${formatAmps(spikeAmps)} A).`,
      'critical',
      'SHORT_CIRCUIT'
    );
    stateForAppend = {
      ...stateForAppend,
      eventSeq: firstEvent.eventSeq,
      snapshot: {
        ...stateForAppend.snapshot,
        events: firstEvent.events,
      },
    };

    const secondEvent = appendEvent(
      stateForAppend,
      timestamp,
      'Critical fault protection triggered — immediate relay trip.',
      'critical',
      'SHORT_CIRCUIT'
    );

    return new SimulationEngine(
      {
        ...stateForAppend,
        eventSeq: secondEvent.eventSeq,
        snapshot: {
          ...stateForAppend.snapshot,
          events: secondEvent.events,
        },
      },
      this.now
    );
  }

  private stepShortCircuitState(
    state: InternalState,
    timestamp: string,
    nextTickCount: number
  ): InternalState {
    const { snapshot } = state;

    if (state.shortCircuitHoldTicks >= SIMULATION_CONFIG.shortCircuitHoldTicksBeforeProtected) {
      const markerResult = appendMarker(state, timestamp, 'PROTECTED', 'Protected', 0);
      const stateWithMarker: InternalState = {
        ...state,
        markerSeq: markerResult.markerSeq,
        snapshot: {
          ...snapshot,
          faultMarkers: markerResult.faultMarkers,
        },
      };
      const eventResult = appendEvent(
        stateWithMarker,
        timestamp,
        'Simulated relay disconnected — fault isolated. System awaiting reset.',
        'critical',
        'PROTECTED'
      );

      return {
        ...stateWithMarker,
        eventSeq: eventResult.eventSeq,
        snapshot: {
          ...stateWithMarker.snapshot,
          state: 'PROTECTED',
          relay: 'DISCONNECTED',
          currentAmps: 0,
          microcontrollerStatus: 'LOCKOUT_WAIT',
          buzzer: 'ACTIVE',
          led: 'CRITICAL',
          events: eventResult.events,
        },
      };
    }

    const baseSpike = computeShortCircuitSpike(snapshot.thresholdAmps);
    const spikeJitter = Math.sin(nextTickCount * 1.4) * 0.08;
    const spikeAmps = round2(clamp(baseSpike + spikeJitter, 7.5, 9.8));

    return {
      ...state,
      shortCircuitHoldTicks: state.shortCircuitHoldTicks + 1,
      snapshot: {
        ...snapshot,
        currentAmps: spikeAmps,
        peakCurrentAmps: Math.max(snapshot.peakCurrentAmps, spikeAmps),
      },
    };
  }

  private stepOverloadTripState(
    state: InternalState,
    timestamp: string,
    nextTickCount: number
  ): InternalState {
    const { snapshot } = state;

    if (state.overloadHoldTicks >= 2) {
      const markerResult = appendMarker(state, timestamp, 'PROTECTED', 'Protected', 0);
      const stateWithMarker: InternalState = {
        ...state,
        markerSeq: markerResult.markerSeq,
        snapshot: {
          ...snapshot,
          faultMarkers: markerResult.faultMarkers,
        },
      };
      const eventResult = appendEvent(
        stateWithMarker,
        timestamp,
        'Simulated relay disconnected — load isolated. System awaiting reset.',
        'critical',
        'PROTECTED'
      );

      return {
        ...stateWithMarker,
        eventSeq: eventResult.eventSeq,
        snapshot: {
          ...stateWithMarker.snapshot,
          state: 'PROTECTED',
          relay: 'DISCONNECTED',
          currentAmps: 0,
          microcontrollerStatus: 'LOCKOUT_WAIT',
          buzzer: 'ACTIVE',
          led: 'CRITICAL',
          events: eventResult.events,
        },
      };
    }

    const ceiling = round2(Math.min(9.5, snapshot.thresholdAmps * 1.45));
    const heldCurrent = round2(
      clamp(
        Math.max(snapshot.currentAmps, ceiling - 0.04) + Math.sin(nextTickCount * 0.9) * 0.03,
        snapshot.thresholdAmps + 0.05,
        9.5
      )
    );

    return {
      ...state,
      overloadHoldTicks: state.overloadHoldTicks + 1,
      snapshot: {
        ...snapshot,
        currentAmps: heldCurrent,
        peakCurrentAmps: Math.max(snapshot.peakCurrentAmps, heldCurrent),
      },
    };
  }

  private stepMonitoringState(
    state: InternalState,
    timestamp: string,
    nextTickCount: number
  ): InternalState {
    const { snapshot, baseNormalCurrent } = state;
    const nextCurrent = this.computeNextMonitoringCurrent(
      snapshot,
      baseNormalCurrent,
      nextTickCount
    );
    const peakCurrentAmps = Math.max(snapshot.peakCurrentAmps, nextCurrent);

    let nextState: InternalState = {
      ...state,
      snapshot: {
        ...snapshot,
        currentAmps: nextCurrent,
        peakCurrentAmps,
      },
    };

    if (nextCurrent > snapshot.thresholdAmps) {
      if (snapshot.state === 'NORMAL') {
        const markerResult = appendMarker(nextState, timestamp, 'WARNING', 'Warning', nextCurrent);
        nextState = {
          ...nextState,
          markerSeq: markerResult.markerSeq,
          snapshot: {
            ...nextState.snapshot,
            state: 'WARNING',
            led: 'WARNING',
            overloadElapsedMs: SIMULATION_CONFIG.tickIntervalMs,
            faultMarkers: markerResult.faultMarkers,
          },
        };

        const exceededEvent = appendEvent(
          nextState,
          timestamp,
          `Current exceeded configured threshold (${formatAmps(nextCurrent)} A > ${formatAmps(
            snapshot.thresholdAmps
          )} A).`,
          'warning',
          'WARNING'
        );
        nextState = {
          ...nextState,
          eventSeq: exceededEvent.eventSeq,
          snapshot: {
            ...nextState.snapshot,
            events: exceededEvent.events,
          },
        };

        const warningEvent = appendEvent(
          nextState,
          timestamp,
          'Overload warning activated.',
          'warning',
          'WARNING'
        );
        return {
          ...nextState,
          eventSeq: warningEvent.eventSeq,
          snapshot: {
            ...nextState.snapshot,
            events: warningEvent.events,
          },
        };
      }

      // Already in WARNING: accumulate overload duration
      const nextOverloadElapsedMs =
        snapshot.overloadElapsedMs + SIMULATION_CONFIG.tickIntervalMs;

      if (nextOverloadElapsedMs >= snapshot.overloadTripDurationMs) {
        const markerResult = appendMarker(
          nextState,
          timestamp,
          'OVERLOAD',
          'Overload Trip',
          nextCurrent
        );
        const stateWithMarker: InternalState = {
          ...nextState,
          overloadHoldTicks: 1,
          markerSeq: markerResult.markerSeq,
          snapshot: {
            ...nextState.snapshot,
            state: 'OVERLOAD',
            faultOrigin: 'OVERLOAD',
            overloadElapsedMs: nextOverloadElapsedMs,
            led: 'CRITICAL',
            buzzer: 'ACTIVE',
            sensorStatus: 'FAULT_SIGNAL',
            microcontrollerStatus: 'TRIP_LOGIC_ACTIVE',
            faultMarkers: markerResult.faultMarkers,
          },
        };

        const tripEvent = appendEvent(
          stateWithMarker,
          timestamp,
          'Sustained overload confirmed. Protection response triggered.',
          'critical',
          'OVERLOAD'
        );

        return {
          ...stateWithMarker,
          eventSeq: tripEvent.eventSeq,
          snapshot: {
            ...stateWithMarker.snapshot,
            events: tripEvent.events,
          },
        };
      }

      return {
        ...nextState,
        snapshot: {
          ...nextState.snapshot,
          overloadElapsedMs: nextOverloadElapsedMs,
        },
      };
    }

    // Current is within threshold: recover if previously in WARNING
    if (snapshot.state === 'WARNING') {
      const recoveredEvent = appendEvent(
        nextState,
        timestamp,
        'Current returned within safe threshold.',
        'info',
        'NORMAL'
      );
      return {
        ...nextState,
        eventSeq: recoveredEvent.eventSeq,
        snapshot: {
          ...nextState.snapshot,
          state: 'NORMAL',
          led: 'NORMAL',
          overloadElapsedMs: 0,
          events: recoveredEvent.events,
        },
      };
    }

    return nextState;
  }

  private computeNextMonitoringCurrent(
    snapshot: SimulationSnapshot,
    baseNormalCurrent: number,
    nextTickCount: number
  ): number {
    if (snapshot.scenario === 'OVERLOAD') {
      const ceiling = round2(Math.min(9.5, snapshot.thresholdAmps * 1.45));
      if (snapshot.currentAmps < ceiling) {
        const step = Math.max(0.05, (ceiling - snapshot.currentAmps) * 0.22);
        return round2(Math.min(ceiling, snapshot.currentAmps + step));
      }
      const ripple = Math.sin(nextTickCount * 0.8) * 0.02;
      return round2(clamp(ceiling + ripple, snapshot.thresholdAmps + 0.05, ceiling));
    }

    // NORMAL scenario: oscillate around stored baseNormalCurrent.
    // If threshold was lowered below baseNormalCurrent without resetting/re-selecting NORMAL,
    // oscillation stays close to baseNormalCurrent so overcurrent detection triggers reliably.
    const oscillation = computeNormalOscillation(nextTickCount);
    const raw = baseNormalCurrent + oscillation;
    if (baseNormalCurrent < snapshot.thresholdAmps) {
      return round2(clamp(raw, 0.1, round2(snapshot.thresholdAmps - 0.04)));
    }
    if (baseNormalCurrent > snapshot.thresholdAmps) {
      return round2(Math.max(snapshot.thresholdAmps + 0.01, raw));
    }
    return round2(raw);
  }
}

export function createSimulationEngine(options: SimulationEngineOptions = {}): SimulationEngine {
  const autoStart = options.autoStart ?? true;
  const now = options.now ?? (() => new Date());
  const timestamp = formatTimestamp(now());
  const defaultThreshold = SIMULATION_CONFIG.defaultThresholdAmps;
  const nominal = computeNominalCurrent(defaultThreshold);

  const initialEvents: SimulationEvent[] = [
    {
      id: 'evt-1',
      timestamp,
      message: 'System initialised.',
      severity: 'info',
      state: autoStart ? 'NORMAL' : 'IDLE',
    },
  ];

  if (autoStart) {
    initialEvents.push({
      id: 'evt-2',
      timestamp,
      message: 'Current monitoring started.',
      severity: 'info',
      state: 'NORMAL',
    });
  }

  const snapshot: SimulationSnapshot = {
    state: autoStart ? 'NORMAL' : 'IDLE',
    scenario: 'NORMAL',
    faultOrigin: 'NONE',
    currentAmps: autoStart ? nominal : 0,
    peakCurrentAmps: autoStart ? nominal : 0,
    thresholdAmps: defaultThreshold,
    overloadElapsedMs: 0,
    overloadTripDurationMs: SIMULATION_CONFIG.overloadTripDurationMs,
    relay: 'CONNECTED',
    buzzer: 'INACTIVE',
    led: 'NORMAL',
    sensorStatus: autoStart ? 'MONITORING' : 'STANDBY',
    microcontrollerStatus: autoStart ? 'PROCESSING' : 'STANDBY',
    history: [],
    faultMarkers: [],
    events: initialEvents,
    tickCount: 0,
    isRunning: autoStart,
  };

  return new SimulationEngine(
    {
      snapshot,
      baseNormalCurrent: nominal,
      overloadHoldTicks: 0,
      shortCircuitHoldTicks: 0,
      eventSeq: initialEvents.length,
      markerSeq: 0,
    },
    now
  );
}
