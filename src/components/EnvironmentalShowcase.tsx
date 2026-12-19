import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import { SHOWCASE_STAGES } from '../data/products';

export function EnvironmentalShowcase() {
  const [activeStage, setActiveStage] = useState<number>(0);
  const [captionBlur, setCaptionBlur] = useState<boolean>(false);

  const showcaseRef = useRef<HTMLElement | null>(null);
  const frameRefs = useRef<(HTMLElement | null)[]>([]);
  const stageIdxRef = useRef<number>(0);
  const stageTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const section = showcaseRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: full cinematic pinned 4-angle wipe showcase
      mm.add(MOTION_QUERIES.desktopMotion, () => {
        const frames = frameRefs.current.filter(
          (el): el is HTMLElement => el !== null
        );
        if (frames.length !== SHOWCASE_STAGES.length) return;

        frames.forEach((frame, i) => {
          gsap.set(frame, {
            clipPath: i === 0 ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)',
          });
        });

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=260%',
            pin: true,
            scrub: 0.65,
            anticipatePin: 1,
            onUpdate: (self) => {
              const t = self.progress * 3.5;
              let nextIdx = 0;
              if (t >= 3.07) nextIdx = 3;
              else if (t >= 2.02) nextIdx = 2;
              else if (t >= 0.97) nextIdx = 1;

              if (nextIdx !== stageIdxRef.current) {
                stageIdxRef.current = nextIdx;
                setCaptionBlur(true);
                if (stageTimerRef.current !== null) {
                  window.clearTimeout(stageTimerRef.current);
                }
                stageTimerRef.current = window.setTimeout(() => {
                  stageTimerRef.current = null;
                  setActiveStage(nextIdx);
                  setCaptionBlur(false);
                }, 100);
              }
            },
          },
        });

        const wipeStarts = [0.25, 1.3, 2.35];
        frames.forEach((frame, i) => {
          if (i === 0) return;
          tl.fromTo(
            frame,
            { clipPath: 'inset(0 0 0 100%)' },
            { clipPath: 'inset(0 0 0 0%)', ease: 'none', duration: 0.8 },
            wipeStarts[i - 1]
          );
        });
        tl.set({}, {}, 3.5);
      });

      // Mobile (<768px) or reduced motion: non-pinned clean interactive stage switcher
      mm.add('(max-width: 767px), (prefers-reduced-motion: reduce)', () => {
        const frames = frameRefs.current.filter(
          (el): el is HTMLElement => el !== null
        );
        frames.forEach((frame, i) => {
          gsap.set(frame, {
            clipPath:
              i <= stageIdxRef.current
                ? 'inset(0 0 0 0%)'
                : 'inset(0 0 0 100%)',
          });
        });
      });
    }, showcaseRef);

    return () => {
      if (stageTimerRef.current !== null) {
        window.clearTimeout(stageTimerRef.current);
        stageTimerRef.current = null;
      }
      ctx.revert();
    };
  }, []);

  const selectStage = (idx: number) => {
    stageIdxRef.current = idx;
    setCaptionBlur(true);
    if (stageTimerRef.current !== null) {
      window.clearTimeout(stageTimerRef.current);
    }
    stageTimerRef.current = window.setTimeout(() => {
      stageTimerRef.current = null;
      setActiveStage(idx);
      setCaptionBlur(false);
    }, 110);

    frameRefs.current.forEach((frame, i) => {
      if (!frame) return;
      frame.style.clipPath =
        i <= idx ? 'inset(0 0 0 0%)' : 'inset(0 0 0 100%)';
    });
  };

  return (
    <section id="showcase" ref={showcaseRef} className="showcase-pin">
      <div className="showcase-viewport" id="showcase-viewport">
        <div className="showcase-frames" id="showcase-frames">
          {SHOWCASE_STAGES.map((stage, i) => (
            <figure
              key={stage.src}
              ref={(el) => {
                frameRefs.current[i] = el;
              }}
              className={`showcase-frame${i === 0 ? ' is-active' : ''}`}
              data-index={i}
            >
              <img
                src={stage.src}
                alt={stage.alt}
                className="showcase-img"
                loading={i === 0 ? 'eager' : 'lazy'}
              />
            </figure>
          ))}
        </div>

        <div className="showcase-hud">
          <div
            className={`showcase-caption${captionBlur ? ' is-blurring' : ''}`}
            id="showcase-caption"
          >
            <h2 className="caption-title" id="caption-title">
              {SHOWCASE_STAGES[activeStage].title}
            </h2>
            <p className="caption-sub" id="caption-sub">
              {SHOWCASE_STAGES[activeStage].sub}
            </p>
          </div>

          <div
            className="showcase-dots"
            role="tablist"
            aria-label="Showcase angles"
          >
            {SHOWCASE_STAGES.map((stage, i) => (
              <button
                key={stage.title}
                type="button"
                role="tab"
                aria-selected={activeStage === i}
                className={`stage-dot${activeStage === i ? ' is-active' : ''}`}
                aria-label={`Angle ${i + 1}: ${stage.title}`}
                onClick={() => selectStage(i)}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
