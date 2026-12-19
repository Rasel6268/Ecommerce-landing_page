import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import {
  FINISH_META,
  type FinishId,
  type Product,
  type SizeLabel,
} from '../data/products';
import { useCart } from '../context/CartContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { MagneticButton } from './MagneticButton';

interface QuickViewModalProps {
  product: Product | null;
  initialFinish?: FinishId;
  onClose: () => void;
}

export function QuickViewModal({
  product,
  initialFinish,
  onClose,
}: QuickViewModalProps) {
  const { addItem } = useCart();
  const { lockScroll, unlockScroll } = useSmoothScroll();

  const [displayProduct, setDisplayProduct] = useState<Product | null>(product);
  const [finish, setFinish] = useState<FinishId>(
    initialFinish ?? product?.defaultFinish ?? 'sage'
  );
  const [size, setSize] = useState<SizeLabel>(product?.defaultSize ?? '950 ml');
  const [activeImage, setActiveImage] = useState<'primary' | 'secondary'>(
    'primary'
  );
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const closeTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (product) {
      setDisplayProduct(product);
      setFinish(
        initialFinish && product.finishes.includes(initialFinish)
          ? initialFinish
          : product.defaultFinish
      );
      setSize(product.defaultSize);
      setActiveImage('primary');
      setAddedFeedback(false);
    }
  }, [product, initialFinish]);

  useEffect(() => {
    if (!displayProduct) return;
    if (product) {
      lockScroll();
      return () => unlockScroll();
    }
  }, [product, displayProduct, lockScroll, unlockScroll]);

  useEffect(() => {
    if (!displayProduct) return;
    const backdrop = backdropRef.current;
    const dialog = dialogRef.current;
    if (!backdrop || !dialog) return;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (product) {
        if (reduced) {
          gsap.set(backdrop, { opacity: 1 });
          gsap.set(dialog, { opacity: 1, scale: 1, y: 0 });
        } else {
          gsap.fromTo(
            backdrop,
            { opacity: 0 },
            { opacity: 1, duration: 0.25, ease: 'power2.out' }
          );
          gsap.fromTo(
            dialog,
            { opacity: 0, scale: 0.93, y: 20 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.36,
              ease: 'power3.out',
            }
          );
        }
      } else {
        if (reduced) {
          setDisplayProduct(null);
        } else {
          gsap.to(backdrop, { opacity: 0, duration: 0.2, ease: 'power2.in' });
          gsap.to(dialog, {
            opacity: 0,
            scale: 0.94,
            y: 12,
            duration: 0.22,
            ease: 'power2.in',
            onComplete: () => setDisplayProduct(null),
          });
        }
      }
    });

    return () => ctx.revert();
  }, [product, displayProduct]);

  useEffect(() => {
    if (!product) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [product, onClose]);

  useEffect(() => {
    return () => {
      if (closeTimerRef.current !== null) {
        window.clearTimeout(closeTimerRef.current);
      }
    };
  }, []);

  if (!displayProduct) return null;

  const activeSizeObj =
    displayProduct.sizes.find((s) => s.size === size) ??
    displayProduct.sizes[0];
  const isShowingCutout =
    activeImage === 'primary' && displayProduct.primaryIsCutout;

  const handleAdd = (openDrawerAfter: boolean) => {
    addItem(
      {
        productId: displayProduct.id,
        name: displayProduct.name,
        image: displayProduct.primaryImage,
        isCutout: displayProduct.primaryIsCutout,
        finish,
        size: activeSizeObj.size,
        price: activeSizeObj.price,
      },
      { openDrawer: openDrawerAfter }
    );
    setAddedFeedback(true);
    if (closeTimerRef.current !== null) {
      window.clearTimeout(closeTimerRef.current);
    }
    if (openDrawerAfter) {
      onClose();
    } else {
      closeTimerRef.current = window.setTimeout(() => {
        setAddedFeedback(false);
      }, 1400);
    }
  };

  return (
    <div
      className="quickview-root"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quickview-title"
    >
      <div
        ref={backdropRef}
        className="overlay-backdrop"
        onClick={onClose}
      />

      <div ref={dialogRef} className="quickview-dialog">
        <button
          type="button"
          className="icon-btn quickview-close"
          aria-label="Close quick view"
          onClick={onClose}
        >
          <svg width="18" height="18" viewBox="0 0 256 256" fill="none" aria-hidden="true">
            <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
            <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
          </svg>
        </button>

        <div className="quickview-grid">
          <div className="quickview-visual">
            <div className="quickview-stage">
              <div className="quickview-plinth" aria-hidden="true" />
              <img
                src={
                  activeImage === 'primary'
                    ? displayProduct.primaryImage
                    : displayProduct.secondaryImage
                }
                alt={`${displayProduct.name} — ${FINISH_META[finish].name}`}
                className={
                  isShowingCutout
                    ? 'quickview-cutout-img'
                    : 'quickview-photo-img'
                }
                data-finish={isShowingCutout ? finish : undefined}
                style={
                  isShowingCutout
                    ? { transform: `scale(${activeSizeObj.scale})` }
                    : undefined
                }
              />
            </div>

            <div className="quickview-thumbs">
              <button
                type="button"
                className={`quickview-thumb-btn${activeImage === 'primary' ? ' is-active' : ''}`}
                onClick={() => setActiveImage('primary')}
              >
                Studio View
              </button>
              <button
                type="button"
                className={`quickview-thumb-btn${activeImage === 'secondary' ? ' is-active' : ''}`}
                onClick={() => setActiveImage('secondary')}
              >
                Field View
              </button>
            </div>
          </div>

          <div className="quickview-info">
            <div className="quickview-badges">
              {displayProduct.badge && (
                <span className="qv-cat-pill">{displayProduct.badge}</span>
              )}
              <span
                className={`stock-pill ${
                  displayProduct.stockStatus === 'low-stock' ? 'is-low' : 'is-ok'
                }`}
              >
                <span className="stock-dot" aria-hidden="true" />
                {displayProduct.stockStatus === 'low-stock'
                  ? `Low Stock · Only ${displayProduct.stockCount} left`
                  : `In Stock · ${displayProduct.stockCount} ready to ship`}
              </span>
            </div>

            <h2 id="quickview-title" className="quickview-title">
              {displayProduct.name}
            </h2>
            <div className="quickview-price-row">
              <span className="quickview-price">${activeSizeObj.price}</span>
              {displayProduct.compareAtPrice && (
                <span className="quickview-compare">
                  ${displayProduct.compareAtPrice}
                </span>
              )}
              <span className="quickview-shipping-note">
                Free shipping over $75
              </span>
            </div>

            <p className="quickview-desc">{displayProduct.description}</p>

            <div className="qv-group">
              <span className="config-label">
                Finish — <strong>{FINISH_META[finish].name}</strong>
              </span>
              <div className="option-row">
                {displayProduct.finishes.map((fin) => (
                  <button
                    key={fin}
                    type="button"
                    className={`pill-option qv-pill${finish === fin ? ' is-active' : ''}`}
                    onClick={() => setFinish(fin)}
                  >
                    <span
                      className="dot"
                      style={{ background: FINISH_META[fin].dot }}
                    />
                    {FINISH_META[fin].name}
                  </button>
                ))}
              </div>
            </div>

            {displayProduct.sizes.length > 1 && (
              <div className="qv-group">
                <span className="config-label">Capacity</span>
                <div className="option-row">
                  {displayProduct.sizes.map((opt) => (
                    <button
                      key={opt.size}
                      type="button"
                      className={`pill-option qv-pill${size === opt.size ? ' is-active' : ''}`}
                      onClick={() => setSize(opt.size)}
                    >
                      {opt.size} · ${opt.price}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="qv-specs">
              {displayProduct.specs.map((spec) => (
                <div key={spec.label} className="qv-spec-item">
                  <span className="qv-spec-key">{spec.label}</span>
                  <span className="qv-spec-val">{spec.value}</span>
                </div>
              ))}
            </div>

            <div className="qv-actions">
              <MagneticButton
                className="btn btn-primary btn-full"
                onClick={() => handleAdd(true)}
              >
                {addedFeedback
                  ? '✓ Added to Bag'
                  : `Add to Bag — $${activeSizeObj.price}`}
              </MagneticButton>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
