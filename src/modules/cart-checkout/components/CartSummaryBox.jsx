import React from 'react';
import { formatCurrencyFromCents } from '../utils/pricing.js';
import { FreeShippingBar } from './FreeShippingBar.jsx';
import { GiftIcon, ShieldCheckIcon } from './Icons.jsx';

export function CartSummaryBox({
  selectedItemCount,
  subtotalCents,
  orderContainsGift,
  onToggleOrderGift,
  onProceedToCheckout,
  hasCartItems,
}) {
  const canCheckout = selectedItemCount > 0;

  return (
    <aside className="cc-summary-card cc-sticky" aria-label="Cart subtotal">
      <FreeShippingBar subtotalCents={subtotalCents} />

      <div className="cc-summary-subtotal">
        <span>
          Subtotal ({selectedItemCount}{' '}
          {selectedItemCount === 1 ? 'item' : 'items'}):{' '}
        </span>
        <strong className="cc-price-red cc-summary-subtotal__amount">
          {formatCurrencyFromCents(subtotalCents)}
        </strong>
      </div>

      <label className="cc-gift-option cc-gift-option--summary">
        <input
          type="checkbox"
          className="cc-checkbox cc-checkbox--sm"
          checked={orderContainsGift}
          onChange={(e) => onToggleOrderGift(e.target.checked)}
        />
        <GiftIcon size={14} className="cc-gift-icon" />
        <span>This order contains a gift</span>
      </label>

      <button
        type="button"
        className="cc-btn cc-btn--primary cc-btn--block cc-btn--lg"
        disabled={!canCheckout}
        onClick={onProceedToCheckout}
      >
        Proceed to Checkout
      </button>

      {!canCheckout && hasCartItems && (
        <p className="cc-summary-hint">
          Select at least 1 item in your cart to proceed.
        </p>
      )}

      <div className="cc-summary-trust">
        <ShieldCheckIcon size={15} />
        <span>Safe &amp; secure checkout · Easy 30-day returns</span>
      </div>
    </aside>
  );
}
