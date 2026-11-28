import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
} from 'lucide-react';
import type { GradientASCIIHandle } from '../backgrounds/GradientASCII';
import { REDUCED_MOTION_QUERY } from '../../animations/motionConfig';

export interface UnifiedIntroFlowProps {
  onStartLandingEntrance: () => void;
  onComplete: () => void;
  asciiRef: React.RefObject<GradientASCIIHandle | null>;
  asciiContainerRef: React.RefObject<HTMLDivElement | null>;
}

const BOOT_STEPS = [
  {
    code: 'INIT_01',
    title: 'INITIALIZING PROTECTION KERNEL',
    detail: 'Loading deterministic simulation engine & reactive state store',
  },
  {
    code: 'CAL_02',
    title: 'CALIBRATING CURRENT TRANSDUCER',
    detail: 'Zero-drift hall effect sensor calibration [0.00 A – 10.00 A]',
  },
  {
    code: 'ACT_03',
    title: 'ENERGIZING RELAY SOLENOID',
    detail: 'Armature contact verification: normally-closed state armed',
  },
  {
    code: 'SYNC_04',
    title: 'SYNCHRONIZING WAVEFORM OSCILLOSCOPE',
    detail: '60 Hz dual-buffer telemetry ring buffer established',
  },
  {
    code: 'READY_05',
    title: 'SOLID-STATE PROTECTION ARMED',
    detail: 'Threshold monitoring online: 24.0V DC bus active',
  },
];

export function UnifiedIntroFlow({
  onStartLandingEntrance,
  onComplete,
  asciiRef,
  asciiContainerRef,
}: UnifiedIntroFlowProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);

  // Direct DOM refs for 60fps zero-re-render updating
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const stepCodeRef = useRef<HTMLSpanElement>(null);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const stepDetailRef = useRef<HTMLParagraphElement>(null);
  const stepIndicatorsRef = useRef<HTMLDivElement>(null);
  const footerStatusRef = useRef<HTMLSpanElement>(null);

  const isBypassingRef = useRef(false);
  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleFastSkip = () => {
    if (isBypassingRef.current) return;
    isBypassingRef.current = true;

    masterTimelineRef.current?.kill();

    if (asciiContainerRef.current) {
      gsap.to(asciiContainerRef.current, { opacity: 1, duration: 0.25 });
    }
    asciiRef.current?.setSpeed(0.35);
    asciiRef.current?.setOpacity(0.22);

    onStartLandingEntrance();

    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        scale: 0.98,
        duration: 0.22,
        ease: 'power2.out',
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        handleFastSkip();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useGSAP(
    () => {
      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.(REDUCED_MOTION_QUERY).matches;

      if (prefersReduced) {
        if (asciiContainerRef.current) {
          gsap.set(asciiContainerRef.current, { opacity: 1 });
        }
        asciiRef.current?.setSpeed(0.35);
        asciiRef.current?.setOpacity(0.22);
        onStartLandingEntrance();
        onComplete();
        return;
      }

      // 1. Initial visual setup during opening animation:
      // Keep arc invisible and inactive during the boot sequence
      gsap.set(cardRef.current, { opacity: 1, scale: 1 });
      if (asciiContainerRef.current) {
        gsap.set(asciiContainerRef.current, { opacity: 0 });
      }
      asciiRef.current?.setSpeed(0);
      asciiRef.current?.setOpacity(0);

      const tl = gsap.timeline();
      masterTimelineRef.current = tl;

      let lastStepIdx = -1;

      // --- STAGE 1: Opening Boot Calibration Progress (1.5s) ---
      // Runs on clean dark backdrop without background arc distraction
      tl.to(
        {},
        {
          duration: 1.5,
          ease: 'power1.inOut',
          onUpdate() {
            const p = this.progress();
            const pct = Math.round(p * 100);
            if (progressTextRef.current) {
              progressTextRef.current.textContent = `${pct}%`;
            }
            if (progressBarRef.current) {
              progressBarRef.current.style.width = `${pct}%`;
            }

            const stepIdx = Math.min(
              BOOT_STEPS.length - 1,
              Math.floor(p * BOOT_STEPS.length)
            );

            if (stepIdx !== lastStepIdx) {
              lastStepIdx = stepIdx;
              const step = BOOT_STEPS[stepIdx];
              if (stepCodeRef.current) stepCodeRef.current.textContent = `[${step.code}]`;
              if (stepTitleRef.current) stepTitleRef.current.textContent = step.title;
              if (stepDetailRef.current) stepDetailRef.current.textContent = step.detail;

              if (stepIndicatorsRef.current) {
                const dots = stepIndicatorsRef.current.children;
                for (let i = 0; i < dots.length; i++) {
                  const dot = dots[i] as HTMLElement;
                  if (i < stepIdx) {
                    dot.className = 'h-1 rounded-full bg-emerald-400 transition-all duration-150';
                  } else if (i === stepIdx) {
                    dot.className = 'h-1 rounded-full bg-cyan-400 animate-pulse transition-all duration-150';
                  } else {
                    dot.className = 'h-1 rounded-full bg-white/10 transition-all duration-150';
                  }
                }
              }
            }
          },
        }
      );

      // Brief pause at 100% to confirm boot sequence readiness
      tl.call(() => {
        if (progressTextRef.current) progressTextRef.current.textContent = '100%';
        if (progressBarRef.current) progressBarRef.current.style.width = '100%';
        if (stepCodeRef.current) stepCodeRef.current.textContent = '[READY_05]';
        if (stepTitleRef.current) stepTitleRef.current.textContent = 'SOLID-STATE PROTECTION ARMED';
        if (stepDetailRef.current) stepDetailRef.current.textContent = 'Threshold monitoring online: 24.0V DC bus active';
        if (footerStatusRef.current) footerStatusRef.current.textContent = 'PROTECTION SUBSYSTEMS ARMED';
        if (stepIndicatorsRef.current) {
          const dots = stepIndicatorsRef.current.children;
          for (let i = 0; i < dots.length; i++) {
            (dots[i] as HTMLElement).className = 'h-1 rounded-full bg-emerald-400';
          }
        }
      });
      tl.to({}, { duration: 0.2 });

      // --- STAGE 2: Opening Animation Finishes -> Arc Transition Animation Starts ---
      // 1. Boot card dissolves upward smoothly
      tl.to(cardRef.current, {
        opacity: 0,
        scale: 0.98,
        y: -12,
        duration: 0.35,
        ease: 'power2.inOut',
      });

      // 2. Arc transition animation starts:
      // Fade in the arc container now that opening animation is done
      if (asciiContainerRef.current) {
        tl.to(
          asciiContainerRef.current,
          {
            opacity: 1,
            duration: 0.6,
            ease: 'power2.out',
          },
          '<'
        );
      }

      // 3. Arc accelerates into surge warp and smoothly decelerates/halts into the landing page
      tl.call(() => {
        asciiRef.current?.setOpacity(0.22);
      }, undefined, '<');

      const speedProxy = { speed: 1.5 };
      tl.to(
        speedProxy,
        {
          speed: 0.35,
          duration: 0.85,
          ease: 'power3.out',
          onUpdate: () => {
            asciiRef.current?.setSpeed(speedProxy.speed);
          },
        },
        '<'
      );

      // 4. Trigger landing page element entrance smoothly alongside arc deceleration
      tl.call(() => {
        onStartLandingEntrance();
      }, undefined, '<0.1');

      // 5. Fade out overlay container
      tl.to(
        overlayRef.current,
        {
          opacity: 0,
          duration: 0.45,
          ease: 'power2.inOut',
          onComplete: () => {
            onComplete();
          },
        },
        '<0.05'
      );
    },
    { scope: overlayRef, dependencies: [] }
  );

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-label="System Initializing Boot Sequence"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b]/90 backdrop-blur-md px-4 select-none overflow-hidden"
    >
      <div
        ref={cardRef}
        className="w-full max-w-lg rounded-2xl border border-white/10 bg-[#0d1017]/95 p-6 shadow-2xl shadow-cyan-950/40 backdrop-blur-xl relative overflow-hidden"
      >
        {/* Subtle cyan ambient highlight in card corner */}
        <div className="absolute top-0 right-0 w-36 h-36 bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        {/* Top Header */}
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-cyan-400" />
            </span>
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-slate-300">
              SYSTEM DIAGNOSTIC BOOT
            </span>
          </div>

          <span
            ref={progressTextRef}
            className="font-mono text-xs font-bold text-cyan-400 tabular-nums"
          >
            0%
          </span>
        </div>

        {/* Diagnostic Step View */}
        <div className="space-y-4 mb-6">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mt-0.5">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span
                  ref={stepCodeRef}
                  className="font-mono text-[11px] font-bold text-cyan-400 tracking-wider"
                >
                  [INIT_01]
                </span>
                <h2
                  ref={stepTitleRef}
                  className="text-xs sm:text-sm font-semibold tracking-wide text-white uppercase font-mono"
                >
                  INITIALIZING PROTECTION KERNEL
                </h2>
              </div>
              <p
                ref={stepDetailRef}
                className="text-xs text-slate-400 font-mono"
              >
                Loading deterministic simulation engine & reactive state store
              </p>
            </div>
          </div>

          {/* Continuous Progress Bar */}
          <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
              style={{ width: '0%' }}
            />
          </div>

          {/* Segmented Step Indicator Dots */}
          <div ref={stepIndicatorsRef} className="grid grid-cols-5 gap-2">
            {BOOT_STEPS.map((step, idx) => (
              <div
                key={step.code}
                className={`h-1 rounded-full ${
                  idx === 0 ? 'bg-cyan-400' : 'bg-white/10'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Footer with Skip CTA */}
        <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
          <div className="flex items-center gap-1.5">
            <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
            <span ref={footerStatusRef}>CALIBRATION SEQUENCE ACTIVE</span>
          </div>

          <button
            type="button"
            onClick={handleFastSkip}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3.5 py-1.5 text-xs font-mono font-medium text-slate-300 transition-all hover:bg-white/[0.1] hover:text-white studio-pressable"
          >
            <span>Skip [ESC]</span>
            <ArrowRight className="h-3 w-3 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
