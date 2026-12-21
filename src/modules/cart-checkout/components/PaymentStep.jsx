import React, { useState } from 'react';
import {
  formatCardCvv,
  formatCardExpiry,
  formatCardNumber,
  maskCardNumber,
  validateCardPayment,
  validateUpiId,
} from '../utils/validation.js';
import {
  CheckCircleIcon,
  CreditCardIcon,
  TagIcon,
} from './Icons.jsx';

export function PaymentStep({
  paymentMethod,
  onChangePaymentMethod,
  cardDetails,
  onChangeCardDetails,
  upiId,
  onChangeUpiId,
  appliedPromo,
  onApplyPromo,
  onRemovePromo,
  promoError,
  isExpanded,
  isConfirmed,
  onConfirm,
  onChangeRequest,
}) {
  const [promoInput, setPromoInput] = useState(appliedPromo?.code || '');
  const [paymentErrors, setPaymentErrors] = useState({});

  const getSummaryLabel = () => {
    if (paymentMethod === 'card') {
      return `Credit / Debit Card (${maskCardNumber(cardDetails.number)})`;
    }
    if (paymentMethod === 'upi') {
      return `UPI (${upiId || 'Not entered'})`;
    }
    return 'Cash on Delivery (COD)';
  };

  const handleCardField = (field, value) => {
    let next = value;
    if (field === 'number') next = formatCardNumber(value);
    if (field === 'expiry') next = formatCardExpiry(value);
    if (field === 'cvv') next = formatCardCvv(value);
    onChangeCardDetails({ ...cardDetails, [field]: next });
    if (paymentErrors[field]) {
      setPaymentErrors((prev) => ({ ...prev, [field]: '' }));
    }
  };

  const handleConfirm = () => {
    if (paymentMethod === 'card') {
      const errors = validateCardPayment(cardDetails);
      if (Object.keys(errors).length > 0) {
        setPaymentErrors(errors);
        return;
      }
    } else if (paymentMethod === 'upi') {
      const err = validateUpiId(upiId);
      if (err) {
        setPaymentErrors({ upiId: err });
        return;
      }
    }
    setPaymentErrors({});
    onConfirm();
  };

  const handlePromoSubmit = (e) => {
    e.preventDefault();
    onApplyPromo(promoInput);
  };

  if (!isExpanded) {
    return (
      <section className="cc-card cc-step cc-step--collapsed" aria-label="Step 2: Payment method">
        <div className="cc-step__summary-grid">
          <div className="cc-step__summary-num">
            {isConfirmed ? (
              <CheckCircleIcon size={20} className="cc-step__check-icon" />
            ) : (
              '2'
            )}
          </div>
          <div className="cc-step__summary-label">Payment method</div>
          <div className="cc-step__summary-value">
            {isConfirmed ? (
              <>
                <p className="cc-step__strong">{getSummaryLabel()}</p>
                {appliedPromo && (
                  <p className="cc-text-green cc-promo-applied-line">
                    <TagIcon size={13} /> Promo applied: {appliedPromo.code} (
                    {appliedPromo.label})
                  </p>
                )}
              </>
            ) : (
              <p className="cc-text-muted">Complete Step 1 first</p>
            )}
          </div>
          <div className="cc-step__summary-action">
            {isConfirmed && (
              <button
                type="button"
                className="cc-link-btn"
                onClick={onChangeRequest}
              >
                Change
              </button>
            )}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      className="cc-card cc-step cc-step--active"
      aria-labelledby="cc-step-2-heading"
    >
      <div className="cc-step__header">
        <span className="cc-step__num">2</span>
        <h2 id="cc-step-2-heading" className="cc-step__title">
          Choose a payment method
        </h2>
      </div>

      <div className="cc-step__body">
        <div className="cc-radio-list" role="radiogroup" aria-label="Payment method options">
          {/* Credit / Debit Card */}
          <div
            className={`cc-option-card cc-option-card--expandable ${
              paymentMethod === 'card' ? 'cc-option-card--selected' : ''
            }`}
          >
            <label className="cc-option-card__header">
              <input
                type="radio"
                name="paymentMethod"
                className="cc-radio"
                checked={paymentMethod === 'card'}
                onChange={() => {
                  onChangePaymentMethod('card');
                  setPaymentErrors({});
                }}
              />
              <div className="cc-option-card__content">
                <div className="cc-option-card__title-row">
                  <CreditCardIcon size={18} />
                  <strong>Credit or Debit Card</strong>
                  <span className="cc-card-brands" aria-hidden="true">
                    <span>VISA</span>
                    <span>MC</span>
                    <span>AMEX</span>
                  </span>
                </div>
                <p className="cc-option-card__desc">
                  Pay securely using any major credit or debit card.
                </p>
              </div>
            </label>

            {paymentMethod === 'card' && (
              <div className="cc-payment-subpanel">
                <div className="cc-form-grid">
                  <div className="cc-field cc-field--full">
                    <label htmlFor="cc-card-number" className="cc-label">
                      Card number
                    </label>
                    <input
                      id="cc-card-number"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-number"
                      className={`cc-input cc-input--mono ${
                        paymentErrors.number ? 'cc-input--error' : ''
                      }`}
                      placeholder="4242 4242 4242 4242"
                      value={cardDetails.number}
                      onChange={(e) => handleCardField('number', e.target.value)}
                    />
                    {paymentErrors.number && (
                      <span className="cc-field-error">
                        {paymentErrors.number}
                      </span>
                    )}
                  </div>

                  <div className="cc-field cc-field--full">
                    <label htmlFor="cc-card-name" className="cc-label">
                      Name on card
                    </label>
                    <input
                      id="cc-card-name"
                      type="text"
                      autoComplete="cc-name"
                      className={`cc-input ${
                        paymentErrors.name ? 'cc-input--error' : ''
                      }`}
                      placeholder="Alex Morgan"
                      value={cardDetails.name}
                      onChange={(e) => handleCardField('name', e.target.value)}
                    />
                    {paymentErrors.name && (
                      <span className="cc-field-error">
                        {paymentErrors.name}
                      </span>
                    )}
                  </div>

                  <div className="cc-field">
                    <label htmlFor="cc-card-expiry" className="cc-label">
                      Expiry date (MM/YY)
                    </label>
                    <input
                      id="cc-card-expiry"
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      className={`cc-input cc-input--mono ${
                        paymentErrors.expiry ? 'cc-input--error' : ''
                      }`}
                      placeholder="08/29"
                      value={cardDetails.expiry}
                      onChange={(e) => handleCardField('expiry', e.target.value)}
                    />
                    {paymentErrors.expiry && (
                      <span className="cc-field-error">
                        {paymentErrors.expiry}
                      </span>
                    )}
                  </div>

                  <div className="cc-field">
                    <label htmlFor="cc-card-cvv" className="cc-label">
                      CVV / Security code
                    </label>
                    <input
                      id="cc-card-cvv"
                      type="password"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      className={`cc-input cc-input--mono ${
                        paymentErrors.cvv ? 'cc-input--error' : ''
                      }`}
                      placeholder="123"
                      value={cardDetails.cvv}
                      onChange={(e) => handleCardField('cvv', e.target.value)}
                    />
                    {paymentErrors.cvv && (
                      <span className="cc-field-error">
                        {paymentErrors.cvv}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* UPI */}
          <div
            className={`cc-option-card cc-option-card--expandable ${
              paymentMethod === 'upi' ? 'cc-option-card--selected' : ''
            }`}
          >
            <label className="cc-option-card__header">
              <input
                type="radio"
                name="paymentMethod"
                className="cc-radio"
                checked={paymentMethod === 'upi'}
                onChange={() => {
                  onChangePaymentMethod('upi');
                  setPaymentErrors({});
                }}
              />
              <div className="cc-option-card__content">
                <div className="cc-option-card__title-row">
                  <strong>UPI (Unified Payments Interface)</strong>
                </div>
                <p className="cc-option-card__desc">
                  Instant payment via your preferred UPI app (Google Pay,
                  PhonePe, Paytm, BHIM).
                </p>
              </div>
            </label>

            {paymentMethod === 'upi' && (
              <div className="cc-payment-subpanel">
                <div className="cc-field">
                  <label htmlFor="cc-upi-id" className="cc-label">
                    Enter your UPI ID
                  </label>
                  <input
                    id="cc-upi-id"
                    type="text"
                    className={`cc-input ${
                      paymentErrors.upiId ? 'cc-input--error' : ''
                    }`}
                    placeholder="name@bank"
                    value={upiId}
                    onChange={(e) => {
                      onChangeUpiId(e.target.value);
                      if (paymentErrors.upiId) {
                        setPaymentErrors((prev) => ({ ...prev, upiId: '' }));
                      }
                    }}
                  />
                  {paymentErrors.upiId && (
                    <span className="cc-field-error">
                      {paymentErrors.upiId}
                    </span>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Cash on Delivery */}
          <div
            className={`cc-option-card cc-option-card--expandable ${
              paymentMethod === 'cod' ? 'cc-option-card--selected' : ''
            }`}
          >
            <label className="cc-option-card__header">
              <input
                type="radio"
                name="paymentMethod"
                className="cc-radio"
                checked={paymentMethod === 'cod'}
                onChange={() => {
                  onChangePaymentMethod('cod');
                  setPaymentErrors({});
                }}
              />
              <div className="cc-option-card__content">
                <div className="cc-option-card__title-row">
                  <strong>Cash on Delivery (COD)</strong>
                </div>
                <p className="cc-option-card__desc">
                  Pay with cash, UPI, or card when your order arrives at your
                  doorstep.
                </p>
              </div>
            </label>
          </div>
        </div>

        {/* Promo / Gift Card Box */}
        <div className="cc-promo-box">
          <h3 className="cc-subhead">
            <TagIcon size={15} className="cc-promo-icon" />
            <span>Add a gift card or promotion code</span>
          </h3>

          <form className="cc-promo-form" onSubmit={handlePromoSubmit}>
            <input
              type="text"
              className="cc-input cc-promo-input"
              placeholder="Enter code (try SAVE10)"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
              aria-label="Promo or gift card code"
            />
            <button type="submit" className="cc-btn cc-btn--outline">
              Apply
            </button>
          </form>

          {promoError && (
            <p className="cc-field-error" role="alert">
              {promoError}
            </p>
          )}

          {appliedPromo && (
            <div className="cc-promo-pill" role="status">
              <span>
                <strong>{appliedPromo.code}</strong> applied —{' '}
                {appliedPromo.label}
              </span>
              <button
                type="button"
                className="cc-link-btn"
                onClick={() => {
                  setPromoInput('');
                  onRemovePromo();
                }}
              >
                Remove
              </button>
            </div>
          )}

          {!appliedPromo && (
            <p className="cc-promo-hint">
              Tip: Try <code>SAVE10</code> (10% off), <code>WELCOME15</code>{' '}
              (15% off), or <code>FREESHIP</code>.
            </p>
          )}
        </div>
      </div>

      <div className="cc-step__footer">
        <button
          type="button"
          className="cc-btn cc-btn--primary"
          onClick={handleConfirm}
        >
          Use this payment method
        </button>
      </div>
    </section>
  );
}
