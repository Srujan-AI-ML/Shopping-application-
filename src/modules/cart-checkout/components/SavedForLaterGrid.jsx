import React from 'react';
import { formatCurrency } from '../utils/pricing.js';
import { ProductThumbnail } from './ProductThumbnail.jsx';

export function SavedForLaterGrid({
  items,
  onMoveToCart,
  onDeleteSaved,
}) {
  return (
    <section
      className="cc-card cc-saved-section"
      aria-labelledby="cc-saved-heading"
    >
      <div className="cc-saved-header">
        <h2 id="cc-saved-heading" className="cc-section-title">
          Saved for later ({items.length}{' '}
          {items.length === 1 ? 'item' : 'items'})
        </h2>
      </div>

      {items.length === 0 ? (
        <p className="cc-saved-empty">
          No items saved for later yet. Use <strong>Save for later</strong> on
          any cart item to keep it here.
        </p>
      ) : (
        <div className="cc-saved-grid">
          {items.map((item) => (
            <article key={item.id} className="cc-saved-card">
              <div className="cc-saved-card__media">
                <ProductThumbnail
                  src={item.image}
                  alt={item.title}
                  fallbackIcon={item.fallbackIcon}
                  size="md"
                />
              </div>
              <div className="cc-saved-card__body">
                <h3 className="cc-saved-card__title">{item.title}</h3>
                <p className="cc-saved-card__price">
                  {formatCurrency(item.price)}
                </p>
                <p className="cc-saved-card__stock cc-text-green">
                  {item.stockStatus}
                </p>
                <p className="cc-saved-card__seller">Sold by {item.seller}</p>
                <div className="cc-saved-card__actions">
                  <button
                    type="button"
                    className="cc-btn cc-btn--outline cc-btn--block cc-btn--sm"
                    onClick={() => onMoveToCart(item.id)}
                  >
                    Move to Cart
                  </button>
                  <button
                    type="button"
                    className="cc-link-btn cc-saved-card__delete"
                    onClick={() => onDeleteSaved(item.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
