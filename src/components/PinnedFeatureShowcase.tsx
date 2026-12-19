import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import {
  CDN_IMAGES,
  FINISH_META,
  STORY_CHAPTERS,
  type FinishId,
} from '../data/products';

interface PinnedFeatureShowcaseProps {
  finish: FinishId;
}

export function PinnedFeatureShowcase({ finish }: PinnedFeatureShowcaseProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const flaskRef = useRef<HTMLDivElement | null>(null);
  const haloRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);
  const chapterRefs = useRef<(HTMLElement | null)[]>([]);
  const chapterIdxRef = useRef<number>(0);
  const [activeChapter, setActiveChapter] = useState<number>(0);

  useEffect(() => {
    const section = sectionRef.current;
    const stage = stageRef.current;
    const flask = flaskRef.current;
    const halo = haloRef.current;
    if (!section || !stage || !flask) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Desktop: full pinned centerpiece with scrubbed scale/rotation & sequential benefits
      mm.add(MOTION_QUERIES.desktopMotion, () => {
        const cards = chapterRefs.current.filter(
          (el): el is HTMLElement => el !== null
        );
        if (cards.length !== STORY_CHAPTERS.length) return;

        // Initial positions: Chapter 0 visible, others ready below
        cards.forEach((card, i) => {
          gsap.set(card, {
            opacity: i === 0 ? 1 : 0,
            y: i === 0 ? 0 : 48,
            scale: i === 0 ? 1 : 0.94,
          });
        });
        gsap.set(flask, { scale: 0.94, rotation: -6, y: 12 });
        if (progressBarRef.current) {
          gsap.set(progressBarRef.current, {
            scaleX: 0.25,
            transformOrigin: 'left center',
          });
        }

        const tl = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top top',
            end: '+=300%',
            pin: true,
            scrub: 0.7,
            anticipatePin: 1,
            onUpdate: (self) => {
              const idx = Math.min(
                STORY_CHAPTERS.length - 1,
                Math.floor(self.progress * STORY_CHAPTERS.length)
              );
              if (idx !== chapterIdxRef.current) {
                chapterIdxRef.current = idx;
                setActiveChapter(idx);
              }
              if (progressBarRef.current) {
                gsap.set(progressBarRef.current, {
                  scaleX: Math.max(0.06, self.progress),
                });
              }
            },
          },
        });

        // Chapter 1 -> Chapter 2
        tl.to(
          flask,
          { scale: 1.07, rotation: 5, y: -8, duration: 1, ease: 'power1.inOut' },
          0.3
        )
          .to(
            halo,
            { rotation: 45, scale: 1.08, duration: 1, ease: 'none' },
            0.3
          )
          .to(cards[0], { opacity: 0, y: -42, scale: 0.95, duration: 0.45 }, 0.45)
          .to(cards[1], { opacity: 1, y: 0, scale: 1, duration: 0.55 }, 0.72)

          // Chapter 2 -> Chapter 3
          .to(
            flask,
            { scale: 0.98, rotation: -4.5, y: 4, duration: 1, ease: 'power1.inOut' },
            1.45
          )
          .to(
            halo,
            { rotation: 95, scale: 0.96, duration: 1, ease: 'none' },
            1.45
          )
          .to(cards[1], { opacity: 0, y: -42, scale: 0.95, duration: 0.45 }, 1.6)
          .to(cards[2], { opacity: 1, y: 0, scale: 1, duration: 0.55 }, 1.88)

          // Chapter 3 -> Chapter 4
          .to(
            flask,
            { scale: 1.1, rotation: 2.5, y: -10, duration: 1, ease: 'power1.inOut' },
            2.65
          )
          .to(
            halo,
            { rotation: 150, scale: 1.12, duration: 1, ease: 'none' },
            2.65
          )
          .to(cards[2], { opacity: 0, y: -42, scale: 0.95, duration: 0.45 }, 2.75)
          .to(cards[3], { opacity: 1, y: 0, scale: 1, duration: 0.55 }, 3.05)

          // Final settle hold
          .to(flask, { rotation: 0, scale: 1.04, duration: 0.45 }, 3.65);
      });

      // Mobile (<768px): Unpinned vertical storytelling with crisp staggered reveals
      mm.add(MOTION_QUERIES.mobileMotion, () => {
        gsap.from('.story-card', {
          y: 26,
          opacity: 0,
          duration: 0.6,
          stagger: 0.1,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 80%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="engineering"
      ref={sectionRef}
      className="story-pin-section"
      aria-label="Flagship engineering breakdown"
    >
      <div ref={stageRef} className="story-viewport">
        <div className="container story-container">
          <div className="story-top-bar">
            <div>
              <span className="section-eyebrow">Inside Material Flask</span>
              <h2 className="story-heading">Four layers of quiet resilience.</h2>
            </div>
            <div className="story-stepper" aria-hidden="true">
              <span className="story-step-counter">
                0{activeChapter + 1} / 0{STORY_CHAPTERS.length}
              </span>
              <div className="story-progress-track">
                <div ref={progressBarRef} className="story-progress-fill" />
              </div>
            </div>
          </div>

          <div className="story-arena">
            {/* Centered Flagship Product */}
            <div className="story-centerpiece">
              <div ref={haloRef} className="story-orbital-ring" aria-hidden="true">
                <span className="orbital-tick tick-n" />
                <span className="orbital-tick tick-e" />
                <span className="orbital-tick tick-s" />
                <span className="orbital-tick tick-w" />
              </div>
              <div ref={flaskRef} className="story-flask-wrap">
                <img
                  src={CDN_IMAGES.cutout}
                  alt={`Material Flask flagship cutaway in ${FINISH_META[finish].name}`}
                  className="story-flask-img"
                  data-finish={finish}
                />
              </div>
              <div className="story-flask-shadow" aria-hidden="true" />
            </div>

            {/* Sequential Benefit Cards */}
            <div className="story-cards-layer">
              {STORY_CHAPTERS.map((chapter, idx) => (
                <article
                  key={chapter.index}
                  ref={(el) => {
                    chapterRefs.current[idx] = el;
                  }}
                  className={`story-card story-card-${chapter.side}${
                    activeChapter === idx ? ' is-current' : ''
                  }`}
                >
                  <div className="story-card-head">
                    <span className="story-card-index">{chapter.index}</span>
                    <span className="story-card-eyebrow">{chapter.eyebrow}</span>
                  </div>
                  <h3 className="story-card-title">{chapter.title}</h3>
                  <p className="story-card-body">{chapter.body}</p>
                  <div className="story-card-metric">
                    <span className="story-metric-val">{chapter.metric}</span>
                    <span className="story-metric-lbl">{chapter.metricLabel}</span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
