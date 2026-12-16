import { StoreProvider } from './shared/context/StoreContext.jsx';
import { HomeNavigation } from './modules/home-navigation/index.js';
import { CatalogSearch } from './modules/catalog-search/index.js';
import { ProductDetail } from './modules/product-detail/index.js';
import { CartCheckout } from './modules/cart-checkout/index.js';
import { AccountOrders } from './modules/account-orders/index.js';

export function App() {
  return (
    <StoreProvider>
      <main
        style={{
          fontFamily: 'var(--font-sans)',
          backgroundColor: 'var(--color-bg-page)',
          color: 'var(--color-text-primary)',
          minHeight: '100vh',
          padding: 'var(--space-6)',
        }}
      >
        <h1>ShopSphere</h1>
        <HomeNavigation />
        <CatalogSearch />
        <ProductDetail />
        <CartCheckout />
        <AccountOrders />
      </main>
    </StoreProvider>
  );
}

export default App;
