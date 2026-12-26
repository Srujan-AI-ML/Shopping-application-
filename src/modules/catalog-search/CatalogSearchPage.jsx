import React, { useState } from 'react';
import { useStore } from '../../shared/context/StoreContext.jsx';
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
 * Powered by live Supabase catalog from StoreContext.
 */
export function CatalogSearchPage({
  onSelectProduct = undefined,
  initialCategory = 'All',
  initialQuery = '',
  initialMode = '',
  initialSort = 'featured',
  initialPage = 1,
  initialMinPrice = '',
  initialMaxPrice = '',
  initialMinRating = 0,
  initialInStock = false,
  initialBrands = [],
  onUrlSync = undefined,
  hideSearchHeader = false,
  defaultPageSize = 24,
  defaultViewMode = 'grid',
}) {
  const { products, productsLoading } = useStore();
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
    initialQuery,
    initialMode,
    initialSort,
    initialPage,
    initialMinPrice,
    initialMaxPrice,
    initialMinRating,
    initialInStock,
    initialBrands,
    onUrlSync,
    defaultPageSize,
    defaultViewMode,
  });

  const combinedLoading = productsLoading || isLoading;

  const showFewResultsRecommendations =
    searchResults.total > 0 &&
    searchResults.total < 4 &&
    (combinedLoading || similarFallback.items.length > 0);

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
      {!hideSearchHeader && (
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
      )}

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
          {!combinedLoading && searchResults.total === 0 ? (
            <EmptyResults
              activeQuery={submittedQuery}
              didYouMean={searchResults.didYouMean}
              hasActiveFilters={hasActiveFilters}
              similarProducts={similarFallback.items}
              similarSourceStep={similarFallback.sourceStep}
              similarMatchedCategory={similarFallback.matchedCategory}
              viewMode={viewMode}
              isLoading={combinedLoading}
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
                isLoading={combinedLoading}
                skeletonCount={Math.min(pageSize, 8)}
                onSelectProduct={onSelectProduct}
              />

              {!combinedLoading && (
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
                  isLoading={combinedLoading}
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
