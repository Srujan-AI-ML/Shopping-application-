import React, { useState } from 'react';
import { products } from '../../shared/mockData/products.js';
import { useCatalogFilters } from './hooks/useCatalogFilters.js';
import { SearchBar } from './components/SearchBar.jsx';
import { FilterSidebar } from './components/FilterSidebar.jsx';
import { SortBar } from './components/SortBar.jsx';
import { ProductGrid } from './components/ProductGrid.jsx';
import { Pagination } from './components/Pagination.jsx';
import { EmptyResults } from './components/EmptyResults.jsx';
import { SimilarProducts } from './components/SimilarProducts.jsx';

/**
 * Top-level Norment Catalog & Search page component.
 * Composes SearchBar, FilterSidebar, SortBar, ProductGrid (with loading skeletons),
 * Pagination, EmptyResults, and SimilarProducts fallback sections.
 */
export function CatalogSearchPage({
  onSelectProduct = undefined,
  initialCategory = 'All',
  defaultPageSize = 24,
  defaultViewMode = 'grid',
}) {
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

  const {
    inputValue,
    setInputValue,
    submittedQuery,
    categoryScope,
    selectedCategories,
    selectedBrands,
    minPrice,
    maxPrice,
    minRating,
    inStockOnly,
    sortBy,
    viewMode,
    setViewMode,
    setPage,
    pageSize,
    isLoading,
    allCategories,
    similarFallback,
    searchResults,
    activeChips,
    hasActiveFilters,
    recentSearches,
    removeRecentSearch,
    clearRecentSearches,
    submitSearch,
    changeCategoryScope,
    toggleCategory,
    toggleBrand,
    applyPriceRange,
    changeMinRating,
    toggleInStock,
    changeSortBy,
    changePageSize,
    clearFilters,
    resetAll,
    searchOriginalInstead,
  } = useCatalogFilters(products, {
    initialCategory,
    defaultPageSize,
    defaultViewMode,
  });

  const showFewResultsRecommendations =
    searchResults.total > 0 &&
    searchResults.total < 4 &&
    (isLoading || similarFallback.items.length > 0);

  const fewResultsHeading =
    similarFallback.sourceStep === 'popular'
      ? 'Popular products'
      : 'You might also like';

  const fewResultsSubtext =
    similarFallback.sourceStep !== 'popular' && similarFallback.matchedCategory
      ? `Similar products in ${similarFallback.matchedCategory}`
      : '';

  return (
    <section
      className="nrm-catalog-module"
      data-module="catalog-search"
      aria-label="Norment Catalog and Search"
    >
      <SearchBar
        products={products}
        categories={allCategories}
        inputValue={inputValue}
        onInputChange={setInputValue}
        categoryScope={categoryScope}
        onCategoryScopeChange={changeCategoryScope}
        onSubmitSearch={submitSearch}
        recentSearches={recentSearches}
        onRemoveRecentSearch={removeRecentSearch}
        onClearRecentSearches={clearRecentSearches}
        onResetHome={resetAll}
      />

      <SortBar
        startItem={searchResults.startItem}
        endItem={searchResults.endItem}
        total={searchResults.total}
        activeQuery={
          searchResults.autoCorrectedFrom
            ? searchResults.effectiveQuery
            : submittedQuery
        }
        categoryScope={categoryScope}
        sortBy={sortBy}
        onSortChange={changeSortBy}
        viewMode={viewMode}
        onViewModeChange={setViewMode}
        activeChips={activeChips}
        onClearAllFilters={clearFilters}
        onOpenMobileFilters={() => setIsMobileFiltersOpen(true)}
      />

      {searchResults.autoCorrectedFrom && (
        <div className="nrm-spellcheck-banner" role="status">
          <span>
            Showing results for{' '}
            <strong>"{searchResults.effectiveQuery}"</strong>.
          </span>
          <span>
            Search instead for{' '}
            <button
              type="button"
              className="nrm-link-btn nrm-did-you-mean-btn"
              onClick={searchOriginalInstead}
            >
              "{searchResults.autoCorrectedFrom}"
            </button>
          </span>
        </div>
      )}

      {!searchResults.autoCorrectedFrom &&
        searchResults.didYouMean &&
        searchResults.total > 0 && (
          <div className="nrm-spellcheck-banner" role="status">
            <span>
              Did you mean:{' '}
              <button
                type="button"
                className="nrm-link-btn nrm-did-you-mean-btn"
                onClick={() => submitSearch(searchResults.didYouMean)}
              >
                {searchResults.didYouMean}
              </button>
              ?
            </span>
          </div>
        )}

      <div className="nrm-body-layout">
        <FilterSidebar
          facets={searchResults.facets}
          selectedCategories={selectedCategories}
          onToggleCategory={toggleCategory}
          selectedBrands={selectedBrands}
          onToggleBrand={toggleBrand}
          minPrice={minPrice}
          maxPrice={maxPrice}
          onApplyPriceRange={applyPriceRange}
          minRating={minRating}
          onChangeMinRating={changeMinRating}
          inStockOnly={inStockOnly}
          onToggleInStock={toggleInStock}
          onClearAllFilters={clearFilters}
          hasActiveFilters={hasActiveFilters}
          isMobileOpen={isMobileFiltersOpen}
          onCloseMobile={() => setIsMobileFiltersOpen(false)}
          resultCount={searchResults.total}
        />

        <div className="nrm-results-column">
          {searchResults.total === 0 ? (
            <EmptyResults
              activeQuery={submittedQuery}
              didYouMean={searchResults.didYouMean}
              hasActiveFilters={hasActiveFilters}
              similarProducts={similarFallback.items}
              similarSourceStep={similarFallback.sourceStep}
              similarMatchedCategory={similarFallback.matchedCategory}
              viewMode={viewMode}
              isLoading={isLoading}
              onAcceptDidYouMean={(suggestion) => submitSearch(suggestion)}
              onClearFilters={clearFilters}
              onClearAll={resetAll}
              onSelectProduct={onSelectProduct}
            />
          ) : (
            <>
              <ProductGrid
                products={searchResults.items}
                highlightQuery={searchResults.effectiveQuery}
                viewMode={viewMode}
                isLoading={isLoading}
                skeletonCount={Math.min(pageSize, 8)}
                onSelectProduct={onSelectProduct}
              />

              {!isLoading && (
                <Pagination
                  page={searchResults.page}
                  totalPages={searchResults.totalPages}
                  total={searchResults.total}
                  pageSize={pageSize}
                  onPageChange={(nextPage) => setPage(nextPage)}
                  onPageSizeChange={changePageSize}
                />
              )}

              {showFewResultsRecommendations && (
                <SimilarProducts
                  products={similarFallback.items}
                  heading={fewResultsHeading}
                  subtext={fewResultsSubtext}
                  highlightQuery={searchResults.effectiveQuery}
                  viewMode={viewMode}
                  isLoading={isLoading}
                  skeletonCount={4}
                  onSelectProduct={onSelectProduct}
                />
              )}
            </>
          )}
        </div>
      </div>
    </section>
  );
}

export default CatalogSearchPage;
