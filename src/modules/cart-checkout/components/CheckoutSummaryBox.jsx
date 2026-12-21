import React from 'react';
import { formatCurrencyFromCents } from '../utils/pricing.js';
import { LockIcon } from './Icons.jsx';

export function CheckoutSummaryBox({
  totals,
  appliedPromo,
  canPlaceOrder,
  onPlaceOrder,
}) {
  return (
    <aside className="cc-summary-card cc-sticky" aria-label="Order summary">
      <button
        type="button"
        className="cc-btn cc-btn--primary cc-btn--block cc-btn--lg"
        disabled={!canPlaceOrder}
        onClick={onPlaceOrder}
      >
        Place your order
      </button>

      {!canPlaceOrder && (
        <p className="cc-summary-hint">
          Confirm your shipping address and payment method to place your order.
        </p>
      )}

      <p className="cc-legal-note">
        By placing your order, you agree to ShopSphere&apos;s demo privacy notice
        and conditions of use.
      </p>

      <hr className="cc-divider" />

      <h2 className="cc-summary-heading">Order Summary</h2>

      <dl className="cc-totals-list">
        <div className="cc-totals-row">
          <dt>
            Items ({totals.itemCount}{' '}
            {totals.itemCount === 1 ? 'item' : 'items'}):
          </dt>
          <dd>{formatCurrencyFromCents(totals.subtotalCents)}</dd>
        </div>

        <div className="cc-totals-row">
          <dt>Shipping &amp; handling:</dt>
          <dd className={totals.shippingCents === 0 ? 'cc-text-green' : ''}>
            {totals.shippingCents === 0
              ? 'FREE'
              : formatCurrencyFromCents(totals.shippingCents)}
          </dd>
        </div>

        {totals.discountCents > 0 && (
          <div className="cc-totals-row cc-text-green">
            <dt>
              Promo discount ({appliedPromo?.code}):
            </dt>
            <dd>-{formatCurrencyFromCents(totals.discountCents)}</dd>
          </div>
        )}

        <div className="cc-totals-row cc-totals-row--rule">
          <dt>Total before tax:</dt>
          <dd>{formatCurrencyFromCents(totals.preTaxTotalCents)}</dd>
        </div>

        <div className="cc-totals-row">
          <dt>Estimated tax (8%):</dt>
          <dd>{formatCurrencyFromCents(totals.taxCents)}</dd>
        </div>

        <div className="cc-totals-row cc-totals-row--grand">
          <dt>Order total:</dt>
          <dd className="cc-price-red">
            {formatCurrencyFromCents(totals.orderTotalCents)}
          </dd>
        </div>
      </dl>

      <div className="cc-summary-trust cc-summary-trust--secure">
        <LockIcon size={14} />
        <span>Payments are encrypted and processed securely.</span>
      </div>
    </aside>
  );
}
