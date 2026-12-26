import React from 'react';
import { formatINR } from '../utils/formatters.js';
import { AlertCircleIcon } from './CardNetworkBadges.jsx';

export function PaymentFailedView({
  failureReason,
  transactionRef,
  orderTotal,
  paymentMethodLabel,
  onRetryPayment,
  onChangePaymentMethod,
}) {
  return (
    <section className="cc-failed-wrap" aria-label="Payment Failed">
      <div className="cc-card cc-failed-card">
        <div className="cc-failed-banner">
          <AlertCircleIcon size={24} />
          <div>
            <h2>Payment could not be completed</h2>
            <p>
              No amount has been debited from your account. Your cart items and delivery
              address remain saved.
            </p>
          </div>
        </div>

        <div className="cc-failed-details">
          <dl className="cc-failed-meta">
            <div>
              <dt>Reason</dt>
              <dd className="cc-text-danger">
                {failureReason ||
                  'Transaction declined by issuing bank or incorrect OTP.'}
              </dd>
            </div>
            <div>
              <dt>Transaction Reference ID</dt>
              <dd className="cc-tabular">{transactionRef}</dd>
            </div>
            <div>
              <dt>Payment Method</dt>
              <dd>{paymentMethodLabel || 'Online Payment'}</dd>
            </div>
            <div>
              <dt>Attempted Amount</dt>
              <dd className="cc-tabular">{formatINR(orderTotal)}</dd>
            </div>
          </dl>
        </div>

        <div className="cc-failed-actions">
          <button
            type="button"
            className="cc-btn cc-btn-primary"
            onClick={onRetryPayment}
          >
            Retry Payment
          </button>
          <button
            type="button"
            className="cc-btn cc-btn-secondary"
            onClick={onChangePaymentMethod}
          >
            Choose Another Payment Method
          </button>
        </div>
      </div>
    </section>
  );
}
