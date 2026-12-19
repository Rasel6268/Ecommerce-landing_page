import { useEffect, useRef, type MouseEvent } from 'react';
import { gsap, prefersReducedMotion } from '../lib/gsap';
import { useCart } from '../context/CartContext';
import { useSmoothScroll } from '../context/SmoothScrollContext';

interface SiteHeaderProps {
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onOpenSearch: () => void;
}

export function SiteHeader({
  theme,
  onToggleTheme,
  onOpenSearch,
}: SiteHeaderProps) {
  const { totalQty, openDrawer, lastAddedAt } = useCart();
  const { scrollTo } = useSmoothScroll();
  const badgeRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    if (!lastAddedAt || !badgeRef.current || prefersReducedMotion()) return;
    const ctx = gsap.context(() => {
      gsap.fromTo(
        badgeRef.current,
        { scale: 1.55 },
        { scale: 1, duration: 0.45, ease: 'elastic.out(1, 0.45)' }
      );
    }, badgeRef);
    return () => ctx.revert();
  }, [lastAddedAt]);

  const handleAnchor = (e: MouseEvent<HTMLAnchorElement>, selector: string) => {
    e.preventDefault();
    scrollTo(selector, selector === '#hero' ? 0 : -64);
  };

  return (
    <header className="site-header" id="site-header">
      <div className="container header-inner">
        <a
          href="#hero"
          className="brand-lockup"
          aria-label="Material Flask Home"
          onClick={(e) => handleAnchor(e, '#hero')}
        >
          <svg
            className="brand-mark"
            width="24"
            height="15"
            viewBox="0 0 28 18"
            fill="none"
            aria-hidden="true"
          >
            <path
              d="M2 16L10.5 3L16 11.5L19.5 6.5L26 16H2Z"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
          </svg>
          <span className="brand-wordmark">Material</span>
        </a>

        <nav className="header-nav" aria-label="Primary">
          <a
            href="#collection"
            className="nav-link"
            onClick={(e) => handleAnchor(e, '#collection')}
          >
            Collection
          </a>
          <a
            href="#engineering"
            className="nav-link"
            onClick={(e) => handleAnchor(e, '#engineering')}
          >
            Engineering
          </a>
          <a
            href="#anatomy"
            className="nav-link"
            onClick={(e) => handleAnchor(e, '#anatomy')}
          >
            Anatomy
          </a>
          <a
            href="#showcase"
            className="nav-link"
            onClick={(e) => handleAnchor(e, '#showcase')}
          >
            Showcase
          </a>
          <a
            href="#order"
            className="nav-link"
            onClick={(e) => handleAnchor(e, '#order')}
          >
            Configure
          </a>

          <button
            type="button"
            className="search-trigger"
            id="search-trigger"
            aria-label="Search products (Command or Control K)"
            onClick={onOpenSearch}
          >
            <svg
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle
                cx="11"
                cy="11"
                r="7"
                stroke="currentColor"
                strokeWidth="2"
              />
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
            <span className="search-trigger-label">Search</span>
            <kbd className="search-kbd">⌘K</kbd>
          </button>

          <button
            type="button"
            className="icon-btn theme-toggle"
            id="theme-toggle"
            aria-label={`Switch to ${theme === 'light' ? 'dark' : 'light'} theme`}
            title="Switch light or dark theme"
            onClick={onToggleTheme}
          >
            <svg
              id="theme-icon-sun"
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="128" cy="128" r="56" stroke="currentColor" strokeWidth="18" />
              <line x1="128" y1="24" x2="128" y2="44" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="128" y1="212" x2="128" y2="232" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="24" y1="128" x2="44" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="212" y1="128" x2="232" y2="128" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="54" y1="54" x2="68" y2="68" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="188" y1="188" x2="202" y2="202" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="54" y1="202" x2="68" y2="188" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
              <line x1="188" y1="68" x2="202" y2="54" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
            </svg>
            <svg
              id="theme-icon-moon"
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <path
                d="M210.69 158.18A96.78 96.78 0 0 1 192 160 96.11 96.11 0 0 1 96 64a96.78 96.78 0 0 1 1.82-18.69A96.04 96.04 0 1 0 210.69 158.18Z"
                stroke="currentColor"
                strokeWidth="18"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>

          <button
            type="button"
            className="icon-btn bag-trigger"
            id="bag-trigger"
            aria-label={`Open order bag (${totalQty} items)`}
            onClick={openDrawer}
          >
            <svg
              width="19"
              height="19"
              viewBox="0 0 256 256"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="32"
                y="72"
                width="192"
                height="144"
                rx="16"
                stroke="currentColor"
                strokeWidth="18"
              />
              <path
                d="M88 72V64a40 40 0 0 1 80 0v8"
                stroke="currentColor"
                strokeWidth="18"
                strokeLinecap="round"
              />
            </svg>
            <span ref={badgeRef} className="bag-count" id="bag-count">
              {totalQty}
            </span>
          </button>
        </nav>
      </div>
    </header>
  );
}
