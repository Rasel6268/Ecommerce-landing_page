import { useEffect, useRef, type MouseEvent } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import { CDN_IMAGES, FINISH_META, type FinishId } from '../data/products';
import { initHeroCanvas } from '../webgl/heroCanvas';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { MagneticButton } from './MagneticButton';

interface HeroSectionProps {
  finish: FinishId;
  onSelectFinish: (finish: FinishId) => void;
}

const HEADLINE_LINES = [
  ['Built', 'for'],
  ['altitude.'],
];

export function HeroSection({ finish, onSelectFinish }: HeroSectionProps) {
  const { scrollTo } = useSmoothScroll();
  const sectionRef = useRef<HTMLElement | null>(null);
  const heroCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const heroStageRef = useRef<HTMLDivElement | null>(null);
  const tiltWrapRef = useRef<HTMLDivElement | null>(null);
  const shadowRef = useRef<HTMLDivElement | null>(null);
  const badgeTopRef = useRef<HTMLDivElement | null>(null);
  const badgeBottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const cleanupHeroGl = initHeroCanvas(heroCanvasRef.current);

    let targetRotX = 0;
    let targetRotY = 0;
    let targetShiftX = 0;
    let targetShiftY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let curShiftX = 0;
    let curShiftY = 0;
    let velX = 0;
    let velY = 0;
    let tiltTicker: (() => void) | null = null;

    const heroStage = heroStageRef.current;

    const onHeroMove = (e: PointerEvent) => {
      if (!heroStage) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 13;
      targetRotX = -ny * 9;
      targetShiftX = nx * 14;
      targetShiftY = ny * 10;
    };

    const onHeroLeave = () => {
      targetRotX = 0;
      targetRotY = 0;
      targetShiftX = 0;
      targetShiftY = 0;
    };

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();

      // Cinematic staggered entrance (respects reduced motion)
      mm.add(MOTION_QUERIES.anyMotion, () => {
        const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

        tl.from('.hero-eyebrow', {
          y: 16,
          opacity: 0,
          duration: 0.55,
        })
          .from(
            '.hero-word',
            {
              yPercent: 112,
              rotateZ: 1.5,
              opacity: 0,
              duration: 0.85,
              stagger: 0.085,
            },
            '-=0.35'
          )
          .from(
            '.hero-sub',
            {
              y: 22,
              opacity: 0,
              duration: 0.7,
              ease: 'power3.out',
            },
            '-=0.52'
          )
          .from(
            '.hero-actions > *',
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
              stagger: 0.08,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            },
            '-=0.45'
          )
          .from(
            '.flask-tilt-wrap',
            {
              y: 44,
              scale: 0.92,
              opacity: 0,
              duration: 0.95,
              ease: 'power3.out',
              clearProps: 'opacity',
            },
            0.15
          )
          .from(
            '.hero-float-chip',
            {
              y: 18,
              scale: 0.94,
              opacity: 0,
              duration: 0.65,
              stagger: 0.1,
              ease: 'power3.out',
            },
            '-=0.55'
          )
          .from(
            '.hero-swatches',
            {
              y: 18,
              opacity: 0,
              duration: 0.6,
              ease: 'power3.out',
            },
            '-=0.5'
          );
      });

      // Multi-layer mouse-parallax depth on desktop pointer devices
      mm.add(MOTION_QUERIES.desktopMotion, () => {
        if (!heroStage || !tiltWrapRef.current) return;
        const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
        if (!canHover) return;

        heroStage.addEventListener('pointermove', onHeroMove);
        heroStage.addEventListener('pointerleave', onHeroLeave);

        tiltTicker = () => {
          const ax = (targetRotX - curRotX) * 0.08;
          const ay = (targetRotY - curRotY) * 0.08;
          velX = (velX + ax) * 0.82;
          velY = (velY + ay) * 0.82;
          curRotX += velX;
          curRotY += velY;
          curShiftX += (targetShiftX - curShiftX) * 0.09;
          curShiftY += (targetShiftY - curShiftY) * 0.09;

          if (tiltWrapRef.current) {
            tiltWrapRef.current.style.transform = `translate3d(${curShiftX.toFixed(
              1
            )}px, ${curShiftY.toFixed(1)}px, 0) rotateX(${curRotX.toFixed(
              2
            )}deg) rotateY(${curRotY.toFixed(2)}deg)`;
          }
          if (shadowRef.current) {
            shadowRef.current.style.transform = `translate3d(${(
              -curShiftX * 0.9 -
              curRotY * 0.8
            ).toFixed(1)}px, 0, 0) scale(${(
              1 -
              Math.abs(curRotX) * 0.01
            ).toFixed(3)})`;
          }
          if (badgeTopRef.current) {
            badgeTopRef.current.style.transform = `translate3d(${(
              curShiftX * 1.45
            ).toFixed(1)}px, ${(curShiftY * 1.35).toFixed(1)}px, 0)`;
          }
          if (badgeBottomRef.current) {
            badgeBottomRef.current.style.transform = `translate3d(${(
              -curShiftX * 1.1
            ).toFixed(1)}px, ${(curShiftY * 0.9).toFixed(1)}px, 0)`;
          }
        };
        gsap.ticker.add(tiltTicker);

        return () => {
          if (tiltTicker) {
            gsap.ticker.remove(tiltTicker);
            tiltTicker = null;
          }
          heroStage.removeEventListener('pointermove', onHeroMove);
          heroStage.removeEventListener('pointerleave', onHeroLeave);
        };
      });
    }, sectionRef);

    return () => {
      cleanupHeroGl();
      ctx.revert();
    };
  }, []);

  const handleNavClick = (
    e: MouseEvent<HTMLAnchorElement>,
    selector: string
  ) => {
    e.preventDefault();
    scrollTo(selector, -64);
  };

  return (
    <section id="hero" ref={sectionRef} className="hero">
      <canvas
        ref={heroCanvasRef}
        id="hero-gl-canvas"
        className="hero-canvas"
        aria-hidden="true"
      />

      <div className="container hero-grid">
        <div className="hero-copy">
          <div className="hero-eyebrow">
            <span className="eyebrow-dot" aria-hidden="true" />
            <span>Series 02 · Alpine Insulated Hydration</span>
          </div>

          <h1 className="hero-title" aria-label="Built for altitude.">
            {HEADLINE_LINES.map((line, lineIdx) => (
              <span key={lineIdx} className="hero-line">
                {line.map((word) => (
                  <span key={word} className="hero-word-mask">
                    <span className="hero-word">{word}</span>
                  </span>
                ))}
              </span>
            ))}
          </h1>

          <p className="hero-sub">
            A sturdy stainless steel bottle made for long trail days and
            everyday commutes, keeping drinks cold or steaming without ever
            sweating in your bag.
          </p>

          <div className="hero-actions">
            <MagneticButton
              as="a"
              href="#collection"
              className="btn btn-primary"
              onClick={(e) => handleNavClick(e, '#collection')}
            >
              Shop Flask
            </MagneticButton>
            <a
              href="#engineering"
              className="btn btn-ghost"
              onClick={(e) => handleNavClick(e, '#engineering')}
            >
              Explore
              <svg
                width="17"
                height="17"
                viewBox="0 0 256 256"
                fill="none"
                aria-hidden="true"
              >
                <line
                  x1="64"
                  y1="64"
                  x2="192"
                  y2="192"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                />
                <polyline
                  points="88 192 192 192 192 88"
                  stroke="currentColor"
                  strokeWidth="20"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>
        </div>

        <div className="hero-stage" ref={heroStageRef} id="hero-stage">
          <div
            ref={badgeTopRef}
            className="hero-float-chip hero-float-top glass-pill"
            aria-hidden="true"
          >
            <span className="chip-mono">24h Cold</span>
            <span className="chip-sep">·</span>
            <span className="chip-mono">12h Hot</span>
          </div>

          <div
            className="flask-tilt-wrap"
            ref={tiltWrapRef}
            id="flask-tilt-wrap"
          >
            <img
              src={CDN_IMAGES.cutout}
              alt={`Material Flask 950 ml in ${FINISH_META[finish].name} powder coat with black chug lid`}
              className="flask-hero-img"
              id="hero-flask-img"
              data-finish={finish}
              width={519}
              height={940}
            />
          </div>

          <div
            ref={badgeBottomRef}
            className="hero-float-chip hero-float-bottom glass-pill"
            aria-hidden="true"
          >
            <span className="chip-mono">18/8 Steel</span>
            <span className="chip-sep">·</span>
            <span className="chip-mono">520 g</span>
          </div>

          <div className="flask-shadow" ref={shadowRef} aria-hidden="true" />

          <div
            className="hero-swatches"
            role="radiogroup"
            aria-label="Select flask finish"
          >
            {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
              const meta = FINISH_META[key];
              const isActive = finish === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="radio"
                  className={`swatch-btn${isActive ? ' is-active' : ''}`}
                  data-finish={key}
                  aria-checked={isActive}
                  aria-label={`${meta.name} finish`}
                  onClick={() => onSelectFinish(key)}
                >
                  <span
                    className="swatch-dot"
                    style={{ background: meta.dot }}
                  />
                  <span className="swatch-label">{meta.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
