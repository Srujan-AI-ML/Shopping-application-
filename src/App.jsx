import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { StoreProvider, useStore } from './shared/context/StoreContext.jsx';
import { HomeNavigation, HomeShell } from './modules/home-navigation/index.js';
import { BrandLogo } from './modules/home-navigation/components/Icons.jsx';
import { CatalogSearchPage } from './modules/catalog-search/index.js';
import { ProductDetail } from './modules/product-detail/index.js';
import { CartCheckoutPage } from './modules/cart-checkout/index.js';
import { AccountOrders, AuthForms } from './modules/account-orders/index.js';

function parseLocationRoute() {
  const pathname = window.location.pathname || '/';
  const params = new URLSearchParams(window.location.search || '');
  return { pathname, params, search: window.location.search || '' };
}

function buildCatalogUrl({
  q = '',
  category = '',
  mode = '',
  sort = '',
  page = '',
  minPrice = '',
  maxPrice = '',
  minRating = '',
  inStock = '',
  brands = '',
} = {}) {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (category && category !== 'All') params.set('category', category);
  if (mode) params.set('mode', mode);
  if (sort && sort !== 'featured') params.set('sort', sort);
  if (page && page !== '1') params.set('page', page);
  if (minPrice !== '' && minPrice !== undefined) params.set('minPrice', String(minPrice));
  if (maxPrice !== '' && maxPrice !== undefined) params.set('maxPrice', String(maxPrice));
  if (minRating && Number(minRating) > 0) params.set('minRating', String(minRating));
  if (inStock) params.set('inStock', '1');
  if (brands) params.set('brands', brands);
  const qs = params.toString();
  return qs ? `/catalog?${qs}` : '/catalog';
}

function AuthGateScreen({ onAuthenticated }) {
  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: '#f3f4f6',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '24px 16px',
      }}
    >
      <div
        style={{
          backgroundColor: '#131921',
          padding: '12px 24px',
          borderRadius: '10px',
          marginBottom: '20px',
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          boxShadow: '0 4px 14px rgba(19, 25, 33, 0.14)',
        }}
      >
        <BrandLogo />
      </div>

      <div style={{ width: '100%', maxWidth: '460px' }}>
        <AuthForms
          initialMode="signin"
          onAuthSuccess={(signedInUser) => {
            onAuthenticated?.(signedInUser);
          }}
        />
      </div>
    </div>
  );
}

function NormentRouterApp() {
  const { isAuthenticated, authLoading, setSearchQuery } = useStore();
  const [route, setRoute] = useState(parseLocationRoute);
  const [buyNowItem, setBuyNowItem] = useState(null);
  const [currencyCode, setCurrencyCode] = useState('INR');

  const navigate = useCallback(
    (to, { replace = false, clearBuyNow = true } = {}) => {
      if (clearBuyNow) {
        setBuyNowItem(null);
      }
      const currentFull = `${window.location.pathname}${window.location.search}`;
      if (currentFull !== to) {
        if (replace) {
          window.history.replaceState({}, '', to);
        } else {
          window.history.pushState({}, '', to);
        }
      }
      setRoute(parseLocationRoute());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    },
    []
  );

  useEffect(() => {
    const handlePopState = () => {
      setRoute(parseLocationRoute());
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep StoreContext searchQuery synced when navigating to /catalog?q=...
  useEffect(() => {
    if (route.pathname === '/catalog' || route.pathname === '/search') {
      const qParam = route.params.get('q') || '';
      setSearchQuery(qParam);
    }
  }, [route.pathname, route.search, setSearchQuery]);

  // Redirect /login to / automatically once authenticated
  useEffect(() => {
    if (isAuthenticated && route.pathname === '/login') {
      navigate('/', { replace: true });
    }
  }, [isAuthenticated, route.pathname, navigate]);

  const handleCatalogUrlSync = useCallback((filterState) => {
    if (
      window.location.pathname !== '/catalog' &&
      window.location.pathname !== '/search'
    ) {
      return;
    }
    const nextUrl = buildCatalogUrl(filterState);
    const currentFull = `${window.location.pathname}${window.location.search}`;
    if (currentFull !== nextUrl) {
      window.history.replaceState({}, '', nextUrl);
    }
  }, []);

  const handleNavigateCatalog = useCallback(
    ({ q = '', category = 'All', mode = '' } = {}) => {
      setSearchQuery(q || '');
      navigate(buildCatalogUrl({ q, category, mode }));
    },
    [navigate, setSearchQuery]
  );

  const handleSelectProduct = useCallback(
    (product) => {
      if (!product?.id) return;
      navigate(`/product/${encodeURIComponent(product.id)}`);
    },
    [navigate]
  );

  const handleBuyNow = useCallback(
    (item) => {
      setBuyNowItem(item);
      navigate('/checkout', { clearBuyNow: false });
    },
    [navigate]
  );

  const catalogParams = useMemo(() => {
    const p = route.params;
    const brandsRaw = p.get('brands') || '';
    return {
      initialQuery: p.get('q') || '',
      initialCategory: p.get('category') || 'All',
      initialMode: p.get('mode') || '',
      initialSort: p.get('sort') || 'featured',
      initialPage: Number(p.get('page')) || 1,
      initialMinPrice: p.get('minPrice') || '',
      initialMaxPrice: p.get('maxPrice') || '',
      initialMinRating: Number(p.get('minRating')) || 0,
      initialInStock: p.get('inStock') === '1',
      initialBrands: brandsRaw ? brandsRaw.split(',').filter(Boolean) : [],
    };
  }, [route.params]);

  if (authLoading) {
    return (
      <div
        style={{
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: '#f3f4f6',
          color: '#131921',
          fontFamily: 'var(--font-sans)',
          fontSize: '1rem',
          fontWeight: 600,
        }}
      >
        Loading Norment...
      </div>
    );
  }

  // Layer 1 — Mandatory Authentication Gate (Logged-out users only see Sign In / Create Account)
  if (!isAuthenticated) {
    return (
      <AuthGateScreen
        onAuthenticated={() => {
          navigate('/', { replace: true });
        }}
      />
    );
  }

  // Determine Layer 3-7 page content inside Layer 2 Persistent Shell
  const path = route.pathname;
  let activeFilterId = null;
  let pageContent = null;

  if (path === '/catalog' || path === '/search') {
    if (catalogParams.initialMode === 'deals') activeFilterId = 'deals';
    else if (catalogParams.initialMode === 'bestsellers') activeFilterId = 'best-sellers';

    pageContent = (
      <div style={{ maxWidth: '1480px', margin: '0 auto', padding: '16px 20px 36px' }}>
        <CatalogSearchPage
          hideSearchHeader
          initialCategory={catalogParams.initialCategory}
          initialQuery={catalogParams.initialQuery}
          initialMode={catalogParams.initialMode}
          initialSort={catalogParams.initialSort}
          initialPage={catalogParams.initialPage}
          initialMinPrice={catalogParams.initialMinPrice}
          initialMaxPrice={catalogParams.initialMaxPrice}
          initialMinRating={catalogParams.initialMinRating}
          initialInStock={catalogParams.initialInStock}
          initialBrands={catalogParams.initialBrands}
          onUrlSync={handleCatalogUrlSync}
          onSelectProduct={handleSelectProduct}
        />
      </div>
    );
  } else if (path.startsWith('/product/')) {
    const productId = decodeURIComponent(path.replace(/^\/product\//, '').split('/')[0] || '');
    pageContent = (
      <div style={{ maxWidth: '1280px', margin: '0 auto', padding: '24px 20px 44px' }}>
        <ProductDetail
          productId={productId}
          onBuyNow={handleBuyNow}
          onBackToCatalog={() => navigate('/catalog')}
        />
      </div>
    );
  } else if (path === '/account' || path === '/orders') {
    const tabParam =
      path === '/orders' ? 'orders' : route.params.get('tab') || 'all';
    pageContent = (
      <div style={{ maxWidth: '1320px', margin: '0 auto', padding: '20px 20px 44px' }}>
        <AccountOrders initialTab={tabParam} />
      </div>
    );
  } else if (path === '/cart' || path === '/checkout') {
    const initialView = path === '/checkout' ? 'checkout' : 'cart';
    pageContent = (
      <div style={{ maxWidth: '1380px', margin: '0 auto', padding: '16px 20px 44px' }}>
        <CartCheckoutPage
          initialView={initialView}
          buyNowItem={path === '/checkout' ? buyNowItem : null}
          onContinueShopping={() => navigate('/')}
          onViewOrders={() => navigate('/orders')}
        />
      </div>
    );
  } else {
    // Layer 3 — Home Page (/)
    pageContent = (
      <HomeNavigation
        currencyCode={currencyCode}
        onSelectCategory={(category) => handleNavigateCatalog({ category })}
        onSelectCollection={(mode) => handleNavigateCatalog({ mode })}
        onSelectProduct={handleSelectProduct}
        onOpenAccount={(section) =>
          navigate(section === 'wishlist' ? '/account?tab=wishlist' : '/account')
        }
      />
    );
  }

  // Layer 2 — Persistent Global Shell (Logged-In Only)
  return (
    <HomeShell
      activeFilterId={activeFilterId}
      currencyCode={currencyCode}
      onCurrencyChange={setCurrencyCode}
      onNavigateHome={() => navigate('/')}
      onNavigateCatalog={handleNavigateCatalog}
      onNavigateAccount={(section) =>
        navigate(section === 'wishlist' ? '/account?tab=wishlist' : '/account')
      }
      onNavigateOrders={() => navigate('/orders')}
      onNavigateCart={() => navigate('/cart')}
      onSelectProduct={handleSelectProduct}
      onSignOut={() => navigate('/login', { replace: true })}
    >
      {pageContent}
    </HomeShell>
  );
}

export function App() {
  return (
    <StoreProvider>
      <NormentRouterApp />
    </StoreProvider>
  );
}

export default App;
