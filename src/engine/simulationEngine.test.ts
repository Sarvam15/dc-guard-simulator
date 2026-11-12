import { describe, expect, it } from 'vitest';
import { SIMULATION_CONFIG } from '../config/simulationConfig';
import { createSimulationEngine, type SimulationEngine } from './simulationEngine';

function advanceTicks(engine: SimulationEngine, count: number): SimulationEngine {
  let current = engine;
  for (let i = 0; i < count; i += 1) {
    current = current.tick();
  }
  return current;
}

describe('SimulationEngine', () => {
  describe('initialization and start lifecycle', () => {
    it('auto-starts in NORMAL state by default and logs startup messages', () => {
      const fixedDate = new Date(2026, 0, 15, 9, 5, 7);
      const engine = createSimulationEngine({ now: () => fixedDate });
      const snap = engine.getSnapshot();

      expect(snap.state).toBe('NORMAL');
      expect(snap.scenario).toBe('NORMAL');
      expect(snap.faultOrigin).toBe('NONE');
      expect(snap.isRunning).toBe(true);
      expect(snap.thresholdAmps).toBe(SIMULATION_CONFIG.defaultThresholdAmps);
      expect(snap.currentAmps).toBe(1.2);
      expect(snap.peakCurrentAmps).toBe(1.2);
      expect(snap.relay).toBe('CONNECTED');
      expect(snap.buzzer).toBe('INACTIVE');
      expect(snap.led).toBe('NORMAL');
      expect(snap.sensorStatus).toBe('MONITORING');
      expect(snap.microcontrollerStatus).toBe('PROCESSING');
      expect(snap.events.map((e) => e.message)).toEqual([
        'System initialised.',
        'Current monitoring started.',
      ]);
      expect(snap.events[0].timestamp).toBe('09:05:07');
    });

    it('starts in IDLE when autoStart is false and transitions IDLE -> NORMAL on start()', () => {
      const engine = createSimulationEngine({ autoStart: false });
      const idleSnap = engine.getSnapshot();

      expect(idleSnap.state).toBe('IDLE');
      expect(idleSnap.isRunning).toBe(false);
      expect(idleSnap.currentAmps).toBe(0);
      expect(idleSnap.sensorStatus).toBe('STANDBY');
      expect(idleSnap.microcontrollerStatus).toBe('STANDBY');
      expect(idleSnap.events.map((e) => e.message)).toEqual(['System initialised.']);

      // tick() is a no-op while IDLE
      const afterIdleTick = engine.tick();
      expect(afterIdleTick.getSnapshot().tickCount).toBe(0);
      expect(afterIdleTick.getSnapshot().state).toBe('IDLE');

      const started = afterIdleTick.start();
      const runningSnap = started.getSnapshot();
      expect(runningSnap.state).toBe('NORMAL');
      expect(runningSnap.isRunning).toBe(true);
      expect(runningSnap.currentAmps).toBe(1.2);
      expect(runningSnap.sensorStatus).toBe('MONITORING');
      expect(runningSnap.microcontrollerStatus).toBe('PROCESSING');
      expect(runningSnap.events.map((e) => e.message)).toEqual([
        'System initialised.',
        'Current monitoring started.',
      ]);
    });
  });

  describe('immutability and purity', () => {
    it('does not mutate prior engine snapshots or arrays across transitions', () => {
      const e0 = createSimulationEngine();
      const s0 = e0.getSnapshot();

      const e1 = e0.tick();
      const e2 = e1.setThreshold(0.9).tick();
      const e3 = e2.selectScenario('SHORT_CIRCUIT');
      const e4 = e3.clearLog();

      expect(e0.getSnapshot()).toEqual(s0);
      expect(e0.getSnapshot().history).toHaveLength(0);
      expect(e1.getSnapshot().history).toHaveLength(1);
      expect(e2.getSnapshot().state).toBe('WARNING');
      expect(e3.getSnapshot().state).toBe('SHORT_CIRCUIT');
      expect(e4.getSnapshot().events).toHaveLength(0);
      expect(e3.getSnapshot().events.length).toBeGreaterThan(0);
    });
  });

  describe('NORMAL scenario waveform and history cap', () => {
    it('keeps deterministic bounded oscillation strictly below threshold in NORMAL', () => {
      let engine = createSimulationEngine();
      for (let i = 0; i < 40; i += 1) {
        engine = engine.tick();
        const snap = engine.getSnapshot();
        expect(snap.state).toBe('NORMAL');
        expect(snap.currentAmps).toBeGreaterThanOrEqual(1.14);
        expect(snap.currentAmps).toBeLessThanOrEqual(1.26);
        expect(snap.currentAmps).toBeLessThan(snap.thresholdAmps);
      }
    });

    it('adjusts nominal load safely below threshold when selectScenario(NORMAL) is chosen at low threshold', () => {
      let engine = createSimulationEngine().setThreshold(0.5).selectScenario('NORMAL');
      engine = advanceTicks(engine, 20);
      const snap = engine.getSnapshot();

      expect(snap.state).toBe('NORMAL');
      expect(snap.currentAmps).toBeLessThan(0.5);
      expect(snap.currentAmps).toBeGreaterThanOrEqual(0.24);
    });

    it('caps telemetry history at maxHistoryPoints', () => {
      const engine = advanceTicks(createSimulationEngine(), SIMULATION_CONFIG.maxHistoryPoints + 15);
      const snap = engine.getSnapshot();

      expect(snap.tickCount).toBe(SIMULATION_CONFIG.maxHistoryPoints + 15);
      expect(snap.history).toHaveLength(SIMULATION_CONFIG.maxHistoryPoints);
      expect(snap.history[0].id).toBe(16);
      expect(snap.history[snap.history.length - 1].id).toBe(75);
    });
  });

  describe('live threshold lowering overcurrent detection', () => {
    it('detects 1.20 A > 0.90 A when threshold is lowered during NORMAL and progresses WARNING -> OVERLOAD -> PROTECTED', () => {
      let engine = advanceTicks(createSimulationEngine(), 3);
      engine = engine.setThreshold(0.9);

      expect(engine.getSnapshot().thresholdAmps).toBe(0.9);
      expect(engine.getSnapshot().events.at(-1)?.message).toBe('Threshold configured to 0.90 A.');

      // First tick after lowering threshold crosses into WARNING
      engine = engine.tick();
      let snap = engine.getSnapshot();
      expect(snap.state).toBe('WARNING');
      expect(snap.led).toBe('WARNING');
      expect(snap.overloadElapsedMs).toBe(250);
      expect(snap.faultMarkers.at(-1)?.type).toBe('WARNING');
      expect(snap.events.some((e) => e.message.includes('Current exceeded configured threshold'))).toBe(
        true
      );
      expect(snap.events.some((e) => e.message === 'Overload warning activated.')).toBe(true);

      // Accumulate remaining 8 ticks (total 9 * 250ms = 2250ms) to trip into OVERLOAD
      engine = advanceTicks(engine, 7);
      expect(engine.getSnapshot().state).toBe('WARNING');
      expect(engine.getSnapshot().overloadElapsedMs).toBe(2000);

      engine = engine.tick();
      snap = engine.getSnapshot();
      expect(snap.state).toBe('OVERLOAD');
      expect(snap.faultOrigin).toBe('OVERLOAD');
      expect(snap.led).toBe('CRITICAL');
      expect(snap.buzzer).toBe('ACTIVE');
      expect(snap.sensorStatus).toBe('FAULT_SIGNAL');
      expect(snap.microcontrollerStatus).toBe('TRIP_LOGIC_ACTIVE');
      expect(snap.faultMarkers.at(-1)?.type).toBe('OVERLOAD');
      expect(
        snap.events.some((e) => e.message === 'Sustained overload confirmed. Protection response triggered.')
      ).toBe(true);

      // Holds OVERLOAD for a second visible tick before isolating in PROTECTED
      engine = engine.tick();
      expect(engine.getSnapshot().state).toBe('OVERLOAD');

      engine = engine.tick();
      snap = engine.getSnapshot();
      expect(snap.state).toBe('PROTECTED');
      expect(snap.relay).toBe('DISCONNECTED');
      expect(snap.currentAmps).toBe(0);
      expect(snap.microcontrollerStatus).toBe('LOCKOUT_WAIT');
      expect(snap.led).toBe('CRITICAL');
      expect(snap.buzzer).toBe('ACTIVE');
      expect(snap.faultMarkers.at(-1)?.type).toBe('PROTECTED');
      expect(
        snap.events.some(
          (e) => e.message === 'Simulated relay disconnected — load isolated. System awaiting reset.'
        )
      ).toBe(true);
    });

    it('recovers from WARNING to NORMAL if threshold is raised back above load before trip', () => {
      let engine = createSimulationEngine().setThreshold(0.9).tick();
      expect(engine.getSnapshot().state).toBe('WARNING');

      engine = engine.setThreshold(2.0).tick();
      const snap = engine.getSnapshot();
      expect(snap.state).toBe('NORMAL');
      expect(snap.led).toBe('NORMAL');
      expect(snap.overloadElapsedMs).toBe(0);
      expect(snap.events.at(-1)?.message).toBe('Current returned within safe threshold.');
    });
  });

  describe('OVERLOAD scenario', () => {
    it('ramps current smoothly above threshold, triggers WARNING, OVERLOAD, and PROTECTED', () => {
      let engine = createSimulationEngine().selectScenario('OVERLOAD');
      const seenStates = new Set<string>();

      for (let i = 0; i < 30; i += 1) {
        engine = engine.tick();
        const snap = engine.getSnapshot();
        seenStates.add(snap.state);
        if (snap.state === 'PROTECTED') {
          break;
        }
        expect(snap.currentAmps).toBeLessThanOrEqual(
          Math.min(9.5, snap.thresholdAmps * 1.45) + 0.01
        );
      }

      const finalSnap = engine.getSnapshot();
      expect(seenStates.has('WARNING')).toBe(true);
      expect(seenStates.has('OVERLOAD')).toBe(true);
      expect(seenStates.has('PROTECTED')).toBe(true);
      expect(finalSnap.faultOrigin).toBe('OVERLOAD');
      expect(finalSnap.relay).toBe('DISCONNECTED');
      expect(finalSnap.currentAmps).toBe(0);
    });
  });

  describe('SHORT_CIRCUIT scenario', () => {
    it('immediately spikes current, holds for 3 ticks, then trips to PROTECTED lockout', () => {
      let engine = createSimulationEngine().selectScenario('SHORT_CIRCUIT');
      let snap = engine.getSnapshot();

      const expectedSpike = Math.min(9.8, Math.max(7.6, 2.0 * 3.4));
      expect(snap.state).toBe('SHORT_CIRCUIT');
      expect(snap.currentAmps).toBe(expectedSpike);
      expect(snap.faultOrigin).toBe('SHORT_CIRCUIT');
      expect(snap.led).toBe('CRITICAL');
      expect(snap.buzzer).toBe('ACTIVE');
      expect(snap.sensorStatus).toBe('FAULT_SIGNAL');
      expect(snap.microcontrollerStatus).toBe('TRIP_LOGIC_ACTIVE');
      expect(snap.faultMarkers.at(-1)?.type).toBe('SHORT_CIRCUIT');
      expect(
        snap.events.some((e) =>
          e.message.includes(`Explicit short-circuit fault scenario triggered (spike to ${expectedSpike.toFixed(2)} A).`)
        )
      ).toBe(true);
      expect(
        snap.events.some(
          (e) => e.message === 'Critical fault protection triggered — immediate relay trip.'
        )
      ).toBe(true);

      // Holds spike on graph for shortCircuitHoldTicksBeforeProtected (3 ticks)
      for (let i = 0; i < SIMULATION_CONFIG.shortCircuitHoldTicksBeforeProtected; i += 1) {
        engine = engine.tick();
        snap = engine.getSnapshot();
        expect(snap.state).toBe('SHORT_CIRCUIT');
        expect(snap.currentAmps).toBeGreaterThanOrEqual(7.5);
        expect(snap.relay).toBe('CONNECTED');
      }

      // Trips on next tick after 3 spike points recorded
      engine = engine.tick();
      snap = engine.getSnapshot();
      expect(snap.state).toBe('PROTECTED');
      expect(snap.relay).toBe('DISCONNECTED');
      expect(snap.currentAmps).toBe(0);
      expect(snap.microcontrollerStatus).toBe('LOCKOUT_WAIT');
      expect(snap.buzzer).toBe('ACTIVE');
      expect(snap.led).toBe('CRITICAL');
      expect(snap.faultMarkers.at(-1)?.type).toBe('PROTECTED');
      expect(
        snap.events.some(
          (e) => e.message === 'Simulated relay disconnected — fault isolated. System awaiting reset.'
        )
      ).toBe(true);
    });
  });

  describe('PROTECTED lockout and reset()', () => {
    it('enforces PROTECTED lockout against tick() and selectScenario() until reset()', () => {
      let engine = createSimulationEngine().selectScenario('SHORT_CIRCUIT');
      engine = advanceTicks(engine, SIMULATION_CONFIG.shortCircuitHoldTicksBeforeProtected + 1);
      expect(engine.getSnapshot().state).toBe('PROTECTED');

      // selectScenario does not bypass lockout
      engine = engine.selectScenario('NORMAL');
      expect(engine.getSnapshot().state).toBe('PROTECTED');
      expect(engine.getSnapshot().relay).toBe('DISCONNECTED');

      engine = engine.selectScenario('OVERLOAD');
      expect(engine.getSnapshot().state).toBe('PROTECTED');

      // tick() keeps 0 A and DISCONNECTED
      engine = advanceTicks(engine, 5);
      expect(engine.getSnapshot().state).toBe('PROTECTED');
      expect(engine.getSnapshot().currentAmps).toBe(0);
      expect(engine.getSnapshot().relay).toBe('DISCONNECTED');

      // reset() restores normal monitoring
      engine = engine.reset();
      const resetSnap = engine.getSnapshot();
      expect(resetSnap.state).toBe('NORMAL');
      expect(resetSnap.scenario).toBe('NORMAL');
      expect(resetSnap.faultOrigin).toBe('NONE');
      expect(resetSnap.relay).toBe('CONNECTED');
      expect(resetSnap.buzzer).toBe('INACTIVE');
      expect(resetSnap.led).toBe('NORMAL');
      expect(resetSnap.overloadElapsedMs).toBe(0);
      expect(resetSnap.currentAmps).toBe(1.2);
      expect(resetSnap.peakCurrentAmps).toBe(1.2);
      expect(resetSnap.sensorStatus).toBe('MONITORING');
      expect(resetSnap.microcontrollerStatus).toBe('PROCESSING');
      expect(resetSnap.faultMarkers.at(-1)?.type).toBe('RESET');
      expect(resetSnap.events.at(-1)?.message).toBe(
        'Protection system reset — simulated relay reconnected.'
      );
    });

    it('sets safe nominal current on reset() even when threshold is low', () => {
      let engine = createSimulationEngine().setThreshold(0.6).selectScenario('SHORT_CIRCUIT');
      engine = advanceTicks(engine, SIMULATION_CONFIG.shortCircuitHoldTicksBeforeProtected + 1);
      engine = engine.reset();
      const snap = engine.getSnapshot();

      expect(snap.thresholdAmps).toBe(0.6);
      expect(snap.currentAmps).toBe(0.36);
      expect(snap.peakCurrentAmps).toBe(0.36);
      engine = advanceTicks(engine, 10);
      expect(engine.getSnapshot().state).toBe('NORMAL');
    });
  });

  describe('threshold clamping, pause/resume, clearLog, and caps', () => {
    it('clamps threshold to [minThresholdAmps, maxThresholdAmps] and rounds to 2 decimals', () => {
      const eLow = createSimulationEngine().setThreshold(0.1);
      expect(eLow.getSnapshot().thresholdAmps).toBe(SIMULATION_CONFIG.minThresholdAmps);

      const eHigh = createSimulationEngine().setThreshold(99.9);
      expect(eHigh.getSnapshot().thresholdAmps).toBe(SIMULATION_CONFIG.maxThresholdAmps);

      const eRounded = createSimulationEngine().setThreshold(1.236);
      expect(eRounded.getSnapshot().thresholdAmps).toBe(1.24);
    });

    it('pauses and resumes ticking cleanly', () => {
      let engine = advanceTicks(createSimulationEngine(), 2).pause();
      expect(engine.getSnapshot().isRunning).toBe(false);

      engine = advanceTicks(engine, 4);
      expect(engine.getSnapshot().tickCount).toBe(2);

      engine = engine.resume().tick();
      expect(engine.getSnapshot().isRunning).toBe(true);
      expect(engine.getSnapshot().tickCount).toBe(3);
    });

    it('clears event log via clearLog() and formats 24h HH:MM:SS timestamps', () => {
      let engine = createSimulationEngine();
      expect(engine.getSnapshot().events[0].timestamp).toMatch(/^\d{2}:\d{2}:\d{2}$/);

      engine = engine.clearLog();
      expect(engine.getSnapshot().events).toEqual([]);
    });

    it('caps events at maxEventLogEntries and faultMarkers at maxFaultMarkers', () => {
      let engine = createSimulationEngine();
      for (let i = 0; i < 100; i += 1) {
        engine = engine.setThreshold(i % 2 === 0 ? 2.1 : 2.2);
      }
      expect(engine.getSnapshot().events).toHaveLength(SIMULATION_CONFIG.maxEventLogEntries);

      for (let i = 0; i < 30; i += 1) {
        engine = engine.reset();
      }
      expect(engine.getSnapshot().faultMarkers).toHaveLength(SIMULATION_CONFIG.maxFaultMarkers);
    });
  });
});
