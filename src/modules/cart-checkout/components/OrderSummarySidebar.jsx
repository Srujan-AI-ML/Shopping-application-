import React, { useState } from 'react';
import {
  FREE_DELIVERY_THRESHOLD,
  formatINR,
  validatePromoCode,
} from '../utils/formatters.js';
import { CheckCircleIcon, LockIcon } from './CardNetworkBadges.jsx';

export function OrderSummarySidebar({
  totals,
  itemCount = 0,
  promoCodeInput = '',
  appliedPromoCode = '',
  onPromoInputChange,
  onApplyPromo,
  onRemovePromo,
  promoError = '',
  primaryButtonLabel = 'Proceed',
  primaryButtonDisabled = false,
  primaryButtonVariant = 'primary',
  onPrimaryAction = undefined,
  secondaryNote = '',
  showPromoInput = true,
  hidePrimaryButton = false,
}) {
  const [promoOpen, setPromoOpen] = useState(Boolean(appliedPromoCode));

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    onApplyPromo(promoCodeInput);
  };

  return (
    <aside className="cc-summary-card" aria-label="Order Summary">
      {!hidePrimaryButton && (
        <div className="cc-summary-top-cta">
          <button
            type="button"
            className={
              primaryButtonVariant === 'accent'
                ? 'cc-btn cc-btn-accent cc-btn-full'
                : 'cc-btn cc-btn-primary cc-btn-full'
            }
            disabled={primaryButtonDisabled}
            onClick={onPrimaryAction}
          >
            {primaryButtonLabel}
          </button>
          {secondaryNote && (
            <p className="cc-summary-helper-note">{secondaryNote}</p>
          )}
        </div>
      )}

      {/* Free Delivery Progress Bar */}
      <div className="cc-free-shipping-box">
        {totals.qualifiesForFreeDelivery ? (
          <div className="cc-free-shipping-status cc-text-success">
            <CheckCircleIcon size={16} />
            <span>
              Your order is eligible for <strong>FREE Delivery</strong>.
            </span>
          </div>
        ) : (
          <div className="cc-free-shipping-status">
            <span>
              Add <strong className="cc-tabular">{formatINR(totals.amountToFreeDelivery)}</strong> of
              eligible items to qualify for <strong>FREE Delivery</strong> (orders above{' '}
              {formatINR(FREE_DELIVERY_THRESHOLD)}).
            </span>
          </div>
        )}
        <div
          className="cc-progress-track"
          role="progressbar"
          aria-valuenow={totals.freeDeliveryProgress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Free delivery progress"
        >
          <div
            className={`cc-progress-fill ${
              totals.qualifiesForFreeDelivery ? 'is-complete' : ''
            }`}
            style={{ width: `${totals.freeDeliveryProgress}%` }}
          />
        </div>
      </div>

      {/* Promo / Coupon Section */}
      {showPromoInput && (
        <div className="cc-promo-section">
          {!appliedPromoCode ? (
            <>
              <button
                type="button"
                className="cc-link-btn cc-promo-toggle"
                onClick={() => setPromoOpen((prev) => !prev)}
                aria-expanded={promoOpen}
              >
                {promoOpen ? 'Hide promo code' : 'Have a promo or coupon code?'}
              </button>
              {promoOpen && (
                <form className="cc-promo-form" onSubmit={handlePromoSubmit} noValidate>
                  <div className="cc-promo-input-row">
                    <input
                      type="text"
                      className={`cc-input cc-promo-input ${promoError ? 'is-error' : ''}`}
                      placeholder="Enter code (SAVE10 / FLAT200)"
                      value={promoCodeInput}
                      onChange={(e) => onPromoInputChange(e.target.value.toUpperCase())}
                      aria-label="Promo code"
                    />
                    <button type="submit" className="cc-btn cc-btn-secondary">
                      Apply
                    </button>
                  </div>
                  {promoError && (
                    <p className="cc-field-error" role="alert">
                      {promoError}
                    </p>
                  )}
                  <p className="cc-promo-hint">
                    Try <code>SAVE10</code> (10% off) or <code>FLAT200</code> (₹200 off orders ₹250+).
                  </p>
                </form>
              )}
            </>
          ) : (
            <div className="cc-applied-promo-pill">
              <div>
                <span className="cc-applied-promo-code">{appliedPromoCode}</span>
                <span className="cc-applied-promo-desc">
                  {' '}
                  — {validatePromoCode(appliedPromoCode, totals.subtotal).promo?.label || 'Applied'}
                </span>
              </div>
              <button
                type="button"
                className="cc-link-btn cc-remove-promo"
                onClick={onRemovePromo}
              >
                Remove
              </button>
            </div>
          )}
        </div>
      )}

      {/* Price Breakdown */}
      <div className="cc-summary-breakdown">
        <h3 className="cc-summary-heading">Order Summary</h3>
        <dl className="cc-summary-list">
          <div className="cc-summary-row">
            <dt>Items ({itemCount}):</dt>
            <dd className="cc-tabular">{formatINR(totals.subtotal)}</dd>
          </div>
          <div className="cc-summary-row">
            <dt>Delivery Charges:</dt>
            <dd className="cc-tabular">
              {totals.deliveryFee === 0 && totals.subtotal > 0 ? (
                <span className="cc-text-success">FREE</span>
              ) : (
                formatINR(totals.deliveryFee)
              )}
            </dd>
          </div>
          {totals.discount > 0 && (
            <div className="cc-summary-row cc-text-success">
              <dt>Promo Discount ({appliedPromoCode}):</dt>
              <dd className="cc-tabular">-{formatINR(totals.discount)}</dd>
            </div>
          )}
          <div className="cc-summary-row cc-summary-gst">
            <dt>
              Estimated GST (18% included):
              <span className="cc-gst-sub">
                CGST {formatINR(totals.cgst)} + SGST {formatINR(totals.sgst)}
              </span>
            </dt>
            <dd className="cc-tabular">{formatINR(totals.estimatedGst)}</dd>
          </div>
        </dl>

        <div className="cc-summary-total-row">
          <span>Order Total:</span>
          <span className="cc-summary-total-amount cc-tabular">
            {formatINR(totals.total)}
          </span>
        </div>
      </div>

      <div className="cc-summary-trust-footer">
        <LockIcon size={14} />
        <span>Safe and secure payments. 100% Authentic products.</span>
      </div>
    </aside>
  );
}
