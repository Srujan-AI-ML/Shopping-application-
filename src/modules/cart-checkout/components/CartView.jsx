import React from 'react';
import { useStore } from '../../../shared/context/StoreContext.jsx';
import { formatINR } from '../utils/formatters.js';
import { OrderSummarySidebar } from './OrderSummarySidebar.jsx';

export function CartView({
  cart,
  cartCount,
  savedForLater,
  totals,
  promoCodeInput,
  appliedPromoCode,
  promoError,
  onPromoInputChange,
  onApplyPromo,
  onRemovePromo,
  onUpdateQuantity,
  onRemoveItem,
  onSaveForLater,
  onMoveToCart,
  onRemoveSavedItem,
  onLoadSampleItems,
  onProceedToCheckout,
  onBuyNowItem,
}) {
  const { products } = useStore();
  const handleLoadSamples = () => {
    if (onLoadSampleItems) {
      onLoadSampleItems();
      return;
    }
    const sample1 = products[0];
    const sample2 = products[1];
    if (sample1) onMoveToCart?.({ product: sample1, quantity: 1, selectedVariants: {} });
    if (sample2) onMoveToCart?.({ product: sample2, quantity: 1, selectedVariants: {} });
  };

  return (
    <div className="cc-two-col-layout">
      {/* Left Main Column */}
      <div className="cc-main-col">
        <section className="cc-card cc-cart-card" aria-label="Shopping Cart">
          <div className="cc-card-header-row">
            <div>
              <h2 className="cc-page-title">Shopping Cart</h2>
              {cart.length > 0 && (
                <p className="cc-subtitle">
                  {cartCount} {cartCount === 1 ? 'item' : 'items'} ready for checkout
                </p>
              )}
            </div>
            {cart.length > 0 && (
              <span className="cc-price-col-label">Price</span>
            )}
          </div>

          {cart.length === 0 ? (
            <div className="cc-empty-cart">
              <div className="cc-empty-cart-content">
                <h3>Your Shopping Cart is empty.</h3>
                <p>
                  Items you add from the catalog appear here. For standalone testing of the
                  complete Indian checkout flow, you can load sample products below.
                </p>
                <button
                  type="button"
                  className="cc-btn cc-btn-secondary"
                  onClick={handleLoadSamples}
                >
                  Load Sample Cart Items
                </button>
              </div>
            </div>
          ) : (
            <ul className="cc-cart-list">
              {cart.map((item) => {
                const { product, quantity, selectedVariants = {} } = item;
                const unitPrice = product.discountPrice ?? product.price;
                const mrp = product.price;
                const hasDiscount = mrp > unitPrice;
                const lineTotal = unitPrice * quantity;
                const variantEntries = Object.entries(selectedVariants);
                const itemKey = `${product.id}-${JSON.stringify(selectedVariants)}`;
                const inStock = (product.stock ?? 10) > 0;

                return (
                  <li key={itemKey} className="cc-cart-item">
                    <div className="cc-cart-item-media">
                      <img
                        src={product.images?.[0]}
                        alt={product.title}
                        className="cc-cart-item-img"
                      />
                    </div>

                    <div className="cc-cart-item-details">
                      <div className="cc-cart-item-top">
                        <div>
                          <h3 className="cc-cart-item-title">{product.title}</h3>
                          {product.brand && (
                            <p className="cc-cart-item-brand">by {product.brand}</p>
                          )}
                        </div>
                        <div className="cc-cart-item-price-col">
                          <span className="cc-item-price cc-tabular">
                            {formatINR(lineTotal)}
                          </span>
                          {quantity > 1 && (
                            <span className="cc-item-unit-price cc-tabular">
                              {formatINR(unitPrice)} each
                            </span>
                          )}
                          {hasDiscount && (
                            <span className="cc-item-mrp cc-tabular">
                              M.R.P.: {formatINR(mrp * quantity)}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="cc-cart-item-meta">
                        <span className={inStock ? 'cc-stock-in' : 'cc-stock-out'}>
                          {inStock ? 'In stock' : 'Currently unavailable'}
                        </span>
                        {variantEntries.length > 0 && (
                          <div className="cc-variant-pills">
                            {variantEntries.map(([label, val]) => (
                              <span key={label} className="cc-variant-pill">
                                <strong>{label}:</strong> {val}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>

                      <div className="cc-cart-item-actions">
                        <div className="cc-qty-control-group">
                          <div className="cc-qty-stepper">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  product.id,
                                  quantity - 1,
                                  selectedVariants
                                )
                              }
                              aria-label={`Decrease quantity of ${product.title}`}
                            >
                              −
                            </button>
                            <span className="cc-tabular" aria-live="polite">
                              {quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(
                                  product.id,
                                  quantity + 1,
                                  selectedVariants
                                )
                              }
                              aria-label={`Increase quantity of ${product.title}`}
                            >
                              +
                            </button>
                          </div>

                          <select
                            className="cc-qty-select"
                            value={quantity}
                            onChange={(e) =>
                              onUpdateQuantity(
                                product.id,
                                Number(e.target.value),
                                selectedVariants
                              )
                            }
                            aria-label={`Select quantity for ${product.title}`}
                          >
                            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((num) => (
                              <option key={num} value={num}>
                                Qty: {num}
                              </option>
                            ))}
                            {quantity > 10 && (
                              <option value={quantity}>Qty: {quantity}</option>
                            )}
                          </select>
                        </div>

                        <span className="cc-action-divider" aria-hidden="true">|</span>

                        <button
                          type="button"
                          className="cc-link-btn"
                          onClick={() => onRemoveItem(product.id, selectedVariants)}
                        >
                          Delete
                        </button>

                        <span className="cc-action-divider" aria-hidden="true">|</span>

                        <button
                          type="button"
                          className="cc-link-btn"
                          onClick={() => onSaveForLater(item)}
                        >
                          Save for later
                        </button>

                        {onBuyNowItem && (
                          <>
                            <span className="cc-action-divider" aria-hidden="true">|</span>
                            <button
                              type="button"
                              className="cc-link-btn cc-buy-now-link"
                              onClick={() => onBuyNowItem(item)}
                            >
                              Buy Now (This Item)
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          {cart.length > 0 && (
            <div className="cc-cart-subtotal-footer">
              <span>
                Subtotal ({cartCount} {cartCount === 1 ? 'item' : 'items'}):{' '}
              </span>
              <strong className="cc-tabular">{formatINR(totals.subtotal)}</strong>
            </div>
          )}
        </section>

        {/* Save for Later Section */}
        {savedForLater.length > 0 && (
          <section className="cc-card cc-saved-card" aria-label="Saved for Later">
            <h3 className="cc-section-heading">
              Saved for later ({savedForLater.length}{' '}
              {savedForLater.length === 1 ? 'item' : 'items'})
            </h3>
            <div className="cc-saved-grid">
              {savedForLater.map((item) => {
                const { product, selectedVariants = {} } = item;
                const unitPrice = product.discountPrice ?? product.price;
                const savedKey = `${product.id}-${JSON.stringify(selectedVariants)}`;
                return (
                  <div key={savedKey} className="cc-saved-item">
                    <img
                      src={product.images?.[0]}
                      alt={product.title}
                      className="cc-saved-img"
                    />
                    <div className="cc-saved-info">
                      <p className="cc-saved-title">{product.title}</p>
                      <p className="cc-saved-price cc-tabular">
                        {formatINR(unitPrice)}
                      </p>
                      <span className="cc-stock-in">In stock</span>
                      <div className="cc-saved-actions">
                        <button
                          type="button"
                          className="cc-btn cc-btn-secondary cc-btn-sm"
                          onClick={() => onMoveToCart(item)}
                        >
                          Move to cart
                        </button>
                        <button
                          type="button"
                          className="cc-link-btn cc-text-xs"
                          onClick={() =>
                            onRemoveSavedItem(product.id, selectedVariants)
                          }
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Right Sticky Summary Column */}
      <div className="cc-sidebar-col">
        <OrderSummarySidebar
          totals={totals}
          itemCount={cartCount}
          promoCodeInput={promoCodeInput}
          appliedPromoCode={appliedPromoCode}
          promoError={promoError}
          onPromoInputChange={onPromoInputChange}
          onApplyPromo={onApplyPromo}
          onRemovePromo={onRemovePromo}
          primaryButtonLabel="Proceed to Checkout"
          primaryButtonDisabled={cart.length === 0}
          onPrimaryAction={onProceedToCheckout}
          secondaryNote={
            cart.length === 0
              ? 'Add at least 1 item to proceed.'
              : 'You can review delivery address and payment method on the next step.'
          }
        />
      </div>
    </div>
  );
}
