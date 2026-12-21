import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useStore } from '../../shared/context/StoreContext.jsx';
import { DeliveryModal } from './components/DeliveryModal.jsx';
import { DiscoveryGrid } from './components/DiscoveryGrid.jsx';
import { FilteredResultsSection } from './components/FilteredResultsSection.jsx';
import { Footer } from './components/Footer.jsx';
import { HeroCarousel } from './components/HeroCarousel.jsx';
import { ProductScroller } from './components/ProductScroller.jsx';
import { SecondaryNav } from './components/SecondaryNav.jsx';
import { SidebarDrawer } from './components/SidebarDrawer.jsx';
import { Toast } from './components/Toast.jsx';
import { TopHeader } from './components/TopHeader.jsx';
import {
  ALL_PRODUCTS,
  DEFAULT_LOCATION,
  LANGUAGES,
  matchesCategoryFilter,
} from './data/navigationData.js';
import { getDiscountPercent } from './utils/formatting.js';
import { STORAGE_KEYS, loadFromStorage, saveToStorage } from './utils/storage.js';

/**
 * @param {Object} [props]
 * @param {() => void} [props.onOpenCart]
 * @param {(section?: string) => void} [props.onOpenAccount]
 * @param {() => void} [props.onOpenOrders]
 * @param {(product: any) => void} [props.onSelectProduct]
 * @param {(query: string, category: string) => void} [props.onSearch]
 */
export function HomeNavigation({
  onOpenCart,
  onOpenAccount,
  onOpenOrders,
  onSelectProduct,
  onSearch,
} = {}) {
  const {
    cartCount,
    addToCart,
    searchQuery,
    setSearchQuery,
    user,
    isAuthenticated,
    login,
    logout,
  } = useStore();

  const [location, setLocation] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LOCATION, DEFAULT_LOCATION)
  );
  const [languageCode, setLanguageCode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.LANGUAGE, 'EN')
  );
  const [currencyCode, setCurrencyCode] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CURRENCY, 'USD')
  );

  // Persist cart count across reloads while keeping StoreContext live
  const [cartBaseOffset, setCartBaseOffset] = useState(() => {
    const saved = Number(loadFromStorage(STORAGE_KEYS.CART_COUNT, 0));
    return Number.isFinite(saved) && saved > 0 ? saved : 0;
  });
  const prevStoreCartCount = useRef(cartCount);
  const displayCartCount = cartBaseOffset + cartCount;

  const [searchCategory, setSearchCategory] = useState('All');
  const [activeFilter, setActiveFilter] = useState(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState('');
  const [cartBumping, setCartBumping] = useState(false);

  const toastTimerRef = useRef(null);
  const bumpTimerRef = useRef(null);

  // Sync persisted preferences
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
    // If StoreContext cart was explicitly cleared (e.g. checkout complete), reset persisted offset
    if (prevStoreCartCount.current > 0 && cartCount === 0) {
      setCartBaseOffset(0);
      saveToStorage(STORAGE_KEYS.CART_COUNT, 0);
    } else if (cartCount > 0 || cartBaseOffset === 0) {
      saveToStorage(STORAGE_KEYS.CART_COUNT, cartBaseOffset + cartCount);
    }
    prevStoreCartCount.current = cartCount;
  }, [cartCount, cartBaseOffset]);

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

  const todaysDeals = useMemo(() => {
    return [...ALL_PRODUCTS]
      .sort(
        (a, b) =>
          getDiscountPercent(b.price, b.discountPrice) -
          getDiscountPercent(a.price, a.discountPrice)
      )
      .slice(0, 12);
  }, []);

  const browsingHistoryPicks = useMemo(() => {
    return [...ALL_PRODUCTS]
      .sort((a, b) => (b.rating || 0) - (a.rating || 0) || (b.reviewCount || 0) - (a.reviewCount || 0))
      .slice(0, 12);
  }, []);

  const filteredProducts = useMemo(() => {
    if (!activeFilter) return [];
    const { category, query, mode } = activeFilter;
    return ALL_PRODUCTS.filter((product) => {
      if (category && !matchesCategoryFilter(product, category)) {
        return false;
      }
      if (query) {
        const needle = query.trim().toLowerCase();
        const haystack = `${product.title} ${product.brand} ${product.category}`.toLowerCase();
        if (!haystack.includes(needle)) return false;
      }
      if (mode === 'deals') {
        return getDiscountPercent(product.price, product.discountPrice) >= 15;
      }
      if (mode === 'bestsellers') {
        return (product.reviewCount || 0) >= 7000;
      }
      if (mode === 'new') {
        return product.tag === 'New Release';
      }
      return true;
    });
  }, [activeFilter]);

  const handleAddToCart = useCallback(
    (product) => {
      addToCart(product, 1);
      setCartBumping(true);
      if (bumpTimerRef.current) window.clearTimeout(bumpTimerRef.current);
      bumpTimerRef.current = window.setTimeout(() => setCartBumping(false), 260);
      const shortTitle = product.title.length > 38 ? `${product.title.slice(0, 38)}…` : product.title;
      showToast(`Added "${shortTitle}" to cart`);
    },
    [addToCart, showToast]
  );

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
      setCurrencyCode(code);
      showToast(`Currency switched to ${code}`);
    },
    [showToast]
  );

  const handleQuickFilter = useCallback(
    ({ id, label, filter }) => {
      if (filter?.action === 'footer') {
        scrollToElement('hn-footer');
        return;
      }
      setActiveFilter({
        id,
        label,
        category: filter?.category || null,
        mode: filter?.mode || null,
        query: '',
      });
      if (filter?.category) {
        setSearchCategory(filter.category === 'Mobiles' ? 'All' : filter.category);
      }
      scrollToElement('hn-results-section');
    },
    [scrollToElement]
  );

  const handleSubmitSearch = useCallback(
    (query, category) => {
      const trimmed = query.trim();
      const label = trimmed
        ? category !== 'All'
          ? `"${trimmed}" in ${category}`
          : `"${trimmed}"`
        : category !== 'All'
          ? category
          : 'All Products';

      setActiveFilter({
        id: 'search',
        label,
        category: category !== 'All' ? category : null,
        query: trimmed,
        mode: null,
      });
      onSearch?.(trimmed, category);
      scrollToElement('hn-results-section');
    },
    [onSearch, scrollToElement]
  );

  const handleSelectSuggestion = useCallback(
    (product) => {
      setSearchQuery(product.title);
      setActiveFilter({
        id: product.id,
        label: product.brand ? `${product.brand} — ${product.category}` : product.category,
        category: null,
        query: product.title,
        mode: null,
      });
      onSelectProduct?.(product);
      scrollToElement('hn-results-section');
    },
    [onSelectProduct, scrollToElement, setSearchQuery]
  );

  const handleResetHome = useCallback(() => {
    setActiveFilter(null);
    setSearchQuery('');
    setSearchCategory('All');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [setSearchQuery]);

  const handleOpenCart = useCallback(() => {
    if (onOpenCart) {
      onOpenCart();
    } else {
      showToast(`Cart has ${displayCartCount} ${displayCartCount === 1 ? 'item' : 'items'}`);
    }
  }, [displayCartCount, onOpenCart, showToast]);

  const handleOpenAccount = useCallback(
    (section = 'profile') => {
      if (onOpenAccount) {
        onOpenAccount(section);
      } else {
        showToast(
          section === 'wishlist'
            ? 'Opening Wish List'
            : isAuthenticated
              ? `Signed in as ${user?.name || 'Alex Morgan'}`
              : 'Sign in to access your account'
        );
      }
    },
    [isAuthenticated, onOpenAccount, showToast, user]
  );

  const handleOpenOrders = useCallback(() => {
    if (onOpenOrders) {
      onOpenOrders();
    } else {
      showToast('Viewing Returns & Orders');
    }
  }, [onOpenOrders, showToast]);

  const handleSignIn = useCallback(() => {
    login();
    showToast('Signed in as Alex Morgan');
  }, [login, showToast]);

  const handleSignOut = useCallback(() => {
    logout();
    showToast('Signed out of ShopSphere');
  }, [logout, showToast]);

  return (
    <div className="hn-root" data-module="home-navigation">
      <header className="hn-header">
        <TopHeader
          products={ALL_PRODUCTS}
          location={location}
          languageCode={languageCode}
          currencyCode={currencyCode}
          cartCount={displayCartCount}
          cartBumping={cartBumping}
          searchQuery={searchQuery}
          searchCategory={searchCategory}
          activeFilterId={activeFilter?.id || null}
          user={user}
          isAuthenticated={isAuthenticated}
          onResetHome={handleResetHome}
          onOpenDeliveryModal={() => setIsDeliveryModalOpen(true)}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onLanguageChange={handleLanguageChange}
          onSearchQueryChange={setSearchQuery}
          onSearchCategoryChange={setSearchCategory}
          onSubmitSearch={handleSubmitSearch}
          onSelectSuggestion={handleSelectSuggestion}
          onQuickLinkClick={handleQuickFilter}
          onSignIn={handleSignIn}
          onSignOut={handleSignOut}
          onOpenOrders={handleOpenOrders}
          onOpenCart={handleOpenCart}
          onOpenAccount={handleOpenAccount}
        />

        <SecondaryNav
          activeFilterId={activeFilter?.id || null}
          onOpenDrawer={() => setIsDrawerOpen(true)}
          onQuickLinkClick={handleQuickFilter}
        />
      </header>

      <HeroCarousel
        onSelectCategory={(category, label) =>
          handleQuickFilter({ id: category.toLowerCase(), label, filter: { category } })
        }
      />

      <main className="hn-main">
        <DiscoveryGrid
          isAuthenticated={isAuthenticated}
          user={user}
          onSelectFilter={handleQuickFilter}
          onSignIn={handleSignIn}
          onOpenAccount={handleOpenAccount}
        />

        <FilteredResultsSection
          activeFilterLabel={activeFilter?.label || ''}
          products={filteredProducts}
          currencyCode={currencyCode}
          onClearFilter={() => {
            setActiveFilter(null);
            setSearchQuery('');
          }}
          onAddToCart={handleAddToCart}
          onSelectProduct={onSelectProduct}
        />

        <ProductScroller
          id="hn-todays-deals"
          title="Today's Deals"
          actionLabel="See all deals"
          products={todaysDeals}
          currencyCode={currencyCode}
          onActionClick={() =>
            handleQuickFilter({
              id: 'deals',
              label: "Today's Deals",
              filter: { mode: 'deals' },
            })
          }
          onAddToCart={handleAddToCart}
          onSelectProduct={onSelectProduct}
        />

        <ProductScroller
          id="hn-browsing-history"
          title="Inspired by your browsing history"
          actionLabel="View best sellers"
          products={browsingHistoryPicks}
          currencyCode={currencyCode}
          onActionClick={() =>
            handleQuickFilter({
              id: 'best-sellers',
              label: 'Best Sellers',
              filter: { mode: 'bestsellers' },
            })
          }
          onAddToCart={handleAddToCart}
          onSelectProduct={onSelectProduct}
        />
      </main>

      <Footer
        languageCode={languageCode}
        currencyCode={currencyCode}
        onLanguageChange={handleLanguageChange}
        onCurrencyChange={handleCurrencyChange}
        onFooterLinkClick={(label) => showToast(`Selected "${label}"`)}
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
        onOpenAccount={handleOpenAccount}
        onOpenCustomerService={() => scrollToElement('hn-footer')}
        onSignIn={handleSignIn}
        onSignOut={handleSignOut}
      />

      <DeliveryModal
        isOpen={isDeliveryModalOpen}
        currentLocation={location}
        onClose={() => setIsDeliveryModalOpen(false)}
        onSelectLocation={handleSelectLocation}
      />

      <Toast message={toastMessage} />
    </div>
  );
}

export default HomeNavigation;
