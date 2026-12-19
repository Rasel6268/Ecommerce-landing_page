import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import { CDN_IMAGES } from '../data/products';

export function ThermalComparison() {
  const [splitPct, setSplitPct] = useState<number>(50);
  const [splitAnimate, setSplitAnimate] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const compWrapRef = useRef<HTMLDivElement | null>(null);
  const isDraggingRef = useRef<boolean>(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.anyMotion, () => {
        gsap.from('.thermal-reveal', {
          y: 28,
          opacity: 0,
          duration: 0.7,
          stagger: 0.1,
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

  const updateSplit = (pct: number, animate: boolean) => {
    const clamped = Math.max(0, Math.min(100, pct));
    setSplitAnimate(animate);
    setSplitPct(clamped);
  };

  const handleCompPointerDown = (e: {
    currentTarget: HTMLDivElement;
    pointerId: number;
    clientX: number;
  }) => {
    isDraggingRef.current = true;
    e.currentTarget.setPointerCapture(e.pointerId);
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerMove = (e: {
    currentTarget: HTMLDivElement;
    clientX: number;
  }) => {
    if (!isDraggingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
  };

  const handleCompPointerUp = () => {
    isDraggingRef.current = false;
  };

  return (
    <section id="thermal" ref={sectionRef} className="thermal-section">
      <div className="container thermal-grid">
        <div
          className="comparison-wrap thermal-reveal"
          ref={compWrapRef}
          id="comparison-wrap"
          onPointerDown={handleCompPointerDown}
          onPointerMove={handleCompPointerMove}
          onPointerUp={handleCompPointerUp}
          onPointerCancel={handleCompPointerUp}
        >
          <div className="comparison-layer comparison-hot">
            <img
              src={CDN_IMAGES.thermalHot}
              alt="Material Flask in warm alpine sunrise light"
              className="comparison-img"
              loading="lazy"
            />
          </div>

          <div
            className="comparison-layer comparison-cold"
            id="comparison-cold"
            style={{
              clipPath: `inset(0 ${100 - splitPct}% 0 0)`,
              transition: splitAnimate
                ? 'clip-path 380ms var(--ease-out)'
                : 'none',
            }}
          >
            <img
              src={CDN_IMAGES.thermalCold}
              alt="Material Flask dry on frost-covered alpine ledge in sub-zero air"
              className="comparison-img"
              loading="lazy"
            />
          </div>

          <div
            className={`comparison-handle${
              splitPct <= 2 || splitPct >= 98 ? ' is-edge' : ''
            }`}
            id="comparison-handle"
            role="slider"
            tabIndex={0}
            aria-label="Compare cold and hot insulation"
            aria-valuemin={0}
            aria-valuemax={100}
            aria-valuenow={Math.round(splitPct)}
            style={{
              left: `clamp(22px, ${splitPct}%, calc(100% - 22px))`,
              transition: splitAnimate
                ? 'left 380ms var(--ease-out)'
                : 'none',
            }}
            onKeyDown={(e) => {
              if (e.key === 'ArrowLeft') updateSplit(splitPct - 8, true);
              if (e.key === 'ArrowRight') updateSplit(splitPct + 8, true);
            }}
          >
            <div className="handle-line" />
            <div className="handle-knob">
              <svg
                width="19"
                height="19"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <polyline
                  points="176 144 208 176 176 208"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="48"
                  y1="176"
                  x2="208"
                  y2="176"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <polyline
                  points="80 112 48 80 80 48"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <line
                  x1="208"
                  y1="80"
                  x2="48"
                  y2="80"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
              </svg>
            </div>
          </div>
        </div>

        <div className="thermal-copy thermal-reveal">
          <h2 className="section-title">Icy cold or piping hot.</h2>
          <p className="section-sub">
            Thick double-wall steel keeps water icy for 24 hours and morning
            coffee steaming for 12, while the outside stays completely dry.
          </p>

          <div
            className="segmented-control"
            role="tablist"
            aria-label="Thermal performance"
          >
            <button
              type="button"
              role="tab"
              className={`seg-btn${splitPct >= 98 ? ' is-active' : ''}`}
              aria-selected={splitPct >= 98}
              onClick={() => updateSplit(100, true)}
            >
              24h Cold
            </button>
            <button
              type="button"
              role="tab"
              className={`seg-btn${splitPct <= 2 ? ' is-active' : ''}`}
              aria-selected={splitPct <= 2}
              onClick={() => updateSplit(0, true)}
            >
              12h Hot
            </button>
          </div>

          <div className="thermal-metrics">
            <div className="metric-item">
              <span className="metric-value">4°C</span>
              <span className="metric-label">Cold retention</span>
            </div>
            <div className="metric-item">
              <span className="metric-value">85°C</span>
              <span className="metric-label">Heat retention</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
