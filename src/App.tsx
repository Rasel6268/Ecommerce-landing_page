import { useCallback, useEffect, useState } from 'react';
import {
  type FinishId,
  type Product,
  type SizeOption,
} from './data/products';
import { SmoothScrollProvider } from './context/SmoothScrollContext';
import { CartProvider, useCart } from './context/CartContext';
import { ScrollProgress } from './components/ScrollProgress';
import { SiteHeader } from './components/SiteHeader';
import { HeroSection } from './components/HeroSection';
import { SocialProofMetrics } from './components/SocialProofMetrics';
import { ProductShowcase } from './components/ProductShowcase';
import { PinnedFeatureShowcase } from './components/PinnedFeatureShowcase';
import { ProductAnatomy } from './components/ProductAnatomy';
import { EnvironmentalShowcase } from './components/EnvironmentalShowcase';
import { ThermalComparison } from './components/ThermalComparison';
import { EditorialBento } from './components/EditorialBento';
import { OrderConfigurator } from './components/OrderConfigurator';
import { QuickViewModal } from './components/QuickViewModal';
import { SearchOverlay } from './components/SearchOverlay';
import { CartDrawer } from './components/CartDrawer';
import { StickyBuyBar } from './components/StickyBuyBar';

function LandingPageContent() {
  // Always open in light mode regardless of browser dark-mode preference
  const [theme, setTheme] = useState<'dark' | 'light'>('light');
  const [finish, setFinish] = useState<FinishId>('sage');
  const [size, setSize] = useState<SizeOption['size']>('950 ml');
  const [price, setPrice] = useState<number>(48);
  const [searchOpen, setSearchOpen] = useState<boolean>(false);
  const [quickViewState, setQuickViewState] = useState<{
    product: Product | null;
    finish?: FinishId;
  }>({ product: null });

  const { isOpen: drawerOpen } = useCart();

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Global Cmd/Ctrl + K search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleSelectSize = useCallback(
    (nextSize: SizeOption['size'], nextPrice: number) => {
      setSize(nextSize);
      setPrice(nextPrice);
    },
    []
  );

  const handleOpenQuickView = useCallback(
    (product: Product, selectedFinish?: FinishId) => {
      setQuickViewState({ product, finish: selectedFinish });
    },
    []
  );

  const handleCloseQuickView = useCallback(() => {
    setQuickViewState({ product: null });
  }, []);

  return (
    <>
      <div className="grain-overlay" aria-hidden="true" />
      <ScrollProgress />

      <SiteHeader
        theme={theme}
        onToggleTheme={handleToggleTheme}
        onOpenSearch={() => setSearchOpen(true)}
      />

      <main>
        <HeroSection finish={finish} onSelectFinish={setFinish} />
        <SocialProofMetrics />
        <ProductShowcase onQuickView={handleOpenQuickView} />
        <PinnedFeatureShowcase finish={finish} />
        <ProductAnatomy finish={finish} onSelectFinish={setFinish} />
        <EnvironmentalShowcase />
        <ThermalComparison />
        <EditorialBento />
        <OrderConfigurator
          finish={finish}
          size={size}
          price={price}
          onSelectFinish={setFinish}
          onSelectSize={handleSelectSize}
        />
      </main>

      <footer className="site-footer">
        <div className="container footer-inner">
          <span className="footer-brand">Material</span>
          <span className="footer-tag">Built for altitude.</span>
          <span className="footer-copy">© 2026 Material</span>
        </div>
      </footer>

      <StickyBuyBar
        finish={finish}
        size={size}
        price={price}
        onSelectFinish={setFinish}
        onSelectSize={handleSelectSize}
        suppressed={drawerOpen || searchOpen || quickViewState.product !== null}
      />

      <QuickViewModal
        product={quickViewState.product}
        initialFinish={quickViewState.finish}
        onClose={handleCloseQuickView}
      />

      <SearchOverlay
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectQuickView={(product) => handleOpenQuickView(product)}
      />

      <CartDrawer />
    </>
  );
}

export default function App() {
  return (
    <SmoothScrollProvider>
      <CartProvider>
        <LandingPageContent />
      </CartProvider>
    </SmoothScrollProvider>
  );
}
