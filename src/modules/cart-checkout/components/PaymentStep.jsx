import React, { useCallback, useEffect, useState } from 'react';
import {
  COD_MAX_LIMIT,
  EXPRESS_DELIVERY_FEE,
  STANDARD_DELIVERY_FEE,
  formatINR,
  getEstimatedDeliveryDate,
} from '../utils/formatters.js';
import {
  OTHER_BANKS,
  POPULAR_BANKS,
  detectCardNetwork,
  formatCardNumber,
  formatExpiry,
  maskCardNumber,
  passesLuhnCheck,
  validateCvv,
  validateExpiry,
  validateUpiId,
} from '../utils/cardValidation.js';
import {
  CardNetworkBadge,
  CheckCircleIcon,
  MockUpiQrSvg,
  UpiAppBadges,
} from './CardNetworkBadges.jsx';

export function PaymentStep({
  isExpanded = false,
  items = [],
  totals,
  deliverySpeed = 'standard',
  onChangeDeliverySpeed,
  selectedMethod = 'card',
  onSelectMethod,
  onSubmitPayment,
  submitTriggerRef = undefined,
  savedCards = [],
  isBackendAuthenticated = false,
  onSaveCard = undefined,
  onDeleteSavedCard = undefined,
}) {
  // Card State
  const [selectedSavedCardId, setSelectedSavedCardId] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [saveCardForFuture, setSaveCardForFuture] = useState(false);
  const [showCvvTip, setShowCvvTip] = useState(false);

  // UPI State
  const [upiSubTab, setUpiSubTab] = useState('id'); // 'id' | 'qr'
  const [upiId, setUpiId] = useState('');
  const [upiVerified, setUpiVerified] = useState(null); // null | { upiId, holderName }
  const [upiError, setUpiError] = useState('');

  // Net Banking State
  const [selectedBank, setSelectedBank] = useState('HDFC Bank');

  // Form validation errors
  const [errors, setErrors] = useState({});

  const detectedNetwork = detectCardNetwork(cardNumber);
  const codDisabled = totals.total > COD_MAX_LIMIT;

  const handleCardNumberChange = (val) => {
    const formatted = formatCardNumber(val);
    setCardNumber(formatted);
    if (errors.cardNumber) {
      setErrors((prev) => ({ ...prev, cardNumber: '' }));
    }
  };

  const handleExpiryChange = (val) => {
    const formatted = formatExpiry(val, cardExpiry);
    setCardExpiry(formatted);
    if (errors.cardExpiry) {
      setErrors((prev) => ({ ...prev, cardExpiry: '' }));
    }
  };

  const handleVerifyUpi = () => {
    const result = validateUpiId(upiId);
    if (!result.valid) {
      setUpiVerified(null);
      setUpiError(result.error);
      return;
    }
    setUpiError('');
    setUpiVerified({ upiId: result.upiId, holderName: result.holderName });
  };

  const handleProceed = useCallback(() => {
    if (selectedMethod === 'card') {
      const activeSavedCard = savedCards.find(
        (c) => (c.id || c._id) === selectedSavedCardId
      );

      if (activeSavedCard) {
        const expectedLen = activeSavedCard.network === 'Amex' ? 4 : 3;
        const cvvDigits = cardCvv.replace(/\D/g, '');
        if (cvvDigits.length !== expectedLen) {
          setErrors({
            cardCvv:
              expectedLen === 4
                ? 'Enter the 4-digit security code for your saved Amex card.'
                : 'Enter the 3-digit CVV for your saved card.',
          });
          return;
        }

        onSubmitPayment({
          method: 'card',
          label: `${activeSavedCard.network} ending in ${activeSavedCard.last4}`,
          networkName: activeSavedCard.network,
          networkId: activeSavedCard.network.toLowerCase(),
          maskedCard: activeSavedCard.maskedNumber,
          cardHolder: activeSavedCard.cardHolderName,
        });
        return;
      }

      const nextErrors = {};
      const digits = cardNumber.replace(/\D/g, '');
      if (!digits) {
        nextErrors.cardNumber = 'Card number is required.';
      } else if (detectedNetwork?.id === 'amex' && digits.length !== 15) {
        nextErrors.cardNumber = 'American Express card number must be 15 digits.';
      } else if (detectedNetwork?.id !== 'amex' && (digits.length < 13 || digits.length > 16)) {
        nextErrors.cardNumber = 'Enter a valid 13–16 digit card number.';
      } else if (!passesLuhnCheck(digits)) {
        nextErrors.cardNumber = 'Card number failed verification (invalid card number).';
      }

      if (!cardName.trim()) {
        nextErrors.cardName = 'Name on card is required.';
      }

      const expErr = validateExpiry(cardExpiry);
      if (expErr) nextErrors.cardExpiry = expErr;

      const cvvErr = validateCvv(cardCvv, detectedNetwork);
      if (cvvErr) nextErrors.cardCvv = cvvErr;

      if (Object.keys(nextErrors).length > 0) {
        setErrors(nextErrors);
        return;
      }

      if (saveCardForFuture && onSaveCard && detectedNetwork) {
        const [expMonth, expYear] = cardExpiry.split('/');
        onSaveCard({
          cardHolderName: cardName.trim(),
          network: detectedNetwork.name === 'American Express' ? 'Amex' : detectedNetwork.name,
          last4: digits.slice(-4),
          expiryMonth: expMonth,
          expiryYear: expYear,
          isDefault: savedCards.length === 0,
        });
      }

      onSubmitPayment({
        method: 'card',
        label: `${detectedNetwork?.name || 'Card'} ending in ${digits.slice(-4)}`,
        networkName: detectedNetwork?.name || 'Card',
        networkId: detectedNetwork?.id || 'card',
        maskedCard: maskCardNumber(digits),
        cardHolder: cardName.trim(),
      });
      return;
    }

    if (selectedMethod === 'upi') {
      if (upiSubTab === 'id') {
        if (!upiVerified) {
          const check = validateUpiId(upiId);
          if (!check.valid) {
            setUpiError(check.error);
            return;
          }
          setUpiError('Please click "Verify" to validate your UPI ID before paying.');
          return;
        }
        onSubmitPayment({
          method: 'upi',
          label: `UPI (${upiVerified.upiId})`,
          upiId: upiVerified.upiId,
          holderName: upiVerified.holderName,
          maskedCard: null,
        });
      } else {
        onSubmitPayment({
          method: 'upi',
          label: 'UPI Scan & Pay (QR)',
          upiId: 'qr-verified@upi',
          holderName: 'UPI QR Payment',
          maskedCard: null,
        });
      }
      return;
    }

    if (selectedMethod === 'netbanking') {
      if (!selectedBank) {
        setErrors({ netbanking: 'Please select a bank to proceed.' });
        return;
      }
      onSubmitPayment({
        method: 'netbanking',
        label: `Net Banking (${selectedBank})`,
        bankName: selectedBank,
        maskedCard: null,
      });
      return;
    }

    if (selectedMethod === 'cod') {
      if (codDisabled) return;
      onSubmitPayment({
        method: 'cod',
        label: 'Cash on Delivery / Pay on Delivery',
        maskedCard: null,
      });
    }
  }, [
    selectedMethod,
    savedCards,
    selectedSavedCardId,
    saveCardForFuture,
    onSaveCard,
    cardNumber,
    cardName,
    cardExpiry,
    cardCvv,
    detectedNetwork,
    upiSubTab,
    upiVerified,
    upiId,
    selectedBank,
    codDisabled,
    onSubmitPayment,
  ]);

  useEffect(() => {
    if (submitTriggerRef) {
      submitTriggerRef.current = handleProceed;
    }
  }, [submitTriggerRef, handleProceed]);

  if (!isExpanded) {
    return (
      <section className="cc-card cc-step-collapsed cc-step-locked" aria-label="Payment Method">
        <div className="cc-step-collapsed-left">
          <span className="cc-step-num">2</span>
          <div>
            <h3 className="cc-step-collapsed-title">Payment method &amp; Order review</h3>
            <p className="cc-step-collapsed-detail">
              Confirm your delivery address above to unlock payment options.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const standardDeliveryLabel =
    totals.subtotal >= 499 ? 'FREE' : formatINR(STANDARD_DELIVERY_FEE);

  return (
    <div className="cc-checkout-steps-stack">
      {/* Step 2: Payment Method */}
      <section className="cc-card cc-step-card" aria-label="Select a payment method">
        <div className="cc-step-header">
          <div className="cc-step-header-left">
            <span className="cc-step-num cc-step-num-active">2</span>
            <h2 className="cc-step-title">Select a payment method</h2>
          </div>
        </div>

        <div className="cc-step-body">
          <div className="cc-payment-methods" role="radiogroup" aria-label="Payment methods">
            {/* 1. Credit / Debit Card */}
            <div
              className={`cc-payment-option ${
                selectedMethod === 'card' ? 'is-selected' : ''
              }`}
            >
              <label className="cc-payment-radio-header">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedMethod === 'card'}
                  onChange={() => onSelectMethod('card')}
                />
                <span className="cc-payment-option-title">Credit or debit card</span>
                <div className="cc-network-badges-row">
                  <CardNetworkBadge
                    networkId="visa"
                    active={!detectedNetwork || detectedNetwork.id === 'visa'}
                  />
                  <CardNetworkBadge
                    networkId="mastercard"
                    active={!detectedNetwork || detectedNetwork.id === 'mastercard'}
                  />
                  <CardNetworkBadge
                    networkId="rupay"
                    active={!detectedNetwork || detectedNetwork.id === 'rupay'}
                  />
                  <CardNetworkBadge
                    networkId="amex"
                    active={!detectedNetwork || detectedNetwork.id === 'amex'}
                  />
                </div>
              </label>

              {selectedMethod === 'card' && (
                <div className="cc-payment-panel">
                  {savedCards.length > 0 && (
                    <div className="cc-saved-cards-box">
                      <p className="cc-field-label">Saved Cards</p>
                      <div className="cc-saved-cards-list">
                        {savedCards.map((card) => {
                          const cid = card.id || card._id;
                          const isChosen = selectedSavedCardId === cid;
                          return (
                            <div
                              key={cid}
                              className={`cc-saved-card-row ${isChosen ? 'is-selected' : ''}`}
                            >
                              <label className="cc-saved-card-label">
                                <input
                                  type="radio"
                                  name="savedCardChoice"
                                  checked={isChosen}
                                  onChange={() => {
                                    setSelectedSavedCardId(cid);
                                    setCardCvv('');
                                    setErrors({});
                                  }}
                                />
                                <CardNetworkBadge
                                  networkId={card.network.toLowerCase()}
                                  active
                                />
                                <div>
                                  <strong className="cc-tabular">{card.maskedNumber}</strong>
                                  <div className="cc-saved-card-meta">
                                    {card.cardHolderName} · Expires {card.expiryMonth}/{card.expiryYear}
                                  </div>
                                </div>
                              </label>
                              {onDeleteSavedCard && (
                                <button
                                  type="button"
                                  className="cc-link-btn cc-text-xs cc-text-danger"
                                  onClick={() => {
                                    if (selectedSavedCardId === cid) {
                                      setSelectedSavedCardId('');
                                    }
                                    onDeleteSavedCard(cid);
                                  }}
                                >
                                  Remove
                                </button>
                              )}
                            </div>
                          );
                        })}

                        <label className="cc-saved-card-new-toggle">
                          <input
                            type="radio"
                            name="savedCardChoice"
                            checked={!selectedSavedCardId}
                            onChange={() => {
                              setSelectedSavedCardId('');
                              setCardCvv('');
                              setErrors({});
                            }}
                          />
                          <span>Use a new credit or debit card</span>
                        </label>
                      </div>
                    </div>
                  )}

                  {selectedSavedCardId ? (
                    <div className="cc-saved-card-cvv-box">
                      <div className="cc-field" style={{ maxWidth: '180px' }}>
                        <label htmlFor="cc-saved-card-cvv">Enter CVV to verify *</label>
                        <input
                          id="cc-saved-card-cvv"
                          type="password"
                          inputMode="numeric"
                          maxLength={4}
                          className={`cc-input cc-tabular ${errors.cardCvv ? 'is-error' : ''}`}
                          value={cardCvv}
                          onChange={(e) => {
                            setCardCvv(e.target.value.replace(/\D/g, '').slice(0, 4));
                            if (errors.cardCvv) {
                              setErrors((prev) => ({ ...prev, cardCvv: '' }));
                            }
                          }}
                          placeholder="CVV"
                        />
                        {errors.cardCvv && <p className="cc-field-error">{errors.cardCvv}</p>}
                      </div>
                    </div>
                  ) : (
                    <div className="cc-card-form-grid">
                    <div className="cc-field cc-field-full">
                      <label htmlFor="cc-card-number">Card number *</label>
                      <div className="cc-card-input-wrap">
                        <input
                          id="cc-card-number"
                          type="text"
                          inputMode="numeric"
                          autoComplete="cc-number"
                          className={`cc-input cc-tabular ${
                            errors.cardNumber ? 'is-error' : ''
                          }`}
                          value={cardNumber}
                          onChange={(e) => handleCardNumberChange(e.target.value)}
                          placeholder="XXXX XXXX XXXX XXXX"
                        />
                        {detectedNetwork && (
                          <div className="cc-detected-badge">
                            <CardNetworkBadge networkId={detectedNetwork.id} active />
                          </div>
                        )}
                      </div>
                      {errors.cardNumber && (
                        <p className="cc-field-error">{errors.cardNumber}</p>
                      )}
                    </div>

                    <div className="cc-field cc-field-full">
                      <label htmlFor="cc-card-name">Name on card *</label>
                      <input
                        id="cc-card-name"
                        type="text"
                        autoComplete="cc-name"
                        className={`cc-input ${errors.cardName ? 'is-error' : ''}`}
                        value={cardName}
                        onChange={(e) => {
                          setCardName(e.target.value);
                          if (errors.cardName) {
                            setErrors((prev) => ({ ...prev, cardName: '' }));
                          }
                        }}
                        placeholder="Name printed on card"
                      />
                      {errors.cardName && (
                        <p className="cc-field-error">{errors.cardName}</p>
                      )}
                    </div>

                    <div className="cc-field">
                      <label htmlFor="cc-card-expiry">Expiry date (MM/YY) *</label>
                      <input
                        id="cc-card-expiry"
                        type="text"
                        inputMode="numeric"
                        autoComplete="cc-exp"
                        maxLength={5}
                        className={`cc-input cc-tabular ${
                          errors.cardExpiry ? 'is-error' : ''
                        }`}
                        value={cardExpiry}
                        onChange={(e) => handleExpiryChange(e.target.value)}
                        placeholder="MM/YY"
                      />
                      {errors.cardExpiry && (
                        <p className="cc-field-error">{errors.cardExpiry}</p>
                      )}
                    </div>

                    <div className="cc-field">
                      <div className="cc-label-with-tip">
                        <label htmlFor="cc-card-cvv">
                          {detectedNetwork?.id === 'amex' ? 'CID (4 digits) *' : 'CVV *'}
                        </label>
                        <button
                          type="button"
                          className="cc-tip-btn"
                          onClick={() => setShowCvvTip((prev) => !prev)}
                          aria-label="What is CVV?"
                          aria-expanded={showCvvTip}
                        >
                          ?
                        </button>
                      </div>
                      <input
                        id="cc-card-cvv"
                        type="password"
                        inputMode="numeric"
                        autoComplete="cc-csc"
                        maxLength={detectedNetwork?.cvvLength || 3}
                        className={`cc-input cc-tabular ${
                          errors.cardCvv ? 'is-error' : ''
                        }`}
                        value={cardCvv}
                        onChange={(e) => {
                          const maxLen = detectedNetwork?.cvvLength || 3;
                          setCardCvv(e.target.value.replace(/\D/g, '').slice(0, maxLen));
                          if (errors.cardCvv) {
                            setErrors((prev) => ({ ...prev, cardCvv: '' }));
                          }
                        }}
                        placeholder={detectedNetwork?.id === 'amex' ? '4 digits' : '3 digits'}
                      />
                      {showCvvTip && (
                        <p className="cc-tooltip-box">
                          {detectedNetwork?.id === 'amex'
                            ? '4-digit security code printed on the front right above your card number.'
                            : '3-digit security code printed on the signature strip on the back of your card.'}
                        </p>
                      )}
                      {errors.cardCvv && (
                        <p className="cc-field-error">{errors.cardCvv}</p>
                      )}
                    </div>

                    {isBackendAuthenticated && (
                      <div className="cc-field cc-field-full">
                        <label className="cc-checkbox-row">
                          <input
                            type="checkbox"
                            checked={saveCardForFuture}
                            onChange={(e) => setSaveCardForFuture(e.target.checked)}
                          />
                          <span>
                            Save this card for future checkouts (stores masked card &amp; last 4 digits only)
                          </span>
                        </label>
                      </div>
                    )}
                  </div>
                  )}
                </div>
              )}
            </div>

            {/* 2. UPI */}
            <div
              className={`cc-payment-option ${
                selectedMethod === 'upi' ? 'is-selected' : ''
              }`}
            >
              <label className="cc-payment-radio-header">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedMethod === 'upi'}
                  onChange={() => onSelectMethod('upi')}
                />
                <span className="cc-payment-option-title">
                  UPI (Google Pay, PhonePe, Paytm, BHIM)
                </span>
                <UpiAppBadges />
              </label>

              {selectedMethod === 'upi' && (
                <div className="cc-payment-panel">
                  <div className="cc-upi-tabs" role="tablist">
                    <button
                      type="button"
                      role="tab"
                      aria-selected={upiSubTab === 'id'}
                      className={`cc-upi-tab ${upiSubTab === 'id' ? 'is-active' : ''}`}
                      onClick={() => setUpiSubTab('id')}
                    >
                      Enter UPI ID
                    </button>
                    <button
                      type="button"
                      role="tab"
                      aria-selected={upiSubTab === 'qr'}
                      className={`cc-upi-tab ${upiSubTab === 'qr' ? 'is-active' : ''}`}
                      onClick={() => setUpiSubTab('qr')}
                    >
                      Scan &amp; Pay via QR
                    </button>
                  </div>

                  {upiSubTab === 'id' ? (
                    <div className="cc-upi-id-panel">
                      <label htmlFor="cc-upi-input" className="cc-field-label">
                        Please enter your UPI ID
                      </label>
                      <div className="cc-upi-verify-row">
                        <input
                          id="cc-upi-input"
                          type="text"
                          className={`cc-input ${upiError ? 'is-error' : ''}`}
                          value={upiId}
                          onChange={(e) => {
                            setUpiId(e.target.value);
                            setUpiVerified(null);
                            setUpiError('');
                          }}
                          placeholder="username@okaxis / mobile@ybl / name@paytm"
                        />
                        <button
                          type="button"
                          className="cc-btn cc-btn-secondary"
                          onClick={handleVerifyUpi}
                        >
                          Verify
                        </button>
                      </div>
                      {upiError && <p className="cc-field-error">{upiError}</p>}
                      {upiVerified && (
                        <div className="cc-upi-verified-badge">
                          <CheckCircleIcon size={16} />
                          <span>
                            Verified UPI ID for <strong>{upiVerified.holderName}</strong> (
                            {upiVerified.upiId})
                          </span>
                        </div>
                      )}
                      <p className="cc-field-hint">
                        Supported handles: @okaxis, @ybl, @paytm, @oksbi, @okhdfcbank, @icici
                      </p>
                    </div>
                  ) : (
                    <div className="cc-upi-qr-panel">
                      <div className="cc-qr-card">
                        <MockUpiQrSvg />
                      </div>
                      <div className="cc-qr-instructions">
                        <h4>Scan with any UPI app</h4>
                        <p>
                          Open Google Pay, PhonePe, Paytm, or BHIM and scan this QR code to
                          authorize <strong className="cc-tabular">{formatINR(totals.total)}</strong>.
                        </p>
                        <UpiAppBadges />
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* 3. Net Banking */}
            <div
              className={`cc-payment-option ${
                selectedMethod === 'netbanking' ? 'is-selected' : ''
              }`}
            >
              <label className="cc-payment-radio-header">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedMethod === 'netbanking'}
                  onChange={() => onSelectMethod('netbanking')}
                />
                <span className="cc-payment-option-title">Net Banking</span>
              </label>

              {selectedMethod === 'netbanking' && (
                <div className="cc-payment-panel">
                  <p className="cc-field-label">Popular Indian Banks</p>
                  <div className="cc-bank-tiles">
                    {POPULAR_BANKS.map((bank) => (
                      <button
                        key={bank.id}
                        type="button"
                        className={`cc-bank-tile ${
                          selectedBank === bank.name ? 'is-selected' : ''
                        }`}
                        onClick={() => {
                          setSelectedBank(bank.name);
                          setErrors((prev) => ({ ...prev, netbanking: '' }));
                        }}
                      >
                        <span className="cc-bank-short">{bank.short}</span>
                        <span className="cc-bank-name">{bank.name}</span>
                      </button>
                    ))}
                  </div>

                  <div className="cc-field cc-bank-select-wrap">
                    <label htmlFor="cc-other-bank">Or select another bank</label>
                    <select
                      id="cc-other-bank"
                      className="cc-input"
                      value={selectedBank}
                      onChange={(e) => {
                        setSelectedBank(e.target.value);
                        setErrors((prev) => ({ ...prev, netbanking: '' }));
                      }}
                    >
                      <optgroup label="Popular Banks">
                        {POPULAR_BANKS.map((b) => (
                          <option key={b.id} value={b.name}>
                            {b.name}
                          </option>
                        ))}
                      </optgroup>
                      <optgroup label="Other Indian Banks">
                        {OTHER_BANKS.map((b) => (
                          <option key={b} value={b}>
                            {b}
                          </option>
                        ))}
                      </optgroup>
                    </select>
                  </div>
                  {errors.netbanking && (
                    <p className="cc-field-error">{errors.netbanking}</p>
                  )}
                </div>
              )}
            </div>

            {/* 4. Cash on Delivery */}
            <div
              className={`cc-payment-option ${
                selectedMethod === 'cod' ? 'is-selected' : ''
              } ${codDisabled ? 'is-disabled' : ''}`}
            >
              <label className="cc-payment-radio-header">
                <input
                  type="radio"
                  name="paymentMethod"
                  checked={selectedMethod === 'cod'}
                  disabled={codDisabled}
                  onChange={() => onSelectMethod('cod')}
                />
                <span className="cc-payment-option-title">
                  Cash on Delivery / Pay on Delivery
                </span>
              </label>

              {codDisabled ? (
                <p className="cc-cod-disabled-note">
                  Unavailable for orders above {formatINR(COD_MAX_LIMIT)}. Please use Card,
                  UPI, or Net Banking.
                </p>
              ) : (
                selectedMethod === 'cod' && (
                  <div className="cc-payment-panel">
                    <p className="cc-cod-note">
                      Cash, UPI QR, and debit card payments accepted at your doorstep upon
                      delivery. No OTP verification required.
                    </p>
                  </div>
                )
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Step 3: Delivery Speed & Final Order Review */}
      <section className="cc-card cc-step-card" aria-label="Review items and delivery">
        <div className="cc-step-header">
          <div className="cc-step-header-left">
            <span className="cc-step-num cc-step-num-active">3</span>
            <h2 className="cc-step-title">Review items and delivery</h2>
          </div>
        </div>

        <div className="cc-step-body">
          <div className="cc-delivery-speed-box">
            <p className="cc-field-label">Choose your delivery option:</p>
            <div className="cc-delivery-options">
              <label
                className={`cc-delivery-option ${
                  deliverySpeed === 'standard' ? 'is-selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="deliverySpeed"
                  checked={deliverySpeed === 'standard'}
                  onChange={() => onChangeDeliverySpeed('standard')}
                />
                <div>
                  <strong>
                    Standard Delivery —{' '}
                    <span className={totals.subtotal >= 499 ? 'cc-text-success' : ''}>
                      {standardDeliveryLabel}
                    </span>
                  </strong>
                  <p>
                    Estimated delivery by{' '}
                    <strong>{getEstimatedDeliveryDate('standard')}</strong> (3–4 business days)
                  </p>
                </div>
              </label>

              <label
                className={`cc-delivery-option ${
                  deliverySpeed === 'express' ? 'is-selected' : ''
                }`}
              >
                <input
                  type="radio"
                  name="deliverySpeed"
                  checked={deliverySpeed === 'express'}
                  onChange={() => onChangeDeliverySpeed('express')}
                />
                <div>
                  <strong>
                    One-Day Express Delivery —{' '}
                    <span className="cc-tabular">{formatINR(EXPRESS_DELIVERY_FEE)}</span>
                  </strong>
                  <p>
                    Guaranteed delivery by{' '}
                    <strong>{getEstimatedDeliveryDate('express')}</strong>
                  </p>
                </div>
              </label>
            </div>
          </div>

          <ul className="cc-review-items-list">
            {items.map((item) => {
              const unitPrice = item.product.discountPrice ?? item.product.price;
              const key = `${item.product.id}-${JSON.stringify(item.selectedVariants || {})}`;
              const variantText = Object.entries(item.selectedVariants || {})
                .map(([k, v]) => `${k}: ${v}`)
                .join(', ');
              return (
                <li key={key} className="cc-review-item-row">
                  <img
                    src={item.product.images?.[0]}
                    alt={item.product.title}
                    className="cc-review-item-thumb"
                  />
                  <div className="cc-review-item-info">
                    <p className="cc-review-item-title">{item.product.title}</p>
                    {variantText && (
                      <p className="cc-review-item-variant">{variantText}</p>
                    )}
                    <p className="cc-review-item-qty">
                      Qty: <strong className="cc-tabular">{item.quantity}</strong> ·{' '}
                      <span className="cc-tabular">{formatINR(unitPrice * item.quantity)}</span>
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="cc-step-footer cc-review-pay-bar">
            <button
              type="button"
              className="cc-btn cc-btn-accent"
              onClick={handleProceed}
            >
              {selectedMethod === 'cod'
                ? `Place Order (${formatINR(totals.total)})`
                : `Review Order & Pay ${formatINR(totals.total)}`}
            </button>
            <span className="cc-review-pay-note">
              By placing your order, you agree to our privacy notice and conditions of use.
            </span>
          </div>
        </div>
      </section>
    </div>
  );
}
