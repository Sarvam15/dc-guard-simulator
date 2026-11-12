import gsap from 'gsap';
import { useGSAP } from '@gsap/react';

let isGsapRegistered = false;

/**
 * Registers GSAP plugins required by the DC GUARD dashboard once per runtime.
 */
export function ensureGsapRegistered(): void {
  if (isGsapRegistered) {
    return;
  }

  gsap.registerPlugin(useGSAP);
  isGsapRegistered = true;
}

/**
 * Restrained industrial easing curves used across telemetry and actuator motion.
 */
export const MOTION_EASES = {
  settle: 'power2.out',
  crisp: 'power3.out',
  linear: 'none',
} as const;

/**
 * Centralized durations (in seconds) tuned for responsive instrumentation feedback.
 */
export const MOTION_DURATIONS = {
  instant: 0,
  entrance: 0.34,
  entranceStagger: 0.05,
  numberTween: 0.22,
  gauge: 0.24,
  stateSettle: 0.22,
  attentionPulse: 0.32,
  relay: 0.28,
  ledSettle: 0.2,
  buzzerRing: 1.1,
  logEntry: 0.24,
  overlayIn: 0.26,
  overlayOut: 0.2,
} as const;

/**
 * Media query string for respecting OS/browser reduced-motion preferences.
 */
export const REDUCED_MOTION_QUERY = '(prefers-reduced-motion: reduce)' as const;

/**
 * Angular sweep constants for the analog-style current gauge needle and threshold marker.
 */
export const GAUGE_ANGLE = {
  minDeg: -120,
  sweepDeg: 240,
} as const;

/**
 * Mechanical rotation angles for the relay contact armature.
 */
export const RELAY_ANGLE = {
  connectedDeg: 0,
  disconnectedDeg: -32,
} as const;
