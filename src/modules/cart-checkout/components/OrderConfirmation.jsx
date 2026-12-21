import React from 'react';
import {
  formatCurrency,
  formatCurrencyFromCents,
  toCents,
} from '../utils/pricing.js';
import { CheckCircleIcon, GiftIcon, TruckIcon } from './Icons.jsx';
import { ProductThumbnail } from './ProductThumbnail.jsx';

export function OrderConfirmation({ order, onContinueShopping }) {
  if (!order) return null;

  return (
    <div className="cc-container cc-container--narrow">
      <section className="cc-card cc-confirm-card" aria-labelledby="cc-confirm-heading">
        <div className="cc-confirm-hero">
          <div className="cc-confirm-hero__icon">
            <CheckCircleIcon size={44} />
          </div>
          <div>
            <h1 id="cc-confirm-heading" className="cc-confirm-hero__title">
              Order placed, thank you!
            </h1>
            <p className="cc-confirm-hero__subtitle">
              Confirmation has been prepared for your demo order{' '}
              <strong className="cc-order-id" data-testid="order-id">
                {order.orderId}
              </strong>
              .
            </p>
          </div>
        </div>

        <div className="cc-confirm-eta">
          <TruckIcon size={20} className="cc-text-green" />
          <span>
            Estimated delivery:{' '}
            <strong className="cc-text-green">{order.estimatedDelivery}</strong>{' '}
            ({order.deliveryLabel})
          </span>
        </div>

        <div className="cc-confirm-meta-grid">
          <div className="cc-confirm-meta-box">
            <h2 className="cc-confirm-meta-title">Shipping Address</h2>
            <p className="cc-step__strong">{order.address.fullName}</p>
            <p>{order.address.street}</p>
            <p>
              {order.address.city}, {order.address.state} {order.address.zip}
            </p>
            <p className="cc-text-muted">Phone: {order.address.phone}</p>
          </div>

          <div className="cc-confirm-meta-box">
            <h2 className="cc-confirm-meta-title">Payment Method</h2>
            <p className="cc-step__strong">{order.paymentSummary}</p>
            {order.promoCode && (
              <p className="cc-text-green">Promo applied: {order.promoCode}</p>
            )}
            {order.orderContainsGift && (
              <p className="cc-gift-badge cc-gift-badge--spaced">
                <GiftIcon size={12} /> Includes gift options
              </p>
            )}
          </div>
        </div>

        <div className="cc-confirm-items">
          <h2 className="cc-confirm-meta-title">
            Ordered Items ({order.totals.itemCount})
          </h2>
          <ul className="cc-review-list">
            {order.items.map((item) => {
              const lineCents = toCents(item.price) * item.quantity;
              return (
                <li key={item.id} className="cc-review-item">
                  <ProductThumbnail
                    src={item.image}
                    alt={item.title}
                    fallbackIcon={item.fallbackIcon}
                    size="sm"
                  />
                  <div className="cc-review-item__info">
                    <p className="cc-review-item__title">{item.title}</p>
                    <p className="cc-review-item__meta">
                      Qty: <strong>{item.quantity}</strong> ·{' '}
                      {formatCurrency(item.price)} each
                    </p>
                  </div>
                  <div className="cc-review-item__price">
                    {formatCurrencyFromCents(lineCents)}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>

        <div className="cc-confirm-receipt">
          <dl className="cc-totals-list">
            <div className="cc-totals-row">
              <dt>Items subtotal:</dt>
              <dd>{formatCurrencyFromCents(order.totals.subtotalCents)}</dd>
            </div>
            <div className="cc-totals-row">
              <dt>Shipping &amp; handling:</dt>
              <dd
                className={
                  order.totals.shippingCents === 0 ? 'cc-text-green' : ''
                }
              >
                {order.totals.shippingCents === 0
                  ? 'FREE'
                  : formatCurrencyFromCents(order.totals.shippingCents)}
              </dd>
            </div>
            {order.totals.discountCents > 0 && (
              <div className="cc-totals-row cc-text-green">
                <dt>Promo discount ({order.promoCode}):</dt>
                <dd>-{formatCurrencyFromCents(order.totals.discountCents)}</dd>
              </div>
            )}
            <div className="cc-totals-row">
              <dt>Estimated tax:</dt>
              <dd>{formatCurrencyFromCents(order.totals.taxCents)}</dd>
            </div>
            <div className="cc-totals-row cc-totals-row--grand">
              <dt>Order total:</dt>
              <dd className="cc-price-red">
                {formatCurrencyFromCents(order.totals.orderTotalCents)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="cc-confirm-actions">
          <button
            type="button"
            className="cc-btn cc-btn--primary cc-btn--lg"
            onClick={onContinueShopping}
          >
            Continue Shopping
          </button>
        </div>
      </section>
    </div>
  );
}
