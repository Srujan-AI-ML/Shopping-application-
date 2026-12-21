import React from 'react';
import {
  DELIVERY_OPTIONS,
  getDeliveryEstimateText,
} from '../data/mockData.js';
import {
  formatCurrency,
  formatCurrencyFromCents,
  toCents,
} from '../utils/pricing.js';
import { GiftIcon, TruckIcon } from './Icons.jsx';
import { ProductThumbnail } from './ProductThumbnail.jsx';

export function ReviewStep({
  items,
  deliveryOptionId,
  onChangeDeliveryOption,
  orderTotalCents,
  canPlaceOrder,
  isExpanded,
  onPlaceOrder,
}) {
  if (!isExpanded) {
    return (
      <section className="cc-card cc-step cc-step--collapsed" aria-label="Step 3: Review items and shipping">
        <div className="cc-step__summary-grid">
          <div className="cc-step__summary-num">3</div>
          <div className="cc-step__summary-label">Review items and shipping</div>
          <div className="cc-step__summary-value">
            <p className="cc-text-muted">
              Complete shipping address and payment method to review delivery
              speed and place your order.
            </p>
          </div>
          <div className="cc-step__summary-action" />
        </div>
      </section>
    );
  }

  return (
    <section
      className="cc-card cc-step cc-step--active"
      aria-labelledby="cc-step-3-heading"
    >
      <div className="cc-step__header">
        <span className="cc-step__num">3</span>
        <h2 id="cc-step-3-heading" className="cc-step__title">
          Review items and delivery speed
        </h2>
      </div>

      <div className="cc-step__body">
        <div className="cc-delivery-banner">
          <TruckIcon size={18} className="cc-text-green" />
          <span>
            Estimated arrival:{' '}
            <strong className="cc-text-green">
              {getDeliveryEstimateText(deliveryOptionId)}
            </strong>
          </span>
        </div>

        <h3 className="cc-subhead">Choose your delivery option</h3>
        <div
          className="cc-delivery-grid"
          role="radiogroup"
          aria-label="Delivery speed options"
        >
          {DELIVERY_OPTIONS.map((opt) => {
            const selected = opt.id === deliveryOptionId;
            return (
              <label
                key={opt.id}
                className={`cc-delivery-card ${
                  selected ? 'cc-delivery-card--selected' : ''
                }`}
              >
                <div className="cc-delivery-card__top">
                  <input
                    type="radio"
                    name="deliverySpeed"
                    className="cc-radio"
                    checked={selected}
                    onChange={() => onChangeDeliveryOption(opt.id)}
                  />
                  <strong>{opt.label}</strong>
                  <span
                    className={`cc-delivery-card__price ${
                      opt.price === 0 ? 'cc-text-green' : ''
                    }`}
                  >
                    {opt.price === 0 ? 'FREE' : `+${opt.badge}`}
                  </span>
                </div>
                <p className="cc-delivery-card__eta">
                  {getDeliveryEstimateText(opt.id)}
                </p>
                <p className="cc-delivery-card__desc">{opt.description}</p>
              </label>
            );
          })}
        </div>

        <h3 className="cc-subhead cc-subhead--spaced">
          Items in your order ({items.length})
        </h3>

        <ul className="cc-review-list">
          {items.map((item) => {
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
                    {formatCurrency(item.price)} each · Sold by {item.seller}
                  </p>
                  {item.isGift && (
                    <span className="cc-gift-badge">
                      <GiftIcon size={12} /> Gift item
                    </span>
                  )}
                </div>
                <div className="cc-review-item__price">
                  {formatCurrencyFromCents(lineCents)}
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <div className="cc-step__footer cc-step__footer--place-order">
        <button
          type="button"
          className="cc-btn cc-btn--primary cc-btn--lg"
          disabled={!canPlaceOrder}
          onClick={onPlaceOrder}
        >
          Place your order
        </button>
        <div className="cc-place-order-total">
          <p className="cc-price-red cc-place-order-total__amount">
            Order total: {formatCurrencyFromCents(orderTotalCents)}
          </p>
          <p className="cc-place-order-total__note">
            By placing your order, you agree to ShopSphere&apos;s privacy notice
            and conditions of use.
          </p>
        </div>
      </div>
    </section>
  );
}
