import React, { useEffect, useRef, useState } from 'react';
import { LANGUAGES, QUICK_LINKS } from '../data/navigationData.js';
import {
  BrandLogo,
  CartIcon,
  ChevronDownIcon,
  MapPinIcon,
  MenuIcon,
  UserIcon,
} from './Icons.jsx';
import { SearchBar } from './SearchBar.jsx';

export function TopHeader({
  products,
  categories = [],
  location,
  languageCode,
  currencyCode = 'INR',
  cartCount,
  cartBumping,
  searchQuery,
  searchCategory,
  activeFilterId,
  user,
  isAuthenticated,
  onResetHome,
  onOpenCatalog,
  onOpenDeliveryModal,
  onOpenDrawer,
  onLanguageChange,
  onSearchQueryChange,
  onSearchCategoryChange,
  onSubmitSearch,
  onSelectSuggestion,
  onQuickLinkClick,
  onSignIn,
  onSignOut,
  onOpenOrders,
  onOpenCart,
  onOpenAccount,
}) {
  const [isLangOpen, setIsLangOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const langRef = useRef(null);
  const accountRef = useRef(null);

  const activeLanguage = LANGUAGES.find((lang) => lang.code === languageCode) || LANGUAGES[0];
  const displayName = isAuthenticated && user?.name ? user.name.split(' ')[0] : null;

  useEffect(() => {
    const handleOutside = (event) => {
      if (langRef.current && !langRef.current.contains(event.target)) {
        setIsLangOpen(false);
      }
      if (accountRef.current && !accountRef.current.contains(event.target)) {
        setIsAccountOpen(false);
      }
    };
    const handleKey = (event) => {
      if (event.key === 'Escape') {
        setIsLangOpen(false);
        setIsAccountOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <>
      {/* Desktop & Tablet Top Bar (#131921) */}
      <div className="hn-topbar">
        <button
          type="button"
          className="hn-nav-item hn-logo-btn"
          aria-label="Norment Home"
          onClick={onResetHome}
        >
          <BrandLogo />
        </button>

        {onOpenCatalog && (
          <button
            type="button"
            className="hn-nav-item"
            onClick={onOpenCatalog}
          >
            <span className="hn-nav-lines">
              <span className="hn-nav-line-top">Browse</span>
              <span className="hn-nav-line-bottom">Catalog</span>
            </span>
          </button>
        )}

        <SearchBar
          products={products}
          categories={categories}
          query={searchQuery}
          category={searchCategory}
          currencyCode={currencyCode}
          onQueryChange={onSearchQueryChange}
          onCategoryChange={onSearchCategoryChange}
          onSubmitSearch={onSubmitSearch}
          onSelectSuggestion={onSelectSuggestion}
          inputId="hn-desktop-search"
        />

        {/* Language Selector */}
        <div className="hn-lang-wrap" ref={langRef}>
          <button
            type="button"
            className="hn-nav-item hn-lang-btn"
            aria-haspopup="menu"
            aria-expanded={isLangOpen}
            aria-label="Select language"
            onClick={() => setIsLangOpen((prev) => !prev)}
          >
            <span className="hn-lang-flag" aria-hidden="true">{activeLanguage.flag}</span>
            <span>{activeLanguage.shortLabel}</span>
            <ChevronDownIcon size={12} />
          </button>

          {isLangOpen && (
            <div className="hn-lang-menu" role="menu" aria-label="Language options">
              {LANGUAGES.map((lang) => (
                <button
                  key={lang.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={lang.code === languageCode}
                  className={`hn-lang-option${lang.code === languageCode ? ' is-selected' : ''}`}
                  onClick={() => {
                    onLanguageChange(lang.code);
                    setIsLangOpen(false);
                  }}
                >
                  <span aria-hidden="true">{lang.flag}</span>
                  <span>{lang.label}</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Deliver-To Address/Location Selector (Top-Right alongside Account & Orders) */}
        <button
          type="button"
          className="hn-nav-item hn-deliver-btn"
          aria-label={`Deliver to ${displayName || location.name}, ${location.city} ${location.postalCode}`}
          onClick={onOpenDeliveryModal}
        >
          <span className="hn-deliver-pin">
            <MapPinIcon size={17} />
          </span>
          <span className="hn-nav-lines">
            <span className="hn-nav-line-top">Deliver to {displayName || location.name}</span>
            <span className="hn-nav-line-bottom">
              {location.city} {location.postalCode}
            </span>
          </span>
        </button>

        {/* Account & Lists Mega-Dropdown */}
        <div
          className="hn-account-wrap"
          ref={accountRef}
          onMouseEnter={() => setIsAccountOpen(true)}
          onMouseLeave={() => setIsAccountOpen(false)}
        >
          <button
            type="button"
            className="hn-nav-item"
            aria-haspopup="menu"
            aria-expanded={isAccountOpen}
            onClick={() => setIsAccountOpen((prev) => !prev)}
          >
            <span className="hn-nav-lines">
              <span className="hn-nav-line-top">
                {activeLanguage.greeting}, {displayName || activeLanguage.signInPrompt}
              </span>
              <span className="hn-nav-line-bottom">
                Account &amp; Lists <ChevronDownIcon size={12} />
              </span>
            </span>
          </button>

          {isAccountOpen && (
            <div className="hn-account-menu" role="menu" aria-label="Account and lists">
              <div className="hn-account-menu-top">
                {isAuthenticated ? (
                  <>
                    <p className="hn-account-greeting">
                      Signed in as <strong>{user?.name || 'Norment Member'}</strong>
                    </p>
                    <button
                      type="button"
                      className="hn-account-auth-btn"
                      onClick={() => {
                        onSignOut();
                        setIsAccountOpen(false);
                      }}
                    >
                      Sign Out
                    </button>
                  </>
                ) : (
                  <>
                    <p className="hn-account-greeting">Sign in for personalized deals and tracking.</p>
                    <button
                      type="button"
                      className="hn-account-auth-btn"
                      onClick={() => {
                        onSignIn();
                        setIsAccountOpen(false);
                      }}
                    >
                      Sign in
                    </button>
                  </>
                )}
              </div>

              <div className="hn-account-columns">
                <div>
                  <h4 className="hn-account-col-title">Your Lists</h4>
                  <ul className="hn-account-list">
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onOpenAccount('wishlist');
                          setIsAccountOpen(false);
                        }}
                      >
                        Wish List
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onQuickLinkClick({ id: 'deals', label: "Today's Deals", filter: { mode: 'deals' } });
                          setIsAccountOpen(false);
                        }}
                      >
                        Recommendations
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onQuickLinkClick({ id: 'best-sellers', label: 'Best Sellers', filter: { mode: 'bestsellers' } });
                          setIsAccountOpen(false);
                        }}
                      >
                        Saved Discoveries
                      </button>
                    </li>
                  </ul>
                </div>

                <div>
                  <h4 className="hn-account-col-title">Your Account</h4>
                  <ul className="hn-account-list">
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onOpenAccount('profile');
                          setIsAccountOpen(false);
                        }}
                      >
                        Your Account
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onOpenOrders();
                          setIsAccountOpen(false);
                        }}
                      >
                        Your Orders
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          onOpenDeliveryModal();
                          setIsAccountOpen(false);
                        }}
                      >
                        Manage Addresses
                      </button>
                    </li>
                    <li>
                      <button
                        type="button"
                        className="hn-account-link"
                        onClick={() => {
                          if (isAuthenticated) {
                            onSignOut();
                          } else {
                            onSignIn();
                          }
                          setIsAccountOpen(false);
                        }}
                      >
                        {isAuthenticated ? 'Sign Out' : 'Sign In'}
                      </button>
                    </li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Returns & Orders */}
        <button type="button" className="hn-nav-item" onClick={onOpenOrders}>
          <span className="hn-nav-lines">
            <span className="hn-nav-line-top">Returns</span>
            <span className="hn-nav-line-bottom">&amp; Orders</span>
          </span>
        </button>

        {/* Cart Button & Live Badge */}
        <button
          type="button"
          className="hn-nav-item hn-cart-btn"
          aria-label={`Shopping cart with ${cartCount} items`}
          onClick={onOpenCart}
        >
          <span className="hn-cart-icon-wrap">
            <CartIcon size={27} />
            <span className={`hn-cart-badge${cartBumping ? ' is-bump' : ''}`}>
              {cartCount}
            </span>
          </span>
          <span className="hn-cart-label">Cart</span>
        </button>
      </div>

      {/* Mobile Header (< 768px) */}
      <div className="hn-mobile-topbar">
        <div className="hn-mobile-left">
          <button
            type="button"
            className="hn-mobile-icon-btn"
            aria-label="Open menu"
            onClick={onOpenDrawer}
          >
            <MenuIcon size={22} />
          </button>
          <button
            type="button"
            className="hn-mobile-icon-btn"
            aria-label="Norment Home"
            onClick={onResetHome}
          >
            <BrandLogo compact />
          </button>
        </div>

        <div className="hn-mobile-right">
          <button
            type="button"
            className="hn-mobile-icon-btn"
            aria-label={isAuthenticated ? 'Account' : 'Sign in'}
            onClick={() => (isAuthenticated ? onOpenAccount('profile') : onSignIn())}
          >
            <span>{displayName || 'Sign in'}</span>
            <UserIcon size={20} />
          </button>
          <button
            type="button"
            className="hn-mobile-icon-btn"
            aria-label={`Shopping cart with ${cartCount} items`}
            onClick={onOpenCart}
          >
            <span className="hn-cart-icon-wrap">
              <CartIcon size={24} />
              <span className={`hn-cart-badge${cartBumping ? ' is-bump' : ''}`}>
                {cartCount}
              </span>
            </span>
          </button>
        </div>
      </div>

      <div className="hn-mobile-search-row">
        <SearchBar
          products={products}
          categories={categories}
          query={searchQuery}
          category={searchCategory}
          currencyCode={currencyCode}
          showCategorySelect={false}
          onQueryChange={onSearchQueryChange}
          onCategoryChange={onSearchCategoryChange}
          onSubmitSearch={onSubmitSearch}
          onSelectSuggestion={onSelectSuggestion}
          inputId="hn-mobile-search"
        />
      </div>

      <div className="hn-mobile-pills" role="navigation" aria-label="Quick categories">
        {QUICK_LINKS.slice(0, 9).map((link) => (
          <button
            key={link.id}
            type="button"
            className={`hn-mobile-pill${activeFilterId === link.id ? ' is-active' : ''}`}
            onClick={() => onQuickLinkClick(link)}
          >
            {link.label}
          </button>
        ))}
      </div>

      <button
        type="button"
        className="hn-mobile-deliver"
        onClick={onOpenDeliveryModal}
      >
        <MapPinIcon size={16} />
        <span>
          Deliver to <strong>{location.name}</strong> — {location.city} {location.postalCode}
        </span>
      </button>
    </>
  );
}

export default TopHeader;
