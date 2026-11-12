import { useCallback, useEffect, useState } from 'react';
import { SIMULATION_CONFIG } from '../config/simulationConfig';
import { createSimulationEngine, type SimulationEngine } from '../engine/simulationEngine';
import type { SimulationScenario, SimulationSnapshot } from '../types/simulation';

export interface UseSimulationOptions {
  autoStart?: boolean;
  tickIntervalMs?: number;
}

export interface UseSimulationResult {
  snapshot: SimulationSnapshot;
  isRunning: boolean;
  start: () => void;
  pause: () => void;
  resume: () => void;
  toggleRunning: () => void;
  stepTick: () => void;
  selectScenario: (scenario: SimulationScenario) => void;
  setThreshold: (amps: number) => void;
  reset: () => void;
  clearLog: () => void;
}

export function useSimulation(options: UseSimulationOptions = {}): UseSimulationResult {
  const autoStart = options.autoStart ?? true;
  const tickIntervalMs = options.tickIntervalMs ?? SIMULATION_CONFIG.tickIntervalMs;

  const [engine, setEngine] = useState<SimulationEngine>(() =>
    createSimulationEngine({ autoStart })
  );

  const snapshot = engine.getSnapshot();

  useEffect(() => {
    if (!snapshot.isRunning) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setEngine((prev) => prev.tick());
    }, tickIntervalMs);

    return () => {
      window.clearInterval(intervalId);
    };
  }, [snapshot.isRunning, tickIntervalMs]);

  const start = useCallback(() => {
    setEngine((prev) => prev.start());
  }, []);

  const pause = useCallback(() => {
    setEngine((prev) => prev.pause());
  }, []);

  const resume = useCallback(() => {
    setEngine((prev) => prev.resume());
  }, []);

  const toggleRunning = useCallback(() => {
    setEngine((prev) => (prev.getSnapshot().isRunning ? prev.pause() : prev.start()));
  }, []);

  const stepTick = useCallback(() => {
    setEngine((prev) => prev.tick());
  }, []);

  const selectScenario = useCallback((scenario: SimulationScenario) => {
    setEngine((prev) => prev.selectScenario(scenario));
  }, []);

  const setThreshold = useCallback((amps: number) => {
    setEngine((prev) => prev.setThreshold(amps));
  }, []);

  const reset = useCallback(() => {
    setEngine((prev) => prev.reset());
  }, []);

  const clearLog = useCallback(() => {
    setEngine((prev) => prev.clearLog());
  }, []);

  return {
    snapshot,
    isRunning: snapshot.isRunning,
    start,
    pause,
    resume,
    toggleRunning,
    stepTick,
    selectScenario,
    setThreshold,
    reset,
    clearLog,
  };
}
