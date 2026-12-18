import { useState } from 'react';
import {
  PRIORITY_OPTIONS,
  formatShortDate,
  getUnitPrice,
} from '../utils/wishlistStorage.js';

function PriceHistoryChart({ history = [] }) {
  if (!Array.isArray(history) || history.length < 2) {
    return null;
  }

  const prices = history.map((pt) => pt.price);
  const minPrice = Math.min(...prices);
  const maxPrice = Math.max(...prices);
  const range = maxPrice - minPrice || 1;
  const width = 280;
  const height = 72;
  const pad = 10;

  const points = history
    .map((pt, idx) => {
      const x =
        pad + (idx / Math.max(1, history.length - 1)) * (width - pad * 2);
      const y =
        height - pad - ((pt.price - minPrice) / range) * (height - pad * 2);
      return `${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <div className="ao-wl-history-box">
      <div className="ao-wl-history-header">
        <strong>Observed Price History</strong>
        <span>
          Low: ${minPrice.toFixed(2)} • High: ${maxPrice.toFixed(2)}
        </span>
      </div>
      <svg
        viewBox={`0 0 ${width} ${height}`}
        className="ao-wl-history-svg"
        role="img"
        aria-label="Observed price history chart"
      >
        <polyline
          fill="none"
          stroke="#007185"
          strokeWidth="2.5"
          points={points}
        />
        {history.map((pt, idx) => {
          const x =
            pad + (idx / Math.max(1, history.length - 1)) * (width - pad * 2);
          const y =
            height -
            pad -
            ((pt.price - minPrice) / range) * (height - pad * 2);
          return (
            <circle key={`${pt.date}-${idx}`} cx={x} cy={y} r="3.5" fill="#FF9900" />
          );
        })}
      </svg>
    </div>
  );
}

export function WishlistProductModal({
  item,
  product,
  onClose,
  onUpdateItem,
  onAddToCart,
  onMoveToCart,
  onRemoveItem,
}) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);

  if (!item) return null;

  const isDiscontinued = !product;
  const unitPrice = product ? getUnitPrice(product) : item.savedPrice;
  const hasPriceDrop = !isDiscontinued && unitPrice < item.savedPrice;
  const priceDropAmount = hasPriceDrop ? item.savedPrice - unitPrice : 0;
  const inStock = !isDiscontinued && (product.stock ?? 0) > 0;
  const images = product?.images || [];

  return (
    <div
      className="ao-wl-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={product?.title || item.titleSnapshot || 'Product details'}
      onClick={onClose}
    >
      <div className="ao-wl-modal ao-wl-modal--lg" onClick={(e) => e.stopPropagation()}>
        <div className="ao-wl-modal-header">
          <h3 className="ao-wl-modal-title">
            {product?.title || item.titleSnapshot || 'Discontinued Product'}
          </h3>
          <button
            type="button"
            className="ao-wl-modal-close"
            aria-label="Close product details"
            onClick={onClose}
          >
            ✕
          </button>
        </div>

        <div className="ao-wl-detail-grid">
          <div className="ao-wl-detail-gallery">
            <div className="ao-wl-detail-main-img-wrap">
              {images[activeImageIdx] ? (
                <img
                  src={images[activeImageIdx]}
                  alt={product.title}
                  className="ao-wl-detail-main-img"
                />
              ) : (
                <div className="ao-wl-img-fallback">
                  {isDiscontinued ? 'Discontinued' : product.brand}
                </div>
              )}
            </div>

            {images.length > 1 && (
              <div className="ao-wl-thumb-row">
                {images.map((src, idx) => (
                  <button
                    key={src}
                    type="button"
                    className={`ao-wl-thumb-btn ${
                      idx === activeImageIdx ? 'ao-wl-thumb-btn--active' : ''
                    }`.trim()}
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`View image ${idx + 1}`}
                  >
                    <img src={src} alt="" className="ao-wl-thumb-img" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="ao-wl-detail-info">
            <div className="ao-wl-detail-meta">
              <span className="ao-wl-brand">
                {product?.brand || 'Unavailable Brand'}
              </span>
              {product?.category && (
                <span className="ao-wl-category-chip">{product.category}</span>
              )}
              <span
                className={`ao-wl-stock ${
                  inStock ? 'ao-wl-stock--in' : 'ao-wl-stock--out'
                }`.trim()}
              >
                {isDiscontinued
                  ? 'Discontinued'
                  : inStock
                  ? `In Stock (${product.stock} available)`
                  : 'Out of Stock'}
              </span>
            </div>

            {typeof product?.rating === 'number' && (
              <div className="ao-wl-rating">
                <span className="ao-wl-stars">★ {product.rating.toFixed(1)}</span>
                <span className="ao-wl-reviews">
                  ({(product.reviewCount || 0).toLocaleString()} reviews)
                </span>
              </div>
            )}

            <div className="ao-wl-price-block">
              <span className="ao-wl-price-now">${unitPrice.toFixed(2)}</span>
              {product && product.price > unitPrice && (
                <span className="ao-wl-price-was">${product.price.toFixed(2)}</span>
              )}
              {hasPriceDrop && (
                <span className="ao-wl-price-drop-badge">
                  Price dropped ${priceDropAmount.toFixed(2)} since saved!
                </span>
              )}
            </div>

            <p className="ao-wl-detail-desc">
              {product?.description ||
                'This item is no longer listed in the active catalogue.'}
            </p>

            {Array.isArray(product?.variants) && product.variants.length > 0 && (
              <div className="ao-wl-detail-variants">
                {product.variants.map((variant) => (
                  <label key={variant.label} className="ao-wl-inline-field">
                    <span>{variant.label}</span>
                    <select
                      className="ao-select ao-select--compact"
                      value={item.selectedVariants?.[variant.label] || variant.options[0]}
                      onChange={(e) =>
                        onUpdateItem(item.productId, {
                          selectedVariants: {
                            ...(item.selectedVariants || {}),
                            [variant.label]: e.target.value,
                          },
                        })
                      }
                    >
                      {variant.options.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            )}

            <div className="ao-wl-detail-controls">
              <label className="ao-wl-inline-field">
                <span>Priority</span>
                <select
                  className="ao-select ao-select--compact"
                  value={item.priority}
                  onChange={(e) =>
                    onUpdateItem(item.productId, { priority: e.target.value })
                  }
                >
                  {PRIORITY_OPTIONS.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </select>
              </label>

              <label className="ao-wl-inline-field">
                <span>Desired Qty</span>
                <input
                  type="number"
                  min={1}
                  max={99}
                  className="ao-input ao-wl-qty-input"
                  value={item.desiredQty}
                  onChange={(e) =>
                    onUpdateItem(item.productId, {
                      desiredQty: Math.max(1, Number(e.target.value) || 1),
                    })
                  }
                />
              </label>
            </div>

            <label className="ao-field" style={{ marginTop: '8px' }}>
              <span className="ao-label">Personal Note</span>
              <input
                type="text"
                className="ao-input"
                placeholder="Add a personal note or reminder..."
                value={item.note}
                onChange={(e) =>
                  onUpdateItem(item.productId, { note: e.target.value })
                }
              />
            </label>

            <PriceHistoryChart history={item.observedPriceHistory} />

            <div className="ao-wl-detail-saved-meta">
              Added on {formatShortDate(item.addedAt)} • Price when saved: $
              {Number(item.savedPrice || unitPrice).toFixed(2)}
            </div>

            <div className="ao-wl-detail-actions">
              <button
                type="button"
                className="ao-wl-btn-yellow"
                disabled={!inStock}
                onClick={() => {
                  onAddToCart(item, product);
                }}
              >
                Add to Cart
              </button>
              <button
                type="button"
                className="ao-amz-btn-secondary"
                disabled={!inStock}
                onClick={() => {
                  onMoveToCart(item, product);
                  onClose();
                }}
              >
                Move to Cart
              </button>
              <button
                type="button"
                className="ao-wl-link-danger"
                onClick={() => {
                  onRemoveItem(item.productId);
                  onClose();
                }}
              >
                Remove from List
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default WishlistProductModal;
