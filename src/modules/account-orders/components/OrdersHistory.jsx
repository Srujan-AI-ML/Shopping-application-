import { useEffect, useMemo, useState } from 'react';
import { products } from '../../../shared/mockData/products.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  OrderTrackingStepper,
  TrackPackagePanel,
} from './OrderTrackingStepper.jsx';
import {
  CancelOrderModal,
  OrderDetailsModal,
  ReturnReplaceModal,
  ReviewModal,
  SupportModal,
} from './OrderModals.jsx';
import {
  ALL_TRACKING_STATUSES,
  ORDER_STATUS_TONES,
  getDefaultVariants,
  getSampleOrdersForUser,
  loadUserNotifications,
  loadUserReviews,
  loadUserTickets,
  saveUserNotifications,
  saveUserReviews,
  saveUserTickets,
} from '../utils/orderData.js';

const PAGE_TABS = [
  { id: 'orders', label: 'Orders' },
  { id: 'buy-again', label: 'Buy Again' },
  { id: 'not-shipped', label: 'Not Yet Shipped' },
  { id: 'cancelled', label: 'Cancelled Orders' },
  { id: 'returns-refunds', label: 'Returns and Refunds' },
];

const NOT_SHIPPED_STATUSES = new Set([
  'Order Placed',
  'Payment Pending',
  'Payment Confirmed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Ready for Shipment',
]);

const CANCELLABLE_STATUSES = new Set([
  'Order Placed',
  'Payment Pending',
  'Payment Confirmed',
  'Order Confirmed',
  'Processing',
  'Packed',
  'Ready for Shipment',
]);

const PAGE_SIZE = 4;

function formatCurrency(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function formatVariants(selectedVariants = {}) {
  const entries = Object.entries(selectedVariants);
  if (entries.length === 0) return '';
  return entries.map(([k, v]) => `${k}: ${v}`).join(' • ');
}

export function OrdersHistory({ user, orders, onOrdersChange }) {
  const { addToCart } = useStore();
  const [activeTab, setActiveTab] = useState('orders');
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  // Modals & Interactive States
  const [trackOrderId, setTrackOrderId] = useState(null);
  const [detailsOrderId, setDetailsOrderId] = useState(null);
  const [cancelOrderId, setCancelOrderId] = useState(null);
  const [returnOrderId, setReturnOrderId] = useState(null);
  const [reviewProduct, setReviewProduct] = useState(null);
  const [supportOrder, setSupportOrder] = useState(undefined);
  const [showNotifs, setShowNotifs] = useState(false);

  // Buy Again controls
  const [buyAgainQty, setBuyAgainQty] = useState({});
  const [buyAgainVariants, setBuyAgainVariants] = useState({});

  // Persistent per-user Reviews, Tickets, Notifications
  const [reviews, setReviews] = useState(() => loadUserReviews(user?.id));
  const [tickets, setTickets] = useState(() => loadUserTickets(user?.id));
  const [notifications, setNotifications] = useState(() =>
    loadUserNotifications(user?.id)
  );
  const [statusBanner, setStatusBanner] = useState('');

  useEffect(() => {
    setReviews(loadUserReviews(user?.id));
    setTickets(loadUserTickets(user?.id));
    setNotifications(loadUserNotifications(user?.id));
  }, [user?.id]);

  const pushNotification = (title, message) => {
    const next = [
      {
        id: `notif-${Date.now()}`,
        title,
        message,
        time: 'Just now',
        read: false,
      },
      ...notifications,
    ];
    setNotifications(next);
    saveUserNotifications(user?.id, next);
  };

  // Tab counts
  const tabCounts = useMemo(() => {
    const notShipped = orders.filter((o) => NOT_SHIPPED_STATUSES.has(o.status)).length;
    const cancelled = orders.filter((o) => o.status === 'Cancelled').length;
    const returnsRefunds = orders.filter(
      (o) =>
        (o.refunds && o.refunds.length > 0) ||
        (o.items || []).some((i) => Boolean(i.returnStatus))
    ).length;

    return {
      orders: orders.length,
      'buy-again': new Set(
        orders.flatMap((o) => (o.items || []).map((i) => i.productId))
      ).size,
      'not-shipped': notShipped,
      cancelled,
      'returns-refunds': returnsRefunds,
    };
  }, [orders]);

  // Filtered & sorted orders for order tabs
  const filteredOrders = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    const now = Date.now();

    const filtered = orders.filter((order) => {
      if (activeTab === 'not-shipped' && !NOT_SHIPPED_STATUSES.has(order.status)) {
        return false;
      }
      if (activeTab === 'cancelled' && order.status !== 'Cancelled') {
        return false;
      }
      if (
        activeTab === 'returns-refunds' &&
        !(order.refunds && order.refunds.length > 0) &&
        !(order.items || []).some((i) => Boolean(i.returnStatus))
      ) {
        return false;
      }

      if (statusFilter !== 'All' && order.status !== statusFilter) {
        return false;
      }

      if (dateFilter === '30d') {
        const diffDays = (now - new Date(order.placedDate).getTime()) / 86400000;
        if (diffDays > 30) return false;
      } else if (dateFilter === '90d') {
        const diffDays = (now - new Date(order.placedDate).getTime()) / 86400000;
        if (diffDays > 90) return false;
      } else if (dateFilter === '2026') {
        if (!String(order.placedDate).startsWith('2026')) return false;
      }

      if (q) {
        const matchId = order.id.toLowerCase().includes(q);
        const matchItem = (order.items || []).some(
          (item) =>
            (item.product?.title || '').toLowerCase().includes(q) ||
            (item.product?.brand || '').toLowerCase().includes(q)
        );
        if (!matchId && !matchItem) return false;
      }

      return true;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'oldest') {
        return new Date(a.placedDate) - new Date(b.placedDate);
      }
      if (sortBy === 'amount-desc') {
        return b.total - a.total;
      }
      if (sortBy === 'amount-asc') {
        return a.total - b.total;
      }
      return new Date(b.placedDate) - new Date(a.placedDate);
    });
  }, [orders, activeTab, statusFilter, dateFilter, searchTerm, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredOrders.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedOrders = filteredOrders.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  // Buy Again unique purchased products
  const purchasedProducts = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const liveProduct =
          products.find((p) => p.id === item.productId) || item.product;
        if (!liveProduct) return;
        const existing = map.get(liveProduct.id);
        map.set(liveProduct.id, {
          product: liveProduct,
          originalPrice: item.unitPrice,
          lastPurchased: order.placedLabel,
          timesOrdered: (existing?.timesOrdered || 0) + 1,
        });
      });
    });
    return Array.from(map.values());
  }, [orders]);

  // Actions
  const handleAddToCartItem = (product, qty = 1, variants = {}) => {
    if (!product || product.stock <= 0) return;
    addToCart(product, qty, variants);
    setStatusBanner(`Added "${product.title}" (Qty: ${qty}) to your cart.`);
  };

  const handleConfirmCancel = (orderId, selectedItemIds, reason, estimatedRefund) => {
    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      const nextItems = order.items.map((item) =>
        selectedItemIds.includes(item.itemId)
          ? { ...item, status: 'Cancelled', cancellationReason: reason }
          : item
      );
      const allCancelled = nextItems.every((i) => i.status === 'Cancelled');
      const refundEntry = {
        refundId: `REF-${Date.now().toString().slice(-6)}`,
        amount: Number(estimatedRefund.toFixed(2)),
        destination: order.paymentMethod,
        requestDate: 'Today',
        estimatedCompletion: '3–5 business days (pending backend gateway confirmation)',
        transactionRef: 'PENDING-GATEWAY',
        stage: 'Refund Requested',
        reason,
      };
      return {
        ...order,
        status: allCancelled ? 'Cancelled' : order.status,
        deliveryEstimate: allCancelled
          ? 'Cancelled today'
          : order.deliveryEstimate,
        items: nextItems,
        refunds: [...(order.refunds || []), refundEntry],
      };
    });

    onOrdersChange?.(updated);
    setCancelOrderId(null);
    setStatusBanner(`Cancellation request submitted for order ${orderId}.`);
    pushNotification(
      'Cancellation Requested',
      `Cancellation submitted for ${orderId} (Est. refund $${estimatedRefund.toFixed(2)}).`
    );
  };

  const handleSubmitReturn = (orderId, selectedItemIds, payload) => {
    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      const isReplacement = payload.resolution === 'Replacement';
      const nextStatus = isReplacement ? 'Replacement Initiated' : 'Return Requested';

      const nextItems = order.items.map((item) =>
        selectedItemIds.includes(item.itemId)
          ? {
              ...item,
              returnStatus: nextStatus,
              returnReason: payload.reason,
              returnType: payload.resolution,
            }
          : item
      );

      const refundAmount = order.items
        .filter((i) => selectedItemIds.includes(i.itemId))
        .reduce((s, i) => s + i.lineTotal, 0);

      const nextRefunds = isReplacement
        ? order.refunds || []
        : [
            ...(order.refunds || []),
            {
              refundId: `REF-${Date.now().toString().slice(-6)}`,
              amount: Number(refundAmount.toFixed(2)),
              destination: order.paymentMethod,
              requestDate: 'Today',
              estimatedCompletion: 'Upon pickup & verification (pending backend)',
              transactionRef: 'PENDING-GATEWAY',
              stage: 'Refund Requested',
              reason: payload.reason,
            },
          ];

      return { ...order, items: nextItems, refunds: nextRefunds };
    });

    onOrdersChange?.(updated);
    setReturnOrderId(null);
    setStatusBanner(
      `${payload.resolution} request submitted for order ${orderId} (${payload.pickupOption}).`
    );
    pushNotification(
      `${payload.resolution} Requested`,
      `Request created for ${orderId} via ${payload.pickupOption}.`
    );
  };

  const handleRescheduleDelivery = (orderId, shipmentId, newWindow) => {
    const updated = orders.map((order) => {
      if (order.id !== orderId) return order;
      return {
        ...order,
        deliveryEstimate: `Rescheduled: ${newWindow}`,
        shipments: (order.shipments || []).map((pkg) =>
          pkg.shipmentId === shipmentId
            ? { ...pkg, scheduledWindow: newWindow }
            : pkg
        ),
      };
    });
    onOrdersChange?.(updated);
  };

  const handleSaveReview = (reviewData) => {
    const next = [
      reviewData,
      ...reviews.filter((r) => r.productId !== reviewData.productId),
    ];
    setReviews(next);
    saveUserReviews(user?.id, next);
    setReviewProduct(null);
    setStatusBanner('Your verified purchase review has been saved.');
  };

  const handleDeleteReview = (productId) => {
    const next = reviews.filter((r) => r.productId !== productId);
    setReviews(next);
    saveUserReviews(user?.id, next);
    setReviewProduct(null);
    setStatusBanner('Review deleted.');
  };

  const handleCreateTicket = (ticketData) => {
    const newTicket = {
      ticketId: `TKT-${Date.now().toString().slice(-6)}`,
      ...ticketData,
      status: 'Open (Local Support Log)',
      createdAt: 'Just now',
    };
    const next = [newTicket, ...tickets];
    setTickets(next);
    saveUserTickets(user?.id, next);
    setStatusBanner(`Support ticket ${newTicket.ticketId} raised.`);
  };

  const trackOrder = orders.find((o) => o.id === trackOrderId) || null;
  const detailsOrder = orders.find((o) => o.id === detailsOrderId) || null;
  const cancelOrder = orders.find((o) => o.id === cancelOrderId) || null;
  const returnOrder = orders.find((o) => o.id === returnOrderId) || null;
  const unreadNotifs = notifications.filter((n) => !n.read).length;

  return (
    <section className="ao-ord-shell" aria-label="Your Orders">
      {/* Header Bar */}
      <div className="ao-ord-topbar">
        <div>
          <h3 className="ao-wl-heading">Your Orders</h3>
          <p className="ao-amz-subtitle">
            Track packages, manage returns or cancellations, download invoices, and buy again.
          </p>
        </div>

        <div className="ao-ord-top-actions">
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => {
              setShowNotifs((prev) => !prev);
              if (unreadNotifs > 0) {
                const marked = notifications.map((n) => ({ ...n, read: true }));
                setNotifications(marked);
                saveUserNotifications(user?.id, marked);
              }
            }}
          >
            Notifications {unreadNotifs > 0 ? `(${unreadNotifs})` : ''}
          </button>
          <button
            type="button"
            className="ao-amz-btn-secondary"
            onClick={() => setSupportOrder(null)}
          >
            Customer Service
          </button>
        </div>
      </div>

      {/* Notifications Drawer */}
      {showNotifs && (
        <div className="ao-ord-notif-drawer">
          <div className="ao-wl-catalogue-head">
            <strong>Order &amp; Delivery Notifications</strong>
            <button
              type="button"
              className="ao-amz-link"
              onClick={() => setShowNotifs(false)}
            >
              Close
            </button>
          </div>
          {notifications.length === 0 ? (
            <p className="ao-field-hint">No notifications yet.</p>
          ) : (
            <ul className="ao-ord-notif-list">
              {notifications.map((n) => (
                <li key={n.id} className="ao-ord-notif-item">
                  <div>
                    <strong>{n.title}</strong> — {n.message}
                  </div>
                  <span className="ao-field-hint">{n.time}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {statusBanner && (
        <div
          className="ao-alert ao-alert--success"
          role="status"
          style={{ marginBottom: '14px' }}
        >
          <span>{statusBanner}</span>
          <button
            type="button"
            className="ao-alert-dismiss"
            aria-label="Dismiss message"
            onClick={() => setStatusBanner('')}
          >
            ✕
          </button>
        </div>
      )}

      {/* Primary Amazon-style Order Tabs */}
      <div className="ao-ord-tabs" role="tablist" aria-label="Order sections">
        {PAGE_TABS.map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              className={`ao-ord-tab ${active ? 'ao-ord-tab--active' : ''}`.trim()}
              onClick={() => {
                setActiveTab(tab.id);
                setPage(1);
              }}
            >
              <span>{tab.label}</span>
              <span className="ao-wl-list-count">{tabCounts[tab.id] ?? 0}</span>
            </button>
          );
        })}
      </div>

      {/* BUY AGAIN DEDICATED TAB */}
      {activeTab === 'buy-again' ? (
        purchasedProducts.length === 0 ? (
          <div className="ao-wl-empty">
            <h4 className="ao-empty-title">No previously purchased items</h4>
            <p className="ao-empty-desc">
              Items from your completed orders will appear here for quick reordering.
            </p>
          </div>
        ) : (
          <div className="ao-wl-grid-view">
            {purchasedProducts.map(({ product, originalPrice, lastPurchased, timesOrdered }) => {
              const currentPrice = product.discountPrice ?? product.price;
              const priceChanged = Math.abs(currentPrice - originalPrice) > 0.01;
              const inStock = (product.stock ?? 0) > 0;
              const qty = buyAgainQty[product.id] || 1;
              const variants = {
                ...getDefaultVariants(product),
                ...(buyAgainVariants[product.id] || {}),
              };

              return (
                <article key={product.id} className="ao-wl-card">
                  <div className="ao-wl-media-btn" style={{ cursor: 'default' }}>
                    <img
                      src={product.images?.[0]}
                      alt={product.title}
                      className="ao-wl-img"
                      loading="lazy"
                    />
                  </div>
                  <div className="ao-wl-card-body">
                    <div className="ao-wl-brand-row">
                      <span className="ao-wl-brand">{product.brand}</span>
                      <span
                        className={`ao-wl-stock ${
                          inStock ? 'ao-wl-stock--in' : 'ao-wl-stock--out'
                        }`.trim()}
                      >
                        {inStock ? 'In Stock' : 'Unavailable'}
                      </span>
                    </div>
                    <div className="ao-order-item-title">{product.title}</div>
                    <div className="ao-field-hint">
                      Purchased {timesOrdered}x • Last ordered {lastPurchased}
                    </div>
                    <div className="ao-wl-price-block">
                      <span className="ao-wl-price-now">{formatCurrency(currentPrice)}</span>
                      {priceChanged && (
                        <span className="ao-wl-price-drop-badge">
                          Previously {formatCurrency(originalPrice)}
                        </span>
                      )}
                    </div>
                    {Array.isArray(product.variants) && product.variants.length > 0 && (
                      <div className="ao-wl-variants-box">
                        {product.variants.map((v) => (
                          <label key={v.label} className="ao-wl-variant-row">
                            <span>{v.label}</span>
                            <select
                              className="ao-select ao-select--compact"
                              value={variants[v.label] || ''}
                              onChange={(e) =>
                                setBuyAgainVariants((prev) => ({
                                  ...prev,
                                  [product.id]: {
                                    ...(prev[product.id] || {}),
                                    [v.label]: e.target.value,
                                  },
                                }))
                              }
                            >
                              {v.options.map((opt) => (
                                <option key={opt} value={opt}>
                                  {opt}
                                </option>
                              ))}
                            </select>
                          </label>
                        ))}
                      </div>
                    )}
                    <label className="ao-wl-mini-field">
                      <span>Qty</span>
                      <input
                        type="number"
                        min={1}
                        max={20}
                        className="ao-input ao-wl-qty-input"
                        value={qty}
                        onChange={(e) =>
                          setBuyAgainQty((prev) => ({
                            ...prev,
                            [product.id]: Math.max(1, Number(e.target.value) || 1),
                          }))
                        }
                      />
                    </label>
                  </div>
                  <div className="ao-wl-card-actions">
                    <button
                      type="button"
                      className="ao-wl-btn-yellow ao-wl-action-main"
                      disabled={!inStock}
                      onClick={() => handleAddToCartItem(product, qty, variants)}
                    >
                      {inStock ? 'Add to Cart' : 'Currently Unavailable'}
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )
      ) : (
        <>
          {/* Search, Filters & Sort Controls */}
          {orders.length > 0 && (
            <div className="ao-wl-toolbar">
              <input
                type="search"
                className="ao-input ao-wl-search"
                aria-label="Search orders by product name or order ID"
                placeholder="Search all orders by product or Order ID..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setPage(1);
                }}
              />

              <select
                aria-label="Filter by date"
                className="ao-select ao-select--compact"
                value={dateFilter}
                onChange={(e) => {
                  setDateFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All Dates</option>
                <option value="30d">Past 30 Days</option>
                <option value="90d">Past 3 Months</option>
                <option value="2026">Year 2026</option>
              </select>

              <select
                aria-label="Filter by order status"
                className="ao-select ao-select--compact"
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setPage(1);
                }}
              >
                <option value="All">All Statuses</option>
                {ALL_TRACKING_STATUSES.map((st) => (
                  <option key={st} value={st}>
                    {st}
                  </option>
                ))}
              </select>

              <select
                aria-label="Sort orders"
                className="ao-select ao-select--compact"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
              >
                <option value="newest">Sort: Newest First</option>
                <option value="oldest">Sort: Oldest First</option>
                <option value="amount-desc">Amount: High to Low</option>
                <option value="amount-asc">Amount: Low to High</option>
              </select>
            </div>
          )}

          {/* Empty / Order Cards List */}
          {orders.length === 0 ? (
            <div className="ao-wl-empty">
              <h4 className="ao-empty-title">No orders placed yet</h4>
              <p className="ao-empty-desc">
                Once you complete a purchase on ShopSphere, your orders and tracking details will appear here.
              </p>
              {onOrdersChange && (
                <button
                  type="button"
                  className="ao-wl-btn-yellow"
                  onClick={() => onOrdersChange(getSampleOrdersForUser(user))}
                >
                  Load Sample Order History
                </button>
              )}
            </div>
          ) : pagedOrders.length === 0 ? (
            <div className="ao-wl-empty">
              <h4 className="ao-empty-title">No matching orders</h4>
              <p className="ao-empty-desc">
                Try adjusting your search query or filter selections.
              </p>
              <button
                type="button"
                className="ao-amz-btn-secondary"
                onClick={() => {
                  setSearchTerm('');
                  setStatusFilter('All');
                  setDateFilter('all');
                  setActiveTab('orders');
                }}
              >
                Reset Filters
              </button>
            </div>
          ) : (
            <div className="ao-orders-list">
              {pagedOrders.map((order) => {
                const isCancelled = order.status === 'Cancelled';
                const isDelivered = order.status === 'Delivered';
                const canCancel = CANCELLABLE_STATUSES.has(order.status) &&
                  (order.items || []).some((i) => i.status !== 'Cancelled');
                const canReturn = isDelivered &&
                  (order.items || []).some((i) => !i.returnStatus);
                const canReschedule =
                  !isDelivered &&
                  !isCancelled &&
                  (order.shipments || []).some((s) => s.rescheduleSupported);
                const hasRefunds = Array.isArray(order.refunds) && order.refunds.length > 0;
                const tone = ORDER_STATUS_TONES[order.status] || 'default';

                return (
                  <article key={order.id} className="ao-ord-card">
                    {/* Amazon-style Order Header */}
                    <div className="ao-ord-card-header">
                      <div className="ao-ord-header-cols">
                        <div>
                          <div className="ao-ord-hdr-label">ORDER PLACED</div>
                          <div className="ao-ord-hdr-val">{order.placedLabel}</div>
                        </div>
                        <div>
                          <div className="ao-ord-hdr-label">TOTAL</div>
                          <div className="ao-ord-hdr-val">{formatCurrency(order.total)}</div>
                        </div>
                        <div>
                          <div className="ao-ord-hdr-label">SHIP TO</div>
                          <div className="ao-ord-hdr-val">{order.recipientName}</div>
                        </div>
                      </div>

                      <div className="ao-ord-header-right">
                        <div className="ao-ord-hdr-label">
                          ORDER # <span className="ao-detail-value--mono">{order.id}</span>
                        </div>
                        <div className="ao-ord-hdr-links">
                          <button
                            type="button"
                            className="ao-amz-link"
                            onClick={() => setDetailsOrderId(order.id)}
                          >
                            View Order Details
                          </button>
                          <span className="ao-amz-sep">|</span>
                          <button
                            type="button"
                            className="ao-amz-link"
                            onClick={() => setDetailsOrderId(order.id)}
                          >
                            Invoice
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* Delivery Status + Compact Stepper */}
                    <div className="ao-ord-status-strip">
                      <div className="ao-ord-status-headline">
                        <span
                          className={`ao-ord-status-badge ao-ord-status-badge--${tone}`.trim()}
                        >
                          {order.status}
                        </span>
                        <strong className="ao-ord-delivery-text">
                          {order.deliveryEstimate}
                        </strong>
                      </div>
                      <OrderTrackingStepper status={order.status} />
                    </div>

                    {/* Grouped Order Items + Applicable Action Buttons */}
                    <div className="ao-ord-body-grid">
                      <div className="ao-ord-items-col">
                        {(order.items || []).map((item) => {
                          const existingReview = reviews.find(
                            (r) => r.productId === item.productId
                          );
                          const inStock = (item.product?.stock ?? 0) > 0;
                          return (
                            <div key={item.itemId} className="ao-ord-item-row">
                              <img
                                src={item.product?.images?.[0]}
                                alt={item.product?.title}
                                className="ao-ord-item-img"
                                loading="lazy"
                              />
                              <div className="ao-ord-item-details">
                                <div className="ao-order-item-title">
                                  {item.product?.title}
                                </div>
                                <div className="ao-field-hint">
                                  {item.product?.brand} • {item.product?.description?.slice(0, 85)}...
                                </div>
                                <div className="ao-order-item-meta">
                                  <span>Qty: {item.quantity}</span>
                                  {formatVariants(item.selectedVariants) && (
                                    <span>• {formatVariants(item.selectedVariants)}</span>
                                  )}
                                  <span>• {formatCurrency(item.unitPrice)}</span>
                                  {item.status === 'Cancelled' && (
                                    <span style={{ color: '#B12704', fontWeight: 700 }}>
                                      • Cancelled ({item.cancellationReason})
                                    </span>
                                  )}
                                  {item.returnStatus && (
                                    <span style={{ color: '#007185', fontWeight: 700 }}>
                                      • {item.returnStatus} ({item.returnType})
                                    </span>
                                  )}
                                </div>
                                <div className="ao-ord-item-inline-btns">
                                  <button
                                    type="button"
                                    className="ao-wl-btn-yellow ao-amz-btn-xs"
                                    disabled={!inStock}
                                    onClick={() =>
                                      handleAddToCartItem(
                                        item.product,
                                        1,
                                        item.selectedVariants
                                      )
                                    }
                                  >
                                    Buy Again
                                  </button>
                                  {isDelivered && (
                                    <button
                                      type="button"
                                      className="ao-amz-btn-secondary ao-amz-btn-xs"
                                      onClick={() => setReviewProduct(item.product)}
                                    >
                                      {existingReview
                                        ? 'Edit Review'
                                        : 'Write a Product Review'}
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {hasRefunds && (
                          <div className="ao-ord-refund-box">
                            <strong>Refund Status:</strong>{' '}
                            {order.refunds.map((rf) => (
                              <span key={rf.refundId}>
                                {rf.stage} ({formatCurrency(rf.amount)} to {rf.destination} —{' '}
                                {rf.estimatedCompletion})
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Applicable Order Action Buttons */}
                      <div className="ao-ord-actions-col">
                        {!isCancelled && (
                          <button
                            type="button"
                            className="ao-wl-btn-yellow"
                            onClick={() => setTrackOrderId(order.id)}
                          >
                            Track Package
                          </button>
                        )}
                        {canReschedule && (
                          <button
                            type="button"
                            className="ao-amz-btn-secondary"
                            onClick={() => setTrackOrderId(order.id)}
                          >
                            Reschedule Delivery
                          </button>
                        )}
                        {canCancel && (
                          <button
                            type="button"
                            className="ao-amz-btn-secondary"
                            onClick={() => setCancelOrderId(order.id)}
                          >
                            Cancel Items
                          </button>
                        )}
                        {canReturn && (
                          <button
                            type="button"
                            className="ao-amz-btn-secondary"
                            onClick={() => setReturnOrderId(order.id)}
                          >
                            Return or Replace Items
                          </button>
                        )}
                        <button
                          type="button"
                          className="ao-amz-btn-secondary"
                          onClick={() => setSupportOrder(order)}
                        >
                          Get Product Support
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="ao-ord-pagination">
                  <button
                    type="button"
                    className="ao-amz-btn-secondary ao-amz-btn-xs"
                    disabled={safePage <= 1}
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                  >
                    ← Previous
                  </button>
                  <span className="ao-field-hint">
                    Page {safePage} of {totalPages} ({filteredOrders.length} orders)
                  </span>
                  <button
                    type="button"
                    className="ao-amz-btn-secondary ao-amz-btn-xs"
                    disabled={safePage >= totalPages}
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  >
                    Next →
                  </button>
                </div>
              )}
            </div>
          )}
        </>
      )}

      {/* Modals */}
      {trackOrder && (
        <TrackPackagePanel
          order={trackOrder}
          onClose={() => setTrackOrderId(null)}
          onRescheduleDelivery={handleRescheduleDelivery}
        />
      )}

      {detailsOrder && (
        <OrderDetailsModal
          order={detailsOrder}
          onClose={() => setDetailsOrderId(null)}
        />
      )}

      {cancelOrder && (
        <CancelOrderModal
          order={cancelOrder}
          onClose={() => setCancelOrderId(null)}
          onConfirmCancel={handleConfirmCancel}
        />
      )}

      {returnOrder && (
        <ReturnReplaceModal
          order={returnOrder}
          onClose={() => setReturnOrderId(null)}
          onSubmitReturn={handleSubmitReturn}
        />
      )}

      {reviewProduct && (
        <ReviewModal
          product={reviewProduct}
          existingReview={reviews.find((r) => r.productId === reviewProduct.id)}
          onClose={() => setReviewProduct(null)}
          onSaveReview={handleSaveReview}
          onDeleteReview={handleDeleteReview}
        />
      )}

      {supportOrder !== undefined && (
        <SupportModal
          order={supportOrder}
          tickets={tickets}
          onClose={() => setSupportOrder(undefined)}
          onCreateTicket={handleCreateTicket}
        />
      )}
    </section>
  );
}

export default OrdersHistory;
