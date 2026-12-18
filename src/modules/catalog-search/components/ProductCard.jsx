import React, { useMemo, useState } from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { Badge, Button } from '../../../shared/components/index.ts';
import {
  getDiscountPercent,
  getHighlightedTitleParts,
} from '../utils/formatting.js';
import { Rating } from './Rating.jsx';
import { PriceTag } from './PriceTag.jsx';

const LOW_STOCK_THRESHOLD = 20;

/**
 * Amazon-style product card supporting Grid and List views,
 * half-star ratings, large price with small decimals, low/out-of-stock states,
 * highlighted search terms, wishlist toggle, and Quick Add to Cart.
 */
export function ProductCard({
  product,
  highlightQuery = '',
  viewMode = 'grid',
  onSelectProduct = undefined,
}) {
  const { addToCart, cart, toggleWishlist, isInWishlist } = useStore();

  const initialVariants = useMemo(() => {
    const defaults = {};
    if (Array.isArray(product.variants)) {
      product.variants.forEach((v) => {
        if (v.label && Array.isArray(v.options) && v.options.length > 0) {
          defaults[v.label] = v.options[0];
        }
      });
    }
    return defaults;
  }, [product.variants]);

  const [selectedVariants, setSelectedVariants] = useState(initialVariants);
  const [justAdded, setJustAdded] = useState(false);
  const [imgFailed, setImgFailed] = useState(false);

  const wishlisted = isInWishlist(product.id);
  const discountPercent = getDiscountPercent(product);

  const isOutOfStock = typeof product.stock === 'number' && product.stock <= 0;
  const isLowStock =
    typeof product.stock === 'number' &&
    product.stock > 0 &&
    product.stock <= LOW_STOCK_THRESHOLD;

  const titleParts = useMemo(
    () => getHighlightedTitleParts(product.title, highlightQuery),
    [product.title, highlightQuery]
  );

  const cartQtyForProduct = useMemo(
    () =>
      cart
        .filter((item) => item.product.id === product.id)
        .reduce((sum, item) => sum + item.quantity, 0),
    [cart, product.id]
  );

  const handleAddToCart = () => {
    if (isOutOfStock) return;
    addToCart(product, 1, selectedVariants);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  const handleOpenProduct = () => {
    if (typeof onSelectProduct === 'function') {
      onSelectProduct(product);
    }
  };

  const imageSrc = !imgFailed && Array.isArray(product.images) ? product.images[0] : '';

  return (
    <article
      className={`nrm-product-card ${viewMode === 'list' ? 'is-list' : 'is-grid'} ${
        isOutOfStock ? 'is-out-of-stock' : ''
      }`}
    >
      <div className="nrm-card-media">
        <button
          type="button"
          className="nrm-card-image-btn"
          onClick={handleOpenProduct}
          aria-label={`View ${product.title}`}
        >
          {imageSrc ? (
            <img
              src={imageSrc}
              alt={`${product.brand} ${product.title}`}
              className="nrm-card-image"
              loading="lazy"
              onError={() => setImgFailed(true)}
            />
          ) : (
            <div className="nrm-card-image-fallback" aria-hidden="true">
              <span>{product.brand || 'Norment'}</span>
            </div>
          )}
        </button>

        {discountPercent > 0 && (
          <Badge tone="danger" className="nrm-discount-pill">
            -{discountPercent}%
          </Badge>
        )}

        <button
          type="button"
          className={`nrm-wishlist-btn ${wishlisted ? 'is-wishlisted' : ''}`}
          onClick={() => toggleWishlist(product)}
          aria-pressed={wishlisted}
          aria-label={
            wishlisted
              ? `Remove ${product.title} from wishlist`
              : `Add ${product.title} to wishlist`
          }
          title={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill={wishlisted ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
          </svg>
        </button>
      </div>

      <div className="nrm-card-body">
        <div className="nrm-card-meta-row">
          <span className="nrm-card-brand">{product.brand}</span>
          <span className="nrm-card-category">{product.category}</span>
        </div>

        <h3 className="nrm-card-title">
          <button
            type="button"
            className="nrm-card-title-btn"
            onClick={handleOpenProduct}
            title={product.title}
          >
            {titleParts.map((part, idx) =>
              part.highlight ? (
                <mark key={idx} className="nrm-highlight">
                  {part.text}
                </mark>
              ) : (
                <React.Fragment key={idx}>{part.text}</React.Fragment>
              )
            )}
          </button>
        </h3>

        {typeof product.rating === 'number' && (
          <div className="nrm-card-rating">
            <Rating
              rating={product.rating}
              reviewCount={product.reviewCount}
              size={15}
              showValue
            />
          </div>
        )}

        {viewMode === 'list' && product.description && (
          <p className="nrm-card-description">{product.description}</p>
        )}

        {Array.isArray(product.variants) && product.variants.length > 0 && (
          <div className="nrm-card-variants">
            {product.variants.slice(0, 2).map((variant) => (
              <label key={variant.label} className="nrm-variant-select-wrap">
                <span className="nrm-variant-label">{variant.label}:</span>
                <select
                  className="nrm-variant-select"
                  value={selectedVariants[variant.label] || ''}
                  onChange={(e) =>
                    setSelectedVariants((prev) => ({
                      ...prev,
                      [variant.label]: e.target.value,
                    }))
                  }
                  aria-label={`${variant.label} for ${product.title}`}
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

        <PriceTag price={product.price} discountPrice={product.discountPrice} />

        <div className="nrm-card-stock">
          {isOutOfStock ? (
            <span className="nrm-stock-out">Currently out of stock</span>
          ) : isLowStock ? (
            <span className="nrm-stock-low">Only {product.stock} left in stock</span>
          ) : (
            <span className="nrm-stock-in">In Stock</span>
          )}
        </div>

        <div className="nrm-card-actions">
          <Button
            variant={justAdded ? 'secondary' : 'primary'}
            size="sm"
            disabled={isOutOfStock}
            onClick={handleAddToCart}
            className="nrm-add-cart-btn"
          >
            {isOutOfStock
              ? 'Out of Stock'
              : justAdded
                ? 'Added to Cart ✓'
                : 'Add to Cart'}
          </Button>

          {cartQtyForProduct > 0 && (
            <span className="nrm-in-cart-note">{cartQtyForProduct} in cart</span>
          )}
        </div>
      </div>
    </article>
  );
}
