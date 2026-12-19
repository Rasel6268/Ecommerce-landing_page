import { useEffect, useMemo, useRef, useState } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { FINISH_META, PRODUCTS, type Product } from '../data/products';
import { useCart } from '../context/CartContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';

interface SearchOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectQuickView: (product: Product) => void;
}

export function SearchOverlay({
  isOpen,
  onClose,
  onSelectQuickView,
}: SearchOverlayProps) {
  const { addItem } = useCart();
  const { lockScroll, unlockScroll } = useSmoothScroll();
  const [rendered, setRendered] = useState<boolean>(isOpen);
  const [query, setQuery] = useState<string>('');
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [addedId, setAddedId] = useState<string | null>(null);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const addedTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      setActiveIndex(0);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!rendered) return;
    if (isOpen) {
      lockScroll();
      return () => unlockScroll();
    }
  }, [isOpen, rendered, lockScroll, unlockScroll]);

  useEffect(() => {
    if (!rendered) return;
    const backdrop = backdropRef.current;
    const panel = panelRef.current;
    if (!backdrop || !panel) return;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (isOpen) {
        if (reduced) {
          gsap.set(backdrop, { opacity: 1 });
          gsap.set(panel, { opacity: 1, y: 0, scale: 1 });
        } else {
          gsap.fromTo(
            backdrop,
            { opacity: 0 },
            { opacity: 1, duration: 0.22, ease: 'power2.out' }
          );
          gsap.fromTo(
            panel,
            { opacity: 0, y: -16, scale: 0.96 },
            {
              opacity: 1,
              y: 0,
              scale: 1,
              duration: 0.3,
              ease: 'power3.out',
            }
          );
        }
        window.requestAnimationFrame(() => inputRef.current?.focus());
      } else {
        if (reduced) {
          setRendered(false);
          setQuery('');
        } else {
          gsap.to(backdrop, { opacity: 0, duration: 0.18, ease: 'power2.in' });
          gsap.to(panel, {
            opacity: 0,
            y: -10,
            scale: 0.97,
            duration: 0.18,
            ease: 'power2.in',
            onComplete: () => {
              setRendered(false);
              setQuery('');
            },
          });
        }
      }
    });

    return () => ctx.revert();
  }, [isOpen, rendered]);

  useEffect(() => {
    return () => {
      if (addedTimerRef.current !== null) {
        window.clearTimeout(addedTimerRef.current);
      }
    };
  }, []);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return PRODUCTS;
    return PRODUCTS.filter((product) => {
      const haystack = [
        product.name,
        product.subtitle,
        product.category,
        product.badge ?? '',
        ...product.keywords,
        ...product.finishes.map((f) => FINISH_META[f].name),
        ...product.specs.map((s) => `${s.label} ${s.value}`),
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });
  }, [query]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      } else if (e.key === 'ArrowDown' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev + 1) % results.length);
      } else if (e.key === 'ArrowUp' && results.length > 0) {
        e.preventDefault();
        setActiveIndex((prev) => (prev - 1 + results.length) % results.length);
      } else if (e.key === 'Enter' && results[activeIndex]) {
        e.preventDefault();
        const chosen = results[activeIndex];
        onClose();
        onSelectQuickView(chosen);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, results, activeIndex, onClose, onSelectQuickView]);

  const handleQuickAdd = (product: Product) => {
    const defaultSizeObj =
      product.sizes.find((s) => s.size === product.defaultSize) ??
      product.sizes[0];
    addItem({
      productId: product.id,
      name: product.name,
      image: product.primaryImage,
      isCutout: product.primaryIsCutout,
      finish: product.defaultFinish,
      size: defaultSizeObj.size,
      price: defaultSizeObj.price,
    });
    setAddedId(product.id);
    if (addedTimerRef.current !== null) {
      window.clearTimeout(addedTimerRef.current);
    }
    addedTimerRef.current = window.setTimeout(() => {
      setAddedId(null);
    }, 1100);
  };

  if (!rendered) return null;

  return (
    <div
      className="search-overlay"
      role="dialog"
      aria-modal="true"
      aria-label="Search Material Flask products"
    >
      <div
        ref={backdropRef}
        className="overlay-backdrop"
        onClick={onClose}
      />

      <div ref={panelRef} className="search-dialog">
        <div className="search-input-row">
          <svg
            width="20"
            height="20"
            viewBox="0 0 24 24"
            fill="none"
            className="search-input-icon"
            aria-hidden="true"
          >
            <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="2" />
            <line
              x1="16.5"
              y1="16.5"
              x2="21"
              y2="21"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
            />
          </svg>
          <input
            ref={inputRef}
            type="search"
            className="search-input"
            placeholder="Search flasks, editions, finishes (e.g., Glacier, 1.2 L, Lid)..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Search products"
          />
          <button
            type="button"
            className="search-esc-btn"
            onClick={onClose}
            aria-label="Close search"
          >
            ESC
          </button>
        </div>

        <div className="search-quick-tags">
          {['Flasks', 'Glacier', '1.2 L', 'Limited', 'Lid'].map((term) => (
            <button
              key={term}
              type="button"
              className={`search-chip${query.toLowerCase() === term.toLowerCase() ? ' is-active' : ''}`}
              onClick={() => setQuery(query === term ? '' : term)}
            >
              {term}
            </button>
          ))}
        </div>

        <div className="search-results" role="listbox" aria-label="Search results">
          {results.length === 0 ? (
            <div className="search-empty">
              <p>No gear matched &ldquo;{query}&rdquo;.</p>
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => setQuery('')}
              >
                Reset search
              </button>
            </div>
          ) : (
            results.map((product, idx) => {
              const isAdded = addedId === product.id;
              return (
                <div
                  key={product.id}
                  role="option"
                  aria-selected={activeIndex === idx}
                  className={`search-result-row${activeIndex === idx ? ' is-highlighted' : ''}`}
                  onMouseEnter={() => setActiveIndex(idx)}
                >
                  <button
                    type="button"
                    className="search-result-main"
                    onClick={() => {
                      onClose();
                      onSelectQuickView(product);
                    }}
                  >
                    <div
                      className={`search-result-thumb-wrap${product.primaryIsCutout ? ' is-cutout' : ''}`}
                    >
                      <img
                        src={product.primaryImage}
                        alt={product.name}
                        className="search-result-thumb"
                        data-finish={
                          product.primaryIsCutout ? product.defaultFinish : undefined
                        }
                      />
                    </div>
                    <div className="search-result-copy">
                      <div className="search-result-top">
                        <span className="search-result-name">{product.name}</span>
                        <span className="search-result-cat">{product.category}</span>
                      </div>
                      <p className="search-result-sub">{product.subtitle}</p>
                      <div className="search-result-dots">
                        {product.finishes.map((f) => (
                          <span
                            key={f}
                            className="search-finish-dot"
                            style={{ background: FINISH_META[f].dot }}
                            title={FINISH_META[f].name}
                          />
                        ))}
                      </div>
                    </div>
                    <span className="search-result-price">${product.basePrice}</span>
                  </button>

                  <button
                    type="button"
                    className={`search-add-btn${isAdded ? ' is-added' : ''}`}
                    onClick={() => handleQuickAdd(product)}
                    aria-label={`Quick add ${product.name} to bag`}
                  >
                    {isAdded ? '✓ Added' : '+ Add'}
                  </button>
                </div>
              );
            })
          )}
        </div>

        <div className="search-footer">
          <span>↑↓ Navigate</span>
          <span>↵ Quick View</span>
          <span>ESC Close</span>
        </div>
      </div>
    </div>
  );
}
