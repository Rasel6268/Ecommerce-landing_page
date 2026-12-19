import { useEffect, useRef } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import { CDN_IMAGES } from '../data/products';
import { initSpecsCanvas } from '../webgl/specsCanvas';

export function EditorialBento() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const bentoGridRef = useRef<HTMLDivElement | null>(null);
  const specsCanvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const cleanupSpecsGl = initSpecsCanvas(specsCanvasRef.current);

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.anyMotion, () => {
        if (!bentoGridRef.current) return;
        gsap.from('.reveal-tile', {
          y: 28,
          scale: 0.96,
          opacity: 0,
          duration: 0.65,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: bentoGridRef.current,
            start: 'top 82%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => {
      cleanupSpecsGl();
      ctx.revert();
    };
  }, []);

  return (
    <section id="craft" ref={sectionRef} className="bento-section">
      <div className="container">
        <div className="section-header-stack">
          <span className="section-eyebrow">Craftsmanship</span>
          <h2 className="section-title">Engineered to endure.</h2>
        </div>

        <div className="bento-grid" ref={bentoGridRef}>
          <article className="bento-tile bento-tall reveal-tile">
            <img
              src={CDN_IMAGES.bentoLid}
              alt="Close-up of threaded black chug cap and brushed steel neck"
              className="bento-img"
              loading="lazy"
            />
            <div className="bento-footer">
              <h3 className="bento-title">Leakproof Chug Lid</h3>
              <p className="bento-sub">
                Dual-threaded seal with integrated carry loop
              </p>
            </div>
          </article>

          <article className="bento-tile bento-top reveal-tile">
            <img
              src={CDN_IMAGES.bentoSunny}
              alt="Matte olive-sage green powder coat resting on sunlit trail timber"
              className="bento-img"
              loading="lazy"
            />
            <div className="bento-footer">
              <h3 className="bento-title">Powder Coat</h3>
              <p className="bento-sub">
                Tactile matte grip that never slips wet
              </p>
            </div>
          </article>

          <article className="bento-tile bento-bottom reveal-tile">
            <canvas
              ref={specsCanvasRef}
              id="specs-gl-canvas"
              className="specs-canvas"
              aria-hidden="true"
            />
            <div className="bento-footer bento-footer-specs">
              <div>
                <h3 className="bento-title">950 ml</h3>
                <p className="bento-sub">520 g empty weight</p>
              </div>
              <span className="spec-badge">18/8 Steel</span>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
