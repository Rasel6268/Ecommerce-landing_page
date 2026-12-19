import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type FormEvent,
} from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { FINISH_META, PRODUCTS } from '../data/products';
import { useCart, type CartItem } from '../context/CartContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';
import { MagneticButton } from './MagneticButton';

export function CartDrawer() {
  const {
    items,
    isOpen,
    closeDrawer,
    addItem,
    updateQuantity,
    removeItem,
    clearCart,
    promoCode,
    promoLabel,
    promoError,
    discountAmount,
    applyPromoCode,
    removePromoCode,
    clearPromoError,
    subtotal,
    shippingCost,
    freeShippingThreshold,
    amountToFreeShipping,
    freeShippingProgress,
    total,
    totalQty,
  } = useCart();

  const { lockScroll, unlockScroll, scrollTo } = useSmoothScroll();

  const [rendered, setRendered] = useState<boolean>(isOpen);
  const [promoInput, setPromoInput] = useState<string>('');
  const [checkedOut, setCheckedOut] = useState<boolean>(false);
  const [upsellAdded, setUpsellAdded] = useState<boolean>(false);

  const backdropRef = useRef<HTMLDivElement | null>(null);
  const drawerRef = useRef<HTMLElement | null>(null);
  const shippingBarRef = useRef<HTMLDivElement | null>(null);
  const itemRowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const removingKeysRef = useRef<Set<string>>(new Set());
  const checkoutTimerRef = useRef<number | null>(null);
  const upsellTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (isOpen) {
      setRendered(true);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!rendered) return;
    if (isOpen) {
      lockScroll();
      return () => unlockScroll();
    }
  }, [isOpen, rendered, lockScroll, unlockScroll]);

  // GSAP Drawer Open / Close animation
  useEffect(() => {
    if (!rendered) return;
    const backdrop = backdropRef.current;
    const drawer = drawerRef.current;
    if (!backdrop || !drawer) return;

    const reduced = prefersReducedMotion();
    const ctx = gsap.context(() => {
      if (isOpen) {
        if (reduced) {
          gsap.set(backdrop, { opacity: 1 });
          gsap.set(drawer, { xPercent: 0 });
        } else {
          gsap.fromTo(
            backdrop,
            { opacity: 0 },
            { opacity: 1, duration: 0.28, ease: 'power2.out' }
          );
          gsap.fromTo(
            drawer,
            { xPercent: 100 },
            { xPercent: 0, duration: 0.42, ease: 'power3.out' }
          );
        }
      } else {
        if (reduced) {
          setRendered(false);
        } else {
          gsap.to(backdrop, { opacity: 0, duration: 0.24, ease: 'power2.in' });
          gsap.to(drawer, {
            xPercent: 100,
            duration: 0.32,
            ease: 'power3.in',
            onComplete: () => setRendered(false),
          });
        }
      }
    });

    return () => ctx.revert();
  }, [isOpen, rendered]);

  // Animate Free Shipping Progress Bar width smoothly via GPU scaleX
  useEffect(() => {
    if (!rendered || !shippingBarRef.current) return;
    const bar = shippingBarRef.current;
    const targetScale = freeShippingProgress / 100;
    if (prefersReducedMotion()) {
      gsap.set(bar, { scaleX: targetScale, transformOrigin: 'left center' });
    } else {
      gsap.to(bar, {
        scaleX: targetScale,
        transformOrigin: 'left center',
        duration: 0.55,
        ease: 'power3.out',
        overwrite: 'auto',
      });
    }
    return () => {
      gsap.killTweensOf(bar);
    };
  }, [rendered, freeShippingProgress]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeDrawer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, closeDrawer]);

  useEffect(() => {
    return () => {
      if (checkoutTimerRef.current !== null) {
        window.clearTimeout(checkoutTimerRef.current);
      }
      if (upsellTimerRef.current !== null) {
        window.clearTimeout(upsellTimerRef.current);
      }
    };
  }, []);

  const cancelPendingCheckout = () => {
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
      checkoutTimerRef.current = null;
      setCheckedOut(false);
    }
  };

  // Smooth GSAP collapse before removing an item from state
  const animateRemoveItem = (key: string) => {
    cancelPendingCheckout();
    if (removingKeysRef.current.has(key)) return;
    const rowEl = itemRowRefs.current[key];

    if (!rowEl || prefersReducedMotion()) {
      removeItem(key);
      return;
    }

    removingKeysRef.current.add(key);
    const currentHeight = rowEl.offsetHeight;

    gsap.set(rowEl, { height: currentHeight, overflow: 'hidden' });
    gsap.to(rowEl, {
      opacity: 0,
      x: 28,
      height: 0,
      marginBottom: 0,
      paddingTop: 0,
      paddingBottom: 0,
      borderBottomWidth: 0,
      duration: 0.34,
      ease: 'power2.inOut',
      onComplete: () => {
        removingKeysRef.current.delete(key);
        removeItem(key);
      },
    });
  };

  const handleQtyChange = (item: CartItem, delta: number) => {
    cancelPendingCheckout();
    if (item.qty + delta <= 0) {
      animateRemoveItem(item.key);
      return;
    }
    updateQuantity(item.key, delta);
  };

  const handlePromoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const ok = applyPromoCode(promoInput);
    if (ok) {
      setPromoInput('');
    }
  };

  // Smart 1-click "Frequently Bought Together" recommendation
  const upsellProduct = useMemo(() => {
    const inCartIds = new Set(items.map((i) => i.productId));
    const preferredOrder = [
      'chug-lid-kit',
      'material-flask-750-trail',
      'alpine-sunrise-edition',
      'material-flask-950',
    ];
    for (const id of preferredOrder) {
      if (!inCartIds.has(id)) {
        const found = PRODUCTS.find((p) => p.id === id);
        if (found) return found;
      }
    }
    return PRODUCTS[PRODUCTS.length - 1];
  }, [items]);

  const handleUpsellAdd = () => {
    cancelPendingCheckout();
    const sizeObj =
      upsellProduct.sizes.find((s) => s.size === upsellProduct.defaultSize) ??
      upsellProduct.sizes[0];
    addItem({
      productId: upsellProduct.id,
      name: upsellProduct.name,
      image: upsellProduct.primaryImage,
      isCutout: upsellProduct.primaryIsCutout,
      finish: upsellProduct.defaultFinish,
      size: sizeObj.size,
      price: sizeObj.price,
    });
    setUpsellAdded(true);
    if (upsellTimerRef.current !== null) {
      window.clearTimeout(upsellTimerRef.current);
    }
    upsellTimerRef.current = window.setTimeout(() => {
      setUpsellAdded(false);
    }, 1200);
  };

  const handleCheckout = () => {
    if (checkedOut || items.length === 0) return;
    if (checkoutTimerRef.current !== null) {
      window.clearTimeout(checkoutTimerRef.current);
    }
    setCheckedOut(true);
    checkoutTimerRef.current = window.setTimeout(() => {
      checkoutTimerRef.current = null;
      clearCart();
      setCheckedOut(false);
      closeDrawer();
    }, 1250);
  };

  if (!rendered) return null;

  const unlockedFreeShipping = amountToFreeShipping <= 0 && items.length > 0;

  return (
    <div className="cart-drawer-portal">
      <div
        ref={backdropRef}
        className="drawer-backdrop"
        id="drawer-backdrop"
        onClick={closeDrawer}
      />
      <aside
        ref={drawerRef}
        className="bag-drawer"
        id="bag-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="drawer-title"
      >
        <div className="drawer-header">
          <div className="drawer-title-group">
            <h2 id="drawer-title" className="drawer-title">
              Bag
            </h2>
            <span className="drawer-count-pill">{totalQty}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            id="drawer-close"
            aria-label="Close bag"
            onClick={closeDrawer}
          >
            <svg width="19" height="19" viewBox="0 0 256 256" fill="none" aria-hidden="true">
              <line x1="200" y1="56" x2="56" y2="200" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
              <line x1="200" y1="200" x2="56" y2="56" stroke="currentColor" strokeWidth="20" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Animated Free Shipping Progress Bar */}
        <div
          className={`shipping-progress-box${unlockedFreeShipping ? ' is-unlocked' : ''}`}
        >
          <div className="shipping-progress-text">
            {items.length === 0 ? (
              <span>
                Free Express Shipping on orders over{' '}
                <strong>${freeShippingThreshold}</strong>
              </span>
            ) : unlockedFreeShipping ? (
              <span className="shipping-unlocked-copy">
                ✓ Free Express Shipping unlocked
              </span>
            ) : (
              <span>
                Add <strong>${amountToFreeShipping.toFixed(2)}</strong> more for
                Free Express Shipping
              </span>
            )}
            <span className="shipping-pct-mono">{freeShippingProgress}%</span>
          </div>
          <div className="shipping-track" aria-hidden="true">
            <div ref={shippingBarRef} className="shipping-fill" />
          </div>
        </div>

        <div className="drawer-body" id="drawer-body">
          {items.length === 0 ? (
            <div className="drawer-empty" id="drawer-empty">
              <p>Your expedition bag is empty.</p>
              <button
                type="button"
                className="btn btn-primary btn-sm"
                id="drawer-empty-cta"
                onClick={() => {
                  closeDrawer();
                  scrollTo('#collection', -64);
                }}
              >
                Explore Collection
              </button>
            </div>
          ) : (
            <div className="drawer-items" id="drawer-items">
              {items.map((item) => (
                <div
                  key={item.key}
                  ref={(el) => {
                    itemRowRefs.current[item.key] = el;
                  }}
                  className="bag-item"
                >
                  <div
                    className={`bag-thumb-frame${item.isCutout ? ' is-cutout' : ''}`}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="bag-item-thumb"
                      data-finish={item.isCutout ? item.finish : undefined}
                    />
                  </div>
                  <div className="bag-item-info">
                    <div className="bag-item-head">
                      <div className="bag-item-name">{item.name}</div>
                      <button
                        type="button"
                        className="bag-remove-btn"
                        aria-label={`Remove ${item.name}`}
                        onClick={() => animateRemoveItem(item.key)}
                      >
                        <svg width="15" height="15" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                          <path
                            d="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
                            stroke="currentColor"
                            strokeWidth="1.8"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </button>
                    </div>
                    <div className="bag-item-meta">
                      {FINISH_META[item.finish].name} · {item.size}
                    </div>
                    <div className="bag-item-bottom">
                      <div className="bag-qty-row">
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Decrease quantity"
                          onClick={() => handleQtyChange(item, -1)}
                        >
                          −
                        </button>
                        <span className="bag-qty">{item.qty}</span>
                        <button
                          type="button"
                          className="qty-btn"
                          aria-label="Increase quantity"
                          onClick={() => handleQtyChange(item, 1)}
                        >
                          +
                        </button>
                      </div>
                      <span className="bag-line-price">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* 1-Click Frequently Bought Together Upsell */}
          <div className="upsell-box">
            <span className="upsell-eyebrow">Frequently Bought Together</span>
            <div className="upsell-card">
              <div
                className={`upsell-thumb-wrap${upsellProduct.primaryIsCutout ? ' is-cutout' : ''}`}
              >
                <img
                  src={upsellProduct.primaryImage}
                  alt={upsellProduct.name}
                  className="upsell-thumb"
                  data-finish={
                    upsellProduct.primaryIsCutout
                      ? upsellProduct.defaultFinish
                      : undefined
                  }
                />
              </div>
              <div className="upsell-copy">
                <div className="upsell-name">{upsellProduct.name}</div>
                <div className="upsell-meta">
                  {FINISH_META[upsellProduct.defaultFinish].shortName} ·{' '}
                  <span className="upsell-price">${upsellProduct.basePrice}</span>
                </div>
              </div>
              <button
                type="button"
                className={`upsell-add-btn${upsellAdded ? ' is-added' : ''}`}
                onClick={handleUpsellAdd}
              >
                {upsellAdded ? '✓ Added' : '+ Add'}
              </button>
            </div>
          </div>
        </div>

        {items.length > 0 && (
          <div className="drawer-footer" id="drawer-footer">
            {/* Promo Code Input */}
            <div className="promo-section">
              {promoCode ? (
                <div className="promo-applied-pill">
                  <span>
                    <strong>{promoCode}</strong> · {promoLabel}
                  </span>
                  <button
                    type="button"
                    className="promo-remove-btn"
                    onClick={removePromoCode}
                    aria-label="Remove promo code"
                  >
                    ✕
                  </button>
                </div>
              ) : (
                <form className="promo-form" onSubmit={handlePromoSubmit}>
                  <input
                    type="text"
                    className="promo-input"
                    placeholder="Promo code (try ALTITUDE15)"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) clearPromoError();
                    }}
                    aria-label="Promo code"
                  />
                  <button type="submit" className="promo-apply-btn">
                    Apply
                  </button>
                </form>
              )}
              {promoError && <p className="promo-error">{promoError}</p>}
            </div>

            {/* Pricing Breakdown */}
            <div className="drawer-summary">
              <div className="summary-row">
                <span>Subtotal</span>
                <span className="mono-val">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="summary-row is-discount">
                  <span>Discount ({promoCode})</span>
                  <span className="mono-val">−${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="summary-row">
                <span>Shipping</span>
                <span className="mono-val">
                  {shippingCost === 0 ? 'FREE' : `$${shippingCost.toFixed(2)}`}
                </span>
              </div>
              <div className="drawer-total-row">
                <span>Total</span>
                <span className="drawer-total" id="drawer-total">
                  ${total.toFixed(2)}
                </span>
              </div>
            </div>

            <MagneticButton
              className="btn btn-primary btn-full"
              id="checkout-btn"
              disabled={checkedOut}
              onClick={handleCheckout}
            >
              {checkedOut
                ? '✓ Order Confirmed'
                : `Checkout · $${total.toFixed(2)}`}
            </MagneticButton>
          </div>
        )}
      </aside>
    </div>
  );
}
