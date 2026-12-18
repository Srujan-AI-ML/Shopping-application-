import { useEffect, useState } from 'react';
import { Badge, Button } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { ProfileDetails } from './ProfileDetails.jsx';
import { AddressManager } from './AddressManager.jsx';
import { WishlistGrid } from './WishlistGrid.jsx';
import { OrdersHistory } from './OrdersHistory.jsx';
import {
  getUserAddresses,
  getUserProfile,
  saveUserAddresses,
} from '../utils/accountStorage.js';
import { getInitialOrdersForUser, saveUserOrders } from '../utils/orderData.js';

function getInitials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'SS';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AccountDashboard({ onSignOut }) {
  const { user, logout, cartCount, wishlist } = useStore();
  const [activeTab, setActiveTab] = useState('all');
  const [addresses, setAddresses] = useState(() => getUserAddresses(user));
  const [orders, setOrders] = useState(() => getInitialOrdersForUser(user));
  const [profileMeta, setProfileMeta] = useState(() => getUserProfile(user));

  useEffect(() => {
    setAddresses(getUserAddresses(user));
    setOrders(getInitialOrdersForUser(user));
    setProfileMeta(getUserProfile(user));
  }, [user?.id, user?.email]);

  const handleAddressesChange = (nextAddresses) => {
    setAddresses(nextAddresses);
    if (user?.id) {
      saveUserAddresses(user.id, nextAddresses);
    }
  };

  const handleOrdersChange = (nextOrders) => {
    setOrders(nextOrders);
    if (user?.id) {
      saveUserOrders(user.id, nextOrders);
    }
  };

  const handleLogout = () => {
    logout();
    onSignOut?.();
  };

  const showProfile = activeTab === 'all' || activeTab === 'profile';
  const showAddresses = activeTab === 'all' || activeTab === 'addresses';
  const showWishlist = activeTab === 'all' || activeTab === 'wishlist';
  const showOrders = activeTab === 'all' || activeTab === 'orders';

  return (
    <div className="ao-dashboard">
      <header className="ao-header-card">
        <div className="ao-header-top">
          <div className="ao-identity">
            <div className="ao-avatar" aria-hidden="true">
              {getInitials(user?.name)}
            </div>
            <div>
              <div className="ao-user-name-row">
                <h2 className="ao-user-name">{user?.name || 'ShopSphere Member'}</h2>
                <Badge tone="success">Verified Account</Badge>
              </div>
              <p className="ao-user-email">
                {user?.email} • Member since {profileMeta.memberSince}
              </p>
            </div>
          </div>

          <div className="ao-header-actions">
            <Button
              type="button"
              variant="outline"
              size="md"
              className="ao-signout-btn"
              onClick={handleLogout}
            >
              Sign Out
            </Button>
          </div>
        </div>

        <div className="ao-stats-grid">
          <div className="ao-stat-tile">
            <div className="ao-stat-label">Saved Addresses</div>
            <div className="ao-stat-value">{addresses.length}</div>
          </div>
          <div className="ao-stat-tile">
            <div className="ao-stat-label">Saved Wishlist</div>
            <div className="ao-stat-value">{wishlist.length}</div>
          </div>
          <div className="ao-stat-tile">
            <div className="ao-stat-label">Past Orders</div>
            <div className="ao-stat-value">{orders.length}</div>
          </div>
          <div className="ao-stat-tile">
            <div className="ao-stat-label">Cart Items</div>
            <div className="ao-stat-value">{cartCount}</div>
          </div>
        </div>
      </header>

      <nav className="ao-nav-bar" aria-label="Account sections">
        <button
          type="button"
          className={`ao-nav-pill ${activeTab === 'all' ? 'ao-nav-pill--active' : ''}`.trim()}
          onClick={() => setActiveTab('all')}
        >
          Overview
        </button>
        <button
          type="button"
          className={`ao-nav-pill ${activeTab === 'profile' ? 'ao-nav-pill--active' : ''}`.trim()}
          onClick={() => setActiveTab('profile')}
        >
          Profile Details
        </button>
        <button
          type="button"
          className={`ao-nav-pill ${activeTab === 'addresses' ? 'ao-nav-pill--active' : ''}`.trim()}
          onClick={() => setActiveTab('addresses')}
        >
          Saved Addresses
          <span className="ao-nav-count">{addresses.length}</span>
        </button>
        <button
          type="button"
          className={`ao-nav-pill ${activeTab === 'wishlist' ? 'ao-nav-pill--active' : ''}`.trim()}
          onClick={() => setActiveTab('wishlist')}
        >
          Saved Wishlist
          <span className="ao-nav-count">{wishlist.length}</span>
        </button>
        <button
          type="button"
          className={`ao-nav-pill ${activeTab === 'orders' ? 'ao-nav-pill--active' : ''}`.trim()}
          onClick={() => setActiveTab('orders')}
        >
          Past Orders
          <span className="ao-nav-count">{orders.length}</span>
        </button>
      </nav>

      {showProfile && (
        <ProfileDetails onProfileSaved={(updated) => setProfileMeta(updated)} />
      )}

      {showAddresses && (
        <AddressManager
          user={user}
          addresses={addresses}
          onAddressesChange={handleAddressesChange}
        />
      )}

      {showWishlist && <WishlistGrid />}

      {showOrders && (
        <OrdersHistory
          user={user}
          orders={orders}
          onOrdersChange={handleOrdersChange}
        />
      )}
    </div>
  );
}

export default AccountDashboard;
