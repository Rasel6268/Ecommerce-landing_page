import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  Flip,
  gsap,
  MOTION_QUERIES,
  prefersReducedMotion,
  ScrollTrigger,
} from '../lib/gsap';
import {
  PRODUCT_CATEGORIES,
  PRODUCTS,
  type FinishId,
  type Product,
  type ProductCategory,
} from '../data/products';
import { ProductCard } from './ProductCard';

interface ProductShowcaseProps {
  onQuickView: (product: Product, finish: FinishId) => void;
}

export function ProductShowcase({ onQuickView }: ProductShowcaseProps) {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('All');
  const sectionRef = useRef<HTMLElement | null>(null);
  const gridRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLDivElement | null>(null);
  const flipStateRef = useRef<Flip.FlipState | null>(null);
  const pillStateRef = useRef<Flip.FlipState | null>(null);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      const mm = gsap.matchMedia();
      mm.add(MOTION_QUERIES.anyMotion, () => {
        gsap.from('.collection-header > *', {
          y: 26,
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

        gsap.from('.product-card', {
          y: 34,
          opacity: 0,
          scale: 0.96,
          duration: 0.65,
          stagger: 0.07,
          ease: 'power3.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: gridRef.current,
            start: 'top 84%',
            once: true,
          },
        });
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  const handleSelectCategory = (nextCat: ProductCategory) => {
    if (nextCat === activeCategory) return;

    if (!prefersReducedMotion()) {
      const cards = gridRef.current?.querySelectorAll('.product-card');
      if (cards && cards.length > 0) {
        gsap.killTweensOf(cards);
        flipStateRef.current = Flip.getState(cards);
      }
      const pill = tabsRef.current?.querySelector('[data-flip-id="filter-pill"]');
      if (pill) {
        pillStateRef.current = Flip.getState(pill);
      }
    }

    setActiveCategory(nextCat);
  };

  useLayoutEffect(() => {
    const cardState = flipStateRef.current;
    const pillState = pillStateRef.current;
    flipStateRef.current = null;
    pillStateRef.current = null;

    if (pillState) {
      const activePill = tabsRef.current?.querySelector(
        '[data-flip-id="filter-pill"]'
      );
      if (activePill) {
        Flip.from(pillState, {
          targets: activePill,
          duration: 0.36,
          ease: 'power3.inOut',
        });
      }
    }

    if (cardState && gridRef.current) {
      const cards = gridRef.current.querySelectorAll('.product-card');
      Flip.from(cardState, {
        targets: cards,
        duration: 0.54,
        ease: 'power3.inOut',
        stagger: 0.035,
        absoluteOnLeave: true,
        prune: true,
        scale: true,
        onEnter: (elements) =>
          gsap.fromTo(
            elements,
            { opacity: 0, scale: 0.9, y: 18 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              duration: 0.45,
              ease: 'power3.out',
              clearProps: 'transform,opacity',
            }
          ),
        onLeave: (elements) =>
          gsap.to(elements, {
            opacity: 0,
            scale: 0.9,
            duration: 0.28,
            ease: 'power2.in',
          }),
        onComplete: () => {
          ScrollTrigger.refresh();
        },
      });
    } else {
      ScrollTrigger.refresh();
    }
  }, [activeCategory]);

  const visibleCount =
    activeCategory === 'All'
      ? PRODUCTS.length
      : PRODUCTS.filter((p) => p.category === activeCategory).length;

  return (
    <section id="collection" ref={sectionRef} className="collection-section">
      <div className="container">
        <div className="collection-header">
          <div>
            <span className="section-eyebrow">Alpine Lineup</span>
            <h2 className="section-title">Gear built to climb.</h2>
          </div>

          <div className="collection-controls">
            <div
              ref={tabsRef}
              className="filter-tabs"
              role="tablist"
              aria-label="Filter products by category"
            >
              {PRODUCT_CATEGORIES.map((category) => {
                const isActive = activeCategory === category;
                const count =
                  category === 'All'
                    ? PRODUCTS.length
                    : PRODUCTS.filter((p) => p.category === category).length;
                return (
                  <button
                    key={category}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`filter-tab${isActive ? ' is-active' : ''}`}
                    onClick={() => handleSelectCategory(category)}
                  >
                    {isActive && (
                      <span
                        className="filter-tab-pill"
                        data-flip-id="filter-pill"
                        aria-hidden="true"
                      />
                    )}
                    <span className="filter-tab-text">
                      {category}
                      <span className="filter-tab-count">{count}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <span className="collection-count-label">
              Showing {visibleCount} {visibleCount === 1 ? 'item' : 'items'}
            </span>
          </div>
        </div>

        <div ref={gridRef} className="product-grid">
          {PRODUCTS.map((product) => {
            const isHidden =
              activeCategory !== 'All' && product.category !== activeCategory;
            return (
              <ProductCard
                key={product.id}
                product={product}
                hidden={isHidden}
                onQuickView={onQuickView}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
