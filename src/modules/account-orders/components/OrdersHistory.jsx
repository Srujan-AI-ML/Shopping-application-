import { useMemo, useState } from 'react';
import { Badge, Button, Card } from '../../../shared/components';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { OrderTrackingStepper } from './OrderTrackingStepper.jsx';
import {
  ORDER_STATUS_TONES,
  ORDER_STEPS,
  getSampleOrdersForUser,
} from '../utils/orderData.js';

const FILTER_TABS = ['All', ...ORDER_STEPS];

function formatCurrency(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

function formatVariants(selectedVariants = {}) {
  const entries = Object.entries(selectedVariants);
  if (entries.length === 0) return '';
  return entries.map(([key, val]) => `${key}: ${val}`).join(' • ');
}

export function OrdersHistory({ user, orders, onOrdersChange }) {
  const { addToCart } = useStore();
  const [activeStatus, setActiveStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedOrderIds, setExpandedOrderIds] = useState({});
  const [failedImages, setFailedImages] = useState({});
  const [statusMessage, setStatusMessage] = useState('');

  const statusCounts = useMemo(() => {
    const counts = { All: orders.length };
    ORDER_STEPS.forEach((step) => {
      counts[step] = 0;
    });
    orders.forEach((order) => {
      if (counts[order.status] !== undefined) {
        counts[order.status] += 1;
      }
    });
    return counts;
  }, [orders]);

  const filteredOrders = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return orders.filter((order) => {
      const matchesStatus =
        activeStatus === 'All' || order.status === activeStatus;
      if (!matchesStatus) return false;
      if (!query) return true;

      const matchesId = order.id.toLowerCase().includes(query);
      const matchesItem = order.items.some(
        (item) =>
          item.product.title.toLowerCase().includes(query) ||
          item.product.brand.toLowerCase().includes(query)
      );
      return matchesId || matchesItem;
    });
  }, [orders, activeStatus, searchTerm]);

  const toggleExpanded = (orderId) => {
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleBuyAgain = (item) => {
    addToCart(item.product, 1, item.selectedVariants || {});
    setStatusMessage(`Added "${item.product.title}" to your cart.`);
  };

  const handleReorderAll = (order) => {
    order.items.forEach((item) => {
      addToCart(item.product, item.quantity, item.selectedVariants || {});
    });
    setStatusMessage(
      `Added ${order.items.length} item(s) from order ${order.id} to your cart.`
    );
  };

  const handleLoadSampleOrders = () => {
    if (onOrdersChange) {
      onOrdersChange(getSampleOrdersForUser(user));
      setStatusMessage('Loaded sample order history.');
    }
  };

  return (
    <Card padding="var(--space-6)">
      <div className="ao-section-header">
        <div>
          <h3 className="ao-section-title">Past Orders & Tracking</h3>
          <p className="ao-section-subtitle">
            Filter order history by fulfillment status and track each shipment stage.
          </p>
        </div>

        {orders.length > 0 && (
          <div className="ao-orders-search">
            <label className="ao-sr-only" htmlFor="ao-order-search">
              Search orders by ID or product
            </label>
            <input
              id="ao-order-search"
              type="search"
              className="ao-input ao-input--search"
              placeholder="Search order ID or item..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        )}
      </div>

      {statusMessage && (
        <div
          className="ao-alert ao-alert--success"
          role="status"
          style={{ marginBottom: 'var(--space-4)' }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            className="ao-alert-dismiss"
            aria-label="Dismiss order notification"
            onClick={() => setStatusMessage('')}
          >
            ✕
          </button>
        </div>
      )}

      {orders.length > 0 && (
        <div
          className="ao-order-tabs"
          role="tablist"
          aria-label="Filter orders by status"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeStatus === tab;
            return (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={isActive}
                className={`ao-order-tab ${
                  isActive ? 'ao-order-tab--active' : ''
                }`.trim()}
                onClick={() => setActiveStatus(tab)}
              >
                <span>{tab}</span>
                <span className="ao-nav-count">{statusCounts[tab] ?? 0}</span>
              </button>
            );
          })}
        </div>
      )}

      {orders.length === 0 ? (
        <div className="ao-empty-state">
          <h4 className="ao-empty-title">No past orders yet</h4>
          <p className="ao-empty-desc">
            Once you place an order on ShopSphere, your delivery status and tracking timeline will appear here.
          </p>
          {onOrdersChange && (
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleLoadSampleOrders}
            >
              Load Sample Order History
            </Button>
          )}
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="ao-empty-state">
          <h4 className="ao-empty-title">No matching orders</h4>
          <p className="ao-empty-desc">
            No orders match the current status filter or search query.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveStatus('All');
              setSearchTerm('');
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="ao-orders-list">
          {filteredOrders.map((order) => {
            const isExpanded = Boolean(expandedOrderIds[order.id]);
            const tone = ORDER_STATUS_TONES[order.status] || 'default';

            return (
              <article key={order.id} className="ao-order-card">
                <div className="ao-order-header">
                  <div className="ao-order-meta-group">
                    <div>
                      <div className="ao-order-meta-label">Order Placed</div>
                      <div className="ao-order-meta-value">{order.placedDate}</div>
                    </div>
                    <div>
                      <div className="ao-order-meta-label">Total</div>
                      <div className="ao-order-meta-value">
                        {formatCurrency(order.total)}
                      </div>
                    </div>
                    <div>
                      <div className="ao-order-meta-label">Order ID</div>
                      <div className="ao-order-meta-value ao-detail-value--mono">
                        {order.id}
                      </div>
                    </div>
                  </div>

                  <div className="ao-order-status-group">
                    <Badge tone={tone}>{order.status}</Badge>
                    <span className="ao-order-eta">{order.deliveryEstimate}</span>
                  </div>
                </div>

                <div className="ao-order-stepper-box">
                  <OrderTrackingStepper
                    status={order.status}
                    stepDetails={order.stepDetails}
                  />
                </div>

                <div className="ao-order-items">
                  {order.items.map((item, idx) => {
                    const variantText = formatVariants(item.selectedVariants);
                    return (
                      <div
                        key={`${order.id}-${item.product.id}-${idx}`}
                        className="ao-order-item-row"
                      >
                        <div className="ao-order-item-thumb-wrap">
                          {item.product.images?.[0] && !failedImages[item.product.id] ? (
                            <img
                              src={item.product.images[0]}
                              alt={item.product.title}
                              className="ao-order-item-thumb"
                              loading="lazy"
                              onError={() =>
                                setFailedImages((prev) => ({
                                  ...prev,
                                  [item.product.id]: true,
                                }))
                              }
                            />
                          ) : (
                            <div className="ao-order-item-thumb-fallback">Item</div>
                          )}
                        </div>

                        <div className="ao-order-item-info">
                          <div className="ao-order-item-title">
                            {item.product.title}
                          </div>
                          <div className="ao-order-item-meta">
                            <span>Qty: {item.quantity}</span>
                            {variantText && <span>• {variantText}</span>}
                            <span>• {formatCurrency(item.unitPrice)} each</span>
                          </div>
                        </div>

                        <div className="ao-order-item-actions">
                          <span className="ao-order-item-price">
                            {formatCurrency(item.lineTotal)}
                          </span>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            disabled={(item.product.stock ?? 1) <= 0}
                            onClick={() => handleBuyAgain(item)}
                          >
                            Buy Again
                          </Button>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {isExpanded && (
                  <div className="ao-order-details-panel">
                    <div className="ao-order-details-grid">
                      <div>
                        <div className="ao-detail-label">Shipping Address</div>
                        <div className="ao-order-detail-text">{order.shippingTo}</div>
                      </div>
                      <div>
                        <div className="ao-detail-label">Carrier & Tracking</div>
                        <div className="ao-order-detail-text">
                          {order.carrier} —{' '}
                          <span className="ao-detail-value--mono">
                            {order.trackingNumber}
                          </span>
                        </div>
                      </div>
                      <div>
                        <div className="ao-detail-label">Payment Method</div>
                        <div className="ao-order-detail-text">
                          {order.paymentMethod}
                        </div>
                      </div>
                      <div>
                        <div className="ao-detail-label">Order Summary</div>
                        <div className="ao-order-detail-text">
                          Subtotal: {formatCurrency(order.subtotal)} • Shipping:{' '}
                          {order.shipping === 0
                            ? 'FREE'
                            : formatCurrency(order.shipping)}{' '}
                          • Tax: {formatCurrency(order.tax)} •{' '}
                          <strong>Total: {formatCurrency(order.total)}</strong>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="ao-order-footer">
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleExpanded(order.id)}
                  >
                    {isExpanded ? 'Hide Details' : 'View Tracking & Receipt Details'}
                  </Button>

                  <Button
                    type="button"
                    variant="secondary"
                    size="sm"
                    onClick={() => handleReorderAll(order)}
                  >
                    Reorder All Items
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default OrdersHistory;
