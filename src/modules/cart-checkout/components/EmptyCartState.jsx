import React from 'react';
import { CartIcon } from './Icons.jsx';

export function EmptyCartState({ onRestoreSampleItems }) {
  return (
    <div className="cc-empty-cart">
      <div className="cc-empty-cart__icon">
        <CartIcon size={54} />
      </div>
      <div className="cc-empty-cart__content">
        <h2 className="cc-empty-cart__title">Your ShopSphere Cart is empty.</h2>
        <p className="cc-empty-cart__text">
          Looks like you haven&apos;t kept anything in your cart right now. Restore
          our sample products to test cart controls and the multi-step checkout
          flow.
        </p>
        <div className="cc-empty-cart__actions">
          <button
            type="button"
            className="cc-btn cc-btn--primary"
            onClick={onRestoreSampleItems}
          >
            Restore sample items
          </button>
        </div>
      </div>
    </div>
  );
}
