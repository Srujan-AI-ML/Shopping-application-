import React from 'react';
import {
  formatCurrencyFromCents,
  getFreeShippingProgress,
} from '../utils/pricing.js';
import { CheckCircleIcon, TruckIcon } from './Icons.jsx';

export function FreeShippingBar({ subtotalCents }) {
  const { remainingCents, percent, qualifies } =
    getFreeShippingProgress(subtotalCents);

  return (
    <div className="cc-free-ship" role="status" aria-live="polite">
      <div className="cc-free-ship__track" aria-hidden="true">
        <div
          className={`cc-free-ship__fill ${
            qualifies ? 'cc-free-ship__fill--done' : ''
          }`}
          style={{ width: `${qualifies ? 100 : percent}%` }}
        />
      </div>

      {qualifies ? (
        <p className="cc-free-ship__msg cc-free-ship__msg--done">
          <CheckCircleIcon size={17} className="cc-free-ship__icon" />
          <span>
            <strong>Your order qualifies for FREE Delivery.</strong> Select
            Standard Delivery at checkout.
          </span>
        </p>
      ) : (
        <p className="cc-free-ship__msg">
          <TruckIcon size={17} className="cc-free-ship__icon--pending" />
          <span>
            Add <strong>{formatCurrencyFromCents(remainingCents)}</strong> of
            eligible items to qualify for{' '}
            <span className="cc-text-green">FREE Delivery</span>.
          </span>
        </p>
      )}
    </div>
  );
}
