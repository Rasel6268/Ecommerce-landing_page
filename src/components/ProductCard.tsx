import { useEffect, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { FINISH_META, type FinishId, type Product } from '../data/products';
import { useCart } from '../context/CartContext';

interface ProductCardProps {
  product: Product;
  hidden: boolean;
  onQuickView: (product: Product, finish: FinishId) => void;
}

export function ProductCard({ product, hidden, onQuickView }: ProductCardProps) {
  const { addItem } = useCart();
  const [selectedFinish, setSelectedFinish] = useState<FinishId>(
    product.defaultFinish
  );
  const [justAdded, setJustAdded] = useState<boolean>(false);

  const cardRef = useRef<HTMLElement | null>(null);
  const glareRef = useRef<HTMLDivElement | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const card = cardRef.current;
    const glare = glareRef.current;
    if (!card || prefersReducedMotion()) return;

    const canHover = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    if (!canHover) return;

    const ctx = gsap.context(() => {
      const rotXTo = gsap.quickTo(card, 'rotationX', {
        duration: 0.35,
        ease: 'power3.out',
      });
      const rotYTo = gsap.quickTo(card, 'rotationY', {
        duration: 0.35,
        ease: 'power3.out',
      });
      const yTo = gsap.quickTo(card, 'y', {
        duration: 0.35,
        ease: 'power3.out',
      });

      const onMove = (e: PointerEvent) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 9;
        const ry = (px - 0.5) * 10;

        rotXTo(rx);
        rotYTo(ry);
        yTo(-5);

        if (glare) {
          glare.style.background = `radial-gradient(circle at ${(px * 100).toFixed(
            1
          )}% ${(py * 100).toFixed(
            1
          )}%, rgba(255, 255, 255, 0.22) 0%, rgba(255, 255, 255, 0) 62%)`;
          glare.style.opacity = '1';
        }
      };

      const onLeave = () => {
        rotXTo(0);
        rotYTo(0);
        yTo(0);
        if (glare) {
          glare.style.opacity = '0';
        }
      };

      card.addEventListener('pointermove', onMove);
      card.addEventListener('pointerleave', onLeave);

      return () => {
        card.removeEventListener('pointermove', onMove);
        card.removeEventListener('pointerleave', onLeave);
      };
    }, cardRef);

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const defaultSizeOption =
    product.sizes.find((s) => s.size === product.defaultSize) ?? product.sizes[0];

  const handleInstantAdd = () => {
    addItem({
      productId: product.id,
      name: product.name,
      image: product.primaryImage,
      isCutout: product.primaryIsCutout,
      finish: selectedFinish,
      size: defaultSizeOption.size,
      price: defaultSizeOption.price,
    });
    setJustAdded(true);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
    }, 1450);
  };

  return (
    <article
      ref={cardRef}
      className={`product-card${hidden ? ' is-filtered-out' : ''}`}
      data-category={product.category}
      data-product-id={product.id}
    >
      <div ref={glareRef} className="product-card-glare" aria-hidden="true" />

      <div className="product-media">
        {product.badge && <span className="product-badge">{product.badge}</span>}

        <button
          type="button"
          className="product-media-btn"
          onClick={() => onQuickView(product, selectedFinish)}
          aria-label={`Quick view ${product.name}`}
        >
          <div
            className={`product-img-stage${product.primaryIsCutout ? ' is-cutout' : ''}`}
          >
            <img
              src={product.primaryImage}
              alt={`${product.name} in ${FINISH_META[selectedFinish].name}`}
              className="product-img-primary"
              data-finish={product.primaryIsCutout ? selectedFinish : undefined}
              loading="lazy"
            />
            <img
              src={product.secondaryImage}
              alt={`${product.name} in outdoor field environment`}
              className="product-img-secondary"
              loading="lazy"
            />
          </div>
        </button>

        <button
          type="button"
          className="quick-view-pill glass-pill"
          onClick={() => onQuickView(product, selectedFinish)}
        >
          <svg
            width="15"
            height="15"
            viewBox="0 0 24 24"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 12s3.8-6.5 10-6.5S22 12 22 12s-3.8 6.5-10 6.5S2 12 2 12Z"
              stroke="currentColor"
              strokeWidth="1.9"
            />
            <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.9" />
          </svg>
          Quick View
        </button>
      </div>

      <div className="product-body">
        <div className="product-top-row">
          <div>
            <h3 className="product-name">{product.name}</h3>
            <p className="product-subtitle">{product.subtitle}</p>
          </div>
          <div className="product-price-col">
            <span className="product-price">${defaultSizeOption.price}</span>
            {product.compareAtPrice && (
              <span className="product-compare">${product.compareAtPrice}</span>
            )}
          </div>
        </div>

        <div className="product-meta-row">
          <div className="product-swatches" role="radiogroup" aria-label={`${product.name} finish`}>
            {product.finishes.map((fin) => {
              const isSelected = selectedFinish === fin;
              return (
                <button
                  key={fin}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  aria-label={FINISH_META[fin].name}
                  title={FINISH_META[fin].name}
                  className={`mini-swatch${isSelected ? ' is-active' : ''}`}
                  onClick={() => setSelectedFinish(fin)}
                >
                  <span style={{ background: FINISH_META[fin].dot }} />
                </button>
              );
            })}
            <span className="product-finish-name">
              {FINISH_META[selectedFinish].shortName} · {defaultSizeOption.size}
            </span>
          </div>

          <span
            className={`stock-pill ${product.stockStatus === 'low-stock' ? 'is-low' : 'is-ok'}`}
          >
            <span className="stock-dot" aria-hidden="true" />
            {product.stockStatus === 'low-stock'
              ? `${product.stockCount} left`
              : 'In stock'}
          </span>
        </div>

        <div className="product-card-actions">
          <button
            type="button"
            className={`btn btn-primary product-add-btn${justAdded ? ' is-added' : ''}`}
            onClick={handleInstantAdd}
          >
            <span className="add-btn-content">
              {justAdded ? (
                <>
                  <svg
                    className="check-icon"
                    width="17"
                    height="17"
                    viewBox="0 0 24 24"
                    fill="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M5 13l4.2 4.2L19 7.5"
                      stroke="currentColor"
                      strokeWidth="2.4"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                  Added to Bag
                </>
              ) : (
                <>
                  Add to Bag · ${defaultSizeOption.price}
                </>
              )}
            </span>
          </button>
        </div>
      </div>
    </article>
  );
}
