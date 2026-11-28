import { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ensureGsapRegistered, REDUCED_MOTION_QUERY } from './animations/motionConfig';
import { useDashboardEntrance } from './animations/useDashboardMotion';

ensureGsapRegistered();
import { FaultTimelineStrip } from './components/charts/FaultTimelineStrip';
import { LiveCurrentChart } from './components/charts/LiveCurrentChart';
import { ScenarioControls } from './components/controls/ScenarioControls';
import { ThresholdConfig } from './components/controls/ThresholdConfig';
import { TopNav } from './components/layout/TopNav';
import { EventLogPanel } from './components/log/EventLogPanel';
import { MainMonitoringPanel } from './components/monitoring/MainMonitoringPanel';
import { PresentationOverlay } from './components/presentation/PresentationOverlay';
import { ComponentStatusPanel } from './components/status/ComponentStatusPanel';
import { StudioHero } from './components/hero/StudioHero';
import { ApparatusZoomStage } from './components/stage/ApparatusZoomStage';
import { EngineeringDeepDive } from './components/education/EngineeringDeepDive';
import { UnifiedIntroFlow } from './components/intro/UnifiedIntroFlow';
import { GradientASCII, type GradientASCIIHandle } from './components/backgrounds/GradientASCII';
import { SIMULATION_CONFIG } from './config/simulationConfig';
import { useSimulation } from './hooks/useSimulation';

export default function App() {
  const scopeRef = useRef<HTMLDivElement>(null);
  const asciiRef = useRef<GradientASCIIHandle>(null);
  const asciiContainerRef = useRef<HTMLDivElement>(null);
  const [presentationMode, setPresentationMode] = useState(false);
  const [introOpen, setIntroOpen] = useState(false);
  const [introActive, setIntroActive] = useState(true);
  const [landingRevealed, setLandingRevealed] = useState(false);

  const {
    snapshot,
    selectScenario,
    setThreshold,
    reset,
    clearLog,
    start,
  } = useSimulation({ autoStart: true });

  useDashboardEntrance(scopeRef, !introOpen && landingRevealed);

  // Scroll-driven arc opacity reduction: as user scrolls down from landing page,
  // the opacity of the arc from the center reduces to reveal the deep black background.
  useGSAP(
    () => {
      if (!landingRevealed || presentationMode || !asciiContainerRef.current) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.(REDUCED_MOTION_QUERY).matches;

      if (prefersReduced) return;

      const heroEl = document.getElementById('hero-section');
      if (!heroEl) return;

      // Start at full landing opacity at the top of the page
      gsap.set(asciiContainerRef.current, { opacity: 1 });

      const st = ScrollTrigger.create({
        trigger: heroEl,
        start: 'top top',
        end: 'bottom 20%',
        scrub: 0.6,
        animation: gsap.to(asciiContainerRef.current, {
          opacity: 0,
          ease: 'power1.out',
        }),
      });

      return () => {
        st.kill();
      };
    },
    { dependencies: [landingRevealed, presentationMode] }
  );

  // In presentation mode, fade out background arc immediately for uncluttered workstation view
  useEffect(() => {
    if (!asciiContainerRef.current) return;
    if (presentationMode) {
      gsap.to(asciiContainerRef.current, { opacity: 0, duration: 0.3 });
    } else if (window.scrollY === 0) {
      gsap.to(asciiContainerRef.current, { opacity: 1, duration: 0.3 });
    }
  }, [presentationMode]);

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

  const handleReplayBoot = useCallback(() => {
    if (asciiContainerRef.current) {
      gsap.set(asciiContainerRef.current, { opacity: 0 });
    }
    asciiRef.current?.setOpacity(0);
    asciiRef.current?.setSpeed(0);
    setLandingRevealed(false);
    setIntroActive(true);
  }, []);

  const handleStartLandingEntrance = useCallback(() => {
    setLandingRevealed(true);
    if (snapshot.state === 'IDLE') {
      start();
    }
  }, [snapshot.state, start]);

  const handleCompleteIntro = useCallback(() => {
    setIntroActive(false);
  }, []);

  const handleStartDemonstration = useCallback(() => {
    setIntroOpen(false);
    if (snapshot.state === 'IDLE') {
      start();
    }
  }, [snapshot.state, start]);

  const handleScrollToApparatus = useCallback(() => {
    const el = document.getElementById('apparatus-stage');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, []);

  return (
    <div
      ref={scopeRef}
      className="min-h-screen bg-[#07080b] text-slate-100 flex flex-col font-sans relative overflow-x-hidden"
    >
      {/* Persistent Master WebGL Gradient ASCII Canvas (React Bits) */}
      <div
        ref={asciiContainerRef}
        style={{ opacity: 0 }}
        className="fixed inset-0 z-0 pointer-events-auto select-none will-change-[opacity]"
      >
        <GradientASCII
          ref={asciiRef}
          colors={['#00f0ff', '#1e3fd8', '#07080b', '#38bdf8', '#f59e0b']}
          shape="horizon"
          characters=" =+xX0S8#@<>/^"
          cellSize={18}
          density={0.58}
          glyphOpacity={0.42}
          glow={0.25}
          speed={0}
          gradientOpacity={0.18}
          mouseInteraction={true}
          scrambleRadius={0.14}
          clickEffect="wave"
        />
      </div>

      {/* Unified Butter-Smooth Cinematic Intro & Deceleration Transition Flow */}
      {introActive && (
        <UnifiedIntroFlow
          asciiRef={asciiRef}
          asciiContainerRef={asciiContainerRef}
          onStartLandingEntrance={handleStartLandingEntrance}
          onComplete={handleCompleteIntro}
        />
      )}

      {/* Studio Header & Main Content */}
      <div className="relative z-10 flex flex-col min-h-screen">
        <TopNav
          systemState={snapshot.state}
          presentationMode={presentationMode}
          onTogglePresentationMode={handleTogglePresentationMode}
          onOpenIntro={handleOpenIntro}
          onReset={reset}
          onReplayBoot={handleReplayBoot}
        />

        {/* Main Body */}
        <main
          className={`mx-auto w-full flex-1 px-4 sm:px-6 ${
            presentationMode ? 'max-w-[1600px] py-6' : 'max-w-[1440px] py-4'
          }`}
        >
          {presentationMode ? (
            /* Presentation Mode Layout: uncluttered, large readings, prominent scenarios, chart + protection pipeline */
            <div className="space-y-6">
              <ScenarioControls
                scenario={snapshot.scenario}
                systemState={snapshot.state}
                onSelectScenario={selectScenario}
                onReset={reset}
                presentationMode
              />

              <div className="grid grid-cols-1 gap-6 xl:grid-cols-12">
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

                <div className="flex flex-col gap-6 xl:col-span-7">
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

              <EngineeringDeepDive />
            </div>
          ) : (
            /* Standard Editorial Studio Layout with Scroll-Driven Zoom */
            <div className="space-y-8">
              {/* 1. Hero Overview */}
              <StudioHero
                systemState={snapshot.state}
                currentAmps={snapshot.currentAmps}
                thresholdAmps={snapshot.thresholdAmps}
                relayConnected={snapshot.relay === 'CONNECTED'}
                onScrollToApparatus={handleScrollToApparatus}
                onOpenGuide={handleOpenIntro}
                onReplayBoot={handleReplayBoot}
              />

              {/* 2. Scroll-Driven Zoom Stage (The Interactive Apparatus) */}
              <ApparatusZoomStage id="apparatus-stage">
                <div className="space-y-6">
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
                    {/* Left Column: Live Telemetry Ammeter + Live Chart + Timeline */}
                    <div className="flex flex-col gap-6 lg:col-span-7">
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

                    {/* Right Column: Controls, Threshold, Actuators, Audit Log */}
                    <div className="flex flex-col gap-6 lg:col-span-5">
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
                </div>
              </ApparatusZoomStage>

              {/* 3. Engineering Theory & Comparative Matrix */}
              <EngineeringDeepDive />

              {/* 4. Minimal Studio Footer */}
              <footer className="mt-16 border-t border-white/[0.06] pt-8 pb-12 text-center">
                <p className="font-mono text-xs text-slate-500 mb-2">
                  {SIMULATION_CONFIG.simulationDisclaimer}
                </p>
                <p className="font-mono text-[11px] text-slate-600">
                  DC GUARD SIMULATOR // COLLEGE ENGINEERING PRESENTATION DEMO
                </p>
              </footer>
            </div>
          )}
        </main>
      </div>

      {/* Presentation Guide Modal */}
      <PresentationOverlay
        isOpen={introOpen}
        onStart={handleStartDemonstration}
      />
    </div>
  );
}
