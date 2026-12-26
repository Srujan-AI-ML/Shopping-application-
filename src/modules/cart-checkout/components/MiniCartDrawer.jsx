import React, { useEffect } from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  FREE_DELIVERY_THRESHOLD,
  calculateOrderTotals,
  formatINR,
} from '../utils/formatters.js';
import { CartIcon, CheckCircleIcon, CloseIcon } from './CardNetworkBadges.jsx';

export function MiniCartDrawer({
  isOpen,
  onClose,
  onViewCart,
  onProceedToCheckout,
}) {
  const { cart, cartCount, cartSubtotal, updateCartQuantity, removeFromCart } =
    useStore();

  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  const totals = calculateOrderTotals({ subtotal: cartSubtotal });

  if (!isOpen) return null;

  return (
    <div
      className="cc-drawer-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose?.();
      }}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Cart Drawer"
    >
      <div className="cc-drawer-panel">
        <div className="cc-drawer-header">
          <div className="cc-drawer-title-group">
            <CartIcon size={18} />
            <h2>Shopping Cart ({cartCount})</h2>
          </div>
          <button
            type="button"
            className="cc-icon-btn"
            onClick={onClose}
            aria-label="Close mini cart"
          >
            <CloseIcon size={18} />
          </button>
        </div>

        <div className="cc-drawer-shipping-bar">
          {totals.qualifiesForFreeDelivery ? (
            <div className="cc-free-shipping-status cc-text-success">
              <CheckCircleIcon size={15} />
              <span>Your order qualifies for FREE Delivery.</span>
            </div>
          ) : (
            <div className="cc-free-shipping-status">
              <span>
                Add <strong className="cc-tabular">{formatINR(totals.amountToFreeDelivery)}</strong> more
                for FREE Delivery (min {formatINR(FREE_DELIVERY_THRESHOLD)}).
              </span>
            </div>
          )}
          <div className="cc-progress-track">
            <div
              className={`cc-progress-fill ${totals.qualifiesForFreeDelivery ? 'is-complete' : ''}`}
              style={{ width: `${totals.freeDeliveryProgress}%` }}
            />
          </div>
        </div>

        <div className="cc-drawer-body">
          {cart.length === 0 ? (
            <div className="cc-drawer-empty">
              <p>Your shopping cart is empty.</p>
              <button
                type="button"
                className="cc-btn cc-btn-secondary"
                onClick={onClose}
              >
                Continue shopping
              </button>
            </div>
          ) : (
            <ul className="cc-drawer-items">
              {cart.map((item) => {
                const unitPrice = item.product.discountPrice ?? item.product.price;
                const variantText = Object.entries(item.selectedVariants || {})
                  .map(([k, v]) => `${k}: ${v}`)
                  .join(' · ');
                const itemKey = `${item.product.id}-${JSON.stringify(item.selectedVariants || {})}`;

                return (
                  <li key={itemKey} className="cc-drawer-item">
                    <img
                      src={item.product.images?.[0]}
                      alt={item.product.title}
                      className="cc-drawer-thumb"
                    />
                    <div className="cc-drawer-item-info">
                      <p className="cc-drawer-item-title">{item.product.title}</p>
                      {variantText && (
                        <p className="cc-drawer-item-variant">{variantText}</p>
                      )}
                      <p className="cc-drawer-item-price cc-tabular">
                        {formatINR(unitPrice)}
                      </p>
                      <div className="cc-drawer-item-controls">
                        <div className="cc-qty-stepper cc-qty-stepper-sm">
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.quantity - 1,
                                item.selectedVariants
                              )
                            }
                            aria-label={`Decrease quantity for ${item.product.title}`}
                          >
                            −
                          </button>
                          <span className="cc-tabular">{item.quantity}</span>
                          <button
                            type="button"
                            onClick={() =>
                              updateCartQuantity(
                                item.product.id,
                                item.quantity + 1,
                                item.selectedVariants
                              )
                            }
                            aria-label={`Increase quantity for ${item.product.title}`}
                          >
                            +
                          </button>
                        </div>
                        <button
                          type="button"
                          className="cc-link-btn cc-text-xs"
                          onClick={() =>
                            removeFromCart(item.product.id, item.selectedVariants)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {cart.length > 0 && (
          <div className="cc-drawer-footer">
            <div className="cc-drawer-subtotal-row">
              <span>Subtotal ({cartCount} items):</span>
              <strong className="cc-tabular">{formatINR(totals.subtotal)}</strong>
            </div>
            <div className="cc-drawer-actions">
              <button
                type="button"
                className="cc-btn cc-btn-primary cc-btn-full"
                onClick={() => {
                  onClose?.();
                  onProceedToCheckout?.();
                }}
              >
                Proceed to Buy
              </button>
              <button
                type="button"
                className="cc-btn cc-btn-secondary cc-btn-full"
                onClick={() => {
                  onClose?.();
                  onViewCart?.();
                }}
              >
                View Full Cart
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
