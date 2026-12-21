import React from 'react';
import { formatCurrency, formatCurrencyFromCents, toCents } from '../utils/pricing.js';
import { GiftIcon } from './Icons.jsx';
import { ProductThumbnail } from './ProductThumbnail.jsx';

const QTY_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function CartItemCard({
  item,
  onToggleSelect,
  onUpdateQuantity,
  onRemove,
  onSaveForLater,
  onToggleGift,
}) {
  const isLowStock =
    typeof item.stockCount === 'number' && item.stockCount <= 10;
  const lineTotalCents = toCents(item.price) * item.quantity;
  const originalCents = item.originalPrice ? toCents(item.originalPrice) : 0;
  const hasDiscount = originalCents > toCents(item.price);
  const discountPct = hasDiscount
    ? Math.round(((originalCents - toCents(item.price)) / originalCents) * 100)
    : 0;
  const variantEntries = Object.entries(item.selectedVariants || {});

  return (
    <article
      className={`cc-item ${item.selected === false ? 'cc-item--unselected' : ''}`}
      data-item-id={item.id}
    >
      <div className="cc-item__select">
        <input
          type="checkbox"
          className="cc-checkbox"
          checked={item.selected !== false}
          onChange={() => onToggleSelect(item.id)}
          aria-label={`Select ${item.title} for checkout`}
        />
      </div>

      <ProductThumbnail
        src={item.image}
        alt={item.title}
        fallbackIcon={item.fallbackIcon}
        size="lg"
      />

      <div className="cc-item__details">
        <div className="cc-item__top">
          <div className="cc-item__heading">
            <h3 className="cc-item__title">{item.title}</h3>
            <p className="cc-item__seller">
              Sold by <span className="cc-link-static">{item.seller}</span>
              {item.brand ? ` · Brand: ${item.brand}` : ''}
            </p>
          </div>

          <div className="cc-item__price-col">
            {hasDiscount && (
              <span className="cc-deal-badge">-{discountPct}%</span>
            )}
            <p className="cc-item__unit-price">{formatCurrency(item.price)}</p>
            {hasDiscount && (
              <p className="cc-item__list-price">
                List: <s>{formatCurrency(item.originalPrice)}</s>
              </p>
            )}
            {item.quantity > 1 && (
              <p className="cc-item__line-total">
                Total: {formatCurrencyFromCents(lineTotalCents)}
              </p>
            )}
          </div>
        </div>

        <p
          className={`cc-item__stock ${
            isLowStock ? 'cc-text-warn' : 'cc-text-green'
          }`}
        >
          {item.stockStatus}
        </p>

        <p className="cc-item__delivery">
          {item.isPrime && <span className="cc-prime-pill">Fast</span>}
          <span className="cc-text-green">{item.deliveryEstimate}</span>
        </p>

        {variantEntries.length > 0 && (
          <div className="cc-item__variants">
            {variantEntries.map(([label, val]) => (
              <span key={label} className="cc-variant-tag">
                <strong>{label}:</strong> {val}
              </span>
            ))}
          </div>
        )}

        <label className="cc-gift-option">
          <input
            type="checkbox"
            className="cc-checkbox cc-checkbox--sm"
            checked={Boolean(item.isGift)}
            onChange={() => onToggleGift(item.id)}
          />
          <GiftIcon size={14} className="cc-gift-icon" />
          <span>This is a gift</span>
        </label>

        <div className="cc-item__actions">
          <label className="cc-qty-select-wrap">
            <span className="cc-qty-select-label">Qty:</span>
            <select
              className="cc-qty-select"
              value={item.quantity}
              onChange={(e) =>
                onUpdateQuantity(item.id, Number(e.target.value))
              }
              aria-label={`Quantity for ${item.title}`}
            >
              {QTY_OPTIONS.map((num) => (
                <option key={num} value={num}>
                  {num}
                </option>
              ))}
            </select>
          </label>

          <span className="cc-action-divider" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            className="cc-link-btn"
            onClick={() => onRemove(item.id)}
          >
            Delete
          </button>

          <span className="cc-action-divider" aria-hidden="true">
            |
          </span>

          <button
            type="button"
            className="cc-link-btn"
            onClick={() => onSaveForLater(item.id)}
          >
            Save for later
          </button>
        </div>
      </div>
    </article>
  );
}
