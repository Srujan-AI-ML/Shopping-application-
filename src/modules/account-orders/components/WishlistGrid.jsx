import { useState } from 'react';
import { Badge, Button, Card } from '../../../shared/components';
import { products } from '../../../shared/mockData/products.js';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import {
  getDefaultVariants,
  getSampleWishlistProducts,
} from '../utils/orderData.js';

function formatCurrency(amount) {
  return `$${Number(amount || 0).toFixed(2)}`;
}

export function WishlistGrid() {
  const { wishlist, toggleWishlist, isInWishlist, addToCart } = useStore();
  const [selectedVariantsById, setSelectedVariantsById] = useState({});
  const [failedImages, setFailedImages] = useState({});
  const [statusMessage, setStatusMessage] = useState('');
  const [showCatalogPicker, setShowCatalogPicker] = useState(false);

  const getProductVariants = (product) => ({
    ...getDefaultVariants(product),
    ...(selectedVariantsById[product.id] || {}),
  });

  const handleVariantChange = (productId, label, option) => {
    setSelectedVariantsById((prev) => ({
      ...prev,
      [productId]: {
        ...(prev[productId] || {}),
        [label]: option,
      },
    }));
  };

  const handleMoveToCart = (product) => {
    const chosenVariants = getProductVariants(product);
    addToCart(product, 1, chosenVariants);
    toggleWishlist(product);
    setStatusMessage(`Moved "${product.title}" to your cart.`);
  };

  const handleMoveAllToCart = () => {
    const inStockItems = wishlist.filter((product) => (product.stock ?? 1) > 0);
    if (inStockItems.length === 0) return;
    inStockItems.forEach((product) => {
      addToCart(product, 1, getProductVariants(product));
      toggleWishlist(product);
    });
    setStatusMessage(`Moved ${inStockItems.length} in-stock wishlist item(s) to your cart.`);
  };

  const handleRemove = (product) => {
    toggleWishlist(product);
    setStatusMessage(`Removed "${product.title}" from your wishlist.`);
  };

  const handleLoadSampleWishlist = () => {
    const samples = getSampleWishlistProducts();
    let added = 0;
    samples.forEach((product) => {
      if (!isInWishlist(product.id)) {
        toggleWishlist(product);
        added += 1;
      }
    });
    if (added > 0) {
      setStatusMessage(`Loaded ${added} sample items into your wishlist.`);
    }
  };

  const catalogSuggestions = products.slice(0, 6);
  const inStockCount = wishlist.filter((product) => (product.stock ?? 1) > 0).length;

  return (
    <Card padding="var(--space-6)">
      <div className="ao-section-header">
        <div>
          <h3 className="ao-section-title">Saved Wishlist</h3>
          <p className="ao-section-subtitle">
            Review items saved for later, select options, and move them directly to your cart.
          </p>
        </div>

        <div className="ao-wishlist-header-actions">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setShowCatalogPicker((prev) => !prev)}
          >
            {showCatalogPicker ? 'Hide Quick Add' : '+ Quick Add Items'}
          </Button>

          {wishlist.length > 1 && (
            <Button
              type="button"
              variant="primary"
              size="sm"
              disabled={inStockCount === 0}
              onClick={handleMoveAllToCart}
            >
              Move All to Cart ({inStockCount})
            </Button>
          )}
        </div>
      </div>

      {statusMessage && (
        <div
          className="ao-alert ao-alert--success"
          role="status"
          style={{ marginBottom: 'var(--space-4)' }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            className="ao-alert-dismiss"
            aria-label="Dismiss wishlist notification"
            onClick={() => setStatusMessage('')}
          >
            ✕
          </button>
        </div>
      )}

      {showCatalogPicker && (
        <div className="ao-quick-picker">
          <div className="ao-quick-picker-header">
            <strong>Quick Save from ShopSphere Catalog</strong>
            <span className="ao-field-hint">
              Toggle items below to test saving or removing from your wishlist.
            </span>
          </div>
          <div className="ao-quick-picker-grid">
            {catalogSuggestions.map((product) => {
              const saved = isInWishlist(product.id);
              return (
                <div key={product.id} className="ao-quick-item">
                  <div className="ao-quick-item-info">
                    <span className="ao-quick-item-title">{product.title}</span>
                    <span className="ao-quick-item-price">
                      {formatCurrency(product.discountPrice ?? product.price)}
                    </span>
                  </div>
                  <Button
                    type="button"
                    variant={saved ? 'outline' : 'secondary'}
                    size="sm"
                    onClick={() => {
                      toggleWishlist(product);
                      setStatusMessage(
                        saved
                          ? `Removed "${product.title}" from your wishlist.`
                          : `Saved "${product.title}" to your wishlist.`
                      );
                    }}
                  >
                    {saved ? 'Saved ✓' : 'Save'}
                  </Button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {wishlist.length === 0 ? (
        <div className="ao-empty-state">
          <h4 className="ao-empty-title">Your saved wishlist is empty</h4>
          <p className="ao-empty-desc">
            Save products while browsing or load sample catalog items to test moving items to your cart.
          </p>
          <div className="ao-empty-actions">
            <Button
              type="button"
              variant="primary"
              size="md"
              onClick={handleLoadSampleWishlist}
            >
              Load Sample Wishlist
            </Button>
            {!showCatalogPicker && (
              <Button
                type="button"
                variant="outline"
                size="md"
                onClick={() => setShowCatalogPicker(true)}
              >
                Browse Popular Items
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="ao-wishlist-grid">
          {wishlist.map((product) => {
            const unitPrice = product.discountPrice ?? product.price;
            const hasDiscount =
              typeof product.discountPrice === 'number' &&
              product.discountPrice < product.price;
            const discountPercent = hasDiscount
              ? Math.round(((product.price - product.discountPrice) / product.price) * 100)
              : 0;
            const inStock = (product.stock ?? 1) > 0;
            const chosenVariants = getProductVariants(product);

            return (
              <article key={product.id} className="ao-wishlist-card">
                <div className="ao-wishlist-media">
                  {product.images?.[0] && !failedImages[product.id] ? (
                    <img
                      src={product.images[0]}
                      alt={product.title}
                      className="ao-wishlist-img"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                    />
                  ) : (
                    <div className="ao-wishlist-img-fallback">{product.brand}</div>
                  )}

                  {hasDiscount && (
                    <Badge tone="danger" className="ao-wishlist-discount-badge">
                      Save {discountPercent}%
                    </Badge>
                  )}
                </div>

                <div className="ao-wishlist-body">
                  <div className="ao-wishlist-meta-row">
                    <span className="ao-wishlist-brand">{product.brand}</span>
                    <Badge tone={inStock ? 'success' : 'danger'}>
                      {inStock
                        ? product.stock < 20
                          ? `Low Stock (${product.stock})`
                          : 'In Stock'
                        : 'Out of Stock'}
                    </Badge>
                  </div>

                  <h4 className="ao-wishlist-title">{product.title}</h4>

                  {typeof product.rating === 'number' && (
                    <div className="ao-wishlist-rating">
                      <span className="ao-rating-stars" aria-hidden="true">
                        ★
                      </span>
                      <span>{product.rating.toFixed(1)}</span>
                      {product.reviewCount && (
                        <span className="ao-rating-count">
                          ({product.reviewCount.toLocaleString()})
                        </span>
                      )}
                    </div>
                  )}

                  <div className="ao-wishlist-price-row">
                    <span className="ao-price-current">{formatCurrency(unitPrice)}</span>
                    {hasDiscount && (
                      <span className="ao-price-original">
                        {formatCurrency(product.price)}
                      </span>
                    )}
                  </div>

                  {Array.isArray(product.variants) && product.variants.length > 0 && (
                    <div className="ao-wishlist-variants">
                      {product.variants.map((variant) => (
                        <label
                          key={variant.label}
                          className="ao-variant-field"
                        >
                          <span className="ao-variant-label">{variant.label}</span>
                          <select
                            className="ao-select ao-select--compact"
                            value={chosenVariants[variant.label] || ''}
                            onChange={(e) =>
                              handleVariantChange(product.id, variant.label, e.target.value)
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
                </div>

                <div className="ao-wishlist-actions">
                  <Button
                    type="button"
                    variant="primary"
                    size="sm"
                    disabled={!inStock}
                    style={{ flex: 1 }}
                    onClick={() => handleMoveToCart(product)}
                  >
                    Move to Cart
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    style={{ color: 'var(--color-danger)' }}
                    onClick={() => handleRemove(product)}
                  >
                    Remove
                  </Button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </Card>
  );
}

export default WishlistGrid;
