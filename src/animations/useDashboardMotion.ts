import { useRef, type RefObject } from 'react';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import type {
  BuzzerState,
  LedState,
  RelayState,
  SystemState,
} from '../types/simulation';
import {
  ensureGsapRegistered,
  GAUGE_ANGLE,
  MOTION_DURATIONS,
  MOTION_EASES,
  REDUCED_MOTION_QUERY,
  RELAY_ANGLE,
} from './motionConfig';

ensureGsapRegistered();

function clamp01(value: number): number {
  if (!Number.isFinite(value)) {
    return 0;
  }
  return Math.min(1, Math.max(0, value));
}

function runWithReducedMotion(
  onResolve: (reduceMotion: boolean) => void,
  scope?: RefObject<Element | null>
): void {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    onResolve(false);
    return;
  }

  const mm = gsap.matchMedia();
  mm.add(
    {
      all: 'all',
      reduceMotion: REDUCED_MOTION_QUERY,
    },
    (context) => {
      onResolve(Boolean(context.conditions?.reduceMotion));
    },
    scope?.current ?? undefined
  );
}

/**
 * Tracks `(prefers-reduced-motion: reduce)` reactively via `gsap.matchMedia()`
 * without re-creating media listeners on high-frequency telemetry ticks.
 */
function usePrefersReducedMotion(): RefObject<boolean> {
  const reducedMotionRef = useRef(false);

  useGSAP(
    () => {
      runWithReducedMotion((reduceMotion) => {
        reducedMotionRef.current = reduceMotion;
      });
    },
    { dependencies: [] }
  );

  return reducedMotionRef;
}

/**
 * Stagger-fades `.dg-entrance` and hero elements inside `scopeRef` on initial reveal.
 */
export function useDashboardEntrance(
  scopeRef: RefObject<Element | null>,
  enabled = true
): void {
  const hasPlayedRef = useRef(false);

  useGSAP(
    () => {
      if (!enabled) {
        hasPlayedRef.current = false;
        return;
      }

      if (hasPlayedRef.current || !scopeRef.current) {
        return;
      }

      const reduceMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.(REDUCED_MOTION_QUERY).matches;

      hasPlayedRef.current = true;

      const animTargets = [
        'header',
        '.hero-anim-pill',
        '.hero-title-line',
        '.hero-anim-narrative',
        '.hero-anim-telemetry',
        '.hero-anim-actions',
        '.hero-anim-scroll',
        '.dg-entrance',
      ];

      if (reduceMotion) {
        gsap.set(animTargets, {
          opacity: 1,
          y: 0,
          scale: 1,
          clearProps: 'opacity,transform',
        });
        return;
      }

      const tl = gsap.timeline({
        defaults: {
          ease: MOTION_EASES.crisp,
        },
        onComplete: () => {
          gsap.set(animTargets, { clearProps: 'opacity,transform' });
        },
      });

      // 1. Navigation bar glides down
      tl.fromTo(
        'header',
        { opacity: 0, y: -20 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' }
      );

      // 2. Hero micro-status pill
      tl.fromTo(
        '.hero-anim-pill',
        { opacity: 0, scale: 0.88, y: -10 },
        { opacity: 1, scale: 1, y: 0, duration: 0.45, ease: 'back.out(1.6)' },
        '-=0.3'
      );

      // 3. Hero display headline lines
      tl.fromTo(
        '.hero-title-line',
        { opacity: 0, y: 30 },
        { opacity: 1, y: 0, stagger: 0.12, duration: 0.65, ease: 'power3.out' },
        '-=0.25'
      );

      // 4. Lead narrative
      tl.fromTo(
        '.hero-anim-narrative',
        { opacity: 0, y: 16 },
        { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' },
        '-=0.3'
      );

      // 5. Live Telemetry Bar with depth
      tl.fromTo(
        '.hero-anim-telemetry',
        { opacity: 0, scale: 0.94, y: 22 },
        { opacity: 1, scale: 1, y: 0, duration: 0.65, ease: 'power3.out' },
        '-=0.3'
      );

      // 6. Action buttons
      tl.fromTo(
        '.hero-anim-actions',
        { opacity: 0, y: 14, scale: 0.96 },
        { opacity: 1, y: 0, scale: 1, duration: 0.45, ease: 'power2.out' },
        '-=0.25'
      );

      // 7. Scroll indicator
      tl.fromTo(
        '.hero-anim-scroll',
        { opacity: 0 },
        { opacity: 1, duration: 0.6 },
        '-=0.2'
      );

      // 8. Apparatus zoom stage and main monitoring panels
      const targets = scopeRef.current?.querySelectorAll('.dg-entrance');
      if (targets && targets.length > 0) {
        tl.fromTo(
          '.dg-entrance',
          { opacity: 0, y: 16 },
          {
            opacity: 1,
            y: 0,
            stagger: MOTION_DURATIONS.entranceStagger,
            duration: MOTION_DURATIONS.entrance,
            clearProps: 'opacity,transform',
          },
          '-=0.3'
        );
      }
    },
    { scope: scopeRef, dependencies: [enabled] }
  );
}

/**
 * Smoothly interpolates displayed numeric telemetry text toward `targetValue`
 * using a GSAP proxy tween, or updates synchronously when reduced motion is active.
 */
export function useAnimatedNumber(
  elRef: RefObject<Element | null>,
  targetValue: number,
  decimals = 2
): void {
  const safeInitial = Number.isFinite(targetValue) ? targetValue : 0;
  const proxyRef = useRef<{ val: number }>({ val: safeInitial });
  const initializedRef = useRef(false);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      const el = elRef.current;
      if (!el) {
        return;
      }

      const safeTarget = Number.isFinite(targetValue) ? targetValue : 0;

      if (!initializedRef.current || reducedMotionRef.current) {
        initializedRef.current = true;
        gsap.killTweensOf(proxyRef.current);
        proxyRef.current.val = safeTarget;
        el.textContent = safeTarget.toFixed(decimals);
        return;
      }

      gsap.to(proxyRef.current, {
        val: safeTarget,
        duration: MOTION_DURATIONS.numberTween,
        ease: MOTION_EASES.settle,
        overwrite: 'auto',
        onUpdate: () => {
          if (elRef.current) {
            elRef.current.textContent = proxyRef.current.val.toFixed(decimals);
          }
        },
        onComplete: () => {
          if (elRef.current) {
            elRef.current.textContent = safeTarget.toFixed(decimals);
          }
        },
      });
    },
    { scope: elRef, dependencies: [targetValue, decimals] }
  );
}

/**
 * Animates the linear bar fill (`scaleX`), gauge needle (`rotation`),
 * and optional threshold marker (`rotation`) using GPU-composited transforms.
 */
export function useGaugeMotion(
  barRef: RefObject<Element | null>,
  needleRef: RefObject<Element | null>,
  fillRatio: number,
  markerRatio: number,
  markerRef?: RefObject<Element | null>
): void {
  const clampedFill = clamp01(fillRatio);
  const clampedMarker = clamp01(markerRatio);
  const isInitialRef = useRef(true);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      const needleRotation =
        GAUGE_ANGLE.minDeg + clampedFill * GAUGE_ANGLE.sweepDeg;
      const markerRotation =
        GAUGE_ANGLE.minDeg + clampedMarker * GAUGE_ANGLE.sweepDeg;
      const duration =
        isInitialRef.current || reducedMotionRef.current
          ? MOTION_DURATIONS.instant
          : MOTION_DURATIONS.gauge;

      isInitialRef.current = false;

      if (barRef.current) {
        gsap.to(barRef.current, {
          scaleX: clampedFill,
          transformOrigin: 'left center',
          duration,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
        });
      }

      if (needleRef.current) {
        gsap.to(needleRef.current, {
          rotation: needleRotation,
          transformOrigin: 'center center',
          duration,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
        });
      }

      if (markerRef?.current) {
        gsap.to(markerRef.current, {
          rotation: markerRotation,
          transformOrigin: 'center center',
          duration,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
        });
      }
    },
    { scope: needleRef, dependencies: [clampedFill, clampedMarker] }
  );
}

/**
 * Applies a subtle badge settle on every `SystemState` change and a single
 * restrained attention pulse on `panelRef` when entering fault states.
 */
export function useStateTransitionMotion(
  badgeRef: RefObject<Element | null>,
  panelRef: RefObject<Element | null>,
  state: SystemState
): void {
  const prevStateRef = useRef<SystemState>(state);

  useGSAP(
    () => {
      if (prevStateRef.current === state) {
        return;
      }

      prevStateRef.current = state;

      runWithReducedMotion((reduceMotion) => {
        if (reduceMotion) {
          if (badgeRef.current) {
            gsap.set(badgeRef.current, {
              scale: 1,
              opacity: 1,
              clearProps: 'transform',
            });
          }
          if (panelRef.current) {
            gsap.set(panelRef.current, {
              scale: 1,
              clearProps: 'transform',
            });
          }
          return;
        }

        if (badgeRef.current) {
          gsap.fromTo(
            badgeRef.current,
            { scale: 0.96, opacity: 0.85 },
            {
              scale: 1,
              opacity: 1,
              duration: MOTION_DURATIONS.stateSettle,
              ease: MOTION_EASES.settle,
              overwrite: 'auto',
              clearProps: 'transform',
            }
          );
        }

        if (
          panelRef.current &&
          (state === 'OVERLOAD' || state === 'SHORT_CIRCUIT')
        ) {
          const tl = gsap.timeline({
            defaults: { ease: MOTION_EASES.settle },
          });

          tl.to(panelRef.current, {
            scale: 1.008,
            duration: MOTION_DURATIONS.attentionPulse * 0.45,
            overwrite: 'auto',
          }).to(panelRef.current, {
            scale: 1,
            duration: MOTION_DURATIONS.attentionPulse * 0.55,
            clearProps: 'transform',
          });
        }
      }, panelRef);
    },
    { scope: panelRef, dependencies: [state] }
  );
}

/**
 * Rotates the electromechanical relay armature between closed (`0°`) and tripped (`-32°`).
 */
export function useRelayMotion(
  armatureRef: RefObject<Element | null>,
  relayState: RelayState
): void {
  const isInitialRef = useRef(true);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      const armature = armatureRef.current;
      if (!armature) {
        return;
      }

      const targetRotation =
        relayState === 'CONNECTED'
          ? RELAY_ANGLE.connectedDeg
          : RELAY_ANGLE.disconnectedDeg;

      if (isInitialRef.current || reducedMotionRef.current) {
        isInitialRef.current = false;
        gsap.set(armature, {
          rotation: targetRotation,
          transformOrigin: 'left center',
        });
        return;
      }

      gsap.to(armature, {
        rotation: targetRotation,
        transformOrigin: 'left center',
        duration: MOTION_DURATIONS.relay,
        ease: MOTION_EASES.crisp,
        overwrite: 'auto',
      });
    },
    { scope: armatureRef, dependencies: [relayState] }
  );
}

/**
 * Coordinates status LED settle on state transitions and a restrained acoustic ring
 * pulse while `buzzerState === 'ACTIVE'`, pausing and resetting when `'INACTIVE'`.
 */
export function useAlertMotion(
  ledRef: RefObject<Element | null>,
  buzzerRingRef: RefObject<Element | null>,
  ledState: LedState,
  buzzerState: BuzzerState
): void {
  const prevLedStateRef = useRef<LedState>(ledState);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (prevLedStateRef.current === ledState) {
        return;
      }

      prevLedStateRef.current = ledState;
      const ledEl = ledRef.current;
      if (!ledEl) {
        return;
      }

      if (reducedMotionRef.current) {
        gsap.set(ledEl, { scale: 1, clearProps: 'transform' });
        return;
      }

      gsap.fromTo(
        ledEl,
        { scale: 0.9 },
        {
          scale: 1,
          duration: MOTION_DURATIONS.ledSettle,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
          clearProps: 'transform',
        }
      );
    },
    { scope: ledRef, dependencies: [ledState] }
  );

  useGSAP(
    () => {
      const ringEl = buzzerRingRef.current;
      if (!ringEl) {
        return;
      }

      runWithReducedMotion((reduceMotion) => {
        if (buzzerState !== 'ACTIVE') {
          gsap.set(ringEl, { scale: 1, autoAlpha: 0 });
          return;
        }

        if (reduceMotion) {
          gsap.set(ringEl, { scale: 1, autoAlpha: 0.55 });
          return;
        }

        gsap.fromTo(
          ringEl,
          { scale: 0.85, autoAlpha: 0.65 },
          {
            scale: 1.45,
            autoAlpha: 0,
            duration: MOTION_DURATIONS.buzzerRing,
            ease: MOTION_EASES.settle,
            repeat: -1,
            overwrite: 'auto',
          }
        );
      }, buzzerRingRef);
    },
    {
      scope: buzzerRingRef,
      dependencies: [buzzerState],
      revertOnUpdate: true,
    }
  );
}

/**
 * Slides newly appended `[data-log-item="latest"]` entries into the event feed.
 */
export function useLogEntryMotion(
  listRef: RefObject<Element | null>,
  latestEventId: string | null | undefined
): void {
  const prevEventIdRef = useRef<string | null | undefined>(latestEventId);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      if (!latestEventId || prevEventIdRef.current === latestEventId) {
        return;
      }

      prevEventIdRef.current = latestEventId;
      const listEl = listRef.current;
      if (!listEl) {
        return;
      }

      const latestItem = listEl.querySelector<Element>(
        '[data-log-item="latest"]'
      );
      if (!latestItem) {
        return;
      }

      if (reducedMotionRef.current) {
        gsap.set(latestItem, { opacity: 1, y: 0, clearProps: 'transform' });
        return;
      }

      gsap.fromTo(
        latestItem,
        { opacity: 0, y: -8 },
        {
          opacity: 1,
          y: 0,
          duration: MOTION_DURATIONS.logEntry,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
          clearProps: 'transform',
        }
      );
    },
    { scope: listRef, dependencies: [latestEventId] }
  );
}

/**
 * Animates the presentation intro overlay visibility cleanly using `autoAlpha` and scale.
 */
export function useOverlayMotion(
  overlayRef: RefObject<Element | null>,
  isOpen: boolean
): void {
  const isInitialRef = useRef(true);
  const reducedMotionRef = usePrefersReducedMotion();

  useGSAP(
    () => {
      const overlayEl = overlayRef.current;
      if (!overlayEl) {
        return;
      }

      const isInitial = isInitialRef.current;
      isInitialRef.current = false;

      const reduceMotion = reducedMotionRef.current;

      if (!isOpen) {
        if (isInitial || reduceMotion) {
          gsap.set(overlayEl, { autoAlpha: 0, scale: 0.98 });
          return;
        }

        gsap.to(overlayEl, {
          autoAlpha: 0,
          scale: 0.98,
          duration: MOTION_DURATIONS.overlayOut,
          ease: MOTION_EASES.settle,
          overwrite: 'auto',
        });
        return;
      }

      if (reduceMotion) {
        gsap.set(overlayEl, {
          autoAlpha: 1,
          scale: 1,
          clearProps: 'transform',
        });
        return;
      }

      gsap.fromTo(
        overlayEl,
        { autoAlpha: 0, scale: 0.98 },
        {
          autoAlpha: 1,
          scale: 1,
          duration: MOTION_DURATIONS.overlayIn,
          ease: MOTION_EASES.crisp,
          overwrite: 'auto',
          clearProps: 'transform',
        }
      );
    },
    { scope: overlayRef, dependencies: [isOpen] }
  );
}
