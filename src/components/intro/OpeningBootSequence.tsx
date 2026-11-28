import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Radio,
  Shield,
  Volume2,
  VolumeX,
  X,
  Zap,
} from 'lucide-react';
import { REDUCED_MOTION_QUERY } from '../../animations/motionConfig';

export interface OpeningBootSequenceProps {
  onComplete: () => void;
}

interface BootStep {
  id: string;
  code: string;
  title: string;
  detail: string;
  icon: typeof Shield;
}

const BOOT_STEPS: BootStep[] = [
  {
    id: 'kernel',
    code: 'INIT_01',
    title: 'INITIALIZING PROTECTION KERNEL',
    detail: 'Loading deterministic simulation engine & reactive state store',
    icon: Cpu,
  },
  {
    id: 'adc',
    code: 'CAL_02',
    title: 'CALIBRATING CURRENT TRANSDUCER',
    detail: 'Zero-drift hall effect sensor calibration [0.00 A – 10.00 A]',
    icon: Activity,
  },
  {
    id: 'relay',
    code: 'ACT_03',
    title: 'ENERGIZING RELAY SOLENOID',
    detail: 'Armature contact verification: normally-closed state armed',
    icon: Zap,
  },
  {
    id: 'telemetry',
    code: 'SYNC_04',
    title: 'SYNCHRONIZING WAVEFORM OSCILLOSCOPE',
    detail: '60 Hz dual-buffer telemetry ring buffer established',
    icon: Radio,
  },
  {
    id: 'armed',
    code: 'READY_05',
    title: 'SOLID-STATE PROTECTION ARMED',
    detail: 'Threshold monitoring online: 24.0V DC bus active',
    icon: Shield,
  },
];

export function OpeningBootSequence({ onComplete }: OpeningBootSequenceProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeStepIndex, setActiveStepIndex] = useState(0);
  const [progressPercent, setProgressPercent] = useState(0);
  const [isMuted, setIsMuted] = useState(true);
  const isFinishingRef = useRef(false);

  // Allow ESC to instantly skip boot
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        finishSequence();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const finishSequence = () => {
    if (isFinishingRef.current) return;
    isFinishingRef.current = true;

    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        scale: 1.03,
        duration: 0.32,
        ease: 'power3.inOut',
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  useGSAP(
    () => {
      // Check reduced motion
      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        onComplete();
        return;
      }

      const tl = gsap.timeline({
        onComplete: finishSequence,
      });

      // Animate progress smoothly through steps
      tl.to(
        {},
        {
          duration: 1.8,
          ease: 'power2.inOut',
          onUpdate() {
            const p = this.progress();
            setProgressPercent(Math.round(p * 100));
            const stepIdx = Math.min(
              BOOT_STEPS.length - 1,
              Math.floor(p * BOOT_STEPS.length)
            );
            setActiveStepIndex(stepIdx);
          },
        }
      );
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      role="dialog"
      aria-modal="true"
      aria-label="System Initializing Boot Sequence"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b]/98 backdrop-blur-2xl px-4 select-none"
    >
      {/* Subtle background tech grid */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)`,
          backgroundSize: '32px 32px',
        }}
      />

      {/* Top action bar */}
      <div className="absolute top-6 left-6 right-6 flex items-center justify-between text-xs font-mono text-slate-400 z-10">
        <div className="flex items-center gap-2">
          <span className="h-2 w-2 rounded-full bg-cyan-400 animate-pulse" />
          <span className="tracking-widest uppercase font-semibold text-slate-300">
            DC GUARD // BOOT SEQUENCE
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMuted(!isMuted)}
            className="flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 text-slate-400 hover:text-slate-200 transition-colors"
            title={isMuted ? 'Telemetry Audio Muted' : 'Audio Active'}
          >
            {isMuted ? (
              <VolumeX className="h-3.5 w-3.5" />
            ) : (
              <Volume2 className="h-3.5 w-3.5 text-cyan-400" />
            )}
            <span className="text-[11px]">{isMuted ? 'MUTED' : 'AUDIO'}</span>
          </button>

          <button
            type="button"
            onClick={finishSequence}
            className="flex items-center gap-1.5 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3.5 py-1 text-cyan-300 hover:bg-cyan-500/20 transition-all active:scale-95"
          >
            <span className="text-[11px] font-semibold tracking-wider">SKIP [ESC]</span>
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main Center Console */}
      <div className="relative max-w-lg w-full flex flex-col items-center text-center">
        {/* Emblem & Hardware Badge */}
        <div className="relative mb-6">
          <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-500/40 bg-gradient-to-b from-cyan-500/15 to-transparent text-cyan-400 shadow-xl shadow-cyan-950/30">
            <Shield className="h-8 w-8 text-cyan-400" />
          </div>
          <span className="absolute -bottom-2 -right-2 flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500 text-[10px] font-bold text-slate-950">
            2.4
          </span>
        </div>

        <h1 className="font-mono text-xl sm:text-2xl font-bold tracking-tight text-white mb-1">
          DC GUARD PROTECTION SYSTEM
        </h1>
        <p className="font-mono text-xs text-slate-400 tracking-wider mb-8">
          ELECTRICAL OVERLOAD & SHORT-CIRCUIT WARNING SIMULATOR
        </p>

        {/* Diagnostic Steps Feed */}
        <div className="w-full space-y-2.5 mb-8 text-left">
          {BOOT_STEPS.map((step, idx) => {
            const isDone = idx < activeStepIndex;
            const isCurrent = idx === activeStepIndex;
            const StepIcon = step.icon;

            return (
              <div
                key={step.id}
                className={`flex items-start gap-3 rounded-xl border p-3 transition-all duration-300 ${
                  isCurrent
                    ? 'border-cyan-500/50 bg-cyan-500/[0.08] text-white shadow-lg shadow-cyan-950/20'
                    : isDone
                      ? 'border-white/[0.08] bg-white/[0.02] text-slate-300 opacity-80'
                      : 'border-white/[0.03] bg-transparent text-slate-600 opacity-40'
                }`}
              >
                <div
                  className={`mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-lg border ${
                    isCurrent
                      ? 'border-cyan-400/60 bg-cyan-400/20 text-cyan-300'
                      : isDone
                        ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-400'
                        : 'border-white/10 bg-white/5 text-slate-600'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="h-3.5 w-3.5" />
                  ) : (
                    <StepIcon className="h-3.5 w-3.5" />
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold tracking-wider">
                      {step.title}
                    </span>
                    <span className="font-mono text-[10px] text-slate-500">
                      {step.code}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
                    {step.detail}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Progress bar & percentage */}
        <div className="w-full">
          <div className="flex justify-between items-center font-mono text-[11px] text-slate-400 mb-2">
            <span className="tracking-widest">CALIBRATING SYSTEM...</span>
            <span className="text-cyan-400 font-bold tabular-nums">
              {progressPercent}%
            </span>
          </div>

          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden relative">
            <div
              className="h-full bg-gradient-to-r from-cyan-500 to-cyan-300 rounded-full transition-all duration-100 ease-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          {/* Micro-LED Dots row */}
          <div className="mt-3 flex justify-center gap-1.5">
            {Array.from({ length: 16 }).map((_, i) => {
              const active = (i / 16) * 100 <= progressPercent;
              return (
                <span
                  key={i}
                  className={`h-1.5 w-1.5 rounded-full transition-colors duration-150 ${
                    active ? 'bg-cyan-400' : 'bg-white/10'
                  }`}
                />
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
