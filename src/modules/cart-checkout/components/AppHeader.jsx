import React from 'react';
import {
  BrandSmile,
  CartIcon,
  LockIcon,
  MapPinIcon,
  SearchIcon,
} from './Icons.jsx';

export function AppHeader({
  view,
  selectedItemCount,
  searchValue = '',
  onSearchChange,
  onNavigateCart,
  onOpenMiniCart,
  deliveryCity = 'San Francisco 94107',
}) {
  const isCheckout = view === 'checkout';

  if (isCheckout) {
    return (
      <header className="cc-header cc-header--checkout" role="banner">
        <div className="cc-header__inner cc-header__inner--checkout">
          <button
            type="button"
            className="cc-logo-btn"
            onClick={onNavigateCart}
            aria-label="Back to shopping cart"
          >
            <span className="cc-logo-text">
              shop<span className="cc-logo-text--accent">sphere</span>
            </span>
            <BrandSmile className="cc-logo-smile" />
          </button>

          <h1 className="cc-checkout-header-title">
            Checkout (
            <button
              type="button"
              className="cc-checkout-header-link"
              onClick={onNavigateCart}
            >
              {selectedItemCount} {selectedItemCount === 1 ? 'item' : 'items'}
            </button>
            )
          </h1>

          <div className="cc-secure-badge" title="256-bit SSL encrypted checkout">
            <LockIcon size={17} />
            <span className="cc-secure-badge__text">Secure</span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <header className="cc-header" role="banner">
      <div className="cc-header__inner">
        <button
          type="button"
          className="cc-logo-btn"
          onClick={onNavigateCart}
          aria-label="ShopSphere home and cart"
        >
          <span className="cc-logo-text">
            shop<span className="cc-logo-text--accent">sphere</span>
          </span>
          <BrandSmile className="cc-logo-smile" />
        </button>

        <div className="cc-header__location" aria-label={`Delivering to ${deliveryCity}`}>
          <MapPinIcon size={16} className="cc-header__location-icon" />
          <div className="cc-header__location-text">
            <span className="cc-header__location-top">Deliver to</span>
            <span className="cc-header__location-bottom">{deliveryCity}</span>
          </div>
        </div>

        <form
          className="cc-search"
          role="search"
          onSubmit={(e) => e.preventDefault()}
        >
          <span className="cc-search__scope" aria-hidden="true">
            All
          </span>
          <input
            type="search"
            className="cc-search__input"
            placeholder="Search ShopSphere products, brands and more..."
            value={searchValue}
            onChange={(e) => onSearchChange?.(e.target.value)}
            aria-label="Search products"
          />
          <button
            type="submit"
            className="cc-search__btn"
            aria-label="Search"
          >
            <SearchIcon size={19} />
          </button>
        </form>

        <div className="cc-header__actions">
          <div className="cc-header__account" aria-hidden="true">
            <span className="cc-header__account-top">Hello, Alex</span>
            <span className="cc-header__account-bottom">Account &amp; Lists</span>
          </div>

          <button
            type="button"
            className="cc-cart-btn"
            onClick={onOpenMiniCart}
            aria-label={`Open mini cart drawer, ${selectedItemCount} selected items`}
          >
            <span className="cc-cart-btn__icon-wrap">
              <CartIcon size={28} />
              <span className="cc-cart-btn__badge" data-testid="header-cart-badge">
                {selectedItemCount}
              </span>
            </span>
            <span className="cc-cart-btn__label">Cart</span>
          </button>
        </div>
      </div>
    </header>
  );
}
