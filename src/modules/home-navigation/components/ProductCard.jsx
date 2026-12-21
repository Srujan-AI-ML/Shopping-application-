import React from 'react';
import {
  createProductPlaceholder,
  formatCompactCount,
  formatCurrency,
  getDiscountPercent,
} from '../utils/formatting.js';
import { StarIcon } from './Icons.jsx';

/**
 * @param {Object} props
 * @param {any} props.product
 * @param {string} [props.currencyCode]
 * @param {(product: any) => void} props.onAddToCart
 * @param {(product: any) => void} [props.onSelectProduct]
 */
export function ProductCard({
  product,
  currencyCode = 'USD',
  onAddToCart,
  onSelectProduct,
}) {
  const currentPrice = product.discountPrice ?? product.price;
  const discount = getDiscountPercent(product.price, product.discountPrice);
  const roundedStars = Math.round(product.rating || 0);
  const imageSrc = product.images?.[0] || createProductPlaceholder(product.title);

  return (
    <article className="hn-product-card">
      <div
        className="hn-product-img-wrap"
        role={onSelectProduct ? 'button' : undefined}
        tabIndex={onSelectProduct ? 0 : undefined}
        onClick={() => onSelectProduct?.(product)}
        onKeyDown={(event) => {
          if (onSelectProduct && (event.key === 'Enter' || event.key === ' ')) {
            event.preventDefault();
            onSelectProduct(product);
          }
        }}
        style={{ cursor: onSelectProduct ? 'pointer' : 'default' }}
      >
        <img
          src={imageSrc}
          alt={product.title}
          className="hn-product-img"
          loading="lazy"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = createProductPlaceholder(product.title);
          }}
        />
      </div>

      {discount > 0 && (
        <div className="hn-deal-row">
          <span className="hn-discount-badge">-{discount}%</span>
          <span className="hn-deal-label">{product.dealLabel || 'Limited time deal'}</span>
        </div>
      )}

      <h4 className="hn-product-title" title={product.title}>
        {product.title}
      </h4>

      <div className="hn-rating-row" aria-label={`Rated ${product.rating} out of 5 stars`}>
        <span className="hn-stars">
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon key={star} filled={star <= roundedStars} size={13} />
          ))}
        </span>
        <span className="hn-review-count">({formatCompactCount(product.reviewCount)})</span>
      </div>

      <div className="hn-price-row">
        <span className="hn-price-current">{formatCurrency(currentPrice, currencyCode)}</span>
        {discount > 0 && (
          <span className="hn-price-original">{formatCurrency(product.price, currencyCode)}</span>
        )}
      </div>

      <button
        type="button"
        className="hn-add-cart-btn"
        onClick={() => onAddToCart(product)}
      >
        Add to Cart
      </button>
    </article>
  );
}

export default ProductCard;
