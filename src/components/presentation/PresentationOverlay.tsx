import { useEffect, useRef } from 'react';
import {
  Activity,
  AlertTriangle,
  Cpu,
  Play,
  Shield,
  ShieldCheck,
  X,
  Zap,
} from 'lucide-react';
import { useOverlayMotion } from '../../animations/useDashboardMotion';
import { SIMULATION_CONFIG } from '../../config/simulationConfig';

export interface PresentationOverlayProps {
  isOpen: boolean;
  onStart: () => void;
}

export function PresentationOverlay({ isOpen, onStart }: PresentationOverlayProps) {
  const overlayRef = useRef<HTMLDivElement>(null);

  useOverlayMotion(overlayRef, isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onStart();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onStart]);

  return (
    <div
      ref={overlayRef}
      role="dialog"
      aria-modal="true"
      aria-labelledby="dc-guard-overlay-title"
      aria-hidden={!isOpen}
      data-state={isOpen ? 'open' : 'closed'}
      className={`fixed inset-0 z-50 flex items-center justify-center bg-[#090d16]/90 p-4 sm:p-6 ${
        isOpen ? 'pointer-events-auto' : 'pointer-events-none'
      }`}
    >
      <div className="dc-panel relative w-full max-w-3xl overflow-hidden rounded-xl border border-slate-700 bg-[#0f1522]">
        {/* Top bar */}
        <div className="flex items-center justify-between border-b border-slate-800 bg-[#151d2e] px-5 py-3.5 sm:px-6">
          <div className="flex items-center gap-2.5">
            <Shield className="h-5 w-5 text-cyan-400" aria-hidden="true" />
            <span className="font-mono text-xs font-bold tracking-widest text-cyan-300">
              SOFTWARE SIMULATION ONLY
            </span>
          </div>
          <button
            type="button"
            onClick={onStart}
            aria-label="Close demonstration guide"
            className="rounded-md border border-slate-700 bg-[#0f1522] p-1.5 text-slate-400 transition-colors hover:border-slate-500 hover:text-slate-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Body */}
        <div className="space-y-6 p-5 sm:p-8">
          <div>
            <h2
              id="dc-guard-overlay-title"
              className="text-2xl font-bold tracking-tight text-slate-100 sm:text-3xl"
            >
              DC GUARD — Interactive System Demonstration
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-300 sm:text-base">
              Explore how electrical current monitoring enables automated fault detection and
              protection.
            </p>
          </div>

          {/* 3 Scenario summary cards */}
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="dc-subpanel rounded-lg p-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-emerald-300">
                <Activity className="h-4 w-4" aria-hidden="true" />
                <span>NORMAL</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Steady load current below threshold. Relay stays closed and outputs remain idle.
              </p>
            </div>

            <div className="dc-subpanel rounded-lg p-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-amber-300">
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>OVERLOAD</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Current ramps above threshold. Warning activates first; sustained overcurrent trips
                the relay.
              </p>
            </div>

            <div className="dc-subpanel rounded-lg p-3.5">
              <div className="flex items-center gap-2 font-mono text-xs font-bold text-red-300">
                <Zap className="h-4 w-4" aria-hidden="true" />
                <span>SHORT CIRCUIT</span>
              </div>
              <p className="mt-1.5 text-xs leading-relaxed text-slate-400">
                Critical fault spike triggers immediate microcontroller trip logic and relay
                isolation.
              </p>
            </div>
          </div>

          {/* Pipeline strip */}
          <div className="rounded-lg border border-slate-800 bg-[#090d16] p-4">
            <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-slate-300">
              <span className="inline-flex items-center gap-1.5">
                <Cpu className="h-3.5 w-3.5 text-cyan-400" aria-hidden="true" />
                CURRENT SENSOR
              </span>
              <span className="text-slate-600">→</span>
              <span>MICROCONTROLLER TRIP LOGIC</span>
              <span className="text-slate-600">→</span>
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                RELAY ISOLATION & ALERTS
              </span>
            </div>
            <p className="mt-2.5 text-xs leading-relaxed text-slate-400">
              {SIMULATION_CONFIG.simulationDisclaimer}
            </p>
          </div>

          {/* CTA */}
          <div className="flex flex-col-reverse items-center justify-between gap-3 pt-1 sm:flex-row">
            <span className="font-mono text-[11px] text-slate-500">
              Press ESC or click Start to enter the live dashboard
            </span>
            <button
              type="button"
              onClick={onStart}
              className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-cyan-400 bg-cyan-500/20 px-6 py-3 font-mono text-xs font-bold tracking-widest text-cyan-100 transition-colors hover:bg-cyan-500/30 sm:w-auto"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              START DEMONSTRATION
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
