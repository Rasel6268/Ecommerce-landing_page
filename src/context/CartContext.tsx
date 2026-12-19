import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  FLAT_SHIPPING_COST,
  FREE_SHIPPING_THRESHOLD,
  PROMO_CODES,
  type FinishId,
  type SizeLabel,
} from '../data/products';

const STORAGE_KEY = 'material-flask-cart-v2';

export interface CartItem {
  key: string;
  productId: string;
  name: string;
  image: string;
  isCutout: boolean;
  finish: FinishId;
  size: SizeLabel;
  price: number;
  qty: number;
}

export interface AddCartItemInput {
  productId: string;
  name: string;
  image: string;
  isCutout: boolean;
  finish: FinishId;
  size: SizeLabel;
  price: number;
  qty?: number;
}

interface PersistedCart {
  items: CartItem[];
  promoCode: string | null;
}

interface CartContextValue {
  items: CartItem[];
  isOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  addItem: (item: AddCartItemInput, options?: { openDrawer?: boolean }) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
  promoCode: string | null;
  promoLabel: string | null;
  promoError: string | null;
  discountRate: number;
  discountAmount: number;
  applyPromoCode: (rawCode: string) => boolean;
  removePromoCode: () => void;
  clearPromoError: () => void;
  subtotal: number;
  shippingCost: number;
  freeShippingThreshold: number;
  amountToFreeShipping: number;
  freeShippingProgress: number;
  total: number;
  totalQty: number;
  lastAddedAt: number;
}

const CartContext = createContext<CartContextValue | null>(null);

function makeItemKey(productId: string, finish: FinishId, size: SizeLabel): string {
  return `${productId}::${finish}::${size}`;
}

function loadPersistedCart(): PersistedCart {
  if (typeof window === 'undefined') {
    return { items: [], promoCode: null };
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return { items: [], promoCode: null };
    const parsed = JSON.parse(raw) as Partial<PersistedCart>;
    const validItems = Array.isArray(parsed.items)
      ? parsed.items.filter(
          (i): i is CartItem =>
            Boolean(i) &&
            typeof i.key === 'string' &&
            typeof i.productId === 'string' &&
            typeof i.name === 'string' &&
            typeof i.image === 'string' &&
            typeof i.price === 'number' &&
            typeof i.qty === 'number' &&
            i.qty > 0
        )
      : [];
    const validPromo =
      typeof parsed.promoCode === 'string' && parsed.promoCode in PROMO_CODES
        ? parsed.promoCode
        : null;
    return { items: validItems, promoCode: validPromo };
  } catch {
    return { items: [], promoCode: null };
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const initial = useMemo(() => loadPersistedCart(), []);
  const [items, setItems] = useState<CartItem[]>(initial.items);
  const [promoCode, setPromoCode] = useState<string | null>(initial.promoCode);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [lastAddedAt, setLastAddedAt] = useState<number>(0);

  useEffect(() => {
    try {
      const payload: PersistedCart = { items, promoCode };
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    } catch {
      // Ignore storage quota / private mode failures gracefully
    }
  }, [items, promoCode]);

  const openDrawer = useCallback(() => setIsOpen(true), []);
  const closeDrawer = useCallback(() => setIsOpen(false), []);
  const toggleDrawer = useCallback(() => setIsOpen((v) => !v), []);

  const addItem = useCallback(
    (input: AddCartItemInput, options?: { openDrawer?: boolean }) => {
      const qtyToAdd = input.qty ?? 1;
      const key = makeItemKey(input.productId, input.finish, input.size);
      setItems((prev) => {
        const idx = prev.findIndex((item) => item.key === key);
        if (idx >= 0) {
          const next = [...prev];
          next[idx] = { ...next[idx], qty: next[idx].qty + qtyToAdd };
          return next;
        }
        return [
          ...prev,
          {
            key,
            productId: input.productId,
            name: input.name,
            image: input.image,
            isCutout: input.isCutout,
            finish: input.finish,
            size: input.size,
            price: input.price,
            qty: qtyToAdd,
          },
        ];
      });
      setLastAddedAt(Date.now());
      if (options?.openDrawer) {
        setIsOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, delta: number) => {
    setItems((prev) => {
      const idx = prev.findIndex((i) => i.key === key);
      if (idx < 0) return prev;
      const nextQty = prev[idx].qty + delta;
      if (nextQty <= 0) {
        return prev.filter((i) => i.key !== key);
      }
      const next = [...prev];
      next[idx] = { ...next[idx], qty: nextQty };
      return next;
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const applyPromoCode = useCallback((rawCode: string): boolean => {
    const normalized = rawCode.trim().toUpperCase();
    if (!normalized) {
      setPromoError('Enter a promo code to apply.');
      return false;
    }
    if (normalized in PROMO_CODES) {
      setPromoCode(normalized);
      setPromoError(null);
      return true;
    }
    setPromoError('Invalid code. Try ALTITUDE15 or TRAIL10.');
    return false;
  }, []);

  const removePromoCode = useCallback(() => {
    setPromoCode(null);
    setPromoError(null);
  }, []);

  const clearPromoError = useCallback(() => {
    setPromoError(null);
  }, []);

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.qty, 0),
    [items]
  );

  const discountRate = promoCode ? PROMO_CODES[promoCode]?.rate ?? 0 : 0;
  const promoLabel = promoCode ? PROMO_CODES[promoCode]?.label ?? null : null;
  const discountAmount = useMemo(
    () => Math.round(subtotal * discountRate * 100) / 100,
    [subtotal, discountRate]
  );

  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const amountToFreeShipping = Math.max(
    0,
    Math.round((FREE_SHIPPING_THRESHOLD - discountedSubtotal) * 100) / 100
  );
  const freeShippingProgress = Math.min(
    100,
    Math.round((discountedSubtotal / FREE_SHIPPING_THRESHOLD) * 100)
  );
  const shippingCost =
    items.length === 0 || discountedSubtotal >= FREE_SHIPPING_THRESHOLD
      ? 0
      : FLAT_SHIPPING_COST;
  const total = Math.round((discountedSubtotal + shippingCost) * 100) / 100;
  const totalQty = useMemo(
    () => items.reduce((sum, item) => sum + item.qty, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      isOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      promoCode,
      promoLabel,
      promoError,
      discountRate,
      discountAmount,
      applyPromoCode,
      removePromoCode,
      clearPromoError,
      subtotal,
      shippingCost,
      freeShippingThreshold: FREE_SHIPPING_THRESHOLD,
      amountToFreeShipping,
      freeShippingProgress,
      total,
      totalQty,
      lastAddedAt,
    }),
    [
      items,
      isOpen,
      openDrawer,
      closeDrawer,
      toggleDrawer,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      promoCode,
      promoLabel,
      promoError,
      discountRate,
      discountAmount,
      applyPromoCode,
      removePromoCode,
      clearPromoError,
      subtotal,
      shippingCost,
      amountToFreeShipping,
      freeShippingProgress,
      total,
      totalQty,
      lastAddedAt,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
