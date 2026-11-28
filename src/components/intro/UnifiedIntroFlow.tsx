import React, { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  CheckCircle2,
  Cpu,
  ShieldCheck,
  Zap,
} from 'lucide-react';
import type { GradientASCIIHandle } from '../backgrounds/GradientASCII';
import { REDUCED_MOTION_QUERY } from '../../animations/motionConfig';

export interface UnifiedIntroFlowProps {
  onStartLandingEntrance: () => void;
  onComplete: () => void;
  asciiRef: React.RefObject<GradientASCIIHandle | null>;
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
}: UnifiedIntroFlowProps) {
  const overlayRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const bootViewRef = useRef<HTMLDivElement>(null);
  const transViewRef = useRef<HTMLDivElement>(null);

  // Direct DOM refs for 60fps zero-re-render updating
  const progressBarRef = useRef<HTMLDivElement>(null);
  const progressTextRef = useRef<HTMLSpanElement>(null);
  const stepCodeRef = useRef<HTMLSpanElement>(null);
  const stepTitleRef = useRef<HTMLHeadingElement>(null);
  const stepDetailRef = useRef<HTMLParagraphElement>(null);
  const stepIndicatorsRef = useRef<HTMLDivElement>(null);

  const speedBarRef = useRef<HTMLDivElement>(null);
  const speedTextRef = useRef<HTMLSpanElement>(null);
  const transStatusRef = useRef<HTMLHeadingElement>(null);
  const syncCodeRef = useRef<HTMLSpanElement>(null);

  const isBypassingRef = useRef(false);
  const masterTimelineRef = useRef<gsap.core.Timeline | null>(null);

  const handleFastSkip = () => {
    if (isBypassingRef.current) return;
    isBypassingRef.current = true;

    masterTimelineRef.current?.kill();

    asciiRef.current?.setSpeed(0.35);
    asciiRef.current?.setOpacity(0.22);

    onStartLandingEntrance();

    if (overlayRef.current) {
      gsap.to(overlayRef.current, {
        opacity: 0,
        scale: 1.02,
        duration: 0.28,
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
        asciiRef.current?.setSpeed(0.2);
        asciiRef.current?.setOpacity(0.2);
        onStartLandingEntrance();
        onComplete();
        return;
      }

      // Initial visual setup
      gsap.set(cardRef.current, { opacity: 1, scale: 1 });
      gsap.set(bootViewRef.current, { opacity: 1, display: 'block' });
      gsap.set(transViewRef.current, { opacity: 0, display: 'none' });

      asciiRef.current?.setSpeed(0.35);
      asciiRef.current?.setOpacity(0.35);

      const tl = gsap.timeline();
      masterTimelineRef.current = tl;

      let lastStepIdx = -1;

      // --- STAGE 1: Calibration progress (1.4s) ---
      tl.to(
        {},
        {
          duration: 1.4,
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

      // --- STAGE 2: Seamless Morph to Transition Matrix (0.28s) ---
      tl.to(bootViewRef.current, {
        opacity: 0,
        y: -6,
        duration: 0.22,
        ease: 'power2.in',
        onComplete: () => {
          if (bootViewRef.current) bootViewRef.current.style.display = 'none';
          if (transViewRef.current) transViewRef.current.style.display = 'block';

          // Accelerate ASCII to surge speed during matrix transition
          asciiRef.current?.setSpeed(1.6);
          asciiRef.current?.setOpacity(0.85);
          if (speedTextRef.current) speedTextRef.current.textContent = '1.60x';
          if (speedBarRef.current) speedBarRef.current.style.width = '100%';
          if (transStatusRef.current) {
            transStatusRef.current.textContent = 'STREAMING HIGH-RATE TELEMETRY MATRIX';
          }
          if (syncCodeRef.current) syncCodeRef.current.textContent = '0x7A_BUS_LOCKED';
        },
      });

      tl.fromTo(
        transViewRef.current,
        { opacity: 0, y: 6 },
        {
          opacity: 1,
          y: 0,
          duration: 0.25,
          ease: 'power2.out',
        }
      );

      // Hold speed for 0.25s
      tl.to({}, { duration: 0.25 });

      // --- STAGE 3: Smooth Deceleration of ASCII Matrix to Complete Halt (0.65s) ---
      const speedProxy = { val: 1.6 };
      tl.to(speedProxy, {
        val: 0,
        duration: 0.65,
        ease: 'power3.out',
        onUpdate: () => {
          const v = speedProxy.val;
          asciiRef.current?.setSpeed(v);
          if (speedTextRef.current) speedTextRef.current.textContent = `${v.toFixed(2)}x`;
          if (speedBarRef.current) {
            speedBarRef.current.style.width = `${Math.min(100, Math.max(0, (v / 1.6) * 100))}%`;
          }
          if (v < 0.35) {
            if (transStatusRef.current) {
              transStatusRef.current.textContent = 'STABILIZING SOLID-STATE APPARATUS // HALTED';
            }
            if (syncCodeRef.current) {
              syncCodeRef.current.textContent = '0xFF_ENGAGED';
            }
          }
        },
      });

      // Brief hold on the halted grid (0.15s)
      tl.to({}, { duration: 0.15 });

      // --- STAGE 4: Cross-Dissolve into Landing Page (0.5s) ---
      // 1. HUD Card dissolves upward gently
      tl.to(cardRef.current, {
        opacity: 0,
        scale: 1.02,
        y: -12,
        duration: 0.45,
        ease: 'power2.inOut',
      });

      // 2. ASCII background settles smoothly to ambient hero level
      const opacityProxy = { val: 0.85 };
      tl.to(
        opacityProxy,
        {
          val: 0.22,
          duration: 0.5,
          ease: 'power2.out',
          onUpdate: () => {
            asciiRef.current?.setOpacity(opacityProxy.val);
          },
          onComplete: () => {
            asciiRef.current?.setSpeed(0.35);
          },
        },
        '<'
      );

      // 3. Trigger landing page entrance simultaneously as card dissolves!
      tl.call(() => {
        onStartLandingEntrance();
      }, undefined, '<0.1');

      // 4. Fade out overlay container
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
      aria-label="System Initializing Boot and Transition Sequence"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b]/80 backdrop-blur-md px-4 select-none overflow-hidden"
    >
      {/* Unified HUD Card */}
      <div
        ref={cardRef}
        className="relative mx-auto max-w-lg w-full rounded-2xl border border-white/10 bg-[#0d0f14]/95 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-950/40"
      >
        {/* --- VIEW A: DIAGNOSTIC BOOT SEQUENCE --- */}
        <div ref={bootViewRef}>
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
              </span>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-slate-200">
                SYSTEM DIAGNOSTIC BOOT
              </span>
            </div>

            <div className="flex items-center gap-2">
              <span
                ref={progressTextRef}
                className="font-mono text-xs text-cyan-400 font-bold tabular-nums"
              >
                0%
              </span>
            </div>
          </div>

          {/* Active Boot Step */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mt-0.5">
                <Cpu className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    ref={stepCodeRef}
                    className="font-mono text-[10px] text-cyan-400 font-bold tracking-wider"
                  >
                    [INIT_01]
                  </span>
                  <h3
                    ref={stepTitleRef}
                    className="font-mono text-xs font-semibold tracking-wide text-white uppercase truncate"
                  >
                    INITIALIZING PROTECTION KERNEL
                  </h3>
                </div>
                <p
                  ref={stepDetailRef}
                  className="font-mono text-xs text-slate-400 leading-relaxed"
                >
                  Loading deterministic simulation engine & reactive state store
                </p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                ref={progressBarRef}
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                style={{ width: '0%' }}
              />
            </div>
          </div>

          {/* Step Indicators */}
          <div ref={stepIndicatorsRef} className="grid grid-cols-5 gap-1.5 pt-2 border-t border-white/10 mb-6">
            {BOOT_STEPS.map((step, idx) => (
              <div
                key={step.code}
                className={`h-1 rounded-full ${
                  idx === 0 ? 'bg-cyan-400 animate-pulse' : 'bg-white/10'
                }`}
                title={step.title}
              />
            ))}
          </div>

          {/* Footer with Skip CTA */}
          <div className="flex items-center justify-between text-[11px] font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-cyan-400" />
              <span>CALIBRATION SEQUENCE ACTIVE</span>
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

        {/* --- VIEW B: TELEMETRY TRANSITION MATRIX & DECELERATION --- */}
        <div ref={transViewRef}>
          {/* Top Header */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
            <div className="flex items-center gap-2.5">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
              </span>
              <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
                TELEMETRY TRANSITION MATRIX
              </span>
            </div>

            <span
              ref={syncCodeRef}
              className="font-mono text-[11px] text-slate-400 tracking-wider"
            >
              0x7A_BUS_LOCKED
            </span>
          </div>

          {/* Status & Deceleration Readout */}
          <div className="space-y-4 mb-6">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mt-0.5">
                <Zap className="h-5 w-5" />
              </div>
              <div>
                <h2
                  ref={transStatusRef}
                  className="text-xs sm:text-sm font-semibold tracking-wide text-white uppercase font-mono"
                >
                  STREAMING HIGH-RATE TELEMETRY MATRIX
                </h2>
                <p className="text-xs text-slate-400 font-mono mt-1">
                  Synchronizing DC current sensors & inverse-time tripping algorithms.
                </p>
              </div>
            </div>

            {/* Deceleration meter */}
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-3 space-y-1.5 font-mono text-[11px]">
              <div className="flex justify-between text-slate-400">
                <span>ASCII MATRIX SPEED</span>
                <span
                  ref={speedTextRef}
                  className="text-cyan-400 font-bold tabular-nums"
                >
                  1.60x
                </span>
              </div>
              <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
                <div
                  ref={speedBarRef}
                  className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                  style={{ width: '100%' }}
                />
              </div>
            </div>
          </div>

          {/* Footer with Skip CTA */}
          <div className="flex items-center justify-between pt-2 border-t border-white/10">
            <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
              <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
              <span>PROTECTION CORE READY</span>
            </div>

            <button
              type="button"
              onClick={handleFastSkip}
              className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-mono font-medium text-slate-200 transition-all hover:bg-white/[0.1] hover:text-white studio-pressable"
            >
              <span>Skip [ESC]</span>
              <ArrowRight className="h-3 w-3 text-cyan-400" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
