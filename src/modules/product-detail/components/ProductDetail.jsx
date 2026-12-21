import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { products } from '../../../shared/mockData/products.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { Badge, Button, Card } from '../../../shared/components/index.ts';

const LOW_STOCK_THRESHOLD = 20;

function formatPrice(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

function getStockStatus(stock) {
  if (typeof stock !== 'number' || stock <= 0) {
    return { label: 'Out of Stock', tone: 'danger', isOutOfStock: true };
  }
  if (stock <= LOW_STOCK_THRESHOLD) {
    return { label: 'Only a few left', tone: 'warning', isOutOfStock: false };
  }
  return { label: 'In Stock', tone: 'success', isOutOfStock: false };
}

function StarRating({ rating = 0 }) {
  const baseId = useId();
  const normalizedRating = Math.max(0, Math.min(5, Number(rating) || 0));

  return (
    <span className="pd-stars" aria-hidden="true">
      {[0, 1, 2, 3, 4].map((index) => {
        const fillPercent = Math.max(
          0,
          Math.min(100, Math.round((normalizedRating - index) * 100))
        );
        const gradientId = `${baseId}-star-${index}`;

        return (
          <svg
            key={index}
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
          >
            <defs>
              <linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset={`${fillPercent}%`} stopColor="currentColor" />
                <stop offset={`${fillPercent}%`} stopColor="var(--color-border)" />
              </linearGradient>
            </defs>
            <path
              d="M12 2.5l2.92 5.92 6.53.95-4.72 4.6 1.11 6.5L12 17.4l-5.84 3.07 1.11-6.5-4.72-4.6 6.53-.95L12 2.5z"
              fill={`url(#${gradientId})`}
            />
          </svg>
        );
      })}
    </span>
  );
}

/**
 * Phase 1 Product Detail view.
 * Resolves `product` prop -> `productId` lookup -> `products[0]` fallback.
 */
export function ProductDetail({ product = undefined, productId = undefined } = {}) {
  const { addToCart, cart, toggleWishlist, isInWishlist } = useStore();

  const activeProduct = useMemo(() => {
    if (product && typeof product === 'object' && product.id) {
      return product;
    }
    if (productId) {
      const matched = products.find((item) => item.id === productId);
      if (matched) {
        return matched;
      }
    }
    return products[0];
  }, [product, productId]);

  const stockCount = typeof activeProduct?.stock === 'number' ? activeProduct.stock : 0;
  const stockStatus = getStockStatus(stockCount);
  const quantityInputId = useId();

  const [quantity, setQuantity] = useState(1);
  const [imgFailed, setImgFailed] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const feedbackTimerRef = useRef(null);

  useEffect(() => {
    setQuantity(1);
    setImgFailed(false);
    setJustAdded(false);

    return () => {
      if (feedbackTimerRef.current) {
        window.clearTimeout(feedbackTimerRef.current);
      }
    };
  }, [activeProduct?.id]);

  const defaultVariants = useMemo(() => {
    const defaults = {};
    if (Array.isArray(activeProduct?.variants)) {
      activeProduct.variants.forEach((variant) => {
        if (
          variant?.label &&
          Array.isArray(variant.options) &&
          variant.options.length > 0
        ) {
          defaults[variant.label] = variant.options[0];
        }
      });
    }
    return defaults;
  }, [activeProduct?.variants]);

  const cartQtyForProduct = useMemo(() => {
    if (!activeProduct?.id) return 0;
    return cart
      .filter((item) => item.product.id === activeProduct.id)
      .reduce((sum, item) => sum + item.quantity, 0);
  }, [cart, activeProduct?.id]);

  if (!activeProduct) {
    return null;
  }

  const primaryImage =
    Array.isArray(activeProduct.images) && activeProduct.images.length > 0
      ? activeProduct.images[0]
      : '';
  const showImage = Boolean(primaryImage) && !imgFailed;

  const hasDiscount =
    typeof activeProduct.discountPrice === 'number' &&
    typeof activeProduct.price === 'number' &&
    activeProduct.price > 0 &&
    activeProduct.discountPrice < activeProduct.price;
  const effectivePrice = hasDiscount
    ? activeProduct.discountPrice
    : activeProduct.price;
  const discountPercent = hasDiscount
    ? Math.round(
        ((activeProduct.price - activeProduct.discountPrice) /
          activeProduct.price) *
          100
      )
    : 0;

  const wishlisted = isInWishlist(activeProduct.id);

  const clampQuantity = (nextValue) => {
    if (stockStatus.isOutOfStock) return 1;
    return Math.max(1, Math.min(stockCount, nextValue));
  };

  const handleQuantityChange = (event) => {
    const raw = event.target.value;
    if (raw === '') {
      setQuantity('');
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      setQuantity(clampQuantity(parsed));
    }
  };

  const handleQuantityBlur = () => {
    if (quantity === '' || Number(quantity) < 1) {
      setQuantity(1);
    } else {
      setQuantity(clampQuantity(Number(quantity)));
    }
  };

  const safeQuantity =
    quantity === '' ? 1 : clampQuantity(Number(quantity) || 1);

  const handleAddToCart = () => {
    if (stockStatus.isOutOfStock) return;
    addToCart(activeProduct, safeQuantity, defaultVariants);
    setJustAdded(true);

    if (feedbackTimerRef.current) {
      window.clearTimeout(feedbackTimerRef.current);
    }
    feedbackTimerRef.current = window.setTimeout(() => {
      setJustAdded(false);
      feedbackTimerRef.current=null;
    }, 2000);
  };

  return (
    <section
      className="pd-module"
      data-module="product-detail"
      aria-label="Product Details"
    >
      <Card className="pd-card" padding="var(--space-6)">
        <div className="pd-layout">
          {/* Left Column: Main Product Image */}
          <div className="pd-media">
            {showImage ? (
              <img
                src={primaryImage}
                alt={`${activeProduct.brand ? `${activeProduct.brand} ` : ''}${activeProduct.title}`}
                className="pd-image"
                onError={() => setImgFailed(true)}
              />
            ) : (
              <div
                className="pd-image-placeholder"
                role="img"
                aria-label={`${activeProduct.title} image placeholder`}
              >
                <svg
                  width="56"
                  height="56"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  aria-hidden="true"
                >
                  <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
                  <circle cx="8.5" cy="8.5" r="1.5" />
                  <polyline points="21 15 16 10 5 21" />
                </svg>
                <span className="pd-image-placeholder-title">
                  {activeProduct.brand || 'Product'} — Image Unavailable
                </span>
              </div>
            )}

            {hasDiscount && discountPercent > 0 && (
              <Badge tone="danger" className="pd-discount-badge">
                -{discountPercent}% OFF
              </Badge>
            )}
          </div>

          {/* Right Column: Product Information & Purchase Controls */}
          <div className="pd-info">
            <div className="pd-meta-row">
              {activeProduct.brand && (
                <span className="pd-brand">{activeProduct.brand}</span>
              )}
              {activeProduct.category && (
                <Badge tone="default">{activeProduct.category}</Badge>
              )}
            </div>

            <h2 className="pd-title">{activeProduct.title}</h2>

            {typeof activeProduct.rating === 'number' && (
              <div className="pd-rating-row">
                <StarRating rating={activeProduct.rating} />
                <span className="pd-rating-value">
                  {activeProduct.rating.toFixed(1)}
                </span>
                {typeof activeProduct.reviewCount === 'number' && (
                  <span className="pd-review-count">
                    ({activeProduct.reviewCount.toLocaleString()} reviews)
                  </span>
                )}
              </div>
            )}

            <div className="pd-price-block">
              <div className="pd-price-row">
                <span className="pd-price-current">
                  {formatPrice(effectivePrice)}
                </span>
                {hasDiscount && (
                  <span className="pd-price-original">
                    {formatPrice(activeProduct.price)}
                  </span>
                )}
              </div>
              {hasDiscount && (
                <span className="pd-price-savings">
                  You save {formatPrice(activeProduct.price - effectivePrice)} (
                  {discountPercent}%)
                </span>
              )}
            </div>

            <div className="pd-stock-row">
              <Badge tone={stockStatus.tone}>{stockStatus.label}</Badge>
            </div>

            {activeProduct.description && (
              <p className="pd-description">{activeProduct.description}</p>
            )}

            <div className="pd-controls">
              <div className="pd-quantity-group">
                <label htmlFor={quantityInputId} className="pd-quantity-label">
                  Quantity
                </label>
                <div className="pd-quantity-stepper">
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQuantity(clampQuantity(safeQuantity - 1))}
                    disabled={stockStatus.isOutOfStock || safeQuantity <= 1}
                    aria-label="Decrease quantity"
                  >
                    −
                  </button>
                  <input
                    id={quantityInputId}
                    type="number"
                    step = {1}
                    min={1}
                    max={stockCount > 0 ? stockCount : 1}
                    value={quantity}
                    onChange={handleQuantityChange}
                    onBlur={handleQuantityBlur}
                    disabled={stockStatus.isOutOfStock}
                    className="pd-qty-input"
                    aria-label="Product quantity"
                  />
                  <button
                    type="button"
                    className="pd-qty-btn"
                    onClick={() => setQuantity(clampQuantity(safeQuantity + 1))}
                    disabled={
                      stockStatus.isOutOfStock || safeQuantity >= stockCount
                    }
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="pd-actions">
                <Button
                  type="button"
                  variant={justAdded ? 'secondary' : 'primary'}
                  size="lg"
                  disabled={stockStatus.isOutOfStock}
                  onClick={handleAddToCart}
                  className="pd-action-btn"
                >
                  {stockStatus.isOutOfStock
                    ? 'Out of Stock'
                    : justAdded
                      ? 'Added to Cart ✓'
                      : 'Add to Cart'}
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  size="lg"
                  onClick={() => toggleWishlist(activeProduct)}
                  aria-pressed={wishlisted}
                  className={`pd-action-btn ${wishlisted ? 'is-wishlisted' : ''}`}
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
                  {wishlisted ? 'In Wishlist' : 'Add to Wishlist'}
                </Button>
              </div>

              {cartQtyForProduct > 0 && (
                <p className="pd-cart-status" role="status">
                  {cartQtyForProduct} in cart
                </p>
              )}
            </div>
          </div>
        </div>
      </Card>
    </section>
  );
}

export default ProductDetail;
