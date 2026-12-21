import React from 'react';
import { CURRENCIES, FOOTER_COLUMNS, LANGUAGES } from '../data/navigationData.js';
import { BrandLogo, ChevronUpIcon, GlobeIcon } from './Icons.jsx';

export function Footer({
  id = 'hn-footer',
  languageCode,
  currencyCode,
  onLanguageChange,
  onCurrencyChange,
  onFooterLinkClick,
  onResetHome,
}) {
  const handleBackToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer id={id} className="hn-footer">
      <button type="button" className="hn-back-to-top" onClick={handleBackToTop}>
        <ChevronUpIcon size={16} />
        <span>Back to top</span>
      </button>

      <div className="hn-footer-cols">
        <div className="hn-footer-cols-inner">
          {FOOTER_COLUMNS.map((column) => (
            <div key={column.title}>
              <h4 className="hn-footer-col-title">{column.title}</h4>
              <ul className="hn-footer-list">
                {column.links.map((label) => (
                  <li key={label}>
                    <button
                      type="button"
                      className="hn-footer-link"
                      onClick={() => onFooterLinkClick(label)}
                    >
                      {label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      <div className="hn-footer-bottom">
        <div className="hn-footer-bottom-inner">
          <div className="hn-footer-controls">
            <button
              type="button"
              className="hn-nav-item hn-logo-btn"
              aria-label="ShopSphere Home"
              onClick={() => {
                onResetHome();
                handleBackToTop();
              }}
            >
              <BrandLogo compact />
            </button>

            <label className="hn-footer-select-wrap">
              <GlobeIcon size={14} />
              <select
                className="hn-footer-select"
                aria-label="Footer language selector"
                value={languageCode}
                onChange={(event) => onLanguageChange(event.target.value)}
              >
                {LANGUAGES.map((lang) => (
                  <option key={lang.code} value={lang.code}>
                    {lang.flag} {lang.label}
                  </option>
                ))}
              </select>
            </label>

            <label className="hn-footer-select-wrap">
              <select
                className="hn-footer-select"
                aria-label="Footer currency selector"
                value={currencyCode}
                onChange={(event) => onCurrencyChange(event.target.value)}
              >
                {CURRENCIES.map((currency) => (
                  <option key={currency.code} value={currency.code}>
                    {currency.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <p className="hn-footer-copy">
            &copy; {new Date().getFullYear()} ShopSphere. All rights reserved. Demo storefront UI for Home &amp; Navigation module.
          </p>
        </div>
      </div>
    </footer>
  );
}

export default Footer;
