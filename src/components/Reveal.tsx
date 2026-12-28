import { useRef, type ReactNode } from 'react';
import { EASE, gsap, MOTION_OK, ScrollTrigger, useGSAP } from '../lib/motion';

/** Fades a block in the first time 15% of it is on screen. Content stays visible until then. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION_OK, () => {
      // The tween can start during setup or much later, so it is tracked and reverted by hand.
      let tween: gsap.core.Tween | undefined;
      ScrollTrigger.create({
        trigger: ref.current,
        start: '15% bottom',
        once: true,
        onEnter: () => {
          tween = gsap.from(ref.current, { opacity: 0, y: 40, scale: 0.96, duration: 0.65, delay: delay / 1000, ease: EASE, clearProps: 'opacity,transform' });
        },
      });
      return () => { tween?.kill(); };
    });
  }, { scope: ref });
  return <div ref={ref} className={className}>{children}</div>;
}
