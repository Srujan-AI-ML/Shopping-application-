import React from 'react';
import {
  calculateSubtotalCents,
  formatCurrencyFromCents,
  getItemCount,
  getSelectedItems,
} from '../utils/pricing.js';
import { CartItemCard } from './CartItemCard.jsx';
import { CartSummaryBox } from './CartSummaryBox.jsx';
import { EmptyCartState } from './EmptyCartState.jsx';
import { SavedForLaterGrid } from './SavedForLaterGrid.jsx';

export function ShoppingCartPage({
  cartItems,
  savedItems,
  orderContainsGift,
  onToggleSelect,
  onToggleSelectAll,
  onUpdateQuantity,
  onRemoveItem,
  onSaveForLater,
  onToggleItemGift,
  onToggleOrderGift,
  onMoveSavedToCart,
  onDeleteSaved,
  onRestoreSampleItems,
  onProceedToCheckout,
}) {
  const selectedItems = getSelectedItems(cartItems);
  const selectedCount = getItemCount(selectedItems);
  const subtotalCents = calculateSubtotalCents(selectedItems);
  const allSelected =
    cartItems.length > 0 && cartItems.every((item) => item.selected !== false);
  const noneSelected = cartItems.length > 0 && selectedItems.length === 0;

  return (
    <div className="cc-container">
      <div className="cc-cart-layout">
        <div className="cc-cart-main">
          <section className="cc-card cc-cart-card" aria-labelledby="cc-cart-title">
            <div className="cc-cart-header">
              <div>
                <h1 id="cc-cart-title" className="cc-page-title">
                  Shopping Cart
                </h1>
                {cartItems.length > 0 && (
                  <button
                    type="button"
                    className="cc-link-btn cc-select-all-link"
                    onClick={() => onToggleSelectAll(!allSelected)}
                  >
                    {allSelected ? 'Deselect all items' : 'Select all items'}
                  </button>
                )}
              </div>
              {cartItems.length > 0 && (
                <span className="cc-cart-price-label" aria-hidden="true">
                  Price
                </span>
              )}
            </div>

            {cartItems.length === 0 ? (
              <EmptyCartState onRestoreSampleItems={onRestoreSampleItems} />
            ) : (
              <>
                {noneSelected && (
                  <div className="cc-inline-banner" role="status">
                    No items selected. Check items below to include them in your
                    subtotal and checkout.
                  </div>
                )}

                <div className="cc-cart-list">
                  {cartItems.map((item) => (
                    <CartItemCard
                      key={item.id}
                      item={item}
                      onToggleSelect={onToggleSelect}
                      onUpdateQuantity={onUpdateQuantity}
                      onRemove={onRemoveItem}
                      onSaveForLater={onSaveForLater}
                      onToggleGift={onToggleItemGift}
                    />
                  ))}
                </div>

                <div className="cc-cart-footer-subtotal">
                  <span>
                    Subtotal ({selectedCount}{' '}
                    {selectedCount === 1 ? 'item' : 'items'}):{' '}
                  </span>
                  <strong className="cc-price-red">
                    {formatCurrencyFromCents(subtotalCents)}
                  </strong>
                </div>
              </>
            )}
          </section>

          <SavedForLaterGrid
            items={savedItems}
            onMoveToCart={onMoveSavedToCart}
            onDeleteSaved={onDeleteSaved}
          />
        </div>

        <div className="cc-cart-sidebar">
          <CartSummaryBox
            selectedItemCount={selectedCount}
            subtotalCents={subtotalCents}
            orderContainsGift={orderContainsGift}
            onToggleOrderGift={onToggleOrderGift}
            onProceedToCheckout={onProceedToCheckout}
            hasCartItems={cartItems.length > 0}
          />
        </div>
      </div>
    </div>
  );
}
