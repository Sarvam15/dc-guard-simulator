import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { ShieldCheck, Cpu, ArrowRight } from 'lucide-react';
import { GradientASCII } from '../backgrounds/GradientASCII';
import { REDUCED_MOTION_QUERY } from '../../animations/motionConfig';

export interface GradientAsciiTransitionProps {
  onComplete: () => void;
}

export function GradientAsciiTransition({ onComplete }: GradientAsciiTransitionProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const hudRef = useRef<HTMLDivElement>(null);
  const [speed, setSpeed] = useState(1.6);
  const [transitionStatus, setTransitionStatus] = useState('STREAMING PROTECTION TELEMETRY');
  const [syncCode, setSyncCode] = useState('0x4F_READY');
  const isFinishingRef = useRef(false);

  const finish = () => {
    if (isFinishingRef.current) return;
    isFinishingRef.current = true;

    if (containerRef.current) {
      gsap.to(containerRef.current, {
        opacity: 0,
        scale: 1.02,
        duration: 0.35,
        ease: 'power3.inOut',
        onComplete,
      });
    } else {
      onComplete();
    }
  };

  // Keyboard shortcut to skip transition
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.key === 'Enter' || e.key === ' ') {
        finish();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useGSAP(
    () => {
      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        onComplete();
        return;
      }

      const speedProxy = { val: 1.6 };

      const tl = gsap.timeline({
        onComplete: finish,
      });

      // HUD element reveal
      tl.fromTo(
        hudRef.current,
        { opacity: 0, scale: 0.94, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.3, ease: 'power2.out' }
      );

      // Stream phase
      tl.to(
        {},
        {
          duration: 0.45,
          onStart: () => {
            setTransitionStatus('STREAMING HIGH-RATE TELEMETRY MATRIX');
            setSyncCode('0x7A_BUS_LOCKED');
          },
        }
      );

      // Decelerate ASCII flow to a complete halt
      tl.to(speedProxy, {
        val: 0,
        duration: 0.55,
        ease: 'power3.out',
        onUpdate: () => {
          setSpeed(speedProxy.val);
          if (speedProxy.val < 0.3) {
            setTransitionStatus('STABILIZING SOLID-STATE APPARATUS // HALTING');
            setSyncCode('0xFF_ENGAGED');
          }
        },
      });

      // Brief hold on the halted ASCII grid before dissolving
      tl.to({}, { duration: 0.15 });
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      role="status"
      aria-live="polite"
      aria-label="Transitioning to DC GUARD landing dashboard"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#07080b] select-none overflow-hidden"
    >
      {/* Background Gradient ASCII effect from React Bits */}
      <div className="absolute inset-0 z-0">
        <GradientASCII
          colors={['#00f0ff', '#1e3fd8', '#07080b', '#38bdf8', '#f59e0b']}
          shape="horizon"
          characters=" =+xX0S8#@<>/%^&*"
          cellSize={16}
          density={0.85}
          glyphOpacity={0.9}
          glow={0.3}
          speed={speed}
          gradientOpacity={0.92}
          mouseInteraction={true}
          scrambleRadius={0.12}
          clickEffect="wave"
        />
      </div>

      {/* Cybernetic Scanline & Ambient Vignette */}
      <div className="absolute inset-0 z-10 pointer-events-none bg-gradient-to-t from-[#07080b]/90 via-transparent to-[#07080b]/90" />
      <div
        className="absolute inset-0 z-10 pointer-events-none opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px)',
          backgroundSize: '100% 4px',
        }}
      />

      {/* Central HUD Card */}
      <div
        ref={hudRef}
        className="relative z-20 mx-4 max-w-lg w-full rounded-2xl border border-white/15 bg-black/60 p-6 sm:p-8 backdrop-blur-2xl shadow-2xl shadow-cyan-950/40"
      >
        <div className="flex items-center justify-between border-b border-white/10 pb-4 mb-6">
          <div className="flex items-center gap-2.5">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-cyan-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-cyan-400" />
            </span>
            <span className="font-mono text-xs font-bold uppercase tracking-widest text-cyan-300">
              TRANSITION MATRIX
            </span>
          </div>

          <span className="font-mono text-[11px] text-slate-400 tracking-wider">
            {syncCode}
          </span>
        </div>

        <div className="space-y-4 mb-8">
          <div className="flex items-start gap-3">
            <div className="p-2 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 mt-0.5">
              <Cpu className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-semibold tracking-wide text-white uppercase font-mono">
                {transitionStatus}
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
              <span className="text-cyan-400 font-bold tabular-nums">
                {speed.toFixed(2)}x
              </span>
            </div>
            <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-cyan-400 to-emerald-400 transition-all duration-75"
                style={{ width: `${Math.min(100, Math.max(0, (speed / 1.6) * 100))}%` }}
              />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-[11px] font-mono text-slate-400">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
            <span>PROTECTION CORE READY</span>
          </div>

          <button
            type="button"
            onClick={finish}
            className="flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.05] px-3.5 py-1.5 text-xs font-mono font-medium text-slate-200 transition-all hover:bg-white/[0.1] hover:text-white studio-pressable"
          >
            <span>Skip</span>
            <ArrowRight className="h-3 w-3 text-cyan-400" />
          </button>
        </div>
      </div>
    </div>
  );
}
