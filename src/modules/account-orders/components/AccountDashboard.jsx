import { useEffect, useState } from 'react';
import { Badge, Button } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { fetchOrders } from '../../../shared/utils/api.js';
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
  if (parts.length === 0) return 'NM';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function mapMongoOrderToHistoryItem(mongoOrder) {
  const addr = mongoOrder.shippingAddress || {};
  const paymentLabel =
    mongoOrder.paymentDetails?.maskedCard
      ? `${mongoOrder.paymentDetails.cardNetwork || 'Card'} ${mongoOrder.paymentDetails.maskedCard}`
      : mongoOrder.paymentDetails?.upiId
      ? `UPI (${mongoOrder.paymentDetails.upiId})`
      : mongoOrder.paymentDetails?.bankName
      ? `Net Banking (${mongoOrder.paymentDetails.bankName})`
      : mongoOrder.paymentMethod || 'Order';

  const placedDate = mongoOrder.createdAt
    ? new Date(mongoOrder.createdAt).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : 'Recent';

  return {
    id: mongoOrder.orderId,
    placedDate,
    deliveryEstimate: mongoOrder.estimatedDelivery
      ? `Estimated delivery: ${mongoOrder.estimatedDelivery}`
      : 'Order confirmed',
    status: mongoOrder.status || 'Ordered',
    carrier: 'Norment Logistics',
    trackingNumber: 'Pending carrier scan',
    paymentMethod: paymentLabel,
    shippingTo: `${addr.fullName || ''} — ${addr.flatBuilding || ''}, ${addr.areaStreet || ''}, ${addr.city || ''}, ${addr.state || ''} ${addr.pincode || ''}`.trim(),
    items: (mongoOrder.items || []).map((item) => ({
      product: {
        id: item.productId,
        title: item.title,
        brand: '',
        price: item.price,
        discountPrice: item.price,
        images: item.image ? [item.image] : [],
      },
      quantity: item.quantity,
      selectedVariants: item.variant || {},
      unitPrice: item.price,
      lineTotal: Number((item.price * item.quantity).toFixed(2)),
    })),
    subtotal: mongoOrder.pricing?.subtotal ?? 0,
    shipping: mongoOrder.pricing?.delivery ?? 0,
    tax: mongoOrder.pricing?.gst ?? 0,
    total: mongoOrder.pricing?.total ?? 0,
    stepDetails: {
      Ordered: `${placedDate} — Order confirmed`,
      Shipped: 'Pending warehouse dispatch',
      'Out for Delivery': 'Pending',
      Delivered: 'Pending',
    },
  };
}

export function AccountDashboard({ onSignOut, initialTab = 'all' }) {
  const { user, logout, cartCount, wishlist, isBackendAuthenticated } = useStore();
  const [activeTab, setActiveTab] = useState(initialTab || 'all');

  useEffect(() => {
    setActiveTab(initialTab || 'all');
  }, [initialTab]);
  const [addresses, setAddresses] = useState(() => getUserAddresses(user));
  const [orders, setOrders] = useState(() => getInitialOrdersForUser(user));
  const [profileMeta, setProfileMeta] = useState(() => getUserProfile(user));

  useEffect(() => {
    setAddresses(
      Array.isArray(user?.addresses) && user.addresses.length > 0
        ? user.addresses
        : getUserAddresses(user)
    );
    setProfileMeta(
      user?.isBackendAuth
        ? {
            phone: user.phone || '',
            memberSince: user.memberSince || '2026',
            deliveryNote: '',
            orderNotifications: true,
          }
        : getUserProfile(user)
    );

    if (isBackendAuthenticated) {
      let cancelled = false;
      fetchOrders()
        .then((res) => {
          if (!cancelled && Array.isArray(res?.orders)) {
            setOrders(res.orders.map(mapMongoOrderToHistoryItem));
          }
        })
        .catch(() => {
          if (!cancelled) setOrders(getInitialOrdersForUser(user));
        });
      return () => {
        cancelled = true;
      };
    }

    setOrders(getInitialOrdersForUser(user));
    return undefined;
  }, [user?.id, user?.email, isBackendAuthenticated]);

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
              {user?.avatar || user?.picture ? (
                <img
                  src={user.avatar || user.picture}
                  alt={user.name || 'User avatar'}
                  style={{ width: '100%', height: '100%', borderRadius: 'inherit', objectFit: 'cover' }}
                />
              ) : (
                getInitials(user?.name)
              )}
            </div>
            <div>
              <div className="ao-user-name-row">
                <h2 className="ao-user-name">{user?.name || 'Norment Member'}</h2>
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
