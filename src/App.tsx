import { useCallback, useRef, useState } from 'react';
import { useDashboardEntrance } from './animations/useDashboardMotion';
import { FaultTimelineStrip } from './components/charts/FaultTimelineStrip';
import { LiveCurrentChart } from './components/charts/LiveCurrentChart';
import { ScenarioControls } from './components/controls/ScenarioControls';
import { ThresholdConfig } from './components/controls/ThresholdConfig';
import { TopNav } from './components/layout/TopNav';
import { EventLogPanel } from './components/log/EventLogPanel';
import { MainMonitoringPanel } from './components/monitoring/MainMonitoringPanel';
import { PresentationOverlay } from './components/presentation/PresentationOverlay';
import { ComponentStatusPanel } from './components/status/ComponentStatusPanel';
import { SIMULATION_CONFIG } from './config/simulationConfig';
import { useSimulation } from './hooks/useSimulation';

export default function App() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);

  const {
    snapshot,
    selectScenario,
    setThreshold,
    reset,
    clearLog,
    start,
  } = useSimulation({ autoStart: true });

  useDashboardEntrance(scopeRef, !introOpen);

  const handleTogglePresentationMode = useCallback(() => {
    setPresentationMode((prev) => {
      const next = !prev;
      setIntroOpen(next);
      return next;
    });
  }, []);

  const handleOpenIntro = useCallback(() => {
    setIntroOpen(true);
  }, []);

  const handleStartDemonstration = useCallback(() => {
    setIntroOpen(false);
    if (snapshot.state === 'IDLE') {
      start();
    }
  }, [snapshot.state, start]);

  return (
    <div
      ref={scopeRef}
      className="min-h-screen bg-[#090d16] text-slate-100 flex flex-col"
    >
      <TopNav
        systemState={snapshot.state}
        presentationMode={presentationMode}
        onTogglePresentationMode={handleTogglePresentationMode}
        onOpenIntro={handleOpenIntro}
        onReset={reset}
      />

      <main
        className={`mx-auto w-full flex-1 px-4 sm:px-6 ${
          presentationMode ? 'max-w-[1600px] py-6' : 'max-w-[1440px] py-5'
        }`}
      >
        {presentationMode ? (
          /* Presentation Mode Layout: uncluttered, large readings, prominent scenarios, chart + protection pipeline */
          <div className="space-y-5">
            <ScenarioControls
              scenario={snapshot.scenario}
              systemState={snapshot.state}
              onSelectScenario={selectScenario}
              onReset={reset}
              presentationMode
            />

            <div className="grid grid-cols-1 gap-5 xl:grid-cols-12">
              <div className="xl:col-span-5">
                <MainMonitoringPanel
                  currentAmps={snapshot.currentAmps}
                  peakCurrentAmps={snapshot.peakCurrentAmps}
                  thresholdAmps={snapshot.thresholdAmps}
                  state={snapshot.state}
                  scenario={snapshot.scenario}
                  faultOrigin={snapshot.faultOrigin}
                  overloadElapsedMs={snapshot.overloadElapsedMs}
                  overloadTripDurationMs={snapshot.overloadTripDurationMs}
                  presentationMode
                  onReset={reset}
                />
              </div>

              <div className="flex flex-col gap-5 xl:col-span-7">
                <LiveCurrentChart
                  history={snapshot.history}
                  faultMarkers={snapshot.faultMarkers}
                  thresholdAmps={snapshot.thresholdAmps}
                  state={snapshot.state}
                  currentAmps={snapshot.currentAmps}
                  presentationMode
                  className="dg-entrance"
                />
                <FaultTimelineStrip
                  currentAmps={snapshot.currentAmps}
                  peakCurrentAmps={snapshot.peakCurrentAmps}
                  thresholdAmps={snapshot.thresholdAmps}
                  overloadElapsedMs={snapshot.overloadElapsedMs}
                  overloadTripDurationMs={snapshot.overloadTripDurationMs}
                  faultMarkers={snapshot.faultMarkers}
                  state={snapshot.state}
                  presentationMode
                  className="dg-entrance"
                />
              </div>
            </div>

            <ComponentStatusPanel
              sensorStatus={snapshot.sensorStatus}
              microcontrollerStatus={snapshot.microcontrollerStatus}
              relay={snapshot.relay}
              buzzer={snapshot.buzzer}
              led={snapshot.led}
            />
          </div>
        ) : (
          /* Standard Engineering Dashboard Layout */
          <div className="space-y-5">
            <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
              <div className="flex flex-col gap-5 lg:col-span-7">
                <MainMonitoringPanel
                  currentAmps={snapshot.currentAmps}
                  peakCurrentAmps={snapshot.peakCurrentAmps}
                  thresholdAmps={snapshot.thresholdAmps}
                  state={snapshot.state}
                  scenario={snapshot.scenario}
                  faultOrigin={snapshot.faultOrigin}
                  overloadElapsedMs={snapshot.overloadElapsedMs}
                  overloadTripDurationMs={snapshot.overloadTripDurationMs}
                  onReset={reset}
                />

                <LiveCurrentChart
                  history={snapshot.history}
                  faultMarkers={snapshot.faultMarkers}
                  thresholdAmps={snapshot.thresholdAmps}
                  state={snapshot.state}
                  currentAmps={snapshot.currentAmps}
                  className="dg-entrance"
                />

                <FaultTimelineStrip
                  currentAmps={snapshot.currentAmps}
                  peakCurrentAmps={snapshot.peakCurrentAmps}
                  thresholdAmps={snapshot.thresholdAmps}
                  overloadElapsedMs={snapshot.overloadElapsedMs}
                  overloadTripDurationMs={snapshot.overloadTripDurationMs}
                  faultMarkers={snapshot.faultMarkers}
                  state={snapshot.state}
                  className="dg-entrance"
                />
              </div>

              <div className="flex flex-col gap-5 lg:col-span-5">
                <ScenarioControls
                  scenario={snapshot.scenario}
                  systemState={snapshot.state}
                  onSelectScenario={selectScenario}
                  onReset={reset}
                />

                <ThresholdConfig
                  thresholdAmps={snapshot.thresholdAmps}
                  onChangeThreshold={setThreshold}
                />

                <ComponentStatusPanel
                  sensorStatus={snapshot.sensorStatus}
                  microcontrollerStatus={snapshot.microcontrollerStatus}
                  relay={snapshot.relay}
                  buzzer={snapshot.buzzer}
                  led={snapshot.led}
                />

                <EventLogPanel events={snapshot.events} onClearLog={clearLog} />
              </div>
            </div>

            <footer className="dg-entrance rounded-lg border border-slate-800/80 bg-[#0f1522] px-4 py-2.5 text-center font-mono text-[11px] text-slate-400">
              {SIMULATION_CONFIG.simulationDisclaimer}
            </footer>
          </div>
        )}
      </main>

      <PresentationOverlay
        isOpen={introOpen}
        onStart={handleStartDemonstration}
      />
    </div>
  );
}
