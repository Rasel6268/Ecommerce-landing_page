import { useEffect, useRef } from 'react';
import { gsap, ScrollTrigger } from '../lib/gsap';

export function ScrollProgress() {
  const barRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const ctx = gsap.context(() => {
      gsap.set(bar, { scaleX: 0, transformOrigin: 'left center' });
      const setProgress = gsap.quickSetter(bar, 'scaleX');

      ScrollTrigger.create({
        start: 0,
        end: 'max',
        onUpdate: (self) => {
          setProgress(self.progress);
        },
      });
    }, barRef);

    return () => ctx.revert();
  }, []);

  return (
    <div className="scroll-progress-track" aria-hidden="true">
      <div ref={barRef} className="scroll-progress-bar" />
    </div>
  );
}
