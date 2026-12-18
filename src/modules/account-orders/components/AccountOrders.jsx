import { useEffect, useRef, useState } from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { AuthForms } from './AuthForms.jsx';
import { AccountDashboard } from './AccountDashboard.jsx';
import { DEMO_USER_ID } from '../utils/accountStorage.js';
import { getSampleWishlistProducts } from '../utils/orderData.js';

export function AccountOrders() {
  const { isAuthenticated, user, wishlist, toggleWishlist } = useStore();
  const [authBanner, setAuthBanner] = useState(null);
  const seededWishlistRef = useRef(false);

  // Pre-populate sample wishlist items once for the default demo account if wishlist starts empty.
  useEffect(() => {
    if (
      !seededWishlistRef.current &&
      isAuthenticated &&
      user?.id === DEMO_USER_ID &&
      wishlist.length === 0
    ) {
      seededWishlistRef.current = true;
      getSampleWishlistProducts().forEach((product) => {
        toggleWishlist(product);
      });
    }
  }, [isAuthenticated, user?.id, wishlist.length, toggleWishlist]);

  const handleAuthSuccess = (signedInUser) => {
    setAuthBanner({
      tone: 'success',
      message: `Welcome, ${signedInUser?.name || user?.name || 'Member'}! You are now signed in.`,
    });
  };

  const handleSignOut = () => {
    setAuthBanner({
      tone: 'info',
      message: 'You have signed out. Sign in or create a new account to continue.',
    });
  };

  return (
    <section
      className="ao-module"
      data-module="account-orders"
      aria-label="Account and Orders"
    >
      <div className="ao-container">
        {authBanner && (
          <div
            className={`ao-alert ao-alert--${authBanner.tone}`}
            role="status"
            style={{ marginBottom: 'var(--space-4)' }}
          >
            <span>{authBanner.message}</span>
            <button
              type="button"
              className="ao-alert-dismiss"
              aria-label="Dismiss message"
              onClick={() => setAuthBanner(null)}
            >
              ✕
            </button>
          </div>
        )}

        {isAuthenticated ? (
          <AccountDashboard onSignOut={handleSignOut} />
        ) : (
          <AuthForms onAuthSuccess={handleAuthSuccess} />
        )}
      </div>
    </section>
  );
}

export default AccountOrders;
