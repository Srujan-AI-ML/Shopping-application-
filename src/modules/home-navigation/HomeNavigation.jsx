import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../shared/context/StoreContext.jsx';
import { DeliveryModal } from './components/DeliveryModal.jsx';
import { DiscoveryGrid } from './components/DiscoveryGrid.jsx';
import { Footer } from './components/Footer.jsx';
import { HeroCarousel } from './components/HeroCarousel.jsx';
import { ProductScroller } from './components/ProductScroller.jsx';
import { SecondaryNav } from './components/SecondaryNav.jsx';
import { SidebarDrawer } from './components/SidebarDrawer.jsx';
import { Toast } from './components/Toast.jsx';
import { TopHeader } from './components/TopHeader.jsx';
import { DEFAULT_LOCATION, LANGUAGES } from './data/navigationData.js';
import { getDiscountPercent } from './utils/formatting.js';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './utils/storage.js';

/**
 * Layer 2 — Persistent Global Shell for logged-in Norment pages.
 * Renders ONE unified TopHeader + SecondaryNav, main content slot, ONE Footer,
 * SidebarDrawer, DeliveryModal, and Toast notifications.
 */
export function HomeShell({
  children,
  activeFilterId = null,
  onNavigateHome,
  onNavigateCatalog,
  onNavigateAccount,
  onNavigateOrders,
  onNavigateCart,
  onSelectProduct,
  onSignOut,
  currencyCode: externalCurrencyCode,
  onCurrencyChange: externalOnCurrencyChange,
}) {
  const {
    products,
    categories,
    cartCount,
    searchQuery,
    setSearchQuery,
    user,
    isAuthenticated,
    logout,
  } = useStore();

  const [location, setLocation] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LOCATION, DEFAULT_LOCATION)
  );
  const [languageCode, setLanguageCode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LANGUAGE, 'EN')
  );
  const [internalCurrencyCode, setInternalCurrencyCode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENCY, 'INR')
  );
  const currencyCode = externalCurrencyCode || internalCurrencyCode;

  const [searchCategory, setSearchCategory] = useState('All');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [cartBumping, setCartBumping] = useState(false);

  const prevCartCountRef = useRef(cartCount);
  const toastTimerRef = useRef(null);
  const bumpTimerRef = useRef(null);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LOCATION, location);
  }, [location]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.LANGUAGE, languageCode);
  }, [languageCode]);

  useEffect(() => {
    saveToStorage(STORAGE_KEYS.CURRENCY, currencyCode);
  }, [currencyCode]);

  useEffect(() => {
    if (cartCount > prevCartCountRef.current) {
      setCartBumping(true);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = window.setTimeout(() => setCartBumping(false), 260);
    }
    prevCartCountRef.current = cartCount;
  }, [cartCount]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage('');
    }, 2600);
  }, []);

  const scrollToElement = useCallback((elementId) => {
    window.setTimeout(() => {
      const target = document.getElementById(elementId);
      if (target) {
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    }, 40);
  }, []);

  const handleSelectLocation = useCallback(
    (nextLocation) => {
      setLocation(nextLocation);
      showToast(`Delivery location updated to ${nextLocation.city} ${nextLocation.postalCode}`);
    },
    [showToast]
  );

  const handleLanguageChange = useCallback(
    (code) => {
      setLanguageCode(code);
      const lang = LANGUAGES.find((item) => item.code === code);
      showToast(`Language updated to ${lang ? lang.label : code}`);
    },
    [showToast]
  );

  const handleCurrencyChange = useCallback(
    (code) => {
      if (externalOnCurrencyChange) {
        externalOnCurrencyChange(code);
      } else {
        setInternalCurrencyCode(code);
      }
      showToast(`Currency switched to ${code}`);
    },
    [externalOnCurrencyChange, showToast]
  );

  const handleQuickFilter = useCallback(
    ({ filter }) => {
      if (filter?.action === 'footer') {
        scrollToElement('hn-footer');
        return;
      }
      onNavigateCatalog?.({
        category: filter?.category || 'All',
        mode: filter?.mode || '',
        q: '',
      });
    },
    [onNavigateCatalog, scrollToElement]
  );

  const handleSubmitSearch = useCallback(
    (query, category) => {
      const trimmed = String(query || '').trim();
      setSearchQuery(trimmed);
      onNavigateCatalog?.({
        q: trimmed,
        category: category || 'All',
        mode: '',
      });
    },
    [onNavigateCatalog, setSearchQuery]
  );

  const handleSelectSuggestion = useCallback(
    (product) => {
      onSelectProduct?.(product);
    },
    [onSelectProduct]
  );

  const handleResetHome = useCallback(() => {
    setSearchQuery('');
    setSearchCategory('All');
    onNavigateHome?.();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [onNavigateHome, setSearchQuery]);

  const handleSignOut = useCallback(() => {
    logout();
    onSignOut?.();
  }, [logout, onSignOut]);

  return (
    <div className="hn-root" data-module="home-navigation">
      <header className="hn-header">
        <TopHeader
          products={products}
          categories={categories}
          location={location}
          languageCode={languageCode}
          currencyCode={currencyCode}
          cartCount={cartCount}
          cartBumping={cartBumping}
          searchQuery={searchQuery}
          searchCategory={searchCategory}
          activeFilterId={activeFilterId}
          user={user}
          isAuthenticated={isAuthenticated}
          onResetHome={handleResetHome}
          onOpenCatalog={() => onNavigateCatalog?.({ category: 'All', q: '', mode: '' })}
          onOpenDeliveryModal={() => setIsDeliveryModalOpen(true)}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onLanguageChange={handleLanguageChange}
          onSearchQueryChange={setSearchQuery}
          onSearchCategoryChange={setSearchCategory}
          onSubmitSearch={handleSubmitSearch}
          onSelectSuggestion={handleSelectSuggestion}
          onQuickLinkClick={handleQuickFilter}
          onSignIn={() => onNavigateAccount?.('profile')}
          onSignOut={handleSignOut}
          onOpenOrders={() => onNavigateOrders?.()}
          onOpenCart={() => onNavigateCart?.()}
          onOpenAccount={(section) => onNavigateAccount?.(section)}
        />

        <SecondaryNav
          activeFilterId={activeFilterId}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onQuickLinkClick={handleQuickFilter}
        />
      </header>

      <div className="hn-shell-body">{children}</div>

      <Footer
        languageCode={languageCode}
        currencyCode={currencyCode}
        onLanguageChange={handleLanguageChange}
        onCurrencyChange={handleCurrencyChange}
        onFooterLinkClick={(label) => {
          if (label === 'Your Account') onNavigateAccount?.('profile');
          else if (label === 'Track Your Package' || label === 'Returns & Replacements') onNavigateOrders?.();
          else showToast(`Selected "${label}"`);
        }}
        onResetHome={handleResetHome}
      />

      <SidebarDrawer
        isOpen={isDrawerOpen}
        user={user}
        isAuthenticated={isAuthenticated}
        languageCode={languageCode}
        onClose={() => setIsDrawerOpen(false)}
        onSelectFilter={handleQuickFilter}
        onSelectLanguage={handleLanguageChange}
        onOpenAccount={(section) => onNavigateAccount?.(section)}
        onOpenCustomerService={() => scrollToElement('hn-footer')}
        onSignIn={() => onNavigateAccount?.('profile')}
        onSignOut={handleSignOut}
      />

      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        currentLocation={location}
        userAddresses={user?.addresses || []}
        onClose={() => setIsDeliveryModalOpen(false)}
        onSelectLocation={handleSelectLocation}
      />

      <Toast message={toastMessage} />
    </div>
  );
}

/**
 * Layer 3 — Home Page content powered by live Supabase catalog via StoreContext.
 * Displays HeroCarousel, DiscoveryGrid category cards, Today's Deals, and Featured/Best Sellers.
 */
export function HomeNavigation({
  onSelectCategory,
  onSelectCollection,
  onSelectProduct,
  onOpenAccount,
  currencyCode = 'INR',
} = {}) {
  const { products, productsLoading, addToCart, user, isAuthenticated } = useStore();
  const [toastMessage, setToastMessage] = useState('');
  const toastTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const showToast = useCallback((message) => {
    setToastMessage(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToastMessage(''), 2400);
  }, []);

  const todaysDeals = useMemo(() => {
    const discounted = products.filter(
      (p) => typeof p.discountPrice === 'number' && p.discountPrice < p.price
    );
    const pool = discounted.length >= 6 ? discounted : products;
    return [...pool]
      .sort(
        (a, b) =>
          getDiscountPercent(b.price, b.discountPrice) -
          getDiscountPercent(a.price, a.discountPrice)
      )
      .slice(0, 12);
  }, [products]);

  const featuredProducts = useMemo(() => {
    return [...products]
      .sort(
        (a, b) =>
          (b.isBestSeller ? 1 : 0) - (a.isBestSeller ? 1 : 0) ||
          (b.rating || 0) - (a.rating || 0) ||
          (b.reviewCount || 0) - (a.reviewCount || 0)
      )
      .slice(0, 12);
  }, [products]);

  const handleAddToCart = useCallback(
    (product) => {
      addToCart(product, 1);
      const shortTitle =
        product.title.length > 38 ? `${product.title.slice(0, 38)}…` : product.title;
      showToast(`Added "${shortTitle}" to cart`);
    },
    [addToCart, showToast]
  );

  const handleDiscoveryFilter = useCallback(
    ({ filter }) => {
      if (filter?.mode) {
        onSelectCollection?.(filter.mode);
      } else if (filter?.category) {
        onSelectCategory?.(filter.category);
      } else {
        onSelectCategory?.('All');
      }
    },
    [onSelectCategory, onSelectCollection]
  );

  return (
    <div className="hn-home-content" data-module="home-navigation-content">
      <HeroCarousel
        onSelectCategory={(category) => onSelectCategory?.(category)}
      />

      <main className="hn-main">
        <DiscoveryGrid
          isAuthenticated={isAuthenticated}
          user={user}
          onSelectFilter={handleDiscoveryFilter}
          onSignIn={() => onOpenAccount?.('profile')}
          onOpenAccount={(section) => onOpenAccount?.(section)}
        />

        {productsLoading && products.length === 0 ? (
          <section className="hn-scroller-section" aria-label="Loading catalog">
            <p style={{ margin: 0, color: '#565959', fontSize: '0.95rem' }}>
              Loading live Norment catalog from Supabase...
            </p>
          </section>
        ) : (
          <>
            <ProductScroller
              id="hn-todays-deals"
              title="Today's Deals"
              actionLabel="See all deals"
              products={todaysDeals}
              currencyCode={currencyCode}
              onActionClick={() => onSelectCollection?.('deals')}
              onAddToCart={handleAddToCart}
              onSelectProduct={onSelectProduct}
            />

            <ProductScroller
              id="hn-browsing-history"
              title="Featured & Best Sellers"
              actionLabel="View best sellers"
              products={featuredProducts}
              currencyCode={currencyCode}
              onActionClick={() => onSelectCollection?.('bestsellers')}
              onAddToCart={handleAddToCart}
              onSelectProduct={onSelectProduct}
            />
          </>
        )}
      </main>

      <Toast message={toastMessage} />
    </div>
  );
}

export default HomeNavigation;
