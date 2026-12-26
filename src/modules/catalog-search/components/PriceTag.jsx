import React from 'react';
import {
  getDiscountPercent,
  getEffectivePrice,
  splitPriceParts,
} from '../utils/formatting.js';

/**
 * Norment price block: large whole rupees, superscript currency & decimals,
 * optional strikethrough MRP, and percentage discount.
 */
export function PriceTag({ price, discountPrice }) {
  const productLike = { price, discountPrice };
  const effectivePrice = getEffectivePrice(productLike);
  const discountPercent = getDiscountPercent(productLike);
  const { whole, cents } = splitPriceParts(effectivePrice);

  return (
    <div className="nrm-card-price-block">
      <div
        className="nrm-price-main"
        aria-label={`Price ₹${effectivePrice.toLocaleString('en-IN')}`}
      >
        <span className="nrm-price-symbol">₹</span>
        <span className="nrm-price-whole">{whole}</span>
        {cents !== '00' && <span className="nrm-price-fraction">{cents}</span>}
      </div>

      {discountPercent > 0 && (
        <div className="nrm-price-compare">
          <span className="nrm-price-original">
            ₹{Number(price).toLocaleString('en-IN')}
          </span>
          <span className="nrm-price-off">({discountPercent}% off)</span>
        </div>
      )}
    </div>
  );
}
