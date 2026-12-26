import React, { useEffect, useState } from 'react';
import { Button } from '../../../shared/components/index.ts';
import { FilterGroup } from './FilterGroup.jsx';
import { Rating } from './Rating.jsx';

const PRICE_PRESETS = [
  { label: 'Under ₹1,000', min: '', max: '1000' },
  { label: '₹1,000 to ₹2,500', min: '1000', max: '2500' },
  { label: '₹2,500 to ₹5,000', min: '2500', max: '5000' },
  { label: '₹5,000 to ₹15,000', min: '5000', max: '15000' },
  { label: '₹15,000 & Above', min: '15000', max: '' },
];

const INITIAL_BRAND_LIMIT = 5;

/**
 * Multi-faceted Norment filter sidebar using collapsible FilterGroup sections,
 * searchable brand list + "See more" expander, price presets + custom range,
 * star rating filters, in-stock switch, and mobile slide-in drawer with "Apply".
 */
export function FilterSidebar({
  facets,
  selectedCategories,
  onToggleCategory,
  selectedBrands,
  onToggleBrand,
  minPrice,
  maxPrice,
  onApplyPriceRange,
  minRating,
  onChangeMinRating,
  inStockOnly,
  onToggleInStock,
  onClearAllFilters,
  hasActiveFilters,
  isMobileOpen,
  onCloseMobile,
  resultCount,
}) {
  const [draftMin, setDraftMin] = useState(minPrice);
  const [draftMax, setDraftMax] = useState(maxPrice);
  const [brandQuery, setBrandQuery] = useState('');
  const [showAllBrands, setShowAllBrands] = useState(false);

  const [openSections, setOpenSections] = useState({
    category: true,
    rating: true,
    brand: true,
    price: true,
    availability: true,
  });

  useEffect(() => {
    setDraftMin(minPrice);
    setDraftMax(maxPrice);
  }, [minPrice, maxPrice]);

  const toggleSection = (key) => {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const handlePriceFormSubmit = (e) => {
    e.preventDefault();
    onApplyPriceRange(draftMin.trim(), draftMax.trim());
  };

  const normalizedBrandQuery = brandQuery.trim().toLowerCase();
  const filteredBrands = normalizedBrandQuery
    ? facets.brands.filter((b) => b.name.toLowerCase().includes(normalizedBrandQuery))
    : facets.brands;

  const visibleBrands =
    showAllBrands || normalizedBrandQuery
      ? filteredBrands
      : filteredBrands.slice(0, INITIAL_BRAND_LIMIT);

  return (
    <>
      {isMobileOpen && (
        <div
          className="nrm-sidebar-backdrop"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`nrm-sidebar ${isMobileOpen ? 'is-open' : ''}`}
        aria-label="Product filters"
      >
        <div className="nrm-sidebar-header">
          <h2 className="nrm-sidebar-title">Filters</h2>
          <div className="nrm-sidebar-header-actions">
            {hasActiveFilters && (
              <button
                type="button"
                className="nrm-link-btn"
                onClick={onClearAllFilters}
              >
                Clear all
              </button>
            )}
            <button
              type="button"
              className="nrm-sidebar-close-btn"
              onClick={onCloseMobile}
              aria-label="Close filters"
            >
              ×
            </button>
          </div>
        </div>

        <div className="nrm-sidebar-scroll">
          <FilterGroup
            title="Department"
            isOpen={openSections.category}
            onToggle={() => toggleSection('category')}
          >
            {facets.categories.length === 0 ? (
              <p className="nrm-filter-empty">No departments</p>
            ) : (
              <ul className="nrm-filter-list">
                {facets.categories.map(({ name, count }) => {
                  const checked = selectedCategories.includes(name);
                  return (
                    <li key={name}>
                      <label className={`nrm-checkbox-row ${checked ? 'is-checked' : ''}`}>
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={() => onToggleCategory(name)}
                        />
                        <span className="nrm-filter-label">{name}</span>
                        <span className="nrm-filter-count">({count})</span>
                      </label>
                    </li>
                  );
                })}
              </ul>
            )}
          </FilterGroup>

          <FilterGroup
            title="Customer Review"
            isOpen={openSections.rating}
            onToggle={() => toggleSection('rating')}
          >
            <ul className="nrm-filter-list">
              {[4, 3, 2, 1].map((stars) => {
                const isSelected = minRating === stars;
                const count = facets.ratings[stars] || 0;
                const starWord = stars === 1 ? 'Star' : 'Stars';
                return (
                  <li key={stars}>
                    <button
                      type="button"
                      className={`nrm-rating-filter-btn ${isSelected ? 'is-selected' : ''}`}
                      onClick={() => onChangeMinRating(isSelected ? 0 : stars)}
                      aria-pressed={isSelected}
                    >
                      <Rating rating={stars} size={15} />
                      <span className="nrm-rating-filter-text">
                        {stars} {starWord} &amp; Up
                      </span>
                      <span className="nrm-filter-count">({count})</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </FilterGroup>

          <FilterGroup
            title="Brand"
            isOpen={openSections.brand}
            onToggle={() => toggleSection('brand')}
          >
            <div className="nrm-brand-search-wrap">
              <input
                type="text"
                className="nrm-brand-search-input"
                placeholder="Search brands..."
                aria-label="Filter brand list"
                value={brandQuery}
                onChange={(e) => setBrandQuery(e.target.value)}
              />
              {brandQuery && (
                <button
                  type="button"
                  className="nrm-brand-search-clear"
                  aria-label="Clear brand filter search"
                  onClick={() => setBrandQuery('')}
                >
                  ×
                </button>
              )}
            </div>

            {visibleBrands.length === 0 ? (
              <p className="nrm-filter-empty">No matching brands</p>
            ) : (
              <>
                <ul className="nrm-filter-list">
                  {visibleBrands.map(({ name, count }) => {
                    const checked = selectedBrands.includes(name);
                    return (
                      <li key={name}>
                        <label className={`nrm-checkbox-row ${checked ? 'is-checked' : ''}`}>
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => onToggleBrand(name)}
                          />
                          <span className="nrm-filter-label">{name}</span>
                          <span className="nrm-filter-count">({count})</span>
                        </label>
                      </li>
                    );
                  })}
                </ul>
                {!normalizedBrandQuery && filteredBrands.length > INITIAL_BRAND_LIMIT && (
                  <button
                    type="button"
                    className="nrm-link-btn nrm-see-more-btn"
                    onClick={() => setShowAllBrands((prev) => !prev)}
                  >
                    {showAllBrands
                      ? 'See less'
                      : `See more (${filteredBrands.length - INITIAL_BRAND_LIMIT})`}
                  </button>
                )}
              </>
            )}
          </FilterGroup>

          <FilterGroup
            title="Price"
            isOpen={openSections.price}
            onToggle={() => toggleSection('price')}
          >
            <ul className="nrm-filter-list nrm-price-presets">
              {PRICE_PRESETS.map((preset) => {
                const active =
                  String(minPrice) === preset.min && String(maxPrice) === preset.max;
                return (
                  <li key={preset.label}>
                    <button
                      type="button"
                      className={`nrm-price-preset-btn ${active ? 'is-selected' : ''}`}
                      onClick={() =>
                        active
                          ? onApplyPriceRange('', '')
                          : onApplyPriceRange(preset.min, preset.max)
                      }
                    >
                      {preset.label}
                    </button>
                  </li>
                );
              })}
            </ul>

            <form className="nrm-price-range-form" onSubmit={handlePriceFormSubmit}>
              <div className="nrm-price-input-group">
                <span className="nrm-price-currency">₹</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Min"
                  aria-label="Minimum price"
                  value={draftMin}
                  onChange={(e) => setDraftMin(e.target.value)}
                  className="nrm-price-input"
                />
              </div>
              <span className="nrm-price-sep">–</span>
              <div className="nrm-price-input-group">
                <span className="nrm-price-currency">₹</span>
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="Max"
                  aria-label="Maximum price"
                  value={draftMax}
                  onChange={(e) => setDraftMax(e.target.value)}
                  className="nrm-price-input"
                />
              </div>
              <button type="submit" className="nrm-price-go-btn">
                Go
              </button>
            </form>
          </FilterGroup>

          <FilterGroup
            title="Availability"
            isOpen={openSections.availability}
            onToggle={() => toggleSection('availability')}
            isLast
          >
            <div className="nrm-toggle-row">
              <button
                type="button"
                role="switch"
                aria-checked={inStockOnly}
                className={`nrm-switch ${inStockOnly ? 'is-on' : ''}`}
                onClick={() => onToggleInStock(!inStockOnly)}
                id="nrm-in-stock-switch"
              >
                <span className="nrm-switch-thumb" />
              </button>
              <label htmlFor="nrm-in-stock-switch" className="nrm-toggle-label">
                In Stock Only
              </label>
              <span className="nrm-filter-count">({facets.inStockCount})</span>
            </div>
          </FilterGroup>

          {hasActiveFilters && (
            <div className="nrm-sidebar-clear-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={onClearAllFilters}
                className="nrm-clear-all-sidebar-btn"
              >
                Clear all filters
              </Button>
            </div>
          )}
        </div>

        <div className="nrm-sidebar-mobile-footer">
          {hasActiveFilters && (
            <Button variant="outline" size="sm" onClick={onClearAllFilters}>
              Clear all
            </Button>
          )}
          <Button
            variant="primary"
            size="sm"
            onClick={onCloseMobile}
            className="nrm-apply-filters-btn"
          >
            Apply ({resultCount} {resultCount === 1 ? 'result' : 'results'})
          </Button>
        </div>
      </aside>
    </>
  );
}
