import { useEffect, useRef, useState } from 'react';
import { gsap, MOTION_QUERIES } from '../lib/gsap';
import {
  CDN_IMAGES,
  FINISH_META,
  SIZE_OPTIONS,
  type FinishId,
  type SizeOption,
} from '../data/products';
import { useCart } from '../context/CartContext';
import { MagneticButton } from './MagneticButton';

interface OrderConfiguratorProps {
  finish: FinishId;
  size: SizeOption['size'];
  price: number;
  onSelectFinish: (finish: FinishId) => void;
  onSelectSize: (size: SizeOption['size'], price: number) => void;
}

export function OrderConfigurator({
  finish,
  size,
  price,
  onSelectFinish,
  onSelectSize,
}: OrderConfiguratorProps) {
  const { addItem } = useCart();
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);
  const sectionRef = useRef<HTMLElement | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.anyMotion, () => {
        gsap.from('.order-reveal', {
          y: 30,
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

    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
      ctx.revert();
    };
  }, []);

  const activeSizeObj =
    SIZE_OPTIONS.find((s) => s.size === size) ?? SIZE_OPTIONS[1];

  const handleAddToBag = () => {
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
      { openDrawer: true }
    );
    setAddedFeedback(true);
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    timerRef.current = window.setTimeout(() => {
      setAddedFeedback(false);
    }, 1400);
  };

  return (
    <section id="order" ref={sectionRef} className="order-section">
      <div className="container order-grid">
        <div className="order-preview order-reveal" id="order-preview">
          <div className="order-plinth" aria-hidden="true" />
          <img
            src={CDN_IMAGES.orderCutout}
            alt={`Configured Material Flask in ${FINISH_META[finish].name}`}
            className="order-flask-img"
            id="order-flask-img"
            data-finish={finish}
            width={519}
            height={940}
            style={{ transform: `scale(${activeSizeObj.scale})` }}
          />
          <span className="order-weight-badge glass-pill">
            {size} · {activeSizeObj.weight}
          </span>
        </div>

        <div className="order-panel order-reveal">
          <span className="section-eyebrow">Custom Configurator</span>
          <h2 className="section-title">Material Flask</h2>
          <p className="order-price" id="order-price">
            ${price}
          </p>

          <div className="config-group">
            <span className="config-label">Finish</span>
            <div className="option-row" id="order-finish-row">
              {(Object.keys(FINISH_META) as FinishId[]).map((key) => {
                const meta = FINISH_META[key];
                return (
                  <button
                    key={key}
                    type="button"
                    className={`pill-option${finish === key ? ' is-active' : ''}`}
                    onClick={() => onSelectFinish(key)}
                  >
                    <span className="dot" style={{ background: meta.dot }} />
                    {meta.name}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="config-group">
            <span className="config-label">Capacity</span>
            <div className="option-row" id="order-size-row">
              {SIZE_OPTIONS.map((opt) => (
                <button
                  key={opt.size}
                  type="button"
                  className={`pill-option${size === opt.size ? ' is-active' : ''}`}
                  onClick={() => onSelectSize(opt.size, opt.price)}
                >
                  {opt.size}
                </button>
              ))}
            </div>
          </div>

          <div className="spec-list">
            <div className="spec-row">
              <span className="spec-key">Insulation</span>
              <span className="spec-val">24h cold, 12h hot</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Steel</span>
              <span className="spec-val">18/8 pro-grade double wall</span>
            </div>
            <div className="spec-row">
              <span className="spec-key">Warranty</span>
              <span className="spec-val">Lifetime replacement</span>
            </div>
          </div>

          <MagneticButton
            className={`btn btn-primary btn-full${addedFeedback ? ' is-added' : ''}`}
            id="add-to-bag-btn"
            onClick={handleAddToBag}
          >
            <span className="btn-label" id="add-to-bag-label">
              {addedFeedback ? '✓ Added to Bag' : `Add to Bag — $${price}`}
            </span>
          </MagneticButton>
        </div>
      </div>
    </section>
  );
}
