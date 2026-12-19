import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion, ScrollTrigger } from '../lib/gsap';
import {
  CDN_IMAGES,
  FINISH_META,
  SIZE_OPTIONS,
  type FinishId,
  type SizeOption,
} from '../data/products';
import { useCart } from '../context/CartContext';
import { MagneticButton } from './MagneticButton';

interface StickyBuyBarProps {
  finish: FinishId;
  size: SizeOption['size'];
  price: number;
  onSelectFinish: (finish: FinishId) => void;
  onSelectSize: (size: SizeOption['size'], price: number) => void;
  suppressed: boolean;
}

export function StickyBuyBar({
  finish,
  size,
  price,
  onSelectFinish,
  onSelectSize,
  suppressed,
}: StickyBuyBarProps) {
  const { addItem } = useCart();
  const [pastHero, setPastHero] = useState<boolean>(false);
  const [inOrderSection, setInOrderSection] = useState<boolean>(false);
  const [addedFlash, setAddedFlash] = useState<boolean>(false);
  const barRef = useRef<HTMLDivElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const bar = barRef.current;
    const ctx = gsap.context(() => {
      if (bar) {
        gsap.set(bar, { yPercent: 120, opacity: 0, pointerEvents: 'none' });
      }
      const heroEl = document.getElementById('hero');
      const orderEl = document.getElementById('order');

      if (heroEl) {
        ScrollTrigger.create({
          trigger: heroEl,
          start: 'bottom 78%',
          onEnter: () => setPastHero(true),
          onLeaveBack: () => setPastHero(false),
        });
      }

      if (orderEl) {
        ScrollTrigger.create({
          trigger: orderEl,
          start: 'top 85%',
          end: 'bottom top',
          onEnter: () => setInOrderSection(true),
          onLeave: () => setInOrderSection(false),
          onEnterBack: () => setInOrderSection(true),
          onLeaveBack: () => setInOrderSection(false),
        });
      }
    });

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      ctx.revert();
    };
  }, []);

  const visible = pastHero && !inOrderSection && !suppressed;

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    const reduced = prefersReducedMotion();
    if (visible) {
      gsap.to(bar, {
        yPercent: 0,
        opacity: 1,
        pointerEvents: 'auto',
        duration: reduced ? 0.01 : 0.42,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    } else {
      gsap.to(bar, {
        yPercent: 120,
        opacity: 0,
        pointerEvents: 'none',
        duration: reduced ? 0.01 : 0.28,
        ease: 'power2.in',
        overwrite: 'auto',
      });
    }

    return () => {
      gsap.killTweensOf(bar);
    };
  }, [visible]);

  const handleAction = (openDrawerAfter: boolean) => {
    addItem(
      {
        productId: 'material-flask-950',
        name: 'Material Flask',
        image: CDN_IMAGES.orderCutout,
        isCutout: true,
        finish,
        size,
        price,
      },
      { openDrawer: openDrawerAfter }
    );
    setAddedFlash(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => setAddedFlash(false), 1200);
  };

  return (
    <div
      ref={barRef}
      className="sticky-buy-bar"
      role="region"
      aria-label="Quick purchase bar"
      aria-hidden={!visible}
    >
      <div className="sticky-bar-inner glass-pill">
        <div className="sticky-product">
          <div className="sticky-thumb-wrap">
            <img
              src={CDN_IMAGES.cutout}
              alt={`Material Flask ${FINISH_META[finish].name}`}
              className="sticky-thumb"
              data-finish={finish}
            />
          </div>
          <div className="sticky-copy">
            <div className="sticky-title">Material Flask</div>
            <div className="sticky-meta">
              {FINISH_META[finish].name} · {size}
            </div>
          </div>
        </div>

        <div className="sticky-selectors">
          <div className="sticky-swatches" role="radiogroup" aria-label="Quick finish selector">
            {(Object.keys(FINISH_META) as FinishId[]).map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={finish === key}
                aria-label={FINISH_META[key].name}
                className={`mini-swatch${finish === key ? ' is-active' : ''}`}
                onClick={() => onSelectFinish(key)}
              >
                <span style={{ background: FINISH_META[key].dot }} />
              </button>
            ))}
          </div>

          <div className="sticky-sizes" role="radiogroup" aria-label="Quick capacity selector">
            {SIZE_OPTIONS.map((opt) => (
              <button
                key={opt.size}
                type="button"
                role="radio"
                aria-checked={size === opt.size}
                className={`sticky-size-btn${size === opt.size ? ' is-active' : ''}`}
                onClick={() => onSelectSize(opt.size, opt.price)}
              >
                {opt.size}
              </button>
            ))}
          </div>
        </div>

        <div className="sticky-actions">
          <span className="sticky-price">${price}</span>
          <button
            type="button"
            className={`btn btn-ghost btn-sm sticky-add-btn${addedFlash ? ' is-added' : ''}`}
            onClick={() => handleAction(false)}
          >
            {addedFlash ? '✓ Added' : 'Add to Cart'}
          </button>
          <MagneticButton
            className="btn btn-primary btn-sm"
            onClick={() => handleAction(true)}
          >
            Buy Now
          </MagneticButton>
        </div>
      </div>
    </div>
  );
}
