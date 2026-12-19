import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import {
  ANATOMY_HOTSPOTS,
  CDN_IMAGES,
  FINISH_META,
  type FinishId,
} from '../data/products';

interface ProductAnatomyProps {
  finish: FinishId;
  onSelectFinish: (finish: FinishId) => void;
}

export function ProductAnatomy({
  finish,
  onSelectFinish,
}: ProductAnatomyProps) {
  const [activeId, setActiveId] = useState<string>(ANATOMY_HOTSPOTS[3].id);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.anyMotion, () => {
        gsap.from('.anatomy-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const activeSpot =
    ANATOMY_HOTSPOTS.find((spot) => spot.id === activeId) ?? ANATOMY_HOTSPOTS[0];

  return (
    <section
      id="anatomy"
      ref={sectionRef}
      className="anatomy-section"
      aria-label="Interactive Material Flask anatomy"
    >
      <div className="container">
        <div className="anatomy-header anatomy-reveal">
          <div>
            <span className="section-eyebrow">Interactive Anatomy</span>
            <h2 className="section-title">Inspect every millimeter.</h2>
            <p className="section-sub">
              Hover or select any pulsing engineering node to explore how
              Material Flask balances rugged trail utility with zero-sweat
              thermal precision.
            </p>
          </div>

          <div
            className="anatomy-finish-pills"
            role="radiogroup"
            aria-label="Preview anatomy finish"
          >
            {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
              const meta = FINISH_META[key];
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  aria-checked={finish === key}
                  className={`pill-option anatomy-fin-btn${
                    finish === key ? ' is-active' : ''
                  }`}
                  onClick={() => onSelectFinish(key)}
                >
                  <span className="dot" style={{ background: meta.dot }} />
                  {meta.shortName}
                </button>
              );
            })}
          </div>
        </div>

        <div className="anatomy-grid">
          {/* Interactive Visual Stage with Pulsing Hotspots */}
          <div className="anatomy-stage anatomy-reveal">
            <div className="anatomy-grid-lines" aria-hidden="true" />
            <div className="anatomy-flask-frame">
              <img
                src={CDN_IMAGES.orderCutout}
                alt={`Material Flask technical anatomy in ${FINISH_META[finish].name}`}
                className="anatomy-flask-img"
                data-finish={finish}
              />

              {ANATOMY_HOTSPOTS.map((spot, idx) => {
                const isActive = activeId === spot.id;
                return (
                  <div
                    key={spot.id}
                    className={`hotspot-anchor${isActive ? ' is-active' : ''}`}
                    style={{ left: `${spot.xPct}%`, top: `${spot.yPct}%` }}
                  >
                    <button
                      type="button"
                      className="hotspot-dot"
                      aria-expanded={isActive}
                      aria-label={`Inspect ${spot.label}`}
                      onMouseEnter={() => setActiveId(spot.id)}
                      onFocus={() => setActiveId(spot.id)}
                      onClick={() => setActiveId(spot.id)}
                    >
                      <span className="hotspot-pulse" aria-hidden="true" />
                      <span className="hotspot-core">{idx + 1}</span>
                    </button>

                    <div
                      className={`hotspot-tooltip hotspot-tooltip-${spot.align} glass-pill`}
                      role="region"
                      aria-label={spot.label}
                    >
                      <span className="tooltip-spec">{spot.spec}</span>
                      <strong className="tooltip-title">{spot.label}</strong>
                      <p className="tooltip-desc">{spot.description}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Synchronized Feature Inspector & Mobile Readout */}
          <div className="anatomy-sidebar anatomy-reveal">
            <div className="anatomy-active-card glass-pill">
              <span className="tooltip-spec">{activeSpot.spec}</span>
              <h3 className="anatomy-active-title">{activeSpot.label}</h3>
              <p className="anatomy-active-desc">{activeSpot.description}</p>
            </div>

            <div className="anatomy-list" role="tablist" aria-label="Flask anatomy nodes">
              {ANATOMY_HOTSPOTS.map((spot, idx) => {
                const isActive = activeId === spot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`anatomy-list-item${isActive ? ' is-active' : ''}`}
                    onMouseEnter={() => setActiveId(spot.id)}
                    onClick={() => setActiveId(spot.id)}
                  >
                    <span className="anatomy-item-num">0{idx + 1}</span>
                    <span className="anatomy-item-text">
                      <span className="anatomy-item-title">{spot.label}</span>
                      <span className="anatomy-item-spec">{spot.spec}</span>
                    </span>
                    <span className="anatomy-item-arrow" aria-hidden="true">
                      →
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
