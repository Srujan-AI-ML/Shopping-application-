import React, { useEffect } from 'react';
import {
  calculateSubtotalCents,
  formatCurrency,
  formatCurrencyFromCents,
  getItemCount,
  getSelectedItems,
} from '../utils/pricing.js';
import { FreeShippingBar } from './FreeShippingBar.jsx';
import { CloseIcon, MinusIcon, PlusIcon } from './Icons.jsx';
import { ProductThumbnail } from './ProductThumbnail.jsx';

export function MiniCartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  onToggleSelect,
  onGoToCart,
  onProceedToCheckout,
}) {
  useEffect(() => {
    if (!isOpen) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const selectedItems = getSelectedItems(items);
  const selectedCount = getItemCount(selectedItems);
  const subtotalCents = calculateSubtotalCents(selectedItems);

  return (
    <div
      className="cc-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Shopping cart quick view"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <aside className="cc-drawer">
        <div className="cc-drawer__header">
          <div>
            <h2 className="cc-drawer__title">Your Cart</h2>
            <p className="cc-drawer__subtitle">
              {selectedCount} selected {selectedCount === 1 ? 'item' : 'items'}
            </p>
          </div>
          <button
            type="button"
            className="cc-icon-btn"
            onClick={onClose}
            aria-label="Close mini cart"
          >
            <CloseIcon size={20} />
          </button>
        </div>

        <div className="cc-drawer__body">
          {items.length > 0 && <FreeShippingBar subtotalCents={subtotalCents} />}

          {items.length === 0 ? (
            <div className="cc-drawer__empty">
              <p>Your cart is currently empty.</p>
              <button
                type="button"
                className="cc-btn cc-btn--secondary"
                onClick={onGoToCart}
              >
                View Cart Page
              </button>
            </div>
          ) : (
            <ul className="cc-drawer__list">
              {items.map((item) => (
                <li key={item.id} className="cc-drawer-item">
                  <input
                    type="checkbox"
                    className="cc-checkbox cc-drawer-item__check"
                    checked={item.selected !== false}
                    onChange={() => onToggleSelect(item.id)}
                    aria-label={`Select ${item.title}`}
                  />
                  <ProductThumbnail
                    src={item.image}
                    alt={item.title}
                    fallbackIcon={item.fallbackIcon}
                    size="sm"
                  />
                  <div className="cc-drawer-item__info">
                    <p className="cc-drawer-item__title">{item.title}</p>
                    <p className="cc-drawer-item__price">
                      {formatCurrency(item.price)}
                    </p>
                    <div className="cc-drawer-item__controls">
                      <div className="cc-stepper" aria-label="Adjust quantity">
                        <button
                          type="button"
                          className="cc-stepper__btn"
                          onClick={() =>
                            item.quantity > 1
                              ? onUpdateQuantity(item.id, item.quantity - 1)
                              : onRemoveItem(item.id)
                          }
                          aria-label={`Decrease quantity of ${item.title}`}
                        >
                          <MinusIcon size={13} />
                        </button>
                        <span className="cc-stepper__val">{item.quantity}</span>
                        <button
                          type="button"
                          className="cc-stepper__btn"
                          disabled={item.quantity >= 10}
                          onClick={() =>
                            onUpdateQuantity(
                              item.id,
                              Math.min(10, item.quantity + 1)
                            )
                          }
                          aria-label={`Increase quantity of ${item.title}`}
                        >
                          <PlusIcon size={13} />
                        </button>
                      </div>
                      <button
                        type="button"
                        className="cc-link-btn"
                        onClick={() => onRemoveItem(item.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div className="cc-drawer__footer">
          <div className="cc-drawer__subtotal-row">
            <span>Subtotal ({selectedCount} selected):</span>
            <strong className="cc-price-red">
              {formatCurrencyFromCents(subtotalCents)}
            </strong>
          </div>
          <button
            type="button"
            className="cc-btn cc-btn--primary cc-btn--block"
            disabled={selectedCount === 0}
            onClick={() => {
              onClose();
              onProceedToCheckout();
            }}
          >
            Proceed to Checkout ({selectedCount}{' '}
            {selectedCount === 1 ? 'item' : 'items'})
          </button>
          <button
            type="button"
            className="cc-btn cc-btn--outline cc-btn--block"
            onClick={() => {
              onClose();
              onGoToCart();
            }}
          >
            Go to Full Cart
          </button>
        </div>
      </aside>
    </div>
  );
}
