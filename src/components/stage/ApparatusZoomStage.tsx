import { useRef, type ReactNode } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useGSAP } from '@gsap/react';
import { ensureGsapRegistered, REDUCED_MOTION_QUERY } from '../../animations/motionConfig';

ensureGsapRegistered();

export interface ApparatusZoomStageProps {
  children: ReactNode;
  id?: string;
}

/**
 * Pinned / Scroll-driven zoom stage inspired by Bonanza Studios.
 * As the user scrolls into the apparatus, the container smoothly expands
 * from an inset perspective card (scale ~0.9) to a full-width workstation (scale 1.0).
 */
export function ApparatusZoomStage({ children, id = 'apparatus-stage' }: ApparatusZoomStageProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      if (!containerRef.current || !stageRef.current) return;

      const prefersReduced = window.matchMedia(REDUCED_MOTION_QUERY).matches;
      if (prefersReduced) {
        gsap.set(stageRef.current, { scale: 1, opacity: 1 });
        return;
      }

      // Initial state
      gsap.set(stageRef.current, {
        scale: 0.92,
        opacity: 0.9,
        transformOrigin: 'top center',
        transformPerspective: 1200,
        rotateX: 2.5,
      });

      const st = ScrollTrigger.create({
        trigger: containerRef.current,
        start: 'top 85%',
        end: 'top 20%',
        scrub: 0.8,
        animation: gsap.to(stageRef.current, {
          scale: 1,
          opacity: 1,
          rotateX: 0,
          ease: 'power2.out',
        }),
      });

      return () => {
        st.kill();
      };
    },
    { scope: containerRef }
  );

  return (
    <div
      ref={containerRef}
      id={id}
      className="relative w-full py-8 sm:py-12"
    >
      <div
        ref={stageRef}
        className="w-full transition-shadow duration-500 will-change-transform"
      >
        {children}
      </div>
    </div>
  );
}
